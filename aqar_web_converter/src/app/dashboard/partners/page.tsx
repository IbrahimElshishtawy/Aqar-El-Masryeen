'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, FileSpreadsheet, Settings, ArrowLeft, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import {
  PartnerProfile,
  PartnerBalance,
  ProfitSplitMethod,
  formatPiasters,
} from '@/types/domain';
import {
  subscribeCollection,
  callUpdatePartnershipAgreement,
} from '@/services/firestore-service';

export default function DashboardPartnersPage() {
  const [partners, setPartners] = useState<PartnerProfile[]>([]);
  const [balances, setBalances] = useState<PartnerBalance[]>([]);
  const [p1Percent, setP1Percent] = useState('50');
  const [p2Percent, setP2Percent] = useState('50');
  const [method, setMethod] = useState<ProfitSplitMethod>('partnership_ratio');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const u1 = subscribeCollection<PartnerProfile>('partners', (list) => {
      setPartners(list);
      const p1 = list.find((p) => p.id === 'partner_1');
      const p2 = list.find((p) => p.id === 'partner_2');
      if (p1) setP1Percent(String(p1.defaultSharePercent ?? 50));
      if (p2) setP2Percent(String(p2.defaultSharePercent ?? 50));
    });
    const u2 = subscribeCollection<PartnerBalance>('partnerBalances', setBalances);
    return () => {
      u1();
      u2();
    };
  }, []);

  const handleSaveAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await callUpdatePartnershipAgreement({
        partner1Id: 'partner_1',
        partner1Percent: Number(p1Percent),
        partner2Id: 'partner_2',
        partner2Percent: Number(p2Percent),
        method,
      });
      alert('تم تحديث اتفاقية نسب الشراكة بنجاح.');
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'تعذر تحديث نسب الشراكة');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="حسابات الشريكين ونظام الشراكة"
      subtitle="إدارة نسب الشراكة المرنة واستعراض كشف الحساب المستقل لكل شريك"
    >
      <div className="space-y-6">
        {/* Partner Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(partners.length
            ? partners
            : [
                { id: 'partner_1', name: 'الشريك الأول', email: '', phone: '', defaultSharePercent: 50, initialContributionPiasters: 0, joinedAt: '', isActive: true },
                { id: 'partner_2', name: 'الشريك الثاني', email: '', phone: '', defaultSharePercent: 50, initialContributionPiasters: 0, joinedAt: '', isActive: true },
              ]
          ).map((partner) => {
            const bal = balances.find((b) => b.partnerId === partner.id);
            const current = bal?.currentBalancePiasters || 0;
            return (
              <div key={partner.id} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#0F1D3A] text-[#C5A059] flex items-center justify-center">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-[#0F1D3A]">{partner.name}</h2>
                      <p className="text-xs text-slate-500">
                        نسبة الشراكة: <strong className="text-[#0F1D3A]">{partner.defaultSharePercent}%</strong>
                      </p>
                    </div>
                  </div>
                  <Link
                    href={`/dashboard/partners/detail?id=${partner.id}`}
                    className="px-4 py-2 rounded-xl bg-[#0F1D3A] hover:bg-[#192D56] text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>كشف الحساب التفصيلي</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-slate-50">
                    <div className="text-slate-500">إجمالي المساهمات</div>
                    <div className="font-black text-[#0F1D3A] mt-1">{formatPiasters(bal?.totalContributionsPiasters || 0)}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50">
                    <div className="text-slate-500">مصروفات تحملها</div>
                    <div className="font-black text-[#0F1D3A] mt-1">{formatPiasters(bal?.totalExpensesBornePiasters || 0)}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50">
                    <div className="text-slate-500">إجمالي السحوبات</div>
                    <div className="font-black text-rose-700 mt-1">{formatPiasters(bal?.totalWithdrawalsPiasters || 0)}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-emerald-50/70">
                    <div className="text-emerald-700">المستحقات له</div>
                    <div className="font-black text-emerald-800 mt-1">{formatPiasters(bal?.totalReceivablesPiasters || 0)}</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-rose-50/70">
                    <div className="text-rose-700">المديونيات عليه</div>
                    <div className="font-black text-rose-800 mt-1">{formatPiasters(bal?.totalDebtsPiasters || 0)}</div>
                  </div>
                  <div className={`p-3 rounded-2xl ${current >= 0 ? 'bg-[#0F1D3A] text-white' : 'bg-rose-700 text-white'}`}>
                    <div className="opacity-80">الرصيد النهائي</div>
                    <div className="font-black mt-1">{formatPiasters(current)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Flexible Partnership Ratio Configuration */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6">
          <h3 className="text-base font-black text-[#0F1D3A] mb-4 flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#C5A059]" />
            <span>إعدادات اتفاقية الشراكة المرنة (تُعدّل النسب دون افتراض 50/50)</span>
          </h3>
          <form onSubmit={handleSaveAgreement} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end text-xs">
            <div>
              <label className="block font-bold mb-1">نسبة الشريك الأول (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={p1Percent}
                onChange={(e) => {
                  setP1Percent(e.target.value);
                  setP2Percent(String(100 - Number(e.target.value || 0)));
                }}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">نسبة الشريك الثاني (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.5"
                value={p2Percent}
                onChange={(e) => setP2Percent(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">طريقة التوزيع الافتراضية</label>
              <select value={method} onChange={(e) => setMethod(e.target.value as ProfitSplitMethod)} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 font-bold">
                <option value="partnership_ratio">حسب نسبة الشراكة</option>
                <option value="property_ownership">حسب نسبة ملكية العقار</option>
                <option value="custom_deal">اتفاق خاص لكل صفقة</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="py-2.5 px-5 rounded-xl bg-[#C5A059] hover:bg-[#D4B06A] text-[#081020] font-black inline-flex items-center justify-center gap-2"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>حفظ اتفاقية الشراكة</span>
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
