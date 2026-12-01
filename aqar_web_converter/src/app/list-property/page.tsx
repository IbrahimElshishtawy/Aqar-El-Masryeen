'use client';

import React, { useEffect, useState } from 'react';
import { Building2, CheckCircle2, Send } from 'lucide-react';
import {
  WebsiteContent,
  RealEstateType,
  RealEstateTypeLabels,
  OperationType,
} from '@/types/domain';
import {
  fetchWebsiteContent,
  submitContactRequest,
  DEFAULT_WEBSITE_CONTENT,
} from '@/services/firestore-service';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';

export default function ListPropertyPage() {
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [propertyType, setPropertyType] = useState<RealEstateType>('apartment');
  const [operationType, setOperationType] = useState<OperationType>('sale');
  const [location, setLocation] = useState('');
  const [areaSqm, setAreaSqm] = useState('');
  const [askingPrice, setAskingPrice] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchWebsiteContent().then(setContent);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const compiledMessage = [
        `نوع العقار: ${RealEstateTypeLabels[propertyType]}`,
        `العملية: ${operationType === 'sale' ? 'بيع' : 'إيجار'}`,
        `المنطقة: ${location}`,
        areaSqm ? `المساحة: ${areaSqm} م²` : '',
        askingPrice ? `السعر المطلوب: ${askingPrice} ج.م` : '',
        details ? `تفاصيل إضافية: ${details}` : '',
      ]
        .filter(Boolean)
        .join(' | ');

      await submitContactRequest({
        type: 'marketing_request',
        name,
        phone,
        email,
        message: compiledMessage,
      });

      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setLocation('');
      setAreaSqm('');
      setAskingPrice('');
      setDetails('');
    } catch {
      setError('تعذر إرسال الطلب حاليًا. يرجى المحاولة مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F2]" dir="rtl">
      <PublicNavbar content={content} />

      <section className="bg-[#071022] text-white pt-32 pb-16 px-5 sm:px-8 border-b border-[#C6A769]/20">
        <div className="max-w-4xl mx-auto">
          <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#C6A769] tracking-widest mb-2.5">
            <Building2 className="w-4 h-4" />
            <span>خدمة التسويق العقاري للغير</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-black mb-3">اعرض عقارك مع إعمار المصريين</h1>
          <p className="text-sm sm:text-base text-slate-300">
            سجّل بيانات عقارك الآن، وسيتواصل معك فريق إعمار المصريين للتقييم والتصوير الاحترافي والتسويق حتى إتمام الصفقة.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-4xl mx-auto w-full px-5 sm:px-8 py-14">
        <div className="bg-white rounded-3xl border border-[#E6E0D4] p-8 sm:p-10 shadow-sm">
          {submitted ? (
            <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h2 className="text-lg font-black">تم تسجيل طلب تسويق العقار بنجاح!</h2>
              <p className="text-xs text-emerald-700">
                تم حفظ الطلب مباشرة في لوحة إدارة إعمار المصريين وسيتواصل معك فريقنا خلال 24 ساعة.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">اسم المالك / المعلن *</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#C6A769]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">رقم الهاتف / واتساب *</label>
                  <input
                    type="tel"
                    required
                    minLength={7}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#C6A769]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">نوع العقار *</label>
                  <select
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value as RealEstateType)}
                    className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-[#C6A769]"
                  >
                    {Object.entries(RealEstateTypeLabels).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">الغرض *</label>
                  <select
                    value={operationType}
                    onChange={(e) => setOperationType(e.target.value as OperationType)}
                    className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-[#C6A769]"
                  >
                    <option value="sale">للبيع</option>
                    <option value="rent">للإيجار</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">المحافظة والمنطقة *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: القاهرة الجديدة - التجمع"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#C6A769]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">المساحة التقريبية (م²)</label>
                  <input
                    type="number"
                    min="0"
                    value={areaSqm}
                    onChange={(e) => setAreaSqm(e.target.value)}
                    className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#C6A769]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">السعر المطلوب (ج.م)</label>
                  <input
                    type="number"
                    min="0"
                    value={askingPrice}
                    onChange={(e) => setAskingPrice(e.target.value)}
                    className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#C6A769]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">تفاصيل ومواصفات العقار</label>
                <textarea
                  rows={4}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="عدد الغرف، الدور، التشطيب، المميزات..."
                  className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#C6A769]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-9 py-4 rounded-full bg-[#C6A769] hover:bg-[#D8BE87] text-[#071022] font-black text-sm inline-flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'جاري تسجيل الطلب...' : 'إرسال طلب تسويق العقار'}</span>
              </button>
            </form>
          )}
        </div>
      </main>

      <PublicFooter content={content} />
    </div>
  );
}
