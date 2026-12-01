'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Calendar, CheckCircle2, AlertTriangle, CreditCard, X, Upload, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/hooks/useAuth';
import {
  InstallmentRecord,
  InstallmentState,
  InstallmentStateLabels,
  FinancialAccount,
  PaymentMethodType,
  PaymentMethodLabels,
  formatPiasters,
  egpToPiasters,
  piastersToEgp,
} from '@/types/domain';
import {
  subscribeCollection,
  callRecordInstallmentPayment,
  uploadPrivateReceipt,
} from '@/services/firestore-service';

const STATUS_BADGE: Record<InstallmentState, string> = {
  not_due: 'bg-slate-100 text-slate-700',
  due: 'bg-amber-100 text-amber-800',
  partially_paid: 'bg-sky-100 text-sky-800',
  paid: 'bg-emerald-100 text-emerald-800',
  overdue: 'bg-rose-100 text-rose-800',
  cancelled: 'bg-slate-200 text-slate-500 line-through',
};

export default function DashboardInstallmentsPage() {
  const { profile } = useAuth();
  const [installments, setInstallments] = useState<InstallmentRecord[]>([]);
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [statusFilter, setStatusFilter] = useState<InstallmentState | 'all'>('all');

  // Payment Modal
  const [payingInst, setPayingInst] = useState<InstallmentRecord | null>(null);
  const [amountEgp, setAmountEgp] = useState('');
  const [lateFeeEgp, setLateFeeEgp] = useState('0');
  const [accountId, setAccountId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('cash');
  const [payerName, setPayerName] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const u1 = subscribeCollection<InstallmentRecord>('installments', setInstallments, 'dueDate', 'asc');
    const u2 = subscribeCollection<FinancialAccount>('financialAccounts', setAccounts);
    return () => {
      u1();
      u2();
    };
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return installments;
    return installments.filter((i) => i.status === statusFilter);
  }, [installments, statusFilter]);

  const openPayModal = (inst: InstallmentRecord) => {
    setPayingInst(inst);
    setAmountEgp(String(piastersToEgp(inst.remainingAmountPiasters)));
    setLateFeeEgp('0');
    setAccountId(accounts[0]?.id || '');
    setPayerName(inst.clientName);
    setReceiptUrl('');
    setNotes('');
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !payingInst) return;
    try {
      const url = await uploadPrivateReceipt(payingInst.id, file);
      setReceiptUrl(url);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'فشل رفع الإيصال');
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInst || !profile) return;
    setSubmitting(true);
    try {
      await callRecordInstallmentPayment({
        installmentId: payingInst.id,
        amountPiasters: egpToPiasters(Number(amountEgp)),
        lateFeePiasters: egpToPiasters(Number(lateFeeEgp || 0)),
        accountId,
        paymentMethod,
        payerName,
        receiverName: profile.fullName,
        receiptUrl,
        notes,
      });
      setPayingInst(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'تعذر تسجيل الدفعة');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      title="نظام الأقساط والتحصيلات"
      subtitle="متابعة جداول الأقساط، الدفع الجزئي والكامل، الغرامات، والإيصالات الموثقة"
    >
      <div className="space-y-5">
        {/* Status Filters */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'overdue', 'due', 'partially_paid', 'not_due', 'paid', 'cancelled'] as const).map(
            (st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  statusFilter === st
                    ? 'bg-[#0F1D3A] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {st === 'all' ? `الكل (${installments.length})` : InstallmentStateLabels[st]}
              </button>
            )
          )}
        </div>

        {/* Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-right">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-3.5 px-4">الصفقة / القسط</th>
                  <th className="py-3.5 px-3">العقار والعميل</th>
                  <th className="py-3.5 px-3">تاريخ الاستحقاق</th>
                  <th className="py-3.5 px-3">قيمة القسط</th>
                  <th className="py-3.5 px-3">المدفوع</th>
                  <th className="py-3.5 px-3">المتبقي</th>
                  <th className="py-3.5 px-3">الحالة</th>
                  <th className="py-3.5 px-4">تحصيل</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((inst) => (
                  <tr key={inst.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-black text-[#0F1D3A]">{inst.dealNumber}</div>
                      <div className="text-[11px] text-slate-500">
                        قسط {inst.sequence} من {inst.totalCount}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-bold">{inst.propertyTitle}</div>
                      <div className="text-[11px] text-slate-500">
                        {inst.clientName} — {inst.clientPhone}
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-bold">
                      <span className="inline-flex items-center gap-1">
                        {inst.status === 'overdue' && <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
                        {inst.dueDate}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-black">{formatPiasters(inst.amountPiasters)}</td>
                    <td className="py-3.5 px-3 font-bold text-emerald-700">
                      {formatPiasters(inst.paidAmountPiasters)}
                    </td>
                    <td className="py-3.5 px-3 font-black text-rose-700">
                      {formatPiasters(inst.remainingAmountPiasters)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`px-2.5 py-1 rounded-full font-bold ${STATUS_BADGE[inst.status]}`}>
                        {InstallmentStateLabels[inst.status]}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {inst.status !== 'paid' && inst.status !== 'cancelled' ? (
                        <button
                          onClick={() => openPayModal(inst)}
                          className="px-3 py-1.5 rounded-xl bg-[#0F1D3A] hover:bg-[#192D56] text-white font-bold inline-flex items-center gap-1"
                        >
                          <CreditCard className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>تسجيل دفعة</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                          <CheckCircle2 className="w-4 h-4" /> مكتمل
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-slate-400">
                      <Calendar className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                      لا توجد أقساط في هذا التصنيف.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Record Installment Payment Modal */}
      {payingInst && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <div>
                <h3 className="text-base font-black text-[#0F1D3A]">
                  تسجيل دفعة للقسط #{payingInst.sequence} ({payingInst.dealNumber})
                </h3>
                <p className="text-[11px] text-slate-500">
                  المتبقي حاليًا: {formatPiasters(payingInst.remainingAmountPiasters)}
                </p>
              </div>
              <button onClick={() => setPayingInst(null)} className="p-2 rounded-xl bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">المبلغ المدفوع (ج.م) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max={piastersToEgp(payingInst.remainingAmountPiasters)}
                    step="0.01"
                    value={amountEgp}
                    onChange={(e) => setAmountEgp(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">غرامة تأخير (اختياري)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={lateFeeEgp}
                    onChange={(e) => setLateFeeEgp(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">الحساب المالي المستلم *</label>
                  <select required value={accountId} onChange={(e) => setAccountId(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    <option value="">اختر الحساب...</option>
                    {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">طريقة الدفع</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    {Object.entries(PaymentMethodLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">اسم الدافع</label>
                <input required value={payerName} onChange={(e) => setPayerName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
              </div>

              <div className="flex items-center gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold">
                  <Upload className="w-4 h-4 text-[#0F1D3A]" />
                  <span>{receiptUrl ? 'تم إرفاق الإيصال ✓' : 'إرفاق صورة الإيصال'}</span>
                  <input type="file" accept="image/*,application/pdf" onChange={handleReceiptUpload} className="hidden" />
                </label>
              </div>

              <div>
                <label className="block font-bold mb-1">ملاحظات</label>
                <input value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button type="button" onClick={() => setPayingInst(null)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">إلغاء</button>
                <button type="submit" disabled={submitting} className="px-5 py-2 rounded-xl bg-[#C5A059] text-[#081020] font-black inline-flex items-center gap-2">
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>اعتماد التحصيل</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
