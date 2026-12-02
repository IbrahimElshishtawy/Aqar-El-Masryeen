'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone, MessageCircle, ArrowUpLeft } from 'lucide-react';
import { WebsiteContent } from '@/types/domain';
import { DEFAULT_WEBSITE_CONTENT } from '@/services/firestore-service';

interface PublicNavbarProps {
  content?: WebsiteContent;
  transparentOverHero?: boolean;
}

const NAV_LINKS = [
  { href: '/', label: 'الرئيسية' },
  { href: '/listings', label: 'العقارات' },
  { href: '/for-sale', label: 'للبيع' },
  { href: '/for-rent', label: 'للإيجار' },
  { href: '/services', label: 'خدماتنا' },
  { href: '/about', label: 'من نحن' },
  { href: '/contact', label: 'اتصل بنا' },
];

export function PublicNavbar({
  content = DEFAULT_WEBSITE_CONTENT,
  transparentOverHero = false,
}: PublicNavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isTransparent = transparentOverHero && !scrolled && !open;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        isTransparent
          ? 'bg-gradient-to-b from-[#071022]/80 via-[#071022]/30 to-transparent border-b border-transparent py-2'
          : 'bg-[#071022]/95 backdrop-blur-md border-b border-white/10 shadow-xl py-0'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
        {/* Luxury Brand Emblem */}
        <Link href="/" className="flex items-center gap-3.5 shrink-0 group">
          <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-[#C6A769]/70 flex items-center justify-center shadow-lg transition-transform duration-500 group-hover:scale-105 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/image/Elmasryeen.jpeg"
              alt="شعار إعمار المصريين"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <span className="text-lg font-black text-white block leading-none tracking-tight">
              إعمار المصريين
            </span>
            <span className="text-[10px] font-semibold text-[#C6A769] tracking-widest mt-1 block">
              للتسويق العقاري الفاخر
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 text-xs font-bold tracking-wide transition-colors relative ${
                  active
                    ? 'text-[#C6A769]'
                    : 'text-white/85 hover:text-[#C6A769]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 right-3.5 left-3.5 h-[2px] bg-[#C6A769] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link
            href="/list-property"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C6A769] hover:bg-[#D8BE87] text-[#071022] text-xs font-black transition-all duration-300 shadow-lg"
          >
            <span>اعرض عقارك</span>
            <ArrowUpLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="lg:hidden p-2.5 rounded-full bg-white/10 border border-white/15 text-white hover:border-[#C6A769] transition"
          aria-label="القائمة الرئيسية"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Luxury Mobile Menu */}
      {open && (
        <div className="lg:hidden bg-[#071022]/98 backdrop-blur-xl border-t border-white/10 px-6 py-6 space-y-2 shadow-2xl">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block px-4 py-3 rounded-2xl text-sm font-bold transition ${
                  active
                    ? 'bg-[#C6A769]/15 text-[#C6A769] border border-[#C6A769]/30'
                    : 'text-white/90 hover:bg-white/5'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="pt-4 mt-3 border-t border-white/10 flex flex-col gap-2.5">
            <Link
              href="/list-property"
              onClick={() => setOpen(false)}
              className="w-full py-3.5 rounded-full bg-[#C6A769] text-[#071022] text-sm font-black text-center"
            >
              اعرض عقارك معنا
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${content.phone}`}
                className="py-3 rounded-full bg-white/10 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Phone className="w-4 h-4 text-[#C6A769]" />
                <span>اتصل الآن</span>
              </a>
              <a
                href={`https://wa.me/${content.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 rounded-full bg-emerald-700/90 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>واتساب</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
