'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Plus,
  RotateCcw,
  Wallet,
  Upload,
  FileText,
  X,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/hooks/useAuth';
import {
  FinancialAccount,
  FinancialTransaction,
  FinancialTransactionType,
  FinancialTransactionTypeLabels,
  PaymentMethodType,
  PaymentMethodLabels,
  AccountTypeLabels,
  InternalProperty,
  PartnerProfile,
  AuditLogRecord,
  formatPiasters,
  egpToPiasters,
} from '@/types/domain';
import {
  subscribeCollection,
  callRecordFinancialTransaction,
  callReverseFinancialTransaction,
  callCreateFinancialAccount,
  uploadPrivateReceipt,
} from '@/services/firestore-service';

const CREATABLE_TX_TYPES = Object.entries(FinancialTransactionTypeLabels).filter(
  ([k]) => k !== 'reversal'
) as Array<[FinancialTransactionType, string]>;

export default function DashboardTransactionsPage() {
  const { profile } = useAuth();
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
  const [properties, setProperties] = useState<InternalProperty[]>([]);
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'ledger' | 'audit'>('ledger');

  // New Tx Modal
  const [showTxModal, setShowTxModal] = useState(false);
  const [txType, setTxType] = useState<FinancialTransactionType>('revenue');
  const [amountEgp, setAmountEgp] = useState('');
  const [occurredDate, setOccurredDate] = useState(new Date().toISOString().slice(0, 10));
  const [occurredTime, setOccurredTime] = useState(new Date().toTimeString().slice(0, 5));
  const [accountId, setAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [payerName, setPayerName] = useState('');
  const [receiverName, setReceiverName] = useState('الشركة');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('cash');
  const [description, setDescription] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // New Account Modal
  const [showAccModal, setShowAccModal] = useState(false);
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState<FinancialAccount['type']>('cash_box');
  const [accBankName, setAccBankName] = useState('');

  useEffect(() => {
    const unsubs = [
      subscribeCollection<FinancialAccount>('financialAccounts', setAccounts),
      subscribeCollection<FinancialTransaction>('financialTransactions', setTransactions, 'occurredAt', 'desc'),
      subscribeCollection<InternalProperty>('properties', setProperties, 'createdAt', 'desc'),
      subscribeCollection<PartnerProfile>('partners', setPartners),
      subscribeCollection<AuditLogRecord>('auditLogs', setAuditLogs, 'createdAt', 'desc'),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadPrivateReceipt(`tx-${Date.now()}`, file);
      setReceiptUrl(url);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'فشل رفع الإيصال');
    }
  };

  const handleCreateTx = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    try {
      await callRecordFinancialTransaction({
        type: txType,
        amountPiasters: egpToPiasters(Number(amountEgp)),
        occurredDate,
        occurredTime,
        accountId: accountId || accounts[0]?.id,
        toAccountId: txType === 'account_transfer' ? toAccountId : undefined,
        propertyId: propertyId || undefined,
        partnerId: partnerId || undefined,
        payerName: payerName || profile.fullName,
        receiverName: receiverName || 'الشركة',
        paymentMethod,
        description,
        receiptUrl,
      });
      setShowTxModal(false);
      setAmountEgp('');
      setDescription('');
      setReceiptUrl('');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'تعذر تسجيل الحركة المالية');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReverse = async (tx: FinancialTransaction) => {
    const reason = prompt(`أدخل سبب إنشاء قيد عكسي للحركة ${tx.txNumber}:`);
    if (!reason?.trim()) return;
    try {
      await callReverseFinancialTransaction({
        originalTransactionId: tx.id,
        reason: reason.trim(),
      });
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'تعذر عكس الحركة');
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await callCreateFinancialAccount({
        name: accName,
        type: accType,
        bankName: accBankName,
      });
      setShowAccModal(false);
      setAccName('');
      setAccBankName('');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'تعذر إنشاء الحساب المالي');
    }
  };

  return (
    <AppShell
      title="المحاسبة المالية ودفتر الحركات"
      subtitle="كل مبلغ يدخل أو يخرج يُسجّل كحركة مالية موثقة غير قابلة للتعديل أو الحذف المباشر"
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAccModal(true)}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#0F1D3A] text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Wallet className="w-4 h-4 text-[#C5A059]" />
            <span>حساب مالي جديد</span>
          </button>
          <button
            onClick={() => {
              setAccountId(accounts[0]?.id || '');
              setShowTxModal(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#0F1D3A] hover:bg-[#192D56] text-white text-xs font-black inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-[#C5A059]" />
            <span>تسجيل حركة مالية</span>
          </button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Financial Accounts Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {accounts.map((acc) => (
            <div key={acc.id} className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>{AccountTypeLabels[acc.type]}</span>
                <Wallet className="w-4 h-4 text-[#C5A059]" />
              </div>
              <div className="text-sm font-black text-[#0F1D3A]">{acc.name}</div>
              <div className="text-lg font-black text-emerald-700 mt-2">
                {formatPiasters(acc.balancePiasters)}
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-4 py-2 rounded-xl text-xs font-black ${
              activeTab === 'ledger' ? 'bg-[#0F1D3A] text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            دفتر الحركات المالية ({transactions.length})
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 ${
              activeTab === 'audit' ? 'bg-[#0F1D3A] text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>سجل التدقيق Audit Log ({auditLogs.length})</span>
          </button>
        </div>

        {activeTab === 'ledger' ? (
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-3.5 px-3">رقم الحركة</th>
                    <th className="py-3.5 px-3">التاريخ والوقت</th>
                    <th className="py-3.5 px-3">النوع</th>
                    <th className="py-3.5 px-3">الحساب</th>
                    <th className="py-3.5 px-3">البيان / الأطراف</th>
                    <th className="py-3.5 px-3">المبلغ</th>
                    <th className="py-3.5 px-3">المسجّل</th>
                    <th className="py-3.5 px-3">الحالة / إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id} className={`border-b border-slate-100 ${tx.status === 'reversed' ? 'opacity-55 bg-slate-50' : 'hover:bg-slate-50'}`}>
                      <td className="py-3 px-3 font-mono font-bold text-[#0F1D3A]">{tx.txNumber}</td>
                      <td className="py-3 px-3 text-slate-600">
                        <div>{tx.occurredDate}</div>
                        <div className="text-[10px] text-slate-400">{tx.occurredTime}</div>
                      </td>
                      <td className="py-3 px-3 font-bold">
                        <div>{FinancialTransactionTypeLabels[tx.type]}</div>
                        <div className="text-[10px] text-slate-500">{PaymentMethodLabels[tx.paymentMethod]}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        <div>{tx.accountName}</div>
                        {tx.toAccountName && <div className="text-[10px] text-indigo-600">← إلى: {tx.toAccountName}</div>}
                      </td>
                      <td className="py-3 px-3 max-w-xs">
                        <div className="font-bold text-slate-800">{tx.description}</div>
                        <div className="text-[10px] text-slate-500">
                          دافع: {tx.payerName} | مستلم: {tx.receiverName}
                          {tx.partnerName ? ` | شريك: ${tx.partnerName}` : ''}
                        </div>
                        {tx.receiptUrl && (
                          <a href={tx.receiptUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[10px] text-[#C5A059] font-bold mt-0.5 hover:underline">
                            <FileText className="w-3 h-3" /> عرض الإيصال
                          </a>
                        )}
                      </td>
                      <td className={`py-3 px-3 font-black ${tx.direction === 'in' ? 'text-emerald-700' : tx.direction === 'out' ? 'text-rose-700' : 'text-indigo-700'}`}>
                        {tx.direction === 'in' ? '+' : tx.direction === 'out' ? '-' : '⇄'} {formatPiasters(tx.amountPiasters)}
                      </td>
                      <td className="py-3 px-3 text-slate-500">{tx.createdByName}</td>
                      <td className="py-3 px-3">
                        {tx.status === 'reversed' ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px]">
                            معكوسة بقيد
                          </span>
                        ) : tx.type !== 'reversal' ? (
                          <button
                            onClick={() => handleReverse(tx)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-700 font-bold inline-flex items-center gap-1 text-[11px]"
                            title="إنشاء قيد عكسي للتصحيح"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>قيد عكسي</span>
                          </button>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                            قيد تصحيحي
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        <ArrowLeftRight className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                        لا توجد حركات مالية مسجلة بعد.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <table className="w-full text-xs text-right">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-3 px-4">التاريخ</th>
                  <th className="py-3 px-3">المستخدم</th>
                  <th className="py-3 px-3">الإجراء</th>
                  <th className="py-3 px-4">الملخص</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100">
                    <td className="py-3 px-4 text-slate-500">{log.createdAt?.slice(0, 19).replace('T', ' ')}</td>
                    <td className="py-3 px-3 font-bold text-[#0F1D3A]">{log.actorName} ({log.actorRole})</td>
                    <td className="py-3 px-3 font-mono text-[11px]">{log.action}</td>
                    <td className="py-3 px-4 text-slate-700">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Transaction Modal */}
      {showTxModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
              <h3 className="text-base font-black text-[#0F1D3A]">تسجيل حركة مالية جديدة</h3>
              <button onClick={() => setShowTxModal(false)} className="p-2 rounded-xl bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTx} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">نوع الحركة *</label>
                  <select value={txType} onChange={(e) => setTxType(e.target.value as FinancialTransactionType)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    {CREATABLE_TX_TYPES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">المبلغ (ج.م) *</label>
                  <input type="number" required min="0.01" step="0.01" value={amountEgp} onChange={(e) => setAmountEgp(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">التاريخ</label>
                  <input type="date" value={occurredDate} onChange={(e) => setOccurredDate(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">الوقت</label>
                  <input type="time" value={occurredTime} onChange={(e) => setOccurredTime(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">طريقة الدفع</label>
                  <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    {Object.entries(PaymentMethodLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">الحساب المالي *</label>
                  <select required value={accountId} onChange={(e) => setAccountId(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                    <option value="">اختر الحساب...</option>
                    {accounts.map((a) => <option key={a.id} value={a.id}>{a.name} ({formatPiasters(a.balancePiasters)})</option>)}
                  </select>
                </div>
                {txType === 'account_transfer' ? (
                  <div>
                    <label className="block font-bold mb-1">الحساب المحوّل إليه *</label>
                    <select required value={toAccountId} onChange={(e) => setToAccountId(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                      <option value="">اختر الحساب المستلم...</option>
                      {accounts.filter((a) => a.id !== accountId).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold mb-1">الشريك المرتبط (اختياري)</label>
                    <select value={partnerId} onChange={(e) => setPartnerId(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                      <option value="">بدون ربط بشريك</option>
                      {partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">العقار المرتبط (اختياري)</label>
                  <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5">
                    <option value="">عام / بدون عقار</option>
                    {properties.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">الشخص الذي دفع</label>
                  <input value={payerName} onChange={(e) => setPayerName(e.target.value)} placeholder={profile?.fullName} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
                <div>
                  <label className="block font-bold mb-1">الشخص الذي استلم</label>
                  <input value={receiverName} onChange={(e) => setReceiverName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">وصف / بيان الحركة *</label>
                <textarea required rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2" />
              </div>

              <div>
                <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold">
                  <Upload className="w-4 h-4 text-[#0F1D3A]" />
                  <span>{receiptUrl ? 'تم رفع صورة الإيصال ✓' : 'إرفاق صورة إيصال الدفع'}</span>
                  <input type="file" accept="image/*,application/pdf" onChange={handleReceiptUpload} className="hidden" />
                </label>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button type="button" onClick={() => setShowTxModal(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">إلغاء</button>
                <button type="submit" disabled={submitting} className="px-6 py-2 rounded-xl bg-[#C5A059] text-[#081020] font-black inline-flex items-center gap-2">
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>اعتماد وتسجيل الحركة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Financial Account Modal */}
      {showAccModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-base font-black text-[#0F1D3A] mb-4">إنشاء حساب مالي جديد للشركة</h3>
            <form onSubmit={handleCreateAccount} className="space-y-3 text-xs">
              <input required placeholder="اسم الحساب (مثال: خزينة المكتب / البنك الأهلي)" value={accName} onChange={(e) => setAccName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
              <select value={accType} onChange={(e) => setAccType(e.target.value as FinancialAccount['type'])} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 font-bold">
                {Object.entries(AccountTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
              <input placeholder="اسم البنك / المحفظة (اختياري)" value={accBankName} onChange={(e) => setAccBankName(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5" />
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setShowAccModal(false)} className="px-4 py-2 rounded-xl bg-slate-100 font-bold">إلغاء</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#0F1D3A] text-white font-black">حفظ الحساب</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
