'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  Building2,
  Home,
  KeyRound,
  Store,
  MapPin,
  Handshake,
  ShieldCheck,
  Compass,
  Award,
  Headphones,
  CheckCircle2,
  ChevronDown,
  Maximize2,
  BedDouble,
} from 'lucide-react';
import {
  PublicProperty,
  WebsiteContent,
  RealEstateType,
  RealEstateTypeLabels,
  OperationType,
  OperationTypeLabels,
  formatPiasters,
} from '@/types/domain';
import {
  fetchPublishedProperties,
  fetchWebsiteContent,
  DEFAULT_WEBSITE_CONTENT,
} from '@/services/firestore-service';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { PropertyCard } from '@/components/public/PropertyCard';
import { RevealSection } from '@/components/public/RevealSection';

const HERO_VIDEO_URL =
  'https://cdn.coverr.co/videos/coverr-aerial-view-of-luxury-homes-and-pools-1573/1080p.mp4';

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Building2,
  Home,
  KeyRound,
  Store,
  MapPin,
  Handshake,
};

export default function HomePage() {
  const router = useRouter();
  const galleryRef = useRef<HTMLDivElement>(null);

  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [enableHeroVideo, setEnableHeroVideo] = useState(false);

  // Full 6-field Search Form State
  const [searchType, setSearchType] = useState<RealEstateType | 'all'>('all');
  const [searchOp, setSearchOp] = useState<OperationType | 'all'>('all');
  const [searchArea, setSearchArea] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRooms, setMinRooms] = useState('');

  useEffect(() => {
    // Load hero video only on non-mobile screens without reduced-motion or save-data
    let rafId = 0;
    if (typeof window !== 'undefined') {
      const isDesktop = window.matchMedia('(min-width: 768px)').matches;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
      if (isDesktop && !reducedMotion && !conn?.saveData) {
        rafId = window.requestAnimationFrame(() => setEnableHeroVideo(true));
      }
    }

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
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const availableProperties = useMemo(
    () => properties.filter((p) => p.status === 'available' || p.status === 'reserved'),
    [properties]
  );

  const featuredProperties = useMemo(() => {
    const featured = availableProperties.filter((p) => p.isFeatured);
    return (featured.length > 0 ? featured : availableProperties).slice(0, 5);
  }, [availableProperties]);

  const spotlightProperty = useMemo(
    () => featuredProperties[0] || availableProperties[0] || null,
    [featuredProperties, availableProperties]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchType !== 'all') params.set('type', searchType);
    if (searchOp !== 'all') params.set('op', searchOp);
    if (searchArea.trim()) params.set('area', searchArea.trim());
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (minRooms) params.set('rooms', minRooms);
    const qs = params.toString();
    router.push(qs ? `/listings?${qs}` : '/listings');
  };

  const scrollGallery = (dir: 'left' | 'right') => {
    const el = galleryRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === 'left' ? -380 : 380, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F2] text-[#071022]" dir="rtl">
      {/* Transparent Luxury Navbar over Hero */}
      <PublicNavbar content={content} transparentOverHero />

      {/* 1. FULL-SCREEN CINEMATIC HERO SECTION */}
      <section id="main-content" className="relative min-h-[100svh] w-full flex items-center justify-center overflow-hidden bg-[#0A0D14] text-white">
        {/* Background Media: Video on Desktop, Poster Image on Mobile/Low-Data */}
        <div className="absolute inset-0 overflow-hidden">
          {enableHeroVideo ? (
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={content.heroImageUrl}
              className="w-full h-full object-cover scale-105"
            >
              <source src={HERO_VIDEO_URL} type="video/mp4" />
            </video>
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={content.heroImageUrl}
              alt="إعمار المصريين للتسويق العقاري"
              fetchPriority="high"
              decoding="async"
              className="w-full h-full object-cover animate-ken-burns"
            />
          )}
        </div>

        {/* Cinematic Dark Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#071022]/75 via-[#071022]/50 to-[#071022]/90" />

        {/* Hero Editorial Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 pt-24 pb-16 text-center animate-fade-in-up">
          <div className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white/10 backdrop-blur-md border border-[#C6A769]/40 text-[#D8BE87] text-xs font-bold tracking-wider mb-7">
            <span className="w-2 h-2 rounded-full bg-[#C6A769]" />
            <span>إعمار المصريين للتسويق العقاري</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.15] tracking-tight mb-6">
            {content.heroTitle || 'اكتشف مكانك القادم'}
          </h1>

          <p className="text-base sm:text-lg lg:text-xl text-white/85 leading-relaxed max-w-2xl mx-auto mb-10 font-medium">
            {content.heroSubtitle ||
              'نساعدك تختار العقار المناسب لحياتك واستثمارك، من خلال مجموعة مميزة من الوحدات السكنية والتجارية.'}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/listings"
              className="px-8 py-4 rounded-full bg-[#C6A769] hover:bg-[#D8BE87] text-[#071022] font-black text-sm transition-all duration-300 shadow-2xl inline-flex items-center gap-2.5"
            >
              <span>استكشف العقارات</span>
              <ArrowUpLeft className="w-4 h-4" />
            </Link>

            <Link
              href="/contact"
              className="px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25 text-white font-bold text-sm transition-all duration-300"
            >
              تواصل مع مستشار عقاري
            </Link>
          </div>
        </div>

        {/* Scroll Cue */}
        <a
          href="#property-search"
          aria-label="الانتقال للبحث العقاري"
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 text-white/70 hover:text-[#C6A769] transition flex flex-col items-center gap-1 text-[11px] font-semibold"
        >
          <span>ابحث عن عقارك</span>
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </a>
      </section>

      {/* 2. REAL FIREBASE PROPERTY SEARCH SECTION */}
      <section id="property-search" className="relative z-20 max-w-7xl mx-auto w-full px-5 sm:px-8 -mt-12">
        <form
          onSubmit={handleSearchSubmit}
          className="bg-white rounded-3xl shadow-2xl border border-[#E6E0D4] p-5 sm:p-7"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3.5 items-end">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">نوع العقار</label>
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value as RealEstateType | 'all')}
                className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-3 text-xs font-bold text-[#071022] focus:outline-none focus:border-[#C6A769]"
              >
                <option value="all">جميع الأنواع</option>
                {Object.entries(RealEstateTypeLabels).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">العملية</label>
              <select
                value={searchOp}
                onChange={(e) => setSearchOp(e.target.value as OperationType | 'all')}
                className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-3 text-xs font-bold text-[#071022] focus:outline-none focus:border-[#C6A769]"
              >
                <option value="all">بيع أو إيجار</option>
                <option value="sale">للبيع</option>
                <option value="rent">للإيجار</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">المنطقة</label>
              <input
                type="text"
                placeholder="مثال: التجمع، زايد..."
                value={searchArea}
                onChange={(e) => setSearchArea(e.target.value)}
                className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-3 text-xs text-[#071022] focus:outline-none focus:border-[#C6A769]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">الحد الأدنى للسعر</label>
              <input
                type="number"
                min="0"
                placeholder="ج.م"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-3 text-xs text-[#071022] focus:outline-none focus:border-[#C6A769]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">الحد الأقصى للسعر</label>
              <input
                type="number"
                min="0"
                placeholder="ج.م"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-3 text-xs text-[#071022] focus:outline-none focus:border-[#C6A769]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1.5">عدد الغرف</label>
              <select
                value={minRooms}
                onChange={(e) => setMinRooms(e.target.value)}
                className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-3 text-xs font-bold text-[#071022] focus:outline-none focus:border-[#C6A769]"
              >
                <option value="">أي عدد</option>
                <option value="1">1+ غرفة</option>
                <option value="2">2+ غرف</option>
                <option value="3">3+ غرف</option>
                <option value="4">4+ غرف</option>
                <option value="5">5+ غرف</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#071022] hover:bg-[#16294E] text-white font-black text-xs inline-flex items-center justify-center gap-2 transition shadow-md"
            >
              <Search className="w-4 h-4 text-[#C6A769]" />
              <span>بحث</span>
            </button>
          </div>
        </form>
      </section>

      {/* 3. FEATURED PROPERTIES — ASYMMETRIC EDITORIAL BENTO ("عقارات تستحق الاكتشاف") */}
      <section className="max-w-7xl mx-auto w-full px-5 sm:px-8 py-20">
        <RevealSection>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-black text-[#A68649] tracking-widest block mb-2">
                مختارات إعمار المصريين
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#071022]">
                عقارات تستحق الاكتشاف
              </h2>
            </div>
            <Link
              href="/listings"
              className="inline-flex items-center gap-2 text-xs font-black text-[#071022] hover:text-[#A68649] border-b border-[#C6A769] pb-1 transition"
            >
              <span>استعرض جميع العقارات</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 h-[460px] rounded-3xl bg-[#EAE4D7] animate-pulse" />
              <div className="lg:col-span-5 h-[460px] rounded-3xl bg-[#EAE4D7] animate-pulse" />
            </div>
          ) : featuredProperties.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#E6E0D4] p-14 text-center">
              <Building2 className="w-12 h-12 text-[#C6A769] mx-auto mb-4" />
              <h3 className="text-xl font-black text-[#071022] mb-2">
                مجموعتنا العقارية قيد التحديث المباشر
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                أي عقار يُضاف ويُنشر من لوحة تحكم إعمار المصريين يظهر هنا تلقائيًا بصوره الكاملة وتفاصيله.
              </p>
              <Link
                href="/list-property"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#071022] text-white text-xs font-black"
              >
                <span>اعرض عقارك معنا الآن</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Large Asymmetric Primary Card */}
              <div className="lg:col-span-7">
                <PropertyCard property={featuredProperties[0]} variant="featured-large" />
              </div>

              {/* Secondary Vertical Feature */}
              {featuredProperties[1] && (
                <div className="lg:col-span-5">
                  <PropertyCard property={featuredProperties[1]} variant="featured-large" />
                </div>
              )}

              {/* Bottom Asymmetric Row */}
              {featuredProperties.slice(2, 5).map((prop, idx) => (
                <div
                  key={prop.id}
                  className={
                    featuredProperties.slice(2, 5).length === 2
                      ? idx === 0
                        ? 'lg:col-span-5'
                        : 'lg:col-span-7'
                      : 'lg:col-span-4'
                  }
                >
                  <PropertyCard property={prop} />
                </div>
              ))}
            </div>
          )}
        </RevealSection>
      </section>

      {/* 4. FULL-WIDTH CINEMATIC SPOTLIGHT SECTION (if properties exist) */}
      {spotlightProperty && (
        <section className="relative w-full bg-[#0A0D14] text-white overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
            <div className="lg:col-span-7 relative min-h-[340px] lg:min-h-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  spotlightProperty.images?.[0] ||
                  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80'
                }
                alt={spotlightProperty.title}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-[#0A0D14] via-transparent to-transparent hidden lg:block" />
            </div>

            <div className="lg:col-span-5 p-8 sm:p-14 flex flex-col justify-center">
              <span className="text-xs font-black text-[#C6A769] tracking-widest mb-3">
                إطلالة حصرية • {OperationTypeLabels[spotlightProperty.operationType]}
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-4">
                {spotlightProperty.title}
              </h2>
              <p className="text-xs text-[#D8BE87] flex items-center gap-1.5 mb-5">
                <MapPin className="w-4 h-4" />
                <span>
                  {spotlightProperty.governorate} — {spotlightProperty.areaName}
                </span>
              </p>
              <p className="text-sm text-slate-300 leading-7 line-clamp-3 mb-7">
                {spotlightProperty.description}
              </p>

              <div className="flex items-center gap-6 py-4 border-y border-white/10 mb-7 text-xs font-bold text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <Maximize2 className="w-4 h-4 text-[#C6A769]" />
                  {spotlightProperty.areaSqm} م²
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BedDouble className="w-4 h-4 text-[#C6A769]" />
                  {spotlightProperty.rooms} غرف
                </span>
                <span className="text-base font-black text-[#C6A769] mr-auto">
                  {formatPiasters(spotlightProperty.pricePiasters)}
                </span>
              </div>

              <Link
                href={`/listings/detail?id=${encodeURIComponent(spotlightProperty.id)}`}
                className="self-start px-7 py-3.5 rounded-full bg-[#C6A769] hover:bg-[#D8BE87] text-[#071022] font-black text-xs inline-flex items-center gap-2 transition"
              >
                <span>عرض التفاصيل الكاملة</span>
                <ArrowUpLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 5. HORIZONTAL SCROLLING CINEMATIC GALLERY */}
      {availableProperties.length > 0 && (
        <section className="max-w-7xl mx-auto w-full px-5 sm:px-8 py-20">
          <RevealSection>
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-black text-[#A68649] tracking-widest block mb-2">
                  معرض الوحدات الحديثة
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-[#071022]">
                  أحدث العقارات المضافة
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollGallery('right')}
                  aria-label="التمرير لليمين"
                  className="w-10 h-10 rounded-full border border-[#E6E0D4] bg-white hover:bg-[#071022] hover:text-white flex items-center justify-center transition"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollGallery('left')}
                  aria-label="التمرير لليسار"
                  className="w-10 h-10 rounded-full border border-[#E6E0D4] bg-white hover:bg-[#071022] hover:text-white flex items-center justify-center transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={galleryRef}
              className="flex gap-5 overflow-x-auto no-scrollbar pb-4 snap-x snap-mandatory"
            >
              {availableProperties.map((prop) => (
                <div key={prop.id} className="snap-start">
                  <PropertyCard property={prop} variant="horizontal" />
                </div>
              ))}
            </div>
          </RevealSection>
        </section>
      )}

      {/* 6. ABOUT SECTION — "نصنع لك فرصة عقارية أفضل" */}
      <section className="bg-white border-y border-[#E6E0D4] py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <RevealSection>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <span className="text-xs font-black text-[#A68649] tracking-widest block">
                  عن إعمار المصريين
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-[#071022] leading-tight">
                  نصنع لك فرصة عقارية أفضل
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-8">
                  {content.aboutDescription}
                </p>

                <div className="grid grid-cols-3 gap-5 pt-4 border-t border-[#E6E0D4]">
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-[#071022]">
                      +{content.stats.yearsExperience}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 font-semibold">سنة خبرة</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-[#071022]">
                      +{content.stats.propertiesSold}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 font-semibold">صفقة ناجحة</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-black text-[#071022]">
                      +{content.stats.happyClients}
                    </div>
                    <div className="text-xs text-slate-500 mt-1 font-semibold">عميل يثق بنا</div>
                  </div>
                </div>

                <Link
                  href="/about"
                  className="inline-flex items-center gap-2 text-xs font-black text-[#071022] hover:text-[#A68649] border-b border-[#C6A769] pb-1 transition"
                >
                  <span>اقرأ المزيد عن إعمار المصريين</span>
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>

              <div className="lg:col-span-6 relative">
                <div className="rounded-3xl overflow-hidden shadow-2xl aspect-[4/3] bg-[#0A0D14]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80"
                    alt="عمارة فاخرة — إعمار المصريين"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 7. SERVICES SECTION — 6 CORE LUXURY SERVICES */}
      <section className="max-w-7xl mx-auto w-full px-5 sm:px-8 py-20">
        <RevealSection>
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-black text-[#A68649] tracking-widest block mb-2">
              خدماتنا المتكاملة
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-[#071022]">
              حلول عقارية مصممة لراحتك واستثمارك
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {content.services.map((srv) => {
              const Icon = SERVICE_ICONS[srv.icon] || Building2;
              return (
                <div
                  key={srv.id}
                  className="group p-8 rounded-3xl bg-white border border-[#E6E0D4] hover:border-[#C6A769] hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#071022] text-[#C6A769] flex items-center justify-center mb-6 group-hover:scale-105 transition">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-black text-[#071022] mb-2.5">{srv.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-7">{srv.description}</p>
                </div>
              );
            })}
          </div>
        </RevealSection>
      </section>

      {/* 8. WHY EMAAR EL MASRYEEN */}
      <section className="bg-[#071022] text-white py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <RevealSection>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-black text-[#C6A769] tracking-widest block mb-2">
                قيمة حقيقية وثقة ممتدة
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white">
                لماذا إعمار المصريين؟
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {[
                { icon: ShieldCheck, title: 'المصداقية', desc: 'شفافية كاملة في التسعير والبيانات والعقود.' },
                { icon: Compass, title: 'الاختيار المناسب', desc: 'نرشح لك العقار المطابق لاحتياجك وميزانيتك بدقة.' },
                { icon: Award, title: 'الخبرة العقارية', desc: 'قراءة حقيقية للسوق تضمن أفضل قيمة استثمارية.' },
                { icon: Headphones, title: 'خدمة العملاء', desc: 'استجابة سريعة واستشارة مخصصة في كل خطوة.' },
                { icon: CheckCircle2, title: 'المتابعة حتى الإتمام', desc: 'نرافقك من المعاينة حتى التوقيع واستلام الوحدة.' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-3xl bg-white/[0.04] border border-white/10 hover:border-[#C6A769]/50 transition"
                >
                  <item.icon className="w-6 h-6 text-[#C6A769] mb-4" />
                  <h3 className="text-base font-black text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-6">{item.desc}</p>
                </div>
              ))}
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 9. CINEMATIC CTA SECTION — "عقارك القادم يبدأ من هنا" */}
      <section className="relative py-24 overflow-hidden bg-[#0A0D14] text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D14] via-[#071022]/75 to-[#0A0D14]/80" />

        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <RevealSection>
            <span className="text-xs font-black text-[#C6A769] tracking-widest block mb-3">
              إعمار المصريين
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white mb-5">
              عقارك القادم يبدأ من هنا
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto mb-9 leading-7">
              تحدث مع أحد مستشارينا العقاريين اليوم للحصول على ترشيحات مخصصة تناسب تطلعاتك السكنية أو الاستثمارية.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/contact"
                className="px-9 py-4 rounded-full bg-[#C6A769] hover:bg-[#D8BE87] text-[#071022] font-black text-sm transition shadow-2xl inline-flex items-center gap-2"
              >
                <span>تواصل معنا الآن</span>
                <ArrowUpLeft className="w-4 h-4" />
              </Link>
              <Link
                href="/list-property"
                className="px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-sm transition"
              >
                اعرض عقارك للبيع أو الإيجار
              </Link>
            </div>
          </RevealSection>
        </div>
      </section>

      <PublicFooter content={content} />
    </div>
  );
}
