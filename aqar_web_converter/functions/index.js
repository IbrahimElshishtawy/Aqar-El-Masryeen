'use strict';

const admin = require('firebase-admin');
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const {
  VALID_TX_TYPES,
  VALID_PAYMENT_METHODS,
  computeAccountDeltas,
  computePartnerBalanceDeltas,
  negatePartnerDeltas,
  splitAmountBetweenPartners,
  evaluateInstallmentPayment,
  buildInstallmentSchedule,
} = require('./accounting-core');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const STAFF_ROLES = new Set(['admin', 'partner_1', 'partner_2']);

// ===== AUTH & RBAC HELPERS =====

async function requireAuthorizedStaff(request, requiredRoles = null) {
  if (!request.auth || !request.auth.uid) {
    throw new HttpsError('unauthenticated', 'يجب تسجيل الدخول أولاً.');
  }

  const userSnap = await db.collection('users').doc(request.auth.uid).get();
  if (!userSnap.exists) {
    throw new HttpsError('permission-denied', 'حساب المستخدم غير مسجل بالمنظومة.');
  }

  const userData = userSnap.data();
  if (!userData.isActive || !STAFF_ROLES.has(userData.role)) {
    throw new HttpsError('permission-denied', 'ليس لديك صلاحية تنفيذ هذه العملية.');
  }

  if (requiredRoles && !requiredRoles.includes(userData.role)) {
    throw new HttpsError('permission-denied', 'صلاحيتك الحالية لا تسمح بهذه العملية.');
  }

  return {
    uid: request.auth.uid,
    role: userData.role,
    fullName: userData.fullName || request.auth.token.name || userData.email || 'مستخدم',
    email: userData.email || request.auth.token.email || '',
    partnerId: userData.partnerId || null,
  };
}

function emptyPartnerBalance(partnerId, partnerName, now) {
  return {
    partnerId,
    partnerName: partnerName || partnerId,
    totalContributionsPiasters: 0,
    totalPaidForCompanyPiasters: 0,
    totalExpensesBornePiasters: 0,
    totalReceivedPiasters: 0,
    totalWithdrawalsPiasters: 0,
    totalProfitSharePiasters: 0,
    totalLossSharePiasters: 0,
    totalReceivablesPiasters: 0,
    totalDebtsPiasters: 0,
    currentBalancePiasters: 0,
    updatedAt: now,
  };
}

function applyPartnerDelta(current, delta, now) {
  return {
    ...current,
    totalContributionsPiasters:
      (current.totalContributionsPiasters || 0) + (delta.totalContributionsPiasters || 0),
    totalPaidForCompanyPiasters:
      (current.totalPaidForCompanyPiasters || 0) + (delta.totalPaidForCompanyPiasters || 0),
    totalExpensesBornePiasters:
      (current.totalExpensesBornePiasters || 0) + (delta.totalExpensesBornePiasters || 0),
    totalReceivedPiasters:
      (current.totalReceivedPiasters || 0) + (delta.totalReceivedPiasters || 0),
    totalWithdrawalsPiasters:
      (current.totalWithdrawalsPiasters || 0) + (delta.totalWithdrawalsPiasters || 0),
    totalProfitSharePiasters:
      (current.totalProfitSharePiasters || 0) + (delta.totalProfitSharePiasters || 0),
    totalLossSharePiasters:
      (current.totalLossSharePiasters || 0) + (delta.totalLossSharePiasters || 0),
    totalReceivablesPiasters:
      (current.totalReceivablesPiasters || 0) + (delta.totalReceivablesPiasters || 0),
    totalDebtsPiasters:
      (current.totalDebtsPiasters || 0) + (delta.totalDebtsPiasters || 0),
    currentBalancePiasters:
      (current.currentBalancePiasters || 0) + (delta.currentBalancePiasters || 0),
    updatedAt: now,
  };
}

function writeAuditLog(tx, actor, { action, entityType, entityId, summary, metadata = {} }) {
  const ref = db.collection('auditLogs').doc();
  tx.set(ref, {
    id: ref.id,
    action,
    entityType,
    entityId,
    actorUid: actor.uid,
    actorName: actor.fullName,
    actorRole: actor.role,
    summary,
    metadata,
    createdAt: new Date().toISOString(),
  });
}

function generateTxNumber() {
  const year = new Date().getUTCFullYear();
  const suffix = `${Date.now()}`.slice(-6);
  const rand = Math.floor(100 + Math.random() * 900);
  return `TX-${year}-${suffix}${rand}`;
}

// ===== 1. RECORD FINANCIAL TRANSACTION (ATOMIC + IDEMPOTENT) =====

exports.recordFinancialTransaction = onCall(async (request) => {
  const actor = await requireAuthorizedStaff(request);
  const data = request.data || {};

  const idempotencyKey = String(data.idempotencyKey || '').trim();
  if (!idempotencyKey) {
    throw new HttpsError('invalid-argument', 'مفتاح عدم التكرار (idempotencyKey) مطلوب.');
  }

  const type = String(data.type || '').trim();
  if (!VALID_TX_TYPES.has(type) || type === 'reversal') {
    throw new HttpsError('invalid-argument', 'نوع الحركة المالية غير صالح.');
  }

  const paymentMethod = String(data.paymentMethod || 'cash').trim();
  if (!VALID_PAYMENT_METHODS.has(paymentMethod)) {
    throw new HttpsError('invalid-argument', 'طريقة الدفع غير صالحة.');
  }

  const amountPiasters = Number(data.amountPiasters);
  let accountDeltas;
  try {
    accountDeltas = computeAccountDeltas(type, amountPiasters, data.accountId, data.toAccountId);
  } catch (err) {
    throw new HttpsError('invalid-argument', err.message);
  }

  const result = await db.runTransaction(async (tx) => {
    const idemRef = db.collection('idempotencyKeys').doc(idempotencyKey);
    const idemSnap = await tx.get(idemRef);
    if (idemSnap.exists) {
      const existingTxId = idemSnap.data().resultEntityId;
      const existingTxSnap = await tx.get(db.collection('financialTransactions').doc(existingTxId));
      return {
        transaction: existingTxSnap.exists ? existingTxSnap.data() : idemSnap.data().snapshot,
        idempotentReplay: true,
      };
    }

    const now = new Date().toISOString();
    const accountRef = db.collection('financialAccounts').doc(data.accountId);
    const accountSnap = await tx.get(accountRef);
    if (!accountSnap.exists) {
      throw new HttpsError('not-found', 'الحساب المالي المحدد غير موجود.');
    }
    const accountData = accountSnap.data();

    let toAccountRef = null;
    let toAccountData = null;
    if (accountDeltas.direction === 'transfer') {
      toAccountRef = db.collection('financialAccounts').doc(data.toAccountId);
      const toAccountSnap = await tx.get(toAccountRef);
      if (!toAccountSnap.exists) {
        throw new HttpsError('not-found', 'الحساب المحوّل إليه غير موجود.');
      }
      toAccountData = toAccountSnap.data();
    }

    // Optional linked partner balance
    let partnerRef = null;
    let partnerBalanceData = null;
    let partnerName = '';
    if (data.partnerId) {
      const pSnap = await tx.get(db.collection('partners').doc(data.partnerId));
      partnerName = pSnap.exists ? pSnap.data().name : data.partnerId;
      partnerRef = db.collection('partnerBalances').doc(data.partnerId);
      const pbSnap = await tx.get(partnerRef);
      partnerBalanceData = pbSnap.exists
        ? pbSnap.data()
        : emptyPartnerBalance(data.partnerId, partnerName, now);
    }

    // Optional property title lookup
    let propertyTitle = '';
    if (data.propertyId) {
      const propSnap = await tx.get(db.collection('properties').doc(data.propertyId));
      if (propSnap.exists) {
        propertyTitle = propSnap.data().title || '';
      }
    }

    // Update financial accounts
    const newAccountBalance = (accountData.balancePiasters || 0) + accountDeltas.fromDelta;
    tx.update(accountRef, { balancePiasters: newAccountBalance, updatedAt: now });

    if (toAccountRef && toAccountData) {
      const newToBalance = (toAccountData.balancePiasters || 0) + accountDeltas.toDelta;
      tx.update(toAccountRef, { balancePiasters: newToBalance, updatedAt: now });
    }

    // Update partner balance if applicable
    let partnerBalanceAfterPiasters = null;
    if (partnerRef && partnerBalanceData) {
      const pDelta = computePartnerBalanceDeltas(type, amountPiasters);
      const updatedPartnerBalance = applyPartnerDelta(partnerBalanceData, pDelta, now);
      partnerBalanceAfterPiasters = updatedPartnerBalance.currentBalancePiasters;
      tx.set(partnerRef, updatedPartnerBalance, { merge: true });
    }

    // If linked to a property and it's an expense, increment property totalExpensesPiasters
    if (data.propertyId && (type === 'expense' || type === 'supplier_payment')) {
      tx.update(db.collection('properties').doc(data.propertyId), {
        totalExpensesPiasters: admin.firestore.FieldValue.increment(amountPiasters),
        updatedAt: now,
      });
    }

    const txRef = db.collection('financialTransactions').doc();
    const occurredDate = String(data.occurredDate || now.slice(0, 10));
    const occurredTime = String(data.occurredTime || now.slice(11, 16));

    const record = {
      id: txRef.id,
      txNumber: generateTxNumber(),
      idempotencyKey,
      type,
      direction: accountDeltas.direction,
      amountPiasters,
      currency: 'EGP',
      occurredDate,
      occurredTime,
      occurredAt: `${occurredDate}T${occurredTime}:00.000Z`,
      accountId: data.accountId,
      accountName: accountData.name,
      toAccountId: data.toAccountId || '',
      toAccountName: toAccountData ? toAccountData.name : '',
      propertyId: data.propertyId || '',
      propertyTitle,
      unitId: data.unitId || '',
      dealId: data.dealId || '',
      partnerId: data.partnerId || '',
      partnerName,
      toPartnerId: data.toPartnerId || '',
      payerName: String(data.payerName || actor.fullName).trim(),
      receiverName: String(data.receiverName || 'الشركة').trim(),
      paymentMethod,
      description: String(data.description || '').trim(),
      receiptUrl: String(data.receiptUrl || '').trim(),
      status: 'approved',
      partnerBalanceAfterPiasters,
      accountBalanceAfterPiasters: newAccountBalance,
      createdBy: actor.uid,
      createdByName: actor.fullName,
      createdAt: now,
    };

    tx.set(txRef, record);
    tx.set(idemRef, {
      key: idempotencyKey,
      operation: 'recordFinancialTransaction',
      resultEntityId: txRef.id,
      createdAt: now,
      actorUid: actor.uid,
    });

    writeAuditLog(tx, actor, {
      action: 'financial_transaction_created',
      entityType: 'financialTransactions',
      entityId: txRef.id,
      summary: `تسجيل حركة مالية (${record.txNumber}) بقيمة ${(amountPiasters / 100).toFixed(2)} ج.م`,
      metadata: { type, amountPiasters, accountId: data.accountId, partnerId: data.partnerId || null },
    });

    return { transaction: record, idempotentReplay: false };
  });

  return result;
});

// ===== 2. REVERSE FINANCIAL TRANSACTION (IMMUTABLE AUDIT CORRECTION) =====

exports.reverseFinancialTransaction = onCall(async (request) => {
  const actor = await requireAuthorizedStaff(request);
  const data = request.data || {};
  const originalTransactionId = String(data.originalTransactionId || '').trim();
  const reason = String(data.reason || '').trim();
  const idempotencyKey = String(data.idempotencyKey || `rev-${originalTransactionId}`).trim();

  if (!originalTransactionId || !reason) {
    throw new HttpsError('invalid-argument', 'رقم الحركة الأصلية وسبب العكس مطلوبان.');
  }

  return db.runTransaction(async (tx) => {
    const idemRef = db.collection('idempotencyKeys').doc(idempotencyKey);
    const idemSnap = await tx.get(idemRef);
    if (idemSnap.exists) {
      const existingSnap = await tx.get(
        db.collection('financialTransactions').doc(idemSnap.data().resultEntityId)
      );
      return { reversalTransaction: existingSnap.data(), idempotentReplay: true };
    }

    const origRef = db.collection('financialTransactions').doc(originalTransactionId);
    const origSnap = await tx.get(origRef);
    if (!origSnap.exists) {
      throw new HttpsError('not-found', 'الحركة المالية الأصلية غير موجودة.');
    }
    const orig = origSnap.data();
    if (orig.status === 'reversed') {
      throw new HttpsError('failed-precondition', 'تم عكس هذه الحركة المالية بالفعل.');
    }

    const now = new Date().toISOString();
    const origDeltas = computeAccountDeltas(
      orig.type,
      orig.amountPiasters,
      orig.accountId,
      orig.toAccountId
    );

    const accRef = db.collection('financialAccounts').doc(orig.accountId);
    const accSnap = await tx.get(accRef);
    if (!accSnap.exists) {
      throw new HttpsError('not-found', 'الحساب المالي الأصلي غير موجود.');
    }
    const newAccBalance = (accSnap.data().balancePiasters || 0) - origDeltas.fromDelta;
    tx.update(accRef, { balancePiasters: newAccBalance, updatedAt: now });

    if (origDeltas.direction === 'transfer' && orig.toAccountId) {
      const toAccRef = db.collection('financialAccounts').doc(orig.toAccountId);
      const toAccSnap = await tx.get(toAccRef);
      if (toAccSnap.exists) {
        tx.update(toAccRef, {
          balancePiasters: (toAccSnap.data().balancePiasters || 0) - origDeltas.toDelta,
          updatedAt: now,
        });
      }
    }

    let partnerBalanceAfterPiasters = null;
    if (orig.partnerId) {
      const pbRef = db.collection('partnerBalances').doc(orig.partnerId);
      const pbSnap = await tx.get(pbRef);
      if (pbSnap.exists) {
        const negDelta = negatePartnerDeltas(
          computePartnerBalanceDeltas(orig.type, orig.amountPiasters)
        );
        const updatedPb = applyPartnerDelta(pbSnap.data(), negDelta, now);
        partnerBalanceAfterPiasters = updatedPb.currentBalancePiasters;
        tx.set(pbRef, updatedPb, { merge: true });
      }
    }

    const revRef = db.collection('financialTransactions').doc();
    const reversalRecord = {
      id: revRef.id,
      txNumber: generateTxNumber(),
      idempotencyKey,
      type: 'reversal',
      direction: origDeltas.direction === 'in' ? 'out' : origDeltas.direction === 'out' ? 'in' : origDeltas.direction,
      amountPiasters: orig.amountPiasters,
      currency: 'EGP',
      occurredDate: now.slice(0, 10),
      occurredTime: now.slice(11, 16),
      occurredAt: now,
      accountId: orig.accountId,
      accountName: orig.accountName,
      toAccountId: orig.toAccountId || '',
      toAccountName: orig.toAccountName || '',
      propertyId: orig.propertyId || '',
      propertyTitle: orig.propertyTitle || '',
      dealId: orig.dealId || '',
      partnerId: orig.partnerId || '',
      partnerName: orig.partnerName || '',
      payerName: actor.fullName,
      receiverName: orig.payerName,
      paymentMethod: orig.paymentMethod,
      description: `قيد عكسي للحركة ${orig.txNumber} — السبب: ${reason}`,
      status: 'approved',
      reversesTxId: orig.id,
      partnerBalanceAfterPiasters,
      accountBalanceAfterPiasters: newAccBalance,
      createdBy: actor.uid,
      createdByName: actor.fullName,
      createdAt: now,
    };

    tx.set(revRef, reversalRecord);
    tx.update(origRef, { status: 'reversed', reversedByTxId: revRef.id });
    tx.set(idemRef, {
      key: idempotencyKey,
      operation: 'reverseFinancialTransaction',
      resultEntityId: revRef.id,
      createdAt: now,
      actorUid: actor.uid,
    });

    writeAuditLog(tx, actor, {
      action: 'financial_transaction_reversed',
      entityType: 'financialTransactions',
      entityId: orig.id,
      summary: `إنشاء قيد عكسي (${reversalRecord.txNumber}) للحركة (${orig.txNumber}): ${reason}`,
      metadata: { originalTransactionId: orig.id, reversalId: revRef.id, reason },
    });

    return { reversalTransaction: reversalRecord };
  });
});

// ===== 3. CREATE DEAL + PROFIT SPLIT + OPTIONAL DOWN PAYMENT + INSTALLMENTS =====

exports.createDeal = onCall(async (request) => {
  const actor = await requireAuthorizedStaff(request);
  const data = request.data || {};
  const idempotencyKey = String(data.idempotencyKey || '').trim();
  if (!idempotencyKey) {
    throw new HttpsError('invalid-argument', 'مفتاح عدم التكرار مطلوب.');
  }

  const dealValuePiasters = Number(data.dealValuePiasters);
  const downPaymentPiasters = Number(data.downPaymentPiasters || 0);
  const commissionAmountPiasters = Number(data.commissionAmountPiasters || 0);
  const partner1SharePercent = Number(data.partner1SharePercent ?? 50);
  const partner2SharePercent = Number(data.partner2SharePercent ?? 50);

  if (!Number.isInteger(dealValuePiasters) || dealValuePiasters <= 0) {
    throw new HttpsError('invalid-argument', 'قيمة الصفقة يجب أن تكون موجبة.');
  }
  if (!Number.isInteger(downPaymentPiasters) || downPaymentPiasters < 0 || downPaymentPiasters > dealValuePiasters) {
    throw new HttpsError('invalid-argument', 'الدفعة المقدمة غير صالحة.');
  }

  let profitBase = dealValuePiasters;
  if (data.dealType === 'brokerage_sale' || data.dealType === 'brokerage_rent') {
    profitBase = commissionAmountPiasters;
  }

  let split;
  try {
    split = splitAmountBetweenPartners(profitBase, partner1SharePercent, partner2SharePercent);
  } catch (err) {
    throw new HttpsError('invalid-argument', err.message);
  }

  return db.runTransaction(async (tx) => {
    const idemRef = db.collection('idempotencyKeys').doc(idempotencyKey);
    const idemSnap = await tx.get(idemRef);
    if (idemSnap.exists) {
      const existingDeal = await tx.get(db.collection('deals').doc(idemSnap.data().resultEntityId));
      return { deal: existingDeal.data(), idempotentReplay: true };
    }

    const propRef = db.collection('properties').doc(data.propertyId);
    const propSnap = await tx.get(propRef);
    if (!propSnap.exists) {
      throw new HttpsError('not-found', 'العقار المحدد غير موجود.');
    }
    const prop = propSnap.data();

    let accountRef = null;
    let accountData = null;
    if (downPaymentPiasters > 0 && data.accountId) {
      accountRef = db.collection('financialAccounts').doc(data.accountId);
      const accSnap = await tx.get(accountRef);
      if (!accSnap.exists) {
        throw new HttpsError('not-found', 'الحساب المالي المستلم للدفعة المقدمة غير موجود.');
      }
      accountData = accSnap.data();
    }

    const now = new Date().toISOString();
    const dealRef = db.collection('deals').doc();
    const dealNumber = `DL-${new Date().getUTCFullYear()}-${`${Date.now()}`.slice(-5)}`;
    const remainingAmountPiasters = dealValuePiasters - downPaymentPiasters;

    const dealRecord = {
      id: dealRef.id,
      dealNumber,
      propertyId: data.propertyId,
      propertyTitle: prop.title || '',
      unitId: data.unitId || '',
      unitNumber: data.unitNumber || '',
      dealType: data.dealType || 'sale',
      clientId: data.clientId || '',
      clientName: String(data.clientName || '').trim(),
      clientPhone: String(data.clientPhone || '').trim(),
      ownerId: data.ownerId || prop.ownerId || '',
      ownerName: data.ownerName || prop.ownerName || '',
      dealValuePiasters,
      downPaymentPiasters,
      commissionPercent: Number(data.commissionPercent || 0),
      commissionAmountPiasters,
      collectedAmountPiasters: downPaymentPiasters,
      remainingAmountPiasters,
      relatedExpensesPiasters: 0,
      netProfitPiasters: profitBase,
      profitSplitMethod: data.profitSplitMethod || 'partnership_ratio',
      partner1SharePercent,
      partner2SharePercent,
      partner1ProfitPiasters: split.partner1Share,
      partner2ProfitPiasters: split.partner2Share,
      hasInstallmentPlan: Boolean(data.installmentPlan && data.installmentPlan.count > 0 && remainingAmountPiasters > 0),
      status: remainingAmountPiasters === 0 ? 'completed' : 'active',
      contractDate: data.contractDate || now.slice(0, 10),
      notes: String(data.notes || '').trim(),
      createdBy: actor.uid,
      createdByName: actor.fullName,
      createdAt: now,
      updatedAt: now,
    };

    tx.set(dealRef, dealRecord);

    // Update property status
    const newPropStatus =
      dealRecord.dealType === 'rent' || dealRecord.dealType === 'brokerage_rent' ? 'rented' : 'sold';
    tx.update(propRef, { status: newPropStatus, updatedAt: now });
    tx.set(db.collection('publicProperties').doc(data.propertyId), { status: newPropStatus, updatedAt: now }, { merge: true });

    // Record down payment financial transaction if > 0
    if (downPaymentPiasters > 0 && accountRef && accountData) {
      const newBalance = (accountData.balancePiasters || 0) + downPaymentPiasters;
      tx.update(accountRef, { balancePiasters: newBalance, updatedAt: now });
      const txRef = db.collection('financialTransactions').doc();
      tx.set(txRef, {
        id: txRef.id,
        txNumber: generateTxNumber(),
        idempotencyKey: `${idempotencyKey}-dp`,
        type: dealRecord.dealType.includes('rent') ? 'rent_collection' : 'property_sale_payment',
        direction: 'in',
        amountPiasters: downPaymentPiasters,
        currency: 'EGP',
        occurredDate: dealRecord.contractDate,
        occurredTime: now.slice(11, 16),
        occurredAt: now,
        accountId: data.accountId,
        accountName: accountData.name,
        propertyId: data.propertyId,
        propertyTitle: prop.title || '',
        dealId: dealRef.id,
        dealNumber,
        payerName: dealRecord.clientName,
        receiverName: actor.fullName,
        paymentMethod: data.paymentMethod || 'cash',
        description: `دفعة مقدمة للصفقة ${dealNumber} — ${prop.title || ''}`,
        status: 'approved',
        accountBalanceAfterPiasters: newBalance,
        createdBy: actor.uid,
        createdByName: actor.fullName,
        createdAt: now,
      });
    }

    // Generate installment schedule if requested
    if (dealRecord.hasInstallmentPlan) {
      const schedule = buildInstallmentSchedule({
        totalRemainingPiasters: remainingAmountPiasters,
        count: Number(data.installmentPlan.count),
        firstDueDate: data.installmentPlan.firstDueDate,
        intervalMonths: Number(data.installmentPlan.intervalMonths || 1),
      });

      for (const item of schedule) {
        const instRef = db.collection('installments').doc();
        tx.set(instRef, {
          id: instRef.id,
          dealId: dealRef.id,
          dealNumber,
          propertyId: data.propertyId,
          propertyTitle: prop.title || '',
          unitId: data.unitId || '',
          unitNumber: data.unitNumber || '',
          clientName: dealRecord.clientName,
          clientPhone: dealRecord.clientPhone,
          ...item,
          createdAt: now,
          updatedAt: now,
        });
      }
    }

    tx.set(idemRef, {
      key: idempotencyKey,
      operation: 'createDeal',
      resultEntityId: dealRef.id,
      createdAt: now,
      actorUid: actor.uid,
    });

    writeAuditLog(tx, actor, {
      action: 'deal_created',
      entityType: 'deals',
      entityId: dealRef.id,
      summary: `إنشاء صفقة ${dealNumber} للعقار ${prop.title || ''} بقيمة ${(dealValuePiasters / 100).toFixed(2)} ج.م`,
      metadata: { dealNumber, dealValuePiasters, downPaymentPiasters },
    });

    return { deal: dealRecord };
  });
});

// ===== 4. RECORD INSTALLMENT PAYMENT (PARTIAL / FULL / LATE FEE / OVERPAYMENT GUARD) =====

exports.recordInstallmentPayment = onCall(async (request) => {
  const actor = await requireAuthorizedStaff(request);
  const data = request.data || {};
  const idempotencyKey = String(data.idempotencyKey || '').trim();
  if (!idempotencyKey) {
    throw new HttpsError('invalid-argument', 'مفتاح عدم التكرار مطلوب.');
  }

  return db.runTransaction(async (tx) => {
    const idemRef = db.collection('idempotencyKeys').doc(idempotencyKey);
    const idemSnap = await tx.get(idemRef);
    if (idemSnap.exists) {
      const pSnap = await tx.get(db.collection('installmentPayments').doc(idemSnap.data().resultEntityId));
      const iSnap = await tx.get(db.collection('installments').doc(data.installmentId));
      return { payment: pSnap.data(), installment: iSnap.data(), idempotentReplay: true };
    }

    const instRef = db.collection('installments').doc(data.installmentId);
    const instSnap = await tx.get(instRef);
    if (!instSnap.exists) {
      throw new HttpsError('not-found', 'القسط المحدد غير موجود.');
    }
    const inst = instSnap.data();

    const accRef = db.collection('financialAccounts').doc(data.accountId);
    const accSnap = await tx.get(accRef);
    if (!accSnap.exists) {
      throw new HttpsError('not-found', 'الحساب المالي المستلم غير موجود.');
    }
    const acc = accSnap.data();

    const now = new Date().toISOString();
    const todayStr = now.slice(0, 10);

    let evalRes;
    try {
      evalRes = evaluateInstallmentPayment({
        amountPiasters: inst.amountPiasters,
        paidAmountPiasters: inst.paidAmountPiasters || 0,
        paymentAmountPiasters: Number(data.amountPiasters),
        lateFeePiasters: Number(data.lateFeePiasters || 0),
        dueDate: inst.dueDate,
        todayIsoDate: todayStr,
        allowOverpaymentAsCredit: Boolean(data.allowOverpaymentAsCredit),
      });
    } catch (err) {
      throw new HttpsError('failed-precondition', err.message);
    }

    const totalCashIn = evalRes.appliedToInstallment + Number(data.lateFeePiasters || 0);
    const newAccBalance = (acc.balancePiasters || 0) + totalCashIn;
    tx.update(accRef, { balancePiasters: newAccBalance, updatedAt: now });

    // Create linked financial transaction
    const txRef = db.collection('financialTransactions').doc();
    tx.set(txRef, {
      id: txRef.id,
      txNumber: generateTxNumber(),
      idempotencyKey: `${idempotencyKey}-tx`,
      type: 'client_collection',
      direction: 'in',
      amountPiasters: totalCashIn,
      currency: 'EGP',
      occurredDate: todayStr,
      occurredTime: now.slice(11, 16),
      occurredAt: now,
      accountId: data.accountId,
      accountName: acc.name,
      propertyId: inst.propertyId || '',
      propertyTitle: inst.propertyTitle || '',
      dealId: inst.dealId || '',
      dealNumber: inst.dealNumber || '',
      installmentId: inst.id,
      payerName: String(data.payerName || inst.clientName).trim(),
      receiverName: String(data.receiverName || actor.fullName).trim(),
      paymentMethod: data.paymentMethod || 'cash',
      description: `تحصيل قسط رقم ${inst.sequence} — صفقة ${inst.dealNumber}${data.lateFeePiasters ? ' (شامل غرامة تأخير)' : ''}`,
      receiptUrl: String(data.receiptUrl || '').trim(),
      status: 'approved',
      accountBalanceAfterPiasters: newAccBalance,
      createdBy: actor.uid,
      createdByName: actor.fullName,
      createdAt: now,
    });

    // Update installment
    const updatedInst = {
      ...inst,
      paidAmountPiasters: evalRes.newPaidAmount,
      remainingAmountPiasters: evalRes.newRemainingAmount,
      lateFeePiasters: (inst.lateFeePiasters || 0) + Number(data.lateFeePiasters || 0),
      status: evalRes.newStatus,
      paidAt: evalRes.newStatus === 'paid' ? now : inst.paidAt || '',
      updatedAt: now,
    };
    tx.update(instRef, updatedInst);

    // Update parent deal collected/remaining
    if (inst.dealId) {
      const dealRef = db.collection('deals').doc(inst.dealId);
      const dealSnap = await tx.get(dealRef);
      if (dealSnap.exists) {
        const d = dealSnap.data();
        const newCollected = (d.collectedAmountPiasters || 0) + evalRes.appliedToInstallment;
        const newRemaining = Math.max(0, (d.dealValuePiasters || 0) - newCollected);
        tx.update(dealRef, {
          collectedAmountPiasters: newCollected,
          remainingAmountPiasters: newRemaining,
          status: newRemaining === 0 ? 'completed' : d.status,
          updatedAt: now,
        });
      }
    }

    // Create installmentPayment record
    const payRef = db.collection('installmentPayments').doc();
    const paymentRecord = {
      id: payRef.id,
      installmentId: inst.id,
      dealId: inst.dealId || '',
      propertyId: inst.propertyId || '',
      transactionId: txRef.id,
      amountPiasters: evalRes.appliedToInstallment,
      lateFeePiasters: Number(data.lateFeePiasters || 0),
      paymentMethod: data.paymentMethod || 'cash',
      accountId: data.accountId,
      payerName: String(data.payerName || inst.clientName).trim(),
      receiverName: String(data.receiverName || actor.fullName).trim(),
      receiptUrl: String(data.receiptUrl || '').trim(),
      paidAt: now,
      notes: String(data.notes || '').trim(),
      createdBy: actor.uid,
      createdByName: actor.fullName,
    };
    tx.set(payRef, paymentRecord);

    tx.set(idemRef, {
      key: idempotencyKey,
      operation: 'recordInstallmentPayment',
      resultEntityId: payRef.id,
      createdAt: now,
      actorUid: actor.uid,
    });

    writeAuditLog(tx, actor, {
      action: 'installment_payment_recorded',
      entityType: 'installments',
      entityId: inst.id,
      summary: `تحصيل ${(evalRes.appliedToInstallment / 100).toFixed(2)} ج.م على القسط #${inst.sequence} (${inst.dealNumber})`,
      metadata: { paymentId: payRef.id, newStatus: evalRes.newStatus },
    });

    return { payment: paymentRecord, installment: updatedInst };
  });
});

// ===== 5. CREATE FINANCIAL ACCOUNT =====

exports.createFinancialAccount = onCall(async (request) => {
  const actor = await requireAuthorizedStaff(request);
  const data = request.data || {};
  const name = String(data.name || '').trim();
  if (!name) {
    throw new HttpsError('invalid-argument', 'اسم الحساب المالي مطلوب.');
  }

  const now = new Date().toISOString();
  const ref = db.collection('financialAccounts').doc();
  const account = {
    id: ref.id,
    name,
    type: data.type || 'cash_box',
    currency: 'EGP',
    balancePiasters: 0, // Always starts at 0; funds must enter via financialTransactions
    bankName: String(data.bankName || '').trim(),
    accountNumber: String(data.accountNumber || '').trim(),
    holderPartnerId: String(data.holderPartnerId || '').trim(),
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };

  await db.runTransaction(async (tx) => {
    tx.set(ref, account);
    writeAuditLog(tx, actor, {
      action: 'financial_account_created',
      entityType: 'financialAccounts',
      entityId: ref.id,
      summary: `إنشاء حساب مالي جديد: ${name}`,
    });
  });

  return { account };
});

// ===== 6. UPDATE PARTNERSHIP AGREEMENT =====

exports.updatePartnershipAgreement = onCall(async (request) => {
  const actor = await requireAuthorizedStaff(request);
  const data = request.data || {};
  const p1Percent = Number(data.partner1Percent);
  const p2Percent = Number(data.partner2Percent);

  if (Math.round((p1Percent + p2Percent) * 100) / 100 !== 100 || p1Percent < 0 || p2Percent < 0) {
    throw new HttpsError('invalid-argument', 'مجموع نسب الشريكين يجب أن يساوي 100%.');
  }

  const now = new Date().toISOString();
  const ref = db.collection('partnershipAgreements').doc('company_default');
  const agreement = {
    id: 'company_default',
    scope: 'company_default',
    method: data.method || 'partnership_ratio',
    partner1Id: data.partner1Id || 'partner_1',
    partner1Percent: p1Percent,
    partner2Id: data.partner2Id || 'partner_2',
    partner2Percent: p2Percent,
    expenseSplitMethod: data.method || 'partnership_ratio',
    notes: String(data.notes || '').trim(),
    createdBy: actor.uid,
    createdAt: now,
  };

  await db.runTransaction(async (tx) => {
    tx.set(ref, agreement, { merge: true });
    tx.set(db.collection('partners').doc(agreement.partner1Id), { defaultSharePercent: p1Percent }, { merge: true });
    tx.set(db.collection('partners').doc(agreement.partner2Id), { defaultSharePercent: p2Percent }, { merge: true });
    writeAuditLog(tx, actor, {
      action: 'partnership_agreement_updated',
      entityType: 'partnershipAgreements',
      entityId: 'company_default',
      summary: `تحديث نسب الشراكة الافتراضية إلى ${p1Percent}% / ${p2Percent}%`,
    });
  });

  return { agreement };
});

// ===== 7. PROVISION PARTNER USER (ADMIN-ONLY) =====

exports.provisionPartnerUser = onCall(async (request) => {
  const actor = await requireAuthorizedStaff(request, ['admin']);
  const data = request.data || {};
  const email = String(data.email || '').trim().toLowerCase();
  const password = String(data.password || '');
  const fullName = String(data.fullName || '').trim();
  const role = String(data.role || '').trim();

  if (!email || password.length < 10 || !fullName || !STAFF_ROLES.has(role)) {
    throw new HttpsError('invalid-argument', 'بيانات الحساب غير مكتملة أو كلمة المرور أقل من 10 أحرف.');
  }

  const userRecord = await admin.auth().createUser({
    email,
    password,
    displayName: fullName,
    disabled: false,
  });

  await admin.auth().setCustomUserClaims(userRecord.uid, { role });

  const now = new Date().toISOString();
  await db.collection('users').doc(userRecord.uid).set({
    uid: userRecord.uid,
    email,
    fullName,
    role,
    partnerId: role === 'partner_1' || role === 'partner_2' ? role : '',
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });

  return { uid: userRecord.uid, email, role };
});
