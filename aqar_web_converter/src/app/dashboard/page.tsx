'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Building2,
  TrendingUp,
  TrendingDown,
  Wallet,
  Users,
  Calendar,
  AlertTriangle,
  ArrowLeftRight,
  Briefcase,
  Filter,
  Plus,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  InternalProperty,
  DealRecord,
  InstallmentRecord,
  FinancialTransaction,
  FinancialAccount,
  PartnerBalance,
  PartnerProfile,
  FinancialTransactionTypeLabels,
  formatPiasters,
} from '@/types/domain';
import { subscribeCollection } from '@/services/firestore-service';

export default function DashboardPage() {
  const [properties, setProperties] = useState<InternalProperty[]>([]);
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [installments, setInstallments] = useState<InstallmentRecord[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [partnerBalances, setPartnerBalances] = useState<PartnerBalance[]>([]);

  // Filters
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [filterPropertyId, setFilterPropertyId] = useState('all');
  const [filterPartnerId, setFilterPartnerId] = useState('all');
  const [filterTxType, setFilterTxType] = useState('all');

  useEffect(() => {
    const unsubs = [
      subscribeCollection<InternalProperty>('properties', setProperties, 'createdAt', 'desc'),
      subscribeCollection<DealRecord>('deals', setDeals, 'createdAt', 'desc'),
      subscribeCollection<InstallmentRecord>('installments', setInstallments, 'dueDate', 'asc'),
      subscribeCollection<FinancialTransaction>('financialTransactions', setTransactions, 'occurredAt', 'desc'),
      subscribeCollection<FinancialAccount>('financialAccounts', setAccounts),
      subscribeCollection<PartnerProfile>('partners', setPartners),
      subscribeCollection<PartnerBalance>('partnerBalances', setPartnerBalances),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const filteredTx = useMemo(() => {
    return transactions.filter((tx) => {
      if (tx.status === 'reversed') return false;
      if (dateFrom && tx.occurredDate < dateFrom) return false;
      if (dateTo && tx.occurredDate > dateTo) return false;
      if (filterPropertyId !== 'all' && tx.propertyId !== filterPropertyId) return false;
      if (filterPartnerId !== 'all' && tx.partnerId !== filterPartnerId) return false;
      if (filterTxType !== 'all' && tx.type !== filterTxType) return false;
      return true;
    });
  }, [transactions, dateFrom, dateTo, filterPropertyId, filterPartnerId, filterTxType]);

  const metrics = useMemo(() => {
    const totalPropertiesValue = properties.reduce((s, p) => s + (p.pricePiasters || 0), 0);
    const availableCount = properties.filter((p) => p.status === 'available').length;
    const soldCount = properties.filter((p) => p.status === 'sold').length;
    const rentedCount = properties.filter((p) => p.status === 'rented').length;

    const totalSales = deals
      .filter((d) => d.status !== 'cancelled' && (d.dealType === 'sale' || d.dealType === 'brokerage_sale'))
      .reduce((s, d) => s + (d.dealValuePiasters || 0), 0);
    const totalRents = deals
      .filter((d) => d.status !== 'cancelled' && (d.dealType === 'rent' || d.dealType === 'brokerage_rent'))
      .reduce((s, d) => s + (d.dealValuePiasters || 0), 0);
    const totalCommissions = deals
      .filter((d) => d.status !== 'cancelled')
      .reduce((s, d) => s + (d.commissionAmountPiasters || 0), 0);
    const totalCollectedDeals = deals
      .filter((d) => d.status !== 'cancelled')
      .reduce((s, d) => s + (d.collectedAmountPiasters || 0), 0);
    const totalRemainingDeals = deals
      .filter((d) => d.status !== 'cancelled')
      .reduce((s, d) => s + (d.remainingAmountPiasters || 0), 0);

    const totalRevenues = filteredTx
      .filter((t) =>
        ['revenue', 'client_collection', 'real_estate_commission', 'property_sale_payment', 'rent_collection'].includes(
          t.type
        )
      )
      .reduce((s, t) => s + (t.amountPiasters || 0), 0);

    const totalExpenses = filteredTx
      .filter((t) => ['expense', 'supplier_payment', 'property_purchase_payment', 'refund'].includes(t.type))
      .reduce((s, t) => s + (t.amountPiasters || 0), 0);

    const netProfit = totalRevenues - totalExpenses;

    const p1 = partners.find((p) => p.id === 'partner_1') || partners[0];
    const p2 = partners.find((p) => p.id === 'partner_2') || partners[1];
    const p1Percent = p1?.defaultSharePercent ?? 50;
    const p2Percent = p2?.defaultSharePercent ?? 50;
    const partner1ProfitShare = Math.round((netProfit * p1Percent) / 100);
    const partner2ProfitShare = netProfit - partner1ProfitShare;

    const p1Bal = partnerBalances.find((b) => b.partnerId === (p1?.id || 'partner_1'));
    const p2Bal = partnerBalances.find((b) => b.partnerId === (p2?.id || 'partner_2'));

    const dueInstallments = installments.filter((i) => i.status === 'due' || i.status === 'partially_paid');
    const overdueInstallments = installments.filter((i) => i.status === 'overdue');
    const totalCashInAccounts = accounts.reduce((s, a) => s + (a.balancePiasters || 0), 0);

    return {
      totalPropertiesValue,
      availableCount,
      soldCount,
      rentedCount,
      totalSales,
      totalRents,
      totalCommissions,
      totalCollected: Math.max(totalCollectedDeals, totalRevenues),
      totalRemainingDeals,
      totalExpenses,
      netProfit,
      p1Name: p1?.name || 'الشريك الأول',
      p2Name: p2?.name || 'الشريك الثاني',
      p1Percent,
      p2Percent,
      partner1ProfitShare,
      partner2ProfitShare,
      p1Bal,
      p2Bal,
      dueInstallmentsCount: dueInstallments.length,
      dueInstallmentsAmount: dueInstallments.reduce((s, i) => s + (i.remainingAmountPiasters || 0), 0),
      overdueInstallmentsCount: overdueInstallments.length,
      overdueInstallmentsAmount: overdueInstallments.reduce((s, i) => s + (i.remainingAmountPiasters || 0), 0),
      totalCashInAccounts,
    };
  }, [properties, deals, installments, filteredTx, partners, partnerBalances, accounts]);

  return (
    <AppShell
      title="لوحة التحكم الرئيسية"
      subtitle="مؤشرات مالية وعقارية فورية مرتبطة مباشرة بقاعدة البيانات"
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/transactions"
            className="px-3.5 py-2 rounded-xl bg-[#0F1D3A] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#192D56] transition"
          >
            <Plus className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>حركة مالية جديدة</span>
          </Link>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Filters Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-black text-[#0F1D3A]">
            <Filter className="w-4 h-4 text-[#C5A059]" />
            <span>تصفية:</span>
          </div>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs"
            title="من تاريخ"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs"
            title="إلى تاريخ"
          />
          <select
            value={filterPropertyId}
            onChange={(e) => setFilterPropertyId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold"
          >
            <option value="all">جميع العقارات</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
          <select
            value={filterPartnerId}
            onChange={(e) => setFilterPartnerId(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold"
          >
            <option value="all">جميع الشركاء</option>
            {partners.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select
            value={filterTxType}
            onChange={(e) => setFilterTxType(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold"
          >
            <option value="all">كل أنواع الحركات</option>
            {Object.entries(FinancialTransactionTypeLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* Row 1: Core Financial KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="إجمالي قيمة العقارات المسجلة"
            value={formatPiasters(metrics.totalPropertiesValue)}
            sub={`متاح: ${metrics.availableCount} | مباع: ${metrics.soldCount} | مؤجر: ${metrics.rentedCount}`}
            icon={Building2}
            tone="navy"
          />
          <KpiCard
            title="إجمالي المبيعات والإيجارات"
            value={formatPiasters(metrics.totalSales + metrics.totalRents)}
            sub={`مبيعات: ${formatPiasters(metrics.totalSales)} | إيجارات: ${formatPiasters(metrics.totalRents)}`}
            icon={Briefcase}
            tone="gold"
          />
          <KpiCard
            title="إجمالي المبالغ المحصلة"
            value={formatPiasters(metrics.totalCollected)}
            sub={`المتبقي للتحصيل: ${formatPiasters(metrics.totalRemainingDeals)}`}
            icon={TrendingUp}
            tone="emerald"
          />
          <KpiCard
            title="إجمالي المصروفات"
            value={formatPiasters(metrics.totalExpenses)}
            sub={`إجمالي العمولات المستحقة: ${formatPiasters(metrics.totalCommissions)}`}
            icon={TrendingDown}
            tone="rose"
          />
        </div>

        {/* Row 2: Profit, Cash & Installments */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            title="صافي الأرباح (حسب الفلتر)"
            value={formatPiasters(metrics.netProfit)}
            sub={`السيولة الحالية بالحسابات: ${formatPiasters(metrics.totalCashInAccounts)}`}
            icon={Wallet}
            tone={metrics.netProfit >= 0 ? 'emerald' : 'rose'}
          />
          <KpiCard
            title={`نصيب ${metrics.p1Name} (${metrics.p1Percent}%)`}
            value={formatPiasters(metrics.partner1ProfitShare)}
            sub={`الرصيد: ${formatPiasters(metrics.p1Bal?.currentBalancePiasters || 0)}`}
            icon={Users}
            tone="navy"
          />
          <KpiCard
            title={`نصيب ${metrics.p2Name} (${metrics.p2Percent}%)`}
            value={formatPiasters(metrics.partner2ProfitShare)}
            sub={`الرصيد: ${formatPiasters(metrics.p2Bal?.currentBalancePiasters || 0)}`}
            icon={Users}
            tone="navy"
          />
          <KpiCard
            title="الأقساط المستحقة والمتأخرة"
            value={`${metrics.dueInstallmentsCount + metrics.overdueInstallmentsCount} قسط`}
            sub={`متأخر: ${metrics.overdueInstallmentsCount} (${formatPiasters(metrics.overdueInstallmentsAmount)})`}
            icon={metrics.overdueInstallmentsCount > 0 ? AlertTriangle : Calendar}
            tone={metrics.overdueInstallmentsCount > 0 ? 'rose' : 'gold'}
          />
        </div>

        {/* Row 3: Partners Financial Snapshot */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { name: metrics.p1Name, id: 'partner_1', bal: metrics.p1Bal, share: metrics.p1Percent },
            { name: metrics.p2Name, id: 'partner_2', bal: metrics.p2Bal, share: metrics.p2Percent },
          ].map((partner) => {
            const current = partner.bal?.currentBalancePiasters || 0;
            return (
              <div key={partner.id} className="bg-white rounded-3xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-black text-[#0F1D3A]">{partner.name}</h3>
                    <p className="text-xs text-slate-500">نسبة الشراكة الافتراضية: {partner.share}%</p>
                  </div>
                  <Link
                    href={`/dashboard/partners/detail?id=${partner.id}`}
                    className="text-xs font-bold text-[#C5A059] hover:underline"
                  >
                    كشف الحساب التفصيلي ←
                  </Link>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-2xl bg-slate-50">
                    <div className="text-[11px] text-slate-500">الرصيد الحالي</div>
                    <div className={`text-sm font-black mt-1 ${current >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                      {formatPiasters(current)}
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-50/70">
                    <div className="text-[11px] text-emerald-700">المستحقات له</div>
                    <div className="text-sm font-black text-emerald-800 mt-1">
                      {formatPiasters(current > 0 ? current : partner.bal?.totalReceivablesPiasters || 0)}
                    </div>
                  </div>
                  <div className="p-3 rounded-2xl bg-rose-50/70">
                    <div className="text-[11px] text-rose-700">المستحق عليه</div>
                    <div className="text-sm font-black text-rose-800 mt-1">
                      {formatPiasters(current < 0 ? Math.abs(current) : partner.bal?.totalDebtsPiasters || 0)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Row 4: Recent Financial Transactions */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-black text-[#0F1D3A] flex items-center gap-2">
              <ArrowLeftRight className="w-4 h-4 text-[#C5A059]" />
              <span>آخر الحركات المالية المسجلة</span>
            </h2>
            <Link href="/dashboard/transactions" className="text-xs font-bold text-[#C5A059] hover:underline">
              عرض دفتر الحركات بالكامل
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-2">رقم الحركة</th>
                  <th className="py-3 px-2">التاريخ</th>
                  <th className="py-3 px-2">النوع</th>
                  <th className="py-3 px-2">البيان</th>
                  <th className="py-3 px-2">الحساب</th>
                  <th className="py-3 px-2">المبلغ</th>
                  <th className="py-3 px-2">المسجّل</th>
                </tr>
              </thead>
              <tbody>
                {filteredTx.slice(0, 10).map((tx) => (
                  <tr key={tx.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 px-2 font-mono font-bold text-[#0F1D3A]">{tx.txNumber}</td>
                    <td className="py-3 px-2 text-slate-600">{tx.occurredDate}</td>
                    <td className="py-3 px-2 font-bold">{FinancialTransactionTypeLabels[tx.type]}</td>
                    <td className="py-3 px-2 text-slate-700 max-w-xs truncate">{tx.description}</td>
                    <td className="py-3 px-2 text-slate-600">{tx.accountName}</td>
                    <td
                      className={`py-3 px-2 font-black ${
                        tx.direction === 'in'
                          ? 'text-emerald-700'
                          : tx.direction === 'out'
                          ? 'text-rose-700'
                          : 'text-indigo-700'
                      }`}
                    >
                      {tx.direction === 'in' ? '+' : tx.direction === 'out' ? '-' : '⇄'}{' '}
                      {formatPiasters(tx.amountPiasters)}
                    </td>
                    <td className="py-3 px-2 text-slate-500">{tx.createdByName}</td>
                  </tr>
                ))}
                {filteredTx.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      لا توجد حركات مالية مسجلة مطابقة للفلتر الحالي.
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

function KpiCard({
  title,
  value,
  sub,
  icon: Icon,
  tone,
}: {
  title: string;
  value: string;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: 'navy' | 'gold' | 'emerald' | 'rose';
}) {
  const iconCls = {
    navy: 'bg-[#0F1D3A] text-[#C5A059]',
    gold: 'bg-[#F7F1E3] text-[#9A7830]',
    emerald: 'bg-emerald-50 text-emerald-700',
    rose: 'bg-rose-50 text-rose-700',
  }[tone];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className="text-xs font-bold text-slate-500">{title}</span>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconCls}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-xl font-black text-[#0F1D3A]">{value}</div>
      <div className="text-[11px] text-slate-500 mt-1.5">{sub}</div>
    </div>
  );
}
