'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  computeAccountDeltas,
  computePartnerBalanceDeltas,
  negatePartnerDeltas,
  splitAmountBetweenPartners,
  evaluateInstallmentPayment,
  buildInstallmentSchedule,
} = require('../accounting-core');

describe('Amar El Masryeen Cloud Functions Accounting Core', () => {
  it('computes cash-in, cash-out, and neutral account transfers accurately', () => {
    const rev = computeAccountDeltas('revenue', 150000, 'acc-1');
    assert.equal(rev.direction, 'in');
    assert.equal(rev.fromDelta, 150000);
    assert.equal(rev.toDelta, 0);

    const exp = computeAccountDeltas('expense', 50000, 'acc-1');
    assert.equal(exp.direction, 'out');
    assert.equal(exp.fromDelta, -50000);

    const transfer = computeAccountDeltas('account_transfer', 200000, 'acc-1', 'acc-2');
    assert.equal(transfer.direction, 'transfer');
    assert.equal(transfer.fromDelta + transfer.toDelta, 0); // zero net cash impact
  });

  it('rejects transfers to the same account or non-positive amounts', () => {
    assert.throws(() => computeAccountDeltas('account_transfer', 1000, 'acc-1', 'acc-1'));
    assert.throws(() => computeAccountDeltas('revenue', 0, 'acc-1'));
    assert.throws(() => computeAccountDeltas('revenue', -500, 'acc-1'));
    assert.throws(() => computeAccountDeltas('revenue', 10.5, 'acc-1'));
  });

  it('computes partner contribution, withdrawal, debt, receivable, and exact reversal', () => {
    const contrib = computePartnerBalanceDeltas('partner_contribution', 5000000);
    assert.equal(contrib.currentBalancePiasters, 5000000);
    assert.equal(contrib.totalContributionsPiasters, 5000000);

    const reversed = negatePartnerDeltas(contrib);
    assert.equal(contrib.currentBalancePiasters + reversed.currentBalancePiasters, 0);

    const withdrawal = computePartnerBalanceDeltas('partner_withdrawal', 1000000);
    assert.equal(withdrawal.currentBalancePiasters, -1000000);
    assert.equal(withdrawal.totalWithdrawalsPiasters, 1000000);
  });

  it('splits flexible partner percentages with exact piaster conservation', () => {
    const split = splitAmountBetweenPartners(100001, 60, 40);
    assert.equal(split.partner1Share + split.partner2Share, 100001);
    assert.equal(split.partner1Share, 60001);
    assert.equal(split.partner2Share, 40000);

    assert.throws(() => splitAmountBetweenPartners(100000, 60, 30));
  });

  it('enforces installment partial/full payments and blocks unapproved overpayment', () => {
    const partial = evaluateInstallmentPayment({
      amountPiasters: 1000000,
      paidAmountPiasters: 0,
      paymentAmountPiasters: 400000,
      dueDate: '2026-12-30',
      todayIsoDate: '2026-12-02',
    });
    assert.equal(partial.newPaidAmount, 400000);
    assert.equal(partial.newRemainingAmount, 600000);
    assert.equal(partial.newStatus, 'partially_paid');

    // Blocking overpayment beyond remaining
    assert.throws(() =>
      evaluateInstallmentPayment({
        amountPiasters: 1000000,
        paidAmountPiasters: 400000,
        paymentAmountPiasters: 700000,
        dueDate: '2026-12-30',
        todayIsoDate: '2026-12-02',
      })
    );

    // Completing installment cleanly
    const full = evaluateInstallmentPayment({
      amountPiasters: 1000000,
      paidAmountPiasters: 400000,
      paymentAmountPiasters: 600000,
      lateFeePiasters: 50000,
      dueDate: '2026-11-01',
      todayIsoDate: '2026-12-02',
    });
    assert.equal(full.newRemainingAmount, 0);
    assert.equal(full.newStatus, 'paid');
  });

  it('builds installment schedule with zero rounding remainder drift', () => {
    const schedule = buildInstallmentSchedule({
      totalRemainingPiasters: 1000000,
      count: 3,
      firstDueDate: '2027-01-01',
      intervalMonths: 3,
    });
    assert.equal(schedule.length, 3);
    const total = schedule.reduce((sum, s) => sum + s.amountPiasters, 0);
    assert.equal(total, 1000000);
  });
});
