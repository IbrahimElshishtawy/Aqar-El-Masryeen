'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, Download, Printer, FileText, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  PartnerProfile,
  PartnerBalance,
  FinancialTransaction,
  FinancialTransactionTypeLabels,
  formatPiasters,
  piastersToEgp,
} from '@/types/domain';
import { subscribeCollection } from '@/services/firestore-service';
import { exportToExcel, exportToPrintablePdf } from '@/lib/export-utils';

export default function PartnerDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#C5A059]" />
        </div>
      }
    >
      <PartnerStatementContent />
    </Suspense>
  );
}

function PartnerStatementContent() {
  const searchParams = useSearchParams();
  const partnerId = searchParams.get('id') || 'partner_1';

  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [balances, setBalances] = useState<PartnerBalance[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);

  useEffect(() => {
    const unsubs = [
      subscribeCollection<PartnerProfile>('partners', setPartners),
      subscribeCollection<PartnerBalance>('partnerBalances', setBalances),
      subscribeCollection<FinancialTransaction>('financialTransactions', setTransactions, 'occurredAt', 'asc'),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const partner = partners.find((p) => p.id === partnerId);
  const balance = balances.find((b) => b.partnerId === partnerId);
  const partnerName = partner?.name || (partnerId === 'partner_1' ? 'الشريك الأول' : 'الشريك الثاني');

  const statementRows = useMemo(() => {
    const partnerTxs = transactions.filter(
      (t) => t.partnerId === partnerId && t.status !== 'reversed'
    );
    return partnerTxs.reduce<
      Array<{
        tx: FinancialTransaction;
        debit: number;
        credit: number;
        runningBalance: number;
      }>
    >((acc, tx) => {
      const isCredit = [
        'partner_contribution',
        'expense',
        'supplier_payment',
        'property_purchase_payment',
        'receivable_booking',
      ].includes(tx.type);
      const isDebit = ['partner_withdrawal', 'partner_settlement', 'debt_booking'].includes(tx.type);
      const credit = isCredit ? tx.amountPiasters : 0;
      const debit = isDebit ? tx.amountPiasters : 0;
      const prevRunning = acc.length > 0 ? acc[acc.length - 1].runningBalance : 0;
      const computedRunning = prevRunning + credit - debit;

      acc.push({
        tx,
        debit,
        credit,
        runningBalance: tx.partnerBalanceAfterPiasters ?? computedRunning,
      });
      return acc;
    }, []);
  }, [transactions, partnerId]);

  const handleExportExcel = () => {
    exportToExcel(
      `statement-${partnerId}`,
      partnerName,
      [
        { header: 'التاريخ', key: 'date' },
        { header: 'رقم الحركة', key: 'txNumber' },
        { header: 'النوع', key: 'type' },
        { header: 'البيان', key: 'description' },
        { header: 'مدين (ج.م)', key: 'debit' },
        { header: 'دائن (ج.م)', key: 'credit' },
        { header: 'الرصيد بعد الحركة (ج.م)', key: 'balance' },
        { header: 'العقار / الصفقة', key: 'entity' },
      ],
      statementRows.map((r) => ({
        date: r.tx.occurredDate,
        txNumber: r.tx.txNumber,
        type: FinancialTransactionTypeLabels[r.tx.type],
        description: r.tx.description,
        debit: piastersToEgp(r.debit),
        credit: piastersToEgp(r.credit),
        balance: piastersToEgp(r.runningBalance),
        entity: r.tx.propertyTitle || r.tx.dealNumber || '-',
      }))
    );
  };

  const handleExportPdf = () => {
    exportToPrintablePdf({
      title: `كشف حساب الشريك: ${partnerName}`,
      subtitle: `نسبة الشراكة: ${partner?.defaultSharePercent ?? 50}%`,
      summaryItems: [
        { label: 'إجمالي المساهمات', value: formatPiasters(balance?.totalContributionsPiasters || 0) },
        { label: 'المصروفات التي تحملها', value: formatPiasters(balance?.totalExpensesBornePiasters || 0) },
        { label: 'إجمالي السحوبات', value: formatPiasters(balance?.totalWithdrawalsPiasters || 0) },
        { label: 'الرصيد النهائي', value: formatPiasters(balance?.currentBalancePiasters || 0) },
      ],
      columns: [
        { header: 'التاريخ', key: 'date' },
        { header: 'رقم الحركة', key: 'txNumber' },
        { header: 'البيان', key: 'description' },
        { header: 'مدين', key: 'debit' },
        { header: 'دائن', key: 'credit' },
        { header: 'الرصيد بعد الحركة', key: 'balance' },
        { header: 'العقار / الصفقة', key: 'entity' },
      ],
      rows: statementRows.map((r) => ({
        date: r.tx.occurredDate,
        txNumber: r.tx.txNumber,
        description: r.tx.description,
        debit: r.debit ? formatPiasters(r.debit) : '-',
        credit: r.credit ? formatPiasters(r.credit) : '-',
        balance: formatPiasters(r.runningBalance),
        entity: r.tx.propertyTitle || r.tx.dealNumber || '-',
      })),
    });
  };

  return (
    <AppShell
      title={`كشف حساب: ${partnerName}`}
      subtitle="تفاصيل المساهمات والمصروفات والسحوبات والأرباح والرصيد النهائي"
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير Excel</span>
          </button>
          <button
            onClick={handleExportPdf}
            className="px-3.5 py-2 rounded-xl bg-[#0F1D3A] hover:bg-[#192D56] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>تصدير PDF / طباعة</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        <Link href="/dashboard/partners" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0F1D3A]">
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى حسابات الشريكين</span>
        </Link>

        {/* Full 10-Metric Partner Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
          {[
            { label: 'إجمالي المساهمات', val: balance?.totalContributionsPiasters || 0 },
            { label: 'إجمالي ما دفعه للشركة', val: balance?.totalPaidForCompanyPiasters || 0 },
            { label: 'المصروفات التي تحملها', val: balance?.totalExpensesBornePiasters || 0 },
            { label: 'إجمالي ما استلمه', val: balance?.totalReceivedPiasters || 0 },
            { label: 'إجمالي السحوبات', val: balance?.totalWithdrawalsPiasters || 0 },
            { label: 'إجمالي الأرباح المستحقة', val: balance?.totalProfitSharePiasters || 0 },
            { label: 'إجمالي الخسائر', val: balance?.totalLossSharePiasters || 0 },
            { label: 'إجمالي المديونيات عليه', val: balance?.totalDebtsPiasters || 0 },
            { label: 'إجمالي المستحقات له', val: balance?.totalReceivablesPiasters || 0 },
            { label: 'الرصيد النهائي', val: balance?.currentBalancePiasters || 0, highlight: true },
          ].map((item, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border ${
                item.highlight ? 'bg-[#0F1D3A] text-white border-[#C5A059]' : 'bg-white border-slate-200'
              }`}
            >
              <div className={`text-[11px] ${item.highlight ? 'text-[#C5A059]' : 'text-slate-500'}`}>
                {item.label}
              </div>
              <div className="text-base font-black mt-1">{formatPiasters(item.val)}</div>
            </div>
          ))}
        </div>

        {/* Detailed Statement Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-3.5 px-3">التاريخ</th>
                  <th className="py-3.5 px-3">رقم الحركة</th>
                  <th className="py-3.5 px-3">البيان</th>
                  <th className="py-3.5 px-3">مدين</th>
                  <th className="py-3.5 px-3">دائن</th>
                  <th className="py-3.5 px-3">الرصيد بعد الحركة</th>
                  <th className="py-3.5 px-3">العقار / الصفقة</th>
                  <th className="py-3.5 px-3">المستندات</th>
                </tr>
              </thead>
              <tbody>
                {statementRows.map((row) => (
                  <tr key={row.tx.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-3 text-slate-600">{row.tx.occurredDate}</td>
                    <td className="py-3 px-3 font-mono font-bold text-[#0F1D3A]">{row.tx.txNumber}</td>
                    <td className="py-3 px-3">
                      <div className="font-bold">{row.tx.description}</div>
                      <div className="text-[10px] text-slate-500">{FinancialTransactionTypeLabels[row.tx.type]}</div>
                    </td>
                    <td className="py-3 px-3 font-bold text-rose-700">{row.debit ? formatPiasters(row.debit) : '-'}</td>
                    <td className="py-3 px-3 font-bold text-emerald-700">{row.credit ? formatPiasters(row.credit) : '-'}</td>
                    <td className="py-3 px-3 font-black text-[#0F1D3A]">{formatPiasters(row.runningBalance)}</td>
                    <td className="py-3 px-3 text-slate-600">{row.tx.propertyTitle || row.tx.dealNumber || '-'}</td>
                    <td className="py-3 px-3">
                      {row.tx.receiptUrl ? (
                        <a href={row.tx.receiptUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#C5A059] font-bold hover:underline">
                          <FileText className="w-3.5 h-3.5" /> إيصال
                        </a>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                ))}
                {statementRows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      لا توجد حركات مالية مسجلة لهذا الشريك حتى الآن.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
