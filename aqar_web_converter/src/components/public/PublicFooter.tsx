'use client';

import React from 'react';
import Link from 'next/link';
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  MessageCircle,
  Home,
  Search,
  PlusCircle,
} from 'lucide-react';
import { WebsiteContent } from '@/types/domain';
import { DEFAULT_WEBSITE_CONTENT } from '@/services/firestore-service';

interface PublicFooterProps {
  content?: WebsiteContent;
}

export function PublicFooter({ content = DEFAULT_WEBSITE_CONTENT }: PublicFooterProps) {
  return (
    <>
      <footer className="bg-[#0B1426] text-slate-300 border-t border-[#C5A059]/30 pt-14 pb-28 md:pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
            {/* Column 1: Brand */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-[#142547] border border-[#C5A059]/60 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-[#C5A059]" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">{content.companyName}</h3>
                  <p className="text-[11px] text-[#C5A059] font-semibold">
                    بيع • شراء • تأجير • وساطة عقارية
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-5">{content.tagline}</p>
              <a
                href={`https://wa.me/${content.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>تواصل مباشر عبر واتساب</span>
              </a>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <h4 className="text-sm font-black text-white mb-4">روابط سريعة</h4>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <Link href="/listings" className="hover:text-[#C5A059] transition">
                    جميع العقارات
                  </Link>
                </li>
                <li>
                  <Link href="/for-sale" className="hover:text-[#C5A059] transition">
                    عقارات للبيع
                  </Link>
                </li>
                <li>
                  <Link href="/for-rent" className="hover:text-[#C5A059] transition">
                    عقارات للإيجار
                  </Link>
                </li>
                <li>
                  <Link href="/featured" className="hover:text-[#C5A059] transition">
                    العقارات المميزة
                  </Link>
                </li>
                <li>
                  <Link href="/list-property" className="hover:text-[#C5A059] transition">
                    طلب تسويق عقار
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Company */}
            <div>
              <h4 className="text-sm font-black text-white mb-4">عن الشركة</h4>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <Link href="/services" className="hover:text-[#C5A059] transition">
                    خدمات الشركة
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#C5A059] transition">
                    من نحن
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#C5A059] transition">
                    اتصل بنا
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact Info */}
            <div>
              <h4 className="text-sm font-black text-white mb-4">بيانات التواصل</h4>
              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <a href={`tel:${content.phone}`} className="hover:text-white">
                    {content.phone}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <span>{content.email}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <span>{content.address}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                  <span>{content.workingHours}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Row with Explicit "الإدارة والمحاسبة" Button */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} {content.companyName}. جميع الحقوق محفوظة.
            </p>

            <Link
              href="/accounting/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15264B] hover:bg-[#1E3566] border border-[#C5A059]/60 text-[#F7F1E3] text-xs font-black transition shadow-md"
            >
              <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
              <span>الإدارة والمحاسبة</span>
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button (Desktop & Mobile) */}
      <a
        href={`https://wa.me/${content.whatsapp}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل عبر واتساب"
        className="fixed bottom-20 md:bottom-6 left-5 z-40 w-13 h-13 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl flex items-center justify-center transition hover:scale-105"
      >
        <MessageCircle className="w-6 h-6" />
      </a>

      {/* Mobile Bottom Navigation Bar including "الإدارة والمحاسبة" */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#0B1426]/95 backdrop-blur-md border-t border-[#C5A059]/30 px-2 py-2 grid grid-cols-4 gap-1 text-center">
        <Link
          href="/"
          className="flex flex-col items-center justify-center py-1 text-[10px] font-bold text-slate-200 hover:text-[#C5A059]"
        >
          <Home className="w-4 h-4 mb-0.5 text-[#C5A059]" />
          <span>الرئيسية</span>
        </Link>
        <Link
          href="/listings"
          className="flex flex-col items-center justify-center py-1 text-[10px] font-bold text-slate-200 hover:text-[#C5A059]"
        >
          <Search className="w-4 h-4 mb-0.5 text-[#C5A059]" />
          <span>العقارات</span>
        </Link>
        <Link
          href="/list-property"
          className="flex flex-col items-center justify-center py-1 text-[10px] font-bold text-slate-200 hover:text-[#C5A059]"
        >
          <PlusCircle className="w-4 h-4 mb-0.5 text-[#C5A059]" />
          <span>سوّق عقارك</span>
        </Link>
        <Link
          href="/accounting/login"
          className="flex flex-col items-center justify-center py-1 rounded-xl bg-[#162952] border border-[#C5A059]/50 text-[10px] font-black text-[#F7F1E3]"
        >
          <ShieldCheck className="w-4 h-4 mb-0.5 text-[#C5A059]" />
          <span>الإدارة والمحاسبة</span>
        </Link>
      </nav>
    </>
  );
}
