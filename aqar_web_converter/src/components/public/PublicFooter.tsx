'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { WebsiteContent } from '@/types/domain';
import { DEFAULT_WEBSITE_CONTENT } from '@/services/firestore-service';

interface PublicFooterProps {
  content?: WebsiteContent;
}

export function PublicFooter({ content = DEFAULT_WEBSITE_CONTENT }: PublicFooterProps) {
  return (
    <>
      <footer className="bg-[#0A0D14] text-slate-300 border-t border-[#C6A769]/25 pt-16 pb-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            {/* Brand Column */}
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-[#C6A769]/70 flex items-center justify-center shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/image/Elmasryeen.jpeg"
                    alt="شعار إعمار المصريين"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white leading-none">إعمار المصريين</h3>
                  <p className="text-[11px] text-[#C6A769] font-semibold mt-1">
                    للتسويق والاستشارات العقارية
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-7 max-w-sm">
                {content.tagline}
              </p>
              <div className="flex items-center gap-3 pt-1">
                {content.facebookUrl && (
                  <a
                    href={content.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-[#C6A769] hover:text-[#071022] text-[11px] font-bold transition"
                  >
                    فيسبوك
                  </a>
                )}
                {content.instagramUrl && (
                  <a
                    href={content.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-[#C6A769] hover:text-[#071022] text-[11px] font-bold transition"
                  >
                    إنستغرام
                  </a>
                )}
                {content.youtubeUrl && (
                  <a
                    href={content.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-[#C6A769] hover:text-[#071022] text-[11px] font-bold transition"
                  >
                    يوتيوب
                  </a>
                )}
              </div>
            </div>

            {/* Properties Column */}
            <div className="lg:col-span-2">
              <h4 className="text-xs font-black text-[#C6A769] tracking-wider mb-5">العقارات</h4>
              <ul className="space-y-3 text-xs">
                <li><Link href="/listings" className="hover:text-white transition">جميع العقارات</Link></li>
                <li><Link href="/for-sale" className="hover:text-white transition">عقارات للبيع</Link></li>
                <li><Link href="/for-rent" className="hover:text-white transition">عقارات للإيجار</Link></li>
                <li><Link href="/featured" className="hover:text-white transition">عقارات مميزة</Link></li>
                <li><Link href="/list-property" className="hover:text-white transition">اعرض عقارك</Link></li>
              </ul>
            </div>

            {/* Pages & Services */}
            <div className="lg:col-span-3">
              <h4 className="text-xs font-black text-[#C6A769] tracking-wider mb-5">خدماتنا والشركة</h4>
              <ul className="space-y-3 text-xs">
                <li><Link href="/services" className="hover:text-white transition">بيع وشراء العقارات</Link></li>
                <li><Link href="/services" className="hover:text-white transition">تأجير وإدارة الوحدات</Link></li>
                <li><Link href="/services" className="hover:text-white transition">التسويق والاستشارات العقارية</Link></li>
                <li><Link href="/about" className="hover:text-white transition">من نحن</Link></li>
                <li><Link href="/contact" className="hover:text-white transition">اتصل بنا</Link></li>
              </ul>
            </div>

            {/* Contact Column */}
            <div className="lg:col-span-3 space-y-4">
              <h4 className="text-xs font-black text-[#C6A769] tracking-wider mb-5">تواصل معنا</h4>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#C6A769] shrink-0" />
                  <a href={`tel:${content.phone}`} className="hover:text-white">{content.phone}</a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#C6A769] shrink-0" />
                  <span>{content.email}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C6A769] shrink-0 mt-0.5" />
                  <span>{content.address}</span>
                </li>
              </ul>
              <a
                href={`https://wa.me/${content.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>تواصل عبر واتساب</span>
              </a>
            </div>
          </div>

          {/* Bottom Copyright + Understated Admin Link */}
          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <p>© {new Date().getFullYear()} إعمار المصريين للتسويق العقاري. جميع الحقوق محفوظة.</p>
            <Link
              href="/accounting/login"
              className="text-slate-500 hover:text-[#C6A769] transition font-semibold"
            >
              دخول الإدارة
            </Link>
          </div>
        </div>
      </footer>

      {/* Subtle Floating WhatsApp CTA */}
      <a
        href={`https://wa.me/${content.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل عبر واتساب"
        className="fixed bottom-6 left-6 z-40 w-13 h-13 rounded-full bg-[#071022] hover:bg-emerald-700 border border-[#C6A769]/60 text-white shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-105"
      >
        <MessageCircle className="w-6 h-6 text-[#C6A769] group-hover:text-white" />
      </a>
    </>
  );
}
