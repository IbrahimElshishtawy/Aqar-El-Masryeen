'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Building2,
  ShieldCheck,
  Award,
  TrendingUp,
  Handshake,
  Star,
  ArrowLeft,
  MessageCircle,
  CheckCircle2,
  MapPin,
  Home,
  KeyRound,
  Store,
} from 'lucide-react';
import {
  PublicProperty,
  WebsiteContent,
  RealEstateType,
  RealEstateTypeLabels,
  OperationType,
  egpToPiasters,
} from '@/types/domain';
import {
  fetchPublishedProperties,
  fetchWebsiteContent,
  DEFAULT_WEBSITE_CONTENT,
} from '@/services/firestore-service';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PropertyCard } from '@/components/public/PropertyCard';

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Building2,
  KeyRound,
  Home,
  Store,
  MapPin,
  Handshake,
};

export default function HomePage() {
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick Hero Search State
  const [searchOp, setSearchOp] = useState<OperationType | 'all'>('all');
  const [searchType, setSearchType] = useState<RealEstateType | 'all'>('all');
  const [searchArea, setSearchArea] = useState('');
  const [searchMaxPrice, setSearchMaxPrice] = useState('');

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchWebsiteContent(), fetchPublishedProperties({ maxCount: 24 })]).then(
      ([cms, props]) => {
        if (!mounted) return;
        setContent(cms);
        setProperties(props);
        setLoading(false);
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  const filteredQuick = useMemo(() => {
    const areaQ = searchArea.trim().toLowerCase();
    const maxP = searchMaxPrice ? egpToPiasters(Number(searchMaxPrice)) : 0;
    return properties.filter((p) => {
      if (searchOp !== 'all' && p.operationType !== searchOp) return false;
      if (searchType !== 'all' && p.propertyType !== searchType) return false;
      if (maxP > 0 && p.pricePiasters > maxP) return false;
      if (areaQ && !`${p.governorate} ${p.areaName} ${p.address}`.toLowerCase().includes(areaQ)) {
        return false;
      }
      return true;
    });
  }, [properties, searchOp, searchType, searchArea, searchMaxPrice]);

  const featuredProperties = useMemo(
    () => properties.filter((p) => p.isFeatured).slice(0, 3),
    [properties]
  );

  const latestProperties = useMemo(() => filteredQuick.slice(0, 6), [filteredQuick]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-[#0F1D3A]" dir="rtl">
      <PublicNavbar content={content} />

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#0B1426] text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url('${content.heroImageUrl}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1426] via-[#0F1D3A]/80 to-[#0B1426]/70" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/50 text-[#F7F1E3] text-xs font-bold mb-5">
              <Building2 className="w-4 h-4 text-[#C5A059]" />
              <span>{content.companyName}</span>
            </span>

            <h1 className="text-3xl sm:text-5xl font-black leading-tight mb-5">
              {content.heroTitle}
            </h1>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-8 max-w-2xl">
              {content.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-10">
              <Link
                href="/listings"
                className="px-6 py-3.5 rounded-2xl bg-[#C5A059] hover:bg-[#D4B06A] text-[#081020] font-black text-sm transition shadow-lg inline-flex items-center gap-2"
              >
                <span>تصفح جميع العقارات</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link
                href="/list-property"
                className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition"
              >
                اعرض عقارك للتسويق معنا
              </Link>
              <a
                href={`https://wa.me/${content.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>تواصل واتساب</span>
              </a>
            </div>
          </div>

          {/* Quick Search Bar */}
          <div className="bg-white text-[#0F1D3A] rounded-3xl p-4 sm:p-5 shadow-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <select
              value={searchOp}
              onChange={(e) => setSearchOp(e.target.value as OperationType | 'all')}
              className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none focus:border-[#C5A059]"
            >
              <option value="all">بيع أو إيجار</option>
              <option value="sale">عقارات للبيع</option>
              <option value="rent">عقارات للإيجار</option>
            </select>

            <select
              value={searchType}
              onChange={(e) => setSearchType(e.target.value as RealEstateType | 'all')}
              className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-bold focus:outline-none focus:border-[#C5A059]"
            >
              <option value="all">كل أنواع العقارات</option>
              {Object.entries(RealEstateTypeLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="المحافظة أو المنطقة (مثال: التجمع)"
              value={searchArea}
              onChange={(e) => setSearchArea(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-[#C5A059]"
            />

            <input
              type="number"
              min="0"
              placeholder="الحد الأقصى للسعر (ج.م)"
              value={searchMaxPrice}
              onChange={(e) => setSearchMaxPrice(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-[#C5A059]"
            />

            <Link
              href="/listings"
              className="rounded-2xl bg-[#0F1D3A] hover:bg-[#192E59] text-white font-black text-xs flex items-center justify-center gap-2 py-3 transition"
            >
              <Search className="w-4 h-4 text-[#C5A059]" />
              <span>بحث متقدم ({filteredQuick.length})</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Company Stats */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'عقار تم بيعه وتأجيره', value: `+${content.stats.propertiesSold}` },
            { label: 'عميل يثق بنا', value: `+${content.stats.happyClients}` },
            { label: 'سنة خبرة بالسوق المصري', value: `+${content.stats.yearsExperience}` },
            { label: 'وحدة متاحة حاليًا', value: `+${properties.length || content.stats.activeListings}` },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 text-center shadow-sm"
            >
              <div className="text-2xl sm:text-3xl font-black text-[#0F1D3A]">{stat.value}</div>
              <div className="text-xs font-bold text-slate-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Featured Properties */}
      {featuredProperties.length > 0 && (
        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-black text-[#C5A059] block mb-1">اختياراتنا الحصرية</span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F1D3A]">العقارات المميزة</h2>
            </div>
            <Link
              href="/featured"
              className="text-xs font-black text-[#0F1D3A] hover:text-[#C5A059] inline-flex items-center gap-1.5"
            >
              <span>عرض جميع المميزة</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </section>
      )}

      {/* 4. Latest Properties */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-black text-[#C5A059] block mb-1">أحدث الفرص العقارية</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0F1D3A]">أحدث العقارات المضافة</h2>
          </div>
          <Link
            href="/listings"
            className="text-xs font-black text-[#0F1D3A] hover:text-[#C5A059] inline-flex items-center gap-1.5"
          >
            <span>عرض الكل</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-3xl bg-slate-200/70 animate-pulse" />
            ))}
          </div>
        ) : latestProperties.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
            <Building2 className="w-10 h-10 text-[#C5A059] mx-auto mb-3" />
            <h3 className="text-base font-black mb-1">سيتم عرض العقارات المضافة من لوحة التحكم هنا فورًا</h3>
            <p className="text-xs text-slate-500">
              أي عقار يُضاف ويُنشر من لوحة الإدارة يظهر تلقائيًا في الموقع العام بدون إعادة نشر.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Company Services */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-black text-[#C5A059]">حلول عقارية متكاملة</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0F1D3A] mt-1">
              خدمات شركة عمار المصريين
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.services.map((srv) => {
              const Icon = SERVICE_ICONS[srv.icon] || Building2;
              return (
                <div
                  key={srv.id}
                  className="p-6 rounded-3xl bg-[#F8F9FB] border border-slate-200/80 hover:border-[#C5A059] transition"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#0F1D3A] text-[#C5A059] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-black text-[#0F1D3A] mb-2">{srv.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{srv.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Why Choose Amar El Masryeen */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#0F1D3A] text-white rounded-3xl p-8 md:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="text-xs font-black text-[#C5A059]">قيمنا وميزتنا التنافسية</span>
            <h2 className="text-2xl sm:text-3xl font-black mt-2 mb-4">
              لماذا تختار عمار المصريين للتسويق العقاري؟
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              نجمع بين الخبرة الميدانية في السوق العقاري المصري، والتقييم العادل، والتوثيق القانوني والمحاسبي الدقيق لضمان صفقة آمنة ومربحة.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#C5A059] text-[#081020] font-black text-xs hover:bg-[#D4B06A] transition"
            >
              <span>احجز استشارة عقارية مجانية</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: ShieldCheck, title: 'شفافية ومصداقية تامة', desc: 'عقود واضحة ومراجعة قانونية لكل وحدة قبل الطرح.' },
              { icon: TrendingUp, title: 'أعلى عائد استثماري', desc: 'اختيار فرص سكنية وتجارية ذات نمو سعري وإيجاري قوي.' },
              { icon: Award, title: 'تسويق احترافي سريع', desc: 'تصوير احترافي وحملات رقمية تصل للمشتري الجاد.' },
              { icon: CheckCircle2, title: 'متابعة حتى التسليم', desc: 'نرافقك من المعاينة وحتى التعاقد ونقل الملكية.' },
            ].map((item, i) => (
              <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/10">
                <item.icon className="w-5 h-5 text-[#C5A059] mb-2.5" />
                <h3 className="text-sm font-black mb-1">{item.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Client Testimonials */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16">
        <div className="text-center mb-10">
          <span className="text-xs font-black text-[#C5A059]">ثقة عملائنا</span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0F1D3A] mt-1">آراء العملاء</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {content.testimonials.map((t) => (
            <div key={t.id} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center gap-1 text-[#C5A059] mb-3">
                {Array.from({ length: t.rating || 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">"{t.quote}"</p>
              <div className="pt-3 border-t border-slate-100">
                <p className="text-sm font-black text-[#0F1D3A]">{t.clientName}</p>
                <p className="text-[11px] text-slate-500">{t.clientRole}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <PublicFooter content={content} />
    </div>
  );
}
