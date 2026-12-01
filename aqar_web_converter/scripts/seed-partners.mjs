/**
 * Secure Admin Provisioning Script for Amar El Masryeen
 * Creates Partner 1, Partner 2, Admin accounts, initial Financial Accounts, and default Website CMS content.
 *
 * Usage (with Firebase Admin credentials or Emulator):
 *   PARTNER1_EMAIL=... PARTNER1_PASSWORD=... \
 *   PARTNER2_EMAIL=... PARTNER2_PASSWORD=... \
 *   node scripts/seed-partners.mjs
 *
 * NEVER commit real passwords to git.
 */

import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dirname, '../functions/package.json'));
const admin = require('firebase-admin');

const projectId = process.env.FIREBASE_PROJECT_ID || 'aqar-el-masryeen-web';

admin.initializeApp({
  credential: process.env.FIRESTORE_EMULATOR_HOST ? undefined : admin.credential.applicationDefault(),
  projectId,
});

const auth = admin.auth();
const db = admin.firestore();

async function upsertStaffUser({ email, password, fullName, role, partnerId, sharePercent }) {
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
  } catch {
    userRecord = await auth.createUser({
      email,
      password,
      displayName: fullName,
      disabled: false,
    });
  }

  await auth.setCustomUserClaims(userRecord.uid, { role });
  const now = new Date().toISOString();

  await db.collection('users').doc(userRecord.uid).set(
    {
      uid: userRecord.uid,
      email,
      fullName,
      role,
      partnerId: partnerId || '',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    { merge: true }
  );

  if (partnerId) {
    await db.collection('partners').doc(partnerId).set(
      {
        id: partnerId,
        uid: userRecord.uid,
        name: fullName,
        email,
        phone: '',
        defaultSharePercent: sharePercent,
        initialContributionPiasters: 0,
        joinedAt: now,
        isActive: true,
      },
      { merge: true }
    );

    await db.collection('partnerBalances').doc(partnerId).set(
      {
        partnerId,
        partnerName: fullName,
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
      },
      { merge: true }
    );
  }

  console.log(`Provisioned ${role}: ${email} (${userRecord.uid})`);
}

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const p1Email = process.env.PARTNER1_EMAIL;
  const p1Password = process.env.PARTNER1_PASSWORD;
  const p2Email = process.env.PARTNER2_EMAIL;
  const p2Password = process.env.PARTNER2_PASSWORD;

  if (!p1Email || !p1Password || !p2Email || !p2Password) {
    console.error(
      'Please set PARTNER1_EMAIL, PARTNER1_PASSWORD, PARTNER2_EMAIL, PARTNER2_PASSWORD (and optionally ADMIN_EMAIL, ADMIN_PASSWORD) env vars.'
    );
    process.exit(1);
  }

  if (adminEmail && adminPassword) {
    await upsertStaffUser({
      email: adminEmail,
      password: adminPassword,
      fullName: process.env.ADMIN_NAME || 'إدارة النظام (Admin)',
      role: 'admin',
      partnerId: '',
      sharePercent: 0,
    });
  }

  await upsertStaffUser({
    email: p1Email,
    password: p1Password,
    fullName: process.env.PARTNER1_NAME || 'الشريك الأول',
    role: 'partner_1',
    partnerId: 'partner_1',
    sharePercent: Number(process.env.PARTNER1_SHARE || 50),
  });

  await upsertStaffUser({
    email: p2Email,
    password: p2Password,
    fullName: process.env.PARTNER2_NAME || 'الشريك الثاني',
    role: 'partner_2',
    partnerId: 'partner_2',
    sharePercent: Number(process.env.PARTNER2_SHARE || 50),
  });

  const now = new Date().toISOString();
  await db.collection('financialAccounts').doc('main_cash').set(
    {
      id: 'main_cash',
      name: 'الخزينة الرئيسية (نقدي)',
      type: 'cash_box',
      currency: 'EGP',
      balancePiasters: 0,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    { merge: true }
  );

  await db.collection('financialAccounts').doc('company_bank').set(
    {
      id: 'company_bank',
      name: 'الحساب البنكي للشركة',
      type: 'bank_account',
      currency: 'EGP',
      balancePiasters: 0,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    },
    { merge: true }
  );

  console.log('Initial accounts and partner profiles seeded successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
