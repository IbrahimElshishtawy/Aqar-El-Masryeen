'use client';

import React, { useEffect, useState } from 'react';
import { Save, Inbox, Globe, Loader2, CheckCircle2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { useAuth } from '@/hooks/useAuth';
import { WebsiteContent, ContactRequest } from '@/types/domain';
import {
  DEFAULT_WEBSITE_CONTENT,
  fetchWebsiteContent,
  saveWebsiteContent,
  subscribeCollection,
  updateContactRequestStatus,
} from '@/services/firestore-service';

const REQUEST_TYPE_LABELS: Record<ContactRequest['type'], string> = {
  contact: 'رسالة تواصل',
  marketing_request: 'طلب تسويق عقار',
  property_inquiry: 'استفسار عن عقار',
};

const REQUEST_STATUS_LABELS: Record<ContactRequest['status'], string> = {
  new: 'جديد',
  in_progress: 'قيد المتابعة',
  contacted: 'تم التواصل',
  closed: 'مغلق',
};

export default function DashboardCmsPage() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<'content' | 'requests'>('content');
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);
  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    fetchWebsiteContent().then(setContent);
    const unsub = subscribeCollection<ContactRequest>('contactRequests', setRequests, 'createdAt', 'desc');
    return () => unsub();
  }, []);

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    try {
      await saveWebsiteContent(content, profile.uid);
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'تعذر حفظ إعدادات الموقع');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (req: ContactRequest, status: ContactRequest['status']) => {
    if (!profile) return;
    await updateContactRequestStatus(req.id, status, req.internalNotes || '', profile.uid);
  };

  return (
    <AppShell
      title="إدارة الموقع الخارجي وطلبات العملاء"
      subtitle="أي تعديل هنا ينعكس فورًا على الموقع العام دون إعادة نشر"
    >
      <div className="space-y-6">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('content')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-2 ${
              tab === 'content' ? 'bg-[#0F1D3A] text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            <Globe className="w-4 h-4 text-[#C5A059]" />
            <span>إعدادات ومحتوى الموقع</span>
          </button>
          <button
            onClick={() => setTab('requests')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center gap-2 ${
              tab === 'requests' ? 'bg-[#0F1D3A] text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            <Inbox className="w-4 h-4 text-[#C5A059]" />
            <span>رسائل العملاء وطلبات التسويق ({requests.length})</span>
          </button>
        </div>

        {tab === 'content' ? (
          <form onSubmit={handleSaveCms} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-5 text-xs">
            {savedToast && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>تم حفظ التعديلات وتحديث الموقع الخارجي بنجاح!</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-1">اسم الشركة</label>
                <input value={content.companyName} onChange={(e) => setContent({ ...content, companyName: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
              <div>
                <label className="block font-bold mb-1">الشعار النصي (Tagline)</label>
                <input value={content.tagline} onChange={(e) => setContent({ ...content, tagline: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-1">عنوان الصفحة الرئيسية (Hero Title)</label>
                <input value={content.heroTitle} onChange={(e) => setContent({ ...content, heroTitle: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
              <div>
                <label className="block font-bold mb-1">رابط صورة الغلاف (Hero Image URL)</label>
                <input value={content.heroImageUrl} onChange={(e) => setContent({ ...content, heroImageUrl: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1">وصف الصفحة الرئيسية</label>
              <textarea rows={2} value={content.heroSubtitle} onChange={(e) => setContent({ ...content, heroSubtitle: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold mb-1">رقم الهاتف</label>
                <input value={content.phone} onChange={(e) => setContent({ ...content, phone: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
              <div>
                <label className="block font-bold mb-1">رقم واتساب (مع كود الدولة مثل 2010...)</label>
                <input value={content.whatsapp} onChange={(e) => setContent({ ...content, whatsapp: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
              <div>
                <label className="block font-bold mb-1">البريد الإلكتروني</label>
                <input value={content.email} onChange={(e) => setContent({ ...content, email: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-1">العنوان</label>
                <input value={content.address} onChange={(e) => setContent({ ...content, address: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
              <div>
                <label className="block font-bold mb-1">مواعيد العمل</label>
                <input value={content.workingHours} onChange={(e) => setContent({ ...content, workingHours: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-1">رابط Facebook</label>
                <input value={content.facebookUrl} onChange={(e) => setContent({ ...content, facebookUrl: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
              <div>
                <label className="block font-bold mb-1">رابط Instagram</label>
                <input value={content.instagramUrl} onChange={(e) => setContent({ ...content, instagramUrl: e.target.value })} className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5" />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl bg-[#C5A059] hover:bg-[#D4B06A] text-[#081020] font-black inline-flex items-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>حفظ وتحديث الموقع العام</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                    <th className="py-3.5 px-4">النوع</th>
                    <th className="py-3.5 px-3">العميل</th>
                    <th className="py-3.5 px-3">التفاصيل / الرسالة</th>
                    <th className="py-3.5 px-4">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="py-3.5 px-4 font-bold text-[#0F1D3A]">
                        {REQUEST_TYPE_LABELS[req.type] || req.type}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="font-bold">{req.name}</div>
                        <div className="text-[11px] text-slate-500">{req.phone}</div>
                      </td>
                      <td className="py-3.5 px-3 max-w-md text-slate-700">{req.message}</td>
                      <td className="py-3.5 px-4">
                        <select
                          value={req.status}
                          onChange={(e) => handleStatusChange(req, e.target.value as ContactRequest['status'])}
                          className="border border-slate-200 rounded-xl px-2.5 py-1.5 font-bold bg-white"
                        >
                          {Object.entries(REQUEST_STATUS_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {requests.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-400">
                        لا توجد رسائل أو طلبات تسويق واردة حاليًا.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
