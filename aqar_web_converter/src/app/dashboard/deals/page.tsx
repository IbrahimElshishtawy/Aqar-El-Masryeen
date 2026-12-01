'use client';

import React, { useEffect, useState } from 'react';
import { Briefcase, Plus, X, Loader2, Users } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/hooks/useAuth';
import {
  DealRecord,
  DealType,
  DealTypeLabels,
  DealStatusLabels,
  InternalProperty,
  FinancialAccount,
  PartnerProfile,
  ClientRecord,
  ProfitSplitMethod,
  PaymentMethodType,
  PaymentMethodLabels,
  formatPiasters,
  egpToPiasters,
} from '@/types/domain';
import {
  subscribeCollection,
  callCreateDeal,
  saveClientRecord,
} from '@/services/firestore-service';

export default function DashboardDealsPage() {
  const { profile } = useAuth();
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [properties, setProperties] = useState<InternalProperty[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Deal form
  const [propertyId, setPropertyId] = useState('');
  const [dealType, setDealType] = useState<DealType>('sale');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [dealValueEgp, setDealValueEgp] = useState('');
  const [downPaymentEgp, setDownPaymentEgp] = useState('0');
  const [commissionPct, setCommissionPct] = useState('2.5');
  const [profitSplitMethod, setProfitSplitMethod] = useState<ProfitSplitMethod>('partnership_ratio');
  const [partner1Percent, setPartner1Percent] = useState('50');
  const [partner2Percent, setPartner2Percent] = useState('50');
  const [accountId, setAccountId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('cash');
  const [contractDate, setContractDate] = useState(new Date().toISOString().slice(0, 10));
  const [enableInstallments, setEnableInstallments] = useState(false);
  const [installmentCount, setInstallmentCount] = useState('12');
  const [intervalMonths, setIntervalMonths] = useState('1');
  const [firstDueDate, setFirstDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const unsubs = [
      subscribeCollection<DealRecord>('deals', setDeals, 'createdAt', 'desc'),
      subscribeCollection<InternalProperty>('properties', setProperties, 'createdAt', 'desc'),
      subscribeCollection<FinancialAccount>('financialAccounts', setAccounts),
      subscribeCollection<PartnerProfile>('partners', setPartners),
      subscribeCollection<ClientRecord>('clients', setClients, 'createdAt', 'desc'),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const handleMethodChange = (method: ProfitSplitMethod) => {
    setProfitSplitMethod(method);
    if (method === 'partnership_ratio') {
      const p1 = partners.find((p) => p.id === 'partner_1')?.defaultSharePercent ?? 50;
      setPartner1Percent(String(p1));
      setPartner2Percent(String(100 - p1));
    } else if (method === 'property_ownership') {
      const prop = properties.find((p) => p.id === propertyId);
      if (prop) {
        setPartner1Percent(String(prop.partner1OwnershipPercent ?? 50));
        setPartner2Percent(String(prop.partner2OwnershipPercent ?? 50));
      }
    }
  };

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId || !profile) return;
    setSubmitting(true);
    try {
      const dealValuePiasters = egpToPiasters(Number(dealValueEgp));
      const downPaymentPiasters = egpToPiasters(Number(downPaymentEgp || 0));
      const commPct = Number(commissionPct || 0);
      const commissionAmountPiasters = Math.round((dealValuePiasters * commPct) / 100);

      // Save client in clients directory
      const clientId = await saveClientRecord({
        name: clientName,
        phone: clientPhone,
        clientType: dealType.includes('rent') ? 'tenant' : 'buyer',
        createdBy: profile.uid,
      });

      await callCreateDeal({
        propertyId,
        dealType,
        clientId,
        clientName,
        clientPhone,
        dealValuePiasters,
        downPaymentPiasters,
        commissionPercent: commPct,
        commissionAmountPiasters,
        profitSplitMethod,
        partner1SharePercent: Number(partner1Percent),
        partner2SharePercent: Number(partner2Percent),
        accountId: downPaymentPiasters > 0 ? accountId || accounts[0]?.id : undefined,
        paymentMethod,
        contractDate,
        notes,
        installmentPlan: enableInstallments
          ? {
              count: Number(installmentCount),
              intervalMonths: Number(intervalMonths),
              firstDueDate,
            }
          : undefined,
      });

      setShowModal(false);
      setClientName('');
      setClientPhone('');
      setDealValueEgp('');
      setDownPaymentEgp('0');
      setNotes('');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'تعذر إنشاء الصفقة');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="إدارة الصفقات والعملاء"
      subtitle="تسجيل صفقات البيع والتأجير والوساطة وتحديد اتفاق توزيع الأرباح وجدول الأقساط"
      actions={
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 rounded-xl bg-[#0F1D3A] hover:bg-[#192D56] text-white text-xs font-black inline-flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4 text-[#C5A059]" />
          <span>تسجيل صفقة جديدة</span>
        </button>
      }
    >
      <div className="space-y-6">
        {/* Deals Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-3.5 px-4">رقم الصفقة</th>
                  <th className="py-3.5 px-3">العقار والنوع</th>
                  <th className="py-3.5 px-3">العميل</th>
                  <th className="py-3.5 px-3">قيمة الصفقة</th>
                  <th className="py-3.5 px-3">المحصل / المتبقي</th>
                  <th className="py-3.5 px-3">العمولة</th>
                  <th className="py-3.5 px-3">توزيع الأرباح</th>
                  <th className="py-3.5 px-3">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {deals.map((deal) => (
                  <tr key={deal.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-mono font-black text-[#0F1D3A]">{deal.dealNumber}</td>
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-[#0F1D3A]">{deal.propertyTitle}</div>
                      <div className="text-[11px] text-slate-500">{DealTypeLabels[deal.dealType]}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-bold">{deal.clientName}</div>
                      <div className="text-[11px] text-slate-500">{deal.clientPhone}</div>
                    </td>
                    <td className="py-3.5 px-3 font-black">{formatPiasters(deal.dealValuePiasters)}</td>
                    <td className="py-3.5 px-3">
                      <div className="text-emerald-700 font-bold">محصل: {formatPiasters(deal.collectedAmountPiasters)}</div>
                      <div className="text-rose-700 font-bold">متبقي: {formatPiasters(deal.remainingAmountPiasters)}</div>
                    </td>
                    <td className="py-3.5 px-3 font-bold text-[#9A7830]">
                      {formatPiasters(deal.commissionAmountPiasters)} ({deal.commissionPercent}%)
                    </td>
                    <td className="py-3.5 px-3 text-[11px]">
                      <div>ش1 ({deal.partner1SharePercent}%): {formatPiasters(deal.partner1ProfitPiasters)}</div>
                      <div>ش2 ({deal.partner2SharePercent}%): {formatPiasters(deal.partner2ProfitPiasters)}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 font-bold">
                        {DealStatusLabels[deal.status]}
                      </span>
                    </td>
                  </tr>
                ))}
                {deals.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <Briefcase className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      لا توجد صفقات مسجلة حتى الآن.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Clients Summary */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6">
          <h2 className="text-sm font-black text-[#0F1D3A] mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#C5A059]" />
            <span>سجل العملاء ({clients.length})</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {clients.slice(0, 9).map((c) => (
              <div key={c.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs">
                <div className="font-black text-[#0F1D3A]">{c.name}</div>
                <div className="text-slate-500 mt-0.5">{c.phone}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Create Deal Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
              <h2 className="text-lg font-black text-[#0F1D3A]">تسجيل صفقة عقارية جديدة</h2>
              <button onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDeal} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">العقار *</label>
                  <select required value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    <option value="">اختر العقار...</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">نوع الصفقة</label>
                  <select value={dealType} onChange={(e) => setDealType(e.target.value as DealType)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    {Object.entries(DealTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">اسم العميل *</label>
                  <input required value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">هاتف العميل *</label>
                  <input required value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">تاريخ التعاقد</label>
                  <input type="date" value={contractDate} onChange={(e) => setContractDate(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">قيمة الصفقة (ج.م) *</label>
                  <input type="number" required min="1" value={dealValueEgp} onChange={(e) => setDealValueEgp(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">الدفعة المقدمة (ج.م)</label>
                  <input type="number" min="0" value={downPaymentEgp} onChange={(e) => setDownPaymentEgp(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">نسبة العمولة (%)</label>
                  <input type="number" step="0.1" min="0" value={commissionPct} onChange={(e) => setCommissionPct(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>

              {Number(downPaymentEgp) > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                  <div>
                    <label className="block font-bold mb-1">الحساب المستلم للدفعة المقدمة</label>
                    <select required value={accountId} onChange={(e) => setAccountId(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white font-bold">
                      <option value="">اختر الحساب المالي...</option>
                      {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">طريقة الدفع</label>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white font-bold">
                      {Object.entries(PaymentMethodLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {/* Profit Split Agreement */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">طريقة توزيع الأرباح</label>
                  <select value={profitSplitMethod} onChange={(e) => handleMethodChange(e.target.value as ProfitSplitMethod)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white font-bold">
                    <option value="partnership_ratio">حسب نسبة الشراكة العامة</option>
                    <option value="property_ownership">حسب نسبة ملكية العقار</option>
                    <option value="custom_deal">اتفاق خاص لهذه الصفقة</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">نصيب الشريك الأول (%)</label>
                  <input type="number" min="0" max="100" value={partner1Percent} onChange={(e) => { setPartner1Percent(e.target.value); setPartner2Percent(String(100 - Number(e.target.value || 0))); }} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white" />
                </div>
                <div>
                  <label className="block font-bold mb-1">نصيب الشريك الثاني (%)</label>
                  <input type="number" min="0" max="100" value={partner2Percent} onChange={(e) => setPartner2Percent(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white" />
                </div>
              </div>

              {/* Optional Installment Schedule */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <label className="inline-flex items-center gap-2 font-black cursor-pointer">
                  <input type="checkbox" checked={enableInstallments} onChange={(e) => setEnableInstallments(e.target.checked)} />
                  <span>إنشاء جدول أقساط تلقائي للمبلغ المتبقي</span>
                </label>
                {enableInstallments && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-bold mb-1">عدد الأقساط</label>
                      <input type="number" min="1" max="240" value={installmentCount} onChange={(e) => setInstallmentCount(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">الدورية (بالأشهر)</label>
                      <input type="number" min="1" max="12" value={intervalMonths} onChange={(e) => setIntervalMonths(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white" />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">تاريخ أول قسط</label>
                      <input type="date" value={firstDueDate} onChange={(e) => setFirstDueDate(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2 bg-white" />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold mb-1">ملاحظات الصفقة</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2" />
              </div>

              <div className="pt-4 border-t border-slate-200 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl bg-slate-100 font-bold">إلغاء</button>
                <button type="submit" disabled={submitting} className="px-6 py-2.5 rounded-xl bg-[#C5A059] text-[#081020] font-black inline-flex items-center gap-2">
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>اعتماد وتسجيل الصفقة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
