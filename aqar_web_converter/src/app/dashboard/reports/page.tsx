'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { BarChart3, Download, Printer, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  InternalProperty,
  PropertyUnit,
  DealRecord,
  InstallmentRecord,
  FinancialTransaction,
  FinancialAccount,
  PartnerBalance,
  PartnerProfile,
  FinancialTransactionTypeLabels,
  DealTypeLabels,
  InstallmentStateLabels,
  PropertyAvailabilityLabels,
  RealEstateTypeLabels,
  formatPiasters,
  piastersToEgp,
} from '@/types/domain';
import { subscribeCollection } from '@/services/firestore-service';
import { exportToExcel, exportToPrintablePdf, ExportColumn } from '@/lib/export-utils';

type ReportKey =
  | 'revenues'
  | 'expenses'
  | 'pnl'
  | 'sales'
  | 'rents'
  | 'commissions'
  | 'installments'
  | 'overdue'
  | 'partners'
  | 'properties'
  | 'units'
  | 'cashflow'
  | 'account_ledger';

const REPORT_LIST: Array<{ key: ReportKey; label: string }> = [
  { key: 'revenues', label: 'تقرير الإيرادات' },
  { key: 'expenses', label: 'تقرير المصروفات' },
  { key: 'pnl', label: 'تقرير الأرباح والخسائر' },
  { key: 'sales', label: 'تقرير المبيعات' },
  { key: 'rents', label: 'تقرير الإيجارات' },
  { key: 'commissions', label: 'تقرير العمولات' },
  { key: 'installments', label: 'تقرير الأقساط' },
  { key: 'overdue', label: 'تقرير المتأخرات' },
  { key: 'partners', label: 'تقرير حسابات الشركاء' },
  { key: 'properties', label: 'تقرير العقارات' },
  { key: 'units', label: 'تقرير الوحدات' },
  { key: 'cashflow', label: 'تقرير التدفقات النقدية' },
  { key: 'account_ledger', label: 'تقرير حركة الحساب المالي' },
];

export default function DashboardReportsPage() {
  const [activeReport, setActiveReport] = useState<ReportKey>('revenues');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState('all');
  const [selectedPartnerId, setSelectedPartnerId] = useState('all');
  const [selectedAccountId, setSelectedAccountId] = useState('all');
  const [search, setSearch] = useState('');

  const [properties, setProperties] = useState<InternalProperty[]>([]);
  const [units, setUnits] = useState<PropertyUnit[]>([]);
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [installments, setInstallments] = useState<InstallmentRecord[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [partnerBalances, setPartnerBalances] = useState<PartnerBalance[]>([]);

  useEffect(() => {
    const unsubs = [
      subscribeCollection<InternalProperty>('properties', setProperties, 'createdAt', 'desc'),
      subscribeCollection<PropertyUnit>('units', setUnits, 'createdAt', 'desc'),
      subscribeCollection<DealRecord>('deals', setDeals, 'createdAt', 'desc'),
      subscribeCollection<InstallmentRecord>('installments', setInstallments, 'dueDate', 'asc'),
      subscribeCollection<FinancialTransaction>('financialTransactions', setTransactions, 'occurredAt', 'desc'),
      subscribeCollection<FinancialAccount>('financialAccounts', setAccounts),
      subscribeCollection<PartnerProfile>('partners', setPartners),
      subscribeCollection<PartnerBalance>('partnerBalances', setPartnerBalances),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const reportData = useMemo((): {
    title: string;
    columns: ExportColumn[];
    rows: Record<string, string | number>[];
    summary: Array<{ label: string; value: string }>;
  } => {
    const q = search.trim().toLowerCase();
    const inRange = (d?: string) => {
      if (!d) return true;
      if (dateFrom && d < dateFrom) return false;
      if (dateTo && d > dateTo) return false;
      return true;
    };

    const validTxs = transactions.filter((t) => {
      if (t.status === 'reversed') return false;
      if (!inRange(t.occurredDate)) return false;
      if (selectedPropertyId !== 'all' && t.propertyId !== selectedPropertyId) return false;
      if (selectedPartnerId !== 'all' && t.partnerId !== selectedPartnerId) return false;
      if (selectedAccountId !== 'all' && t.accountId !== selectedAccountId && t.toAccountId !== selectedAccountId) return false;
      if (q && !`${t.txNumber} ${t.description} ${t.payerName} ${t.propertyTitle}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const title = REPORT_LIST.find((r) => r.key === activeReport)?.label || 'التقرير المالي';

    if (activeReport === 'revenues' || activeReport === 'expenses' || activeReport === 'cashflow' || activeReport === 'account_ledger') {
      const list = validTxs.filter((t) => {
        if (activeReport === 'revenues') return t.direction === 'in';
        if (activeReport === 'expenses') return t.direction === 'out';
        return true;
      });
      const totalIn = list.filter((t) => t.direction === 'in').reduce((s, t) => s + t.amountPiasters, 0);
      const totalOut = list.filter((t) => t.direction === 'out').reduce((s, t) => s + t.amountPiasters, 0);

      return {
        title,
        columns: [
          { header: 'رقم الحركة', key: 'txNumber' },
          { header: 'التاريخ', key: 'date' },
          { header: 'النوع', key: 'type' },
          { header: 'الحساب', key: 'account' },
          { header: 'البيان', key: 'desc' },
          { header: 'المبلغ (ج.م)', key: 'amount' },
          { header: 'المسجّل', key: 'actor' },
        ],
        rows: list.map((t) => ({
          txNumber: t.txNumber,
          date: t.occurredDate,
          type: FinancialTransactionTypeLabels[t.type],
          account: t.accountName,
          desc: t.description,
          amount: piastersToEgp(t.amountPiasters),
          actor: t.createdByName,
        })),
        summary: [
          { label: 'عدد الحركات', value: String(list.length) },
          { label: 'إجمالي الداخل', value: formatPiasters(totalIn) },
          { label: 'إجمالي الخارج', value: formatPiasters(totalOut) },
          { label: 'الصافي', value: formatPiasters(totalIn - totalOut) },
        ],
      };
    }

    if (activeReport === 'pnl') {
      const rev = validTxs.filter((t) => t.direction === 'in' && t.type !== 'partner_contribution').reduce((s, t) => s + t.amountPiasters, 0);
      const exp = validTxs.filter((t) => t.direction === 'out' && t.type !== 'partner_withdrawal' && t.type !== 'partner_settlement').reduce((s, t) => s + t.amountPiasters, 0);
      const net = rev - exp;
      return {
        title,
        columns: [
          { header: 'البند', key: 'item' },
          { header: 'القيمة (ج.م)', key: 'amount' },
        ],
        rows: [
          { item: 'إجمالي الإيرادات والتحصيلات والعمولات', amount: piastersToEgp(rev) },
          { item: 'إجمالي المصروفات والتكاليف', amount: piastersToEgp(exp) },
          { item: 'صافي الربح / الخسارة', amount: piastersToEgp(net) },
        ],
        summary: [
          { label: 'الإيرادات', value: formatPiasters(rev) },
          { label: 'المصروفات', value: formatPiasters(exp) },
          { label: 'صافي الربح', value: formatPiasters(net) },
        ],
      };
    }

    if (activeReport === 'sales' || activeReport === 'rents' || activeReport === 'commissions') {
      const list = deals.filter((d) => {
        if (!inRange(d.contractDate)) return false;
        if (selectedPropertyId !== 'all' && d.propertyId !== selectedPropertyId) return false;
        if (activeReport === 'sales') return d.dealType === 'sale' || d.dealType === 'brokerage_sale';
        if (activeReport === 'rents') return d.dealType === 'rent' || d.dealType === 'brokerage_rent';
        return d.commissionAmountPiasters > 0;
      });
      const totalVal = list.reduce((s, d) => s + d.dealValuePiasters, 0);
      const totalComm = list.reduce((s, d) => s + d.commissionAmountPiasters, 0);
      const totalColl = list.reduce((s, d) => s + d.collectedAmountPiasters, 0);
      return {
        title,
        columns: [
          { header: 'رقم الصفقة', key: 'num' },
          { header: 'التاريخ', key: 'date' },
          { header: 'العقار', key: 'prop' },
          { header: 'النوع', key: 'type' },
          { header: 'العميل', key: 'client' },
          { header: 'قيمة الصفقة', key: 'val' },
          { header: 'العمولة', key: 'comm' },
          { header: 'المحصل', key: 'coll' },
        ],
        rows: list.map((d) => ({
          num: d.dealNumber,
          date: d.contractDate,
          prop: d.propertyTitle,
          type: DealTypeLabels[d.dealType],
          client: d.clientName,
          val: piastersToEgp(d.dealValuePiasters),
          comm: piastersToEgp(d.commissionAmountPiasters),
          coll: piastersToEgp(d.collectedAmountPiasters),
        })),
        summary: [
          { label: 'عدد الصفقات', value: String(list.length) },
          { label: 'إجمالي القيمة', value: formatPiasters(totalVal) },
          { label: 'إجمالي العمولات', value: formatPiasters(totalComm) },
          { label: 'إجمالي المحصل', value: formatPiasters(totalColl) },
        ],
      };
    }

    if (activeReport === 'installments' || activeReport === 'overdue') {
      const list = installments.filter((i) => {
        if (!inRange(i.dueDate)) return false;
        if (selectedPropertyId !== 'all' && i.propertyId !== selectedPropertyId) return false;
        if (activeReport === 'overdue') return i.status === 'overdue';
        return true;
      });
      const totalAmt = list.reduce((s, i) => s + i.amountPiasters, 0);
      const totalRem = list.reduce((s, i) => s + i.remainingAmountPiasters, 0);
      return {
        title,
        columns: [
          { header: 'الصفقة', key: 'deal' },
          { header: 'العقار', key: 'prop' },
          { header: 'العميل', key: 'client' },
          { header: 'الاستحقاق', key: 'due' },
          { header: 'قيمة القسط', key: 'amt' },
          { header: 'المدفوع', key: 'paid' },
          { header: 'المتبقي', key: 'rem' },
          { header: 'الحالة', key: 'status' },
        ],
        rows: list.map((i) => ({
          deal: i.dealNumber,
          prop: i.propertyTitle,
          client: i.clientName,
          due: i.dueDate,
          amt: piastersToEgp(i.amountPiasters),
          paid: piastersToEgp(i.paidAmountPiasters),
          rem: piastersToEgp(i.remainingAmountPiasters),
          status: InstallmentStateLabels[i.status],
        })),
        summary: [
          { label: 'عدد الأقساط', value: String(list.length) },
          { label: 'إجمالي الأقساط', value: formatPiasters(totalAmt) },
          { label: 'إجمالي المتبقي', value: formatPiasters(totalRem) },
        ],
      };
    }

    if (activeReport === 'partners') {
      return {
        title,
        columns: [
          { header: 'الشريك', key: 'name' },
          { header: 'المساهمات', key: 'contrib' },
          { header: 'المصروفات المتحملة', key: 'exp' },
          { header: 'السحوبات', key: 'withd' },
          { header: 'الرصيد النهائي', key: 'bal' },
        ],
        rows: partnerBalances.map((b) => ({
          name: b.partnerName,
          contrib: piastersToEgp(b.totalContributionsPiasters),
          exp: piastersToEgp(b.totalExpensesBornePiasters),
          withd: piastersToEgp(b.totalWithdrawalsPiasters),
          bal: piastersToEgp(b.currentBalancePiasters),
        })),
        summary: partnerBalances.map((b) => ({
          label: b.partnerName,
          value: formatPiasters(b.currentBalancePiasters),
        })),
      };
    }

    if (activeReport === 'units') {
      return {
        title,
        columns: [
          { header: 'العقار', key: 'prop' },
          { header: 'رقم الوحدة', key: 'num' },
          { header: 'النوع', key: 'type' },
          { header: 'المساحة', key: 'area' },
          { header: 'السعر', key: 'price' },
          { header: 'الحالة', key: 'status' },
        ],
        rows: units.map((u) => ({
          prop: u.propertyTitle,
          num: u.unitNumber,
          type: RealEstateTypeLabels[u.unitType],
          area: `${u.areaSqm} م²`,
          price: piastersToEgp(u.pricePiasters),
          status: PropertyAvailabilityLabels[u.status],
        })),
        summary: [{ label: 'إجمالي الوحدات', value: String(units.length) }],
      };
    }

    // Properties report
    return {
      title,
      columns: [
        { header: 'الكود', key: 'code' },
        { header: 'اسم العقار', key: 'title' },
        { header: 'النوع', key: 'type' },
        { header: 'المنطقة', key: 'area' },
        { header: 'السعر', key: 'price' },
        { header: 'الحالة', key: 'status' },
      ],
      rows: properties.map((p) => ({
        code: p.code,
        title: p.title,
        type: RealEstateTypeLabels[p.propertyType],
        area: `${p.governorate} - ${p.areaName}`,
        price: piastersToEgp(p.pricePiasters),
        status: PropertyAvailabilityLabels[p.status],
      })),
      summary: [
        { label: 'إجمالي العقارات', value: String(properties.length) },
        {
          label: 'إجمالي القيمة',
          value: formatPiasters(properties.reduce((s, p) => s + p.pricePiasters, 0)),
        },
      ],
    };
  }, [
    activeReport,
    transactions,
    deals,
    installments,
    partnerBalances,
    properties,
    units,
    dateFrom,
    dateTo,
    selectedPropertyId,
    selectedPartnerId,
    selectedAccountId,
    search,
  ]);

  return (
    <AppShell
      title="التقارير المالية والإدارية الشاملة"
      subtitle="13 تقريرًا تفصيليًا قابلًا للبحث والتصفية والطباعة والتصدير إلى PDF وExcel"
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              exportToExcel(`report-${activeReport}`, reportData.title, reportData.columns, reportData.rows)
            }
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
          <button
            onClick={() =>
              exportToPrintablePdf({
                title: reportData.title,
                subtitle: dateFrom || dateTo ? `الفترة: ${dateFrom || '...'} إلى ${dateTo || '...'}` : 'جميع الفترات',
                summaryItems: reportData.summary,
                columns: reportData.columns,
                rows: reportData.rows,
              })
            }
            className="px-3.5 py-2 rounded-xl bg-[#0F1D3A] hover:bg-[#192D56] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>PDF / طباعة</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Report Selector Pills */}
        <div className="flex flex-wrap gap-2">
          {REPORT_LIST.map((r) => (
            <button
              key={r.key}
              onClick={() => setActiveReport(r.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                activeReport === r.key
                  ? 'bg-[#0F1D3A] text-white shadow'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2" title="من تاريخ" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2" title="إلى تاريخ" />
          <select value={selectedPropertyId} onChange={(e) => setSelectedPropertyId(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 font-bold">
            <option value="all">كل العقارات</option>
            {properties.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
          <select value={selectedPartnerId} onChange={(e) => setSelectedPartnerId(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 font-bold">
            <option value="all">كل الشركاء</option>
            {partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={selectedAccountId} onChange={(e) => setSelectedAccountId(e.target.value)} className="border border-slate-200 rounded-xl px-3 py-2 font-bold">
            <option value="all">كل الحسابات</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
            <input placeholder="بحث..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full border border-slate-200 rounded-xl pr-8 pl-3 py-2" />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {reportData.summary.map((item, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-[11px] text-slate-500">{item.label}</div>
              <div className="text-lg font-black text-[#0F1D3A] mt-1">{item.value}</div>
            </div>
          ))}
        </div>

        {/* Report Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2 font-black text-sm text-[#0F1D3A]">
            <BarChart3 className="w-4 h-4 text-[#C5A059]" />
            <span>{reportData.title}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  {reportData.columns.map((c) => (
                    <th key={c.key} className="py-3 px-4">{c.header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reportData.rows.map((row, idx) => (
                  <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                    {reportData.columns.map((c) => (
                      <td key={c.key} className="py-3 px-4 font-medium text-slate-700">
                        {row[c.key] ?? '-'}
                      </td>
                    ))}
                  </tr>
                ))}
                {reportData.rows.length === 0 && (
                  <tr>
                    <td colSpan={reportData.columns.length} className="py-10 text-center text-slate-400">
                      لا توجد بيانات مطابقة للفترة أو الفلاتر المحددة.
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
