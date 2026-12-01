'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Menu, X, Phone, MessageCircle, PlusCircle } from 'lucide-react';
import { WebsiteContent } from '@/types/domain';
import { DEFAULT_WEBSITE_CONTENT } from '@/services/firestore-service';

interface PublicNavbarProps {
  content?: WebsiteContent;
}

const NAV_LINKS = [
  { href: '/', label: 'الرئيسية' },
  { href: '/listings', label: 'جميع العقارات' },
  { href: '/for-sale', label: 'للبيع' },
  { href: '/for-rent', label: 'للإيجار' },
  { href: '/featured', label: 'العقارات المميزة' },
  { href: '/services', label: 'خدماتنا' },
  { href: '/about', label: 'من نحن' },
  { href: '/contact', label: 'اتصل بنا' },
];

export function PublicNavbar({ content = DEFAULT_WEBSITE_CONTENT }: PublicNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-11 h-11 rounded-xl bg-[#0F1D3A] border border-[#C5A059]/60 flex items-center justify-center shadow-md group-hover:scale-105 transition">
            <Building2 className="w-6 h-6 text-[#C5A059]" />
          </div>
          <div>
            <span className="text-base sm:text-lg font-black text-[#0F1D3A] block leading-tight">
              {content.companyName}
            </span>
            <span className="text-[10px] font-bold text-[#C5A059] block">
              للتسويق والوساطة العقارية
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition ${
                  active
                    ? 'bg-[#0F1D3A] text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F1D3A]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <Link
            href="/list-property"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#B48E48] text-[#081020] text-xs font-black transition shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>اطلب تسويق عقارك</span>
          </Link>
          <a
            href={`https://wa.me/${content.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
          >
            <MessageCircle className="w-4 h-4" />
            <span>واتساب</span>
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="lg:hidden p-2.5 rounded-xl bg-slate-100 text-[#0F1D3A]"
          aria-label="القائمة"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1.5 shadow-lg">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-bold ${
                  active ? 'bg-[#0F1D3A] text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <Link
              href="/list-property"
              onClick={() => setOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#C5A059] text-[#081020] text-sm font-black text-center"
            >
              طلب تسويق عقار
            </Link>
            <a
              href={`tel:${content.phone}`}
              className="w-full py-2.5 rounded-xl bg-[#0F1D3A] text-white text-sm font-bold text-center flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>اتصل الآن: {content.phone}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
