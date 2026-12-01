'use strict';

/**
 * Pure, deterministic financial accounting rules for Amar El Masryeen.
 * All monetary amounts are integers in piasters (1 EGP = 100 piasters).
 */

const VALID_TX_TYPES = new Set([
  'revenue',
  'expense',
  'client_collection',
  'supplier_payment',
  'partner_contribution',
  'partner_withdrawal',
  'account_transfer',
  'partner_settlement',
  'real_estate_commission',
  'property_purchase_payment',
  'property_sale_payment',
  'rent_collection',
  'refund',
  'receivable_booking',
  'debt_booking',
  'reversal',
]);

const VALID_PAYMENT_METHODS = new Set([
  'cash',
  'bank_transfer',
  'e_wallet',
  'cheque',
  'other',
]);

/**
 * Determine cash direction for a transaction type:
 * - 'in': increases account balance
 * - 'out': decreases account balance
 * - 'transfer': moves from accountId to toAccountId (net company cash = 0, not revenue/expense)
 * - 'accrual': receivable/debt booking without immediate cash movement
 */
function resolveTransactionDirection(type) {
  switch (type) {
    case 'revenue':
    case 'client_collection':
    case 'partner_contribution':
    case 'real_estate_commission':
    case 'property_sale_payment':
    case 'rent_collection':
      return 'in';
    case 'expense':
    case 'supplier_payment':
    case 'partner_withdrawal':
    case 'property_purchase_payment':
    case 'refund':
      return 'out';
    case 'account_transfer':
      return 'transfer';
    case 'partner_settlement':
      return 'out';
    case 'receivable_booking':
    case 'debt_booking':
      return 'accrual';
    default:
      throw new Error(`Unsupported transaction type: ${type}`);
  }
}

/**
 * Validate positive integer piaster amount.
 */
function assertPositivePiasters(amountPiasters, label = 'المبلغ') {
  if (!Number.isInteger(amountPiasters) || amountPiasters <= 0) {
    throw new Error(`${label} يجب أن يكون رقمًا صحيحًا موجبًا (بالقرش).`);
  }
}

/**
 * Compute account balance deltas (fromAccountDelta, toAccountDelta).
 */
function computeAccountDeltas(type, amountPiasters, accountId, toAccountId) {
  assertPositivePiasters(amountPiasters);
  const direction = resolveTransactionDirection(type);

  if (direction === 'transfer') {
    if (!accountId || !toAccountId || accountId === toAccountId) {
      throw new Error('التحويل بين الحسابات يتطلب حسابين مختلفين.');
    }
    return {
      direction,
      fromDelta: -amountPiasters,
      toDelta: amountPiasters,
    };
  }

  if (direction === 'in') {
    return { direction, fromDelta: amountPiasters, toDelta: 0 };
  }

  if (direction === 'out') {
    return { direction, fromDelta: -amountPiasters, toDelta: 0 };
  }

  // accrual (receivable_booking / debt_booking) does not move cash accounts
  return { direction, fromDelta: 0, toDelta: 0 };
}

/**
 * Compute partner balance field deltas for a given financial transaction.
 * Positive currentBalancePiasters = company owes partner.
 * Negative currentBalancePiasters = partner owes company.
 */
function computePartnerBalanceDeltas(type, amountPiasters) {
  assertPositivePiasters(amountPiasters);
  const delta = {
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
  };

  switch (type) {
    case 'partner_contribution':
      delta.totalContributionsPiasters = amountPiasters;
      delta.totalPaidForCompanyPiasters = amountPiasters;
      delta.currentBalancePiasters = amountPiasters;
      break;
    case 'expense':
    case 'supplier_payment':
    case 'property_purchase_payment':
      // When attributed to a partner who bore/paid this expense out of pocket
      delta.totalExpensesBornePiasters = amountPiasters;
      delta.totalPaidForCompanyPiasters = amountPiasters;
      delta.currentBalancePiasters = amountPiasters;
      break;
    case 'partner_withdrawal':
      delta.totalWithdrawalsPiasters = amountPiasters;
      delta.totalReceivedPiasters = amountPiasters;
      delta.currentBalancePiasters = -amountPiasters;
      break;
    case 'partner_settlement':
      delta.totalReceivedPiasters = amountPiasters;
      delta.currentBalancePiasters = -amountPiasters;
      break;
    case 'receivable_booking':
      delta.totalReceivablesPiasters = amountPiasters;
      delta.currentBalancePiasters = amountPiasters;
      break;
    case 'debt_booking':
      delta.totalDebtsPiasters = amountPiasters;
      delta.currentBalancePiasters = -amountPiasters;
      break;
    default:
      break;
  }

  return delta;
}

/**
 * Negate a partner delta object for a reversal transaction.
 */
function negatePartnerDeltas(delta) {
  const negated = {};
  for (const [k, v] of Object.entries(delta)) {
    negated[k] = -v;
  }
  return negated;
}

/**
 * Split net profit or loss between two partners with exact piaster conservation
 * (guarantees partner1 + partner2 === totalAmount with zero rounding drift).
 */
function splitAmountBetweenPartners(totalPiasters, partner1Percent, partner2Percent) {
  if (!Number.isInteger(totalPiasters)) {
    throw new Error('المبلغ الإجمالي يجب أن يكون عددًا صحيحًا بالقرش.');
  }
  const sum = Math.round((partner1Percent + partner2Percent) * 100) / 100;
  if (partner1Percent < 0 || partner2Percent < 0 || sum !== 100) {
    throw new Error('مجموع نسب الشريكين يجب أن يساوي 100% بالضبط.');
  }
  const partner1Share = Math.round((totalPiasters * partner1Percent) / 100);
  const partner2Share = totalPiasters - partner1Share;
  return { partner1Share, partner2Share };
}

/**
 * Compute installment payment update and prevent overpayment unless explicitly handled as separate credit.
 */
function evaluateInstallmentPayment({
  amountPiasters,
  paidAmountPiasters,
  paymentAmountPiasters,
  lateFeePiasters = 0,
  dueDate,
  todayIsoDate,
  allowOverpaymentAsCredit = false,
}) {
  assertPositivePiasters(paymentAmountPiasters, 'قيمة الدفعة');
  if (!Number.isInteger(lateFeePiasters) || lateFeePiasters < 0) {
    throw new Error('غرامة التأخير يجب أن تكون 0 أو قيمة موجبة.');
  }

  const remainingBefore = amountPiasters - paidAmountPiasters;
  if (remainingBefore <= 0) {
    throw new Error('هذا القسط مدفوع بالكامل بالفعل.');
  }

  let appliedToInstallment = paymentAmountPiasters;
  let excessCreditPiasters = 0;

  if (paymentAmountPiasters > remainingBefore) {
    if (!allowOverpaymentAsCredit) {
      throw new Error(
        `قيمة الدفعة تتجاوز المتبقي من القسط (${(remainingBefore / 100).toFixed(2)} ج.م). لا يسمح بتجاوز قيمة القسط إلا بتسجيل الزيادة كرصيد/تسوية مستقلة.`
      );
    }
    appliedToInstallment = remainingBefore;
    excessCreditPiasters = paymentAmountPiasters - remainingBefore;
  }

  const newPaidAmount = paidAmountPiasters + appliedToInstallment;
  const newRemainingAmount = amountPiasters - newPaidAmount;

  let newStatus = 'partially_paid';
  if (newRemainingAmount === 0) {
    newStatus = 'paid';
  } else if (dueDate && todayIsoDate && dueDate < todayIsoDate) {
    newStatus = 'overdue';
  }

  return {
    appliedToInstallment,
    excessCreditPiasters,
    newPaidAmount,
    newRemainingAmount,
    newStatus,
  };
}

/**
 * Generate equal installment schedule with exact piaster conservation on the final installment.
 */
function buildInstallmentSchedule({
  totalRemainingPiasters,
  count,
  firstDueDate,
  intervalMonths = 1,
}) {
  assertPositivePiasters(totalRemainingPiasters, 'المبلغ المقسط');
  if (!Number.isInteger(count) || count < 1 || count > 240) {
    throw new Error('عدد الأقساط يجب أن يكون بين 1 و240 قسطًا.');
  }
  const baseAmount = Math.floor(totalRemainingPiasters / count);
  const remainder = totalRemainingPiasters - baseAmount * count;
  const start = new Date(`${firstDueDate}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) {
    throw new Error('تاريخ أول قسط غير صالح.');
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const items = [];

  for (let i = 0; i < count; i += 1) {
    const due = new Date(start);
    due.setUTCMonth(due.getUTCMonth() + i * intervalMonths);
    const dueDate = due.toISOString().slice(0, 10);
    const amountPiasters = i === count - 1 ? baseAmount + remainder : baseAmount;
    const status = dueDate < todayStr ? 'overdue' : dueDate === todayStr ? 'due' : 'not_due';

    items.push({
      sequence: i + 1,
      totalCount: count,
      amountPiasters,
      paidAmountPiasters: 0,
      remainingAmountPiasters: amountPiasters,
      lateFeePiasters: 0,
      dueDate,
      status,
    });
  }

  return items;
}

module.exports = {
  VALID_TX_TYPES,
  VALID_PAYMENT_METHODS,
  resolveTransactionDirection,
  assertPositivePiasters,
  computeAccountDeltas,
  computePartnerBalanceDeltas,
  negatePartnerDeltas,
  splitAmountBetweenPartners,
  evaluateInstallmentPayment,
  buildInstallmentSchedule,
};
