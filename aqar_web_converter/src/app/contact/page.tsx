'use client';

import React, { useEffect, useState } from 'react';
import { Phone, Mail, MapPin, Clock, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import { WebsiteContent } from '@/types/domain';
import {
  fetchWebsiteContent,
  submitContactRequest,
  DEFAULT_WEBSITE_CONTENT,
} from '@/services/firestore-service';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';

export default function ContactPage() {
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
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
      await submitContactRequest({
        type: 'contact',
        name,
        phone,
        email,
        message,
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch {
      setError('تعذر إرسال الرسالة حاليًا. يمكنك التواصل معنا مباشرة عبر واتساب أو الهاتف.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F2]" dir="rtl">
      <PublicNavbar content={content} />

      <section className="bg-[#071022] text-white pt-32 pb-16 px-5 sm:px-8 border-b border-[#C6A769]/20">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-black text-[#C6A769] tracking-widest block mb-2.5">
            إعمار المصريين
          </span>
          <h1 className="text-3xl sm:text-5xl font-black mb-3">تواصل مع مستشار عقاري</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
            فريق إعمار المصريين جاهز لمساعدتك في اختيار وحدتك القادمة أو ترتيب معاينة خاصة.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-5 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 bg-[#071022] text-white rounded-3xl p-8 space-y-6 h-fit shadow-xl">
          <h2 className="text-xl font-black">بيانات التواصل المباشر</h2>
          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#C6A769] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-400">الهاتف</div>
                <a href={`tel:${content.phone}`} className="font-bold hover:text-[#C6A769]">
                  {content.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#C6A769] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-400">البريد الإلكتروني</div>
                <div className="font-bold">{content.email}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#C6A769] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-400">العنوان</div>
                <div className="font-bold">{content.address}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#C6A769] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-400">مواعيد العمل</div>
                <div className="font-bold">{content.workingHours}</div>
              </div>
            </div>
          </div>

          <a
            href={`https://wa.me/${content.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>محادثة فورية على واتساب</span>
          </a>
        </div>

        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E6E0D4] p-8 sm:p-10 shadow-sm">
          <h2 className="text-2xl font-black text-[#071022] mb-6">أرسل لنا رسالتك</h2>

          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 shrink-0" />
              <div>
                <p className="font-black text-sm">تم استلام رسالتك بنجاح!</p>
                <p className="text-xs mt-0.5">سيقوم أحد مستشاري إعمار المصريين بالتواصل معك قريبًا.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">الاسم بالكامل *</label>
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
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">رقم الهاتف *</label>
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

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">البريد الإلكتروني (اختياري)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#C6A769]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">الرسالة *</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="أخبرنا عن العقار الذي تبحث عنه أو استفسارك..."
                  className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#C6A769]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-9 py-3.5 rounded-full bg-[#071022] hover:bg-[#16294E] text-white font-black text-sm inline-flex items-center gap-2 transition disabled:opacity-50"
              >
                <Send className="w-4 h-4 text-[#C6A769]" />
                <span>{submitting ? 'جاري الإرسال...' : 'إرسال الرسالة'}</span>
              </button>
            </form>
          )}
        </div>
      </main>

      <PublicFooter content={content} />
    </div>
  );
}
