'use client';

import React, { useEffect, useState, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  MapPin,
  Maximize2,
  BedDouble,
  Bath,
  Layers,
  Paintbrush,
  Phone,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  Building2,
  Video,
  Expand,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import {
  PublicProperty,
  WebsiteContent,
  RealEstateTypeLabels,
  OperationTypeLabels,
  FinishingStatusLabels,
  PropertyAvailabilityLabels,
  formatPiasters,
} from '@/types/domain';
import {
  fetchPublicPropertyById,
  fetchWebsiteContent,
  submitContactRequest,
  DEFAULT_WEBSITE_CONTENT,
} from '@/services/firestore-service';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';

export default function PropertyDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F9F7F2] pt-24 px-6 max-w-7xl mx-auto">
          <div className="h-[60vh] rounded-3xl bg-[#EAE4D7] animate-pulse" />
        </div>
      }
    >
      <PropertyDetailContent />
    </Suspense>
  );
}

function PropertyDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get('id') || '';

  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);
  const [property, setProperty] = useState<PublicProperty | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Viewing Request Form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetchWebsiteContent(),
      id ? fetchPublicPropertyById(id) : Promise.resolve(null),
    ]).then(([cms, prop]) => {
      if (!mounted) return;
      setContent(cms);
      setProperty(prop);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [id]);

  const galleryImages =
    property?.images && property.images.length > 0
      ? property.images
      : ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80'];

  const nextImage = useCallback(() => {
    setActiveImg((prev) => (prev + 1) % galleryImages.length);
  }, [galleryImages.length]);

  const prevImage = useCallback(() => {
    setActiveImg((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  }, [galleryImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') nextImage();
      if (e.key === 'ArrowRight') prevImage();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, nextImage, prevImage]);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setSubmitting(true);
    try {
      await submitContactRequest({
        type: 'property_inquiry',
        name,
        phone,
        message: message || `طلب معاينة للعقار: ${property.title}`,
        propertyId: property.id,
        propertyTitle: property.title,
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F2] text-[#071022]" dir="rtl">
      <PublicNavbar content={content} />

      <main className="flex-1 pt-20">
        {loading ? (
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 space-y-6">
            <div className="h-[60vh] rounded-3xl bg-[#EAE4D7] animate-pulse" />
            <div className="h-40 rounded-3xl bg-[#EAE4D7] animate-pulse" />
          </div>
        ) : !property ? (
          <div className="max-w-3xl mx-auto px-5 py-24 text-center">
            <Building2 className="w-14 h-14 text-[#C6A769] mx-auto mb-4" />
            <h1 className="text-2xl font-black mb-2">العقار غير متاح حاليًا</h1>
            <p className="text-sm text-slate-500 mb-6">
              قد يكون هذا العقار قد تم بيعه أو إخفاؤه. يمكنك استعراض العقارات المتاحة الأخرى.
            </p>
            <Link
              href="/listings"
              className="px-7 py-3 rounded-full bg-[#071022] text-white text-xs font-black"
            >
              تصفح جميع العقارات
            </Link>
          </div>
        ) : (
          <>
            {/* FULL-WIDTH CINEMATIC HERO GALLERY */}
            <section className="relative w-full h-[55vh] sm:h-[68vh] bg-[#0A0D14] overflow-hidden group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={galleryImages[activeImg]}
                alt={property.title}
                onClick={() => setLightboxOpen(true)}
                className="w-full h-full object-cover cursor-zoom-in transition-transform duration-700 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071022]/85 via-transparent to-[#071022]/30 pointer-events-none" />

              {/* Top Bar inside Gallery */}
              <div className="absolute top-6 inset-x-5 sm:inset-x-10 flex items-center justify-between z-10">
                <Link
                  href="/listings"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#071022]/75 backdrop-blur-md border border-white/15 text-white text-xs font-bold hover:border-[#C6A769] transition"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>جميع العقارات</span>
                </Link>

                <button
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#071022]/75 backdrop-blur-md border border-white/15 text-white text-xs font-bold hover:bg-[#C6A769] hover:text-[#071022] transition"
                >
                  <Expand className="w-4 h-4" />
                  <span>عرض المعرض ({galleryImages.length})</span>
                </button>
              </div>

              {/* Bottom Hero Title Overlay */}
              <div className="absolute bottom-8 inset-x-5 sm:inset-x-10 max-w-7xl mx-auto z-10 text-white">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="px-3.5 py-1 rounded-full bg-[#C6A769] text-[#071022] text-xs font-black">
                    {OperationTypeLabels[property.operationType]}
                  </span>
                  <span className="px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold">
                    {RealEstateTypeLabels[property.propertyType]}
                  </span>
                  <span className="px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-white text-xs font-bold">
                    {PropertyAvailabilityLabels[property.status]}
                  </span>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black leading-tight">
                      {property.title}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#D8BE87] flex items-center gap-1.5 mt-2 font-semibold">
                      <MapPin className="w-4 h-4 shrink-0" />
                      <span>
                        {property.governorate} — {property.areaName}
                        {property.address ? ` — ${property.address}` : ''}
                      </span>
                    </p>
                  </div>
                  <div className="text-left">
                    <div className="text-2xl sm:text-4xl font-black text-[#D8BE87]">
                      {formatPiasters(property.pricePiasters)}
                    </div>
                    {property.operationType === 'rent' && (
                      <span className="text-xs text-white/75">إيجار شهري</span>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Thumbnail Strip */}
            {galleryImages.length > 1 && (
              <div className="bg-[#0A0D14] border-b border-white/10 py-4 px-5 sm:px-10">
                <div className="max-w-7xl mx-auto flex gap-3 overflow-x-auto no-scrollbar">
                  {galleryImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImg(i)}
                      className={`w-28 h-20 rounded-2xl overflow-hidden shrink-0 border-2 transition ${
                        activeImg === i
                          ? 'border-[#C6A769] opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-90'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt="" loading="lazy" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* EDITORIAL CONTENT & STICKY CONTACT SIDEBAR */}
            <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Main Editorial Column */}
              <div className="lg:col-span-8 space-y-12">
                {/* Clean Horizontal Key Specifications Bar (No cramped cards) */}
                <div className="flex flex-wrap items-center justify-between gap-6 py-6 border-y border-[#E6E0D4]">
                  <div className="flex items-center gap-3">
                    <Maximize2 className="w-5 h-5 text-[#A68649]" />
                    <div>
                      <div className="text-[11px] text-slate-500">المساحة</div>
                      <div className="text-base font-black">{property.areaSqm} م²</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <BedDouble className="w-5 h-5 text-[#A68649]" />
                    <div>
                      <div className="text-[11px] text-slate-500">الغرف</div>
                      <div className="text-base font-black">{property.rooms}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Bath className="w-5 h-5 text-[#A68649]" />
                    <div>
                      <div className="text-[11px] text-slate-500">الحمامات</div>
                      <div className="text-base font-black">{property.bathrooms}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Layers className="w-5 h-5 text-[#A68649]" />
                    <div>
                      <div className="text-[11px] text-slate-500">الدور</div>
                      <div className="text-base font-black">{property.floor}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Paintbrush className="w-5 h-5 text-[#A68649]" />
                    <div>
                      <div className="text-[11px] text-slate-500">التشطيب</div>
                      <div className="text-base font-black">
                        {FinishingStatusLabels[property.finishing]}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed Description */}
                <div>
                  <h2 className="text-2xl font-black text-[#071022] mb-4">تفاصيل العقار</h2>
                  <p className="text-base text-slate-700 leading-9 whitespace-pre-line">
                    {property.description}
                  </p>
                </div>

                {/* Highlights / Features */}
                <div>
                  <h2 className="text-2xl font-black text-[#071022] mb-5">مميزات الوحدة</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-700 font-semibold">
                    {[
                      `موقع متميز في ${property.areaName} — ${property.governorate}`,
                      `مستوى تشطيب: ${FinishingStatusLabels[property.finishing]}`,
                      `نوع الوحدة: ${RealEstateTypeLabels[property.propertyType]}`,
                      'أوراق ومستندات قانونية مراجعة بالكامل',
                      'متابعة كاملة من مستشاري إعمار المصريين حتى التسليم',
                      `كود العقار المرجعي: ${property.code}`,
                    ].map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <ShieldCheck className="w-4 h-4 text-[#A68649] shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Video Section */}
                {property.videoUrl && (
                  <div>
                    <h2 className="text-2xl font-black text-[#071022] mb-4 flex items-center gap-2">
                      <Video className="w-5 h-5 text-[#A68649]" />
                      <span>جولة مصورة للعقار</span>
                    </h2>
                    <video
                      src={property.videoUrl}
                      controls
                      preload="metadata"
                      className="w-full rounded-3xl bg-black max-h-[480px] shadow-lg"
                    />
                  </div>
                )}

                {/* Map Embed */}
                {property.mapEmbedUrl && (
                  <div>
                    <h2 className="text-2xl font-black text-[#071022] mb-4">الموقع على الخريطة</h2>
                    <iframe
                      src={property.mapEmbedUrl}
                      className="w-full h-80 rounded-3xl border border-[#E6E0D4] shadow-sm"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}
              </div>

              {/* Sticky Luxury Contact & Viewing Request Column */}
              <div className="lg:col-span-4">
                <div className="sticky top-28 space-y-5">
                  <div className="bg-[#071022] text-white rounded-3xl p-7 space-y-4 shadow-xl">
                    <span className="text-[11px] font-black text-[#C6A769] tracking-widest block">
                      استشارة ومعاينة خاصة
                    </span>
                    <h3 className="text-xl font-black">تواصل مع مستشار إعمار المصريين</h3>
                    <p className="text-xs text-slate-300 leading-6">
                      فريق إعمار المصريين جاهز للإجابة على كافة استفساراتك وترتيب معاينة ميدانية للعقار.
                    </p>

                    <a
                      href={`https://wa.me/${property.contactWhatsapp || content.whatsapp}?text=${encodeURIComponent(
                        `مرحبًا إعمار المصريين، أرغب في الاستفسار ومعاينة العقار: ${property.title} (${property.code})`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>تواصل مباشر عبر واتساب</span>
                    </a>

                    <a
                      href={`tel:${property.contactPhone || content.phone}`}
                      className="w-full py-3.5 rounded-full bg-[#C6A769] hover:bg-[#D8BE87] text-[#071022] font-black text-xs flex items-center justify-center gap-2 transition"
                    >
                      <Phone className="w-4 h-4" />
                      <span>اتصال هاتفي: {property.contactPhone || content.phone}</span>
                    </a>
                  </div>

                  {/* Request Viewing Form */}
                  <div className="bg-white rounded-3xl border border-[#E6E0D4] p-7 shadow-sm">
                    <h3 className="text-lg font-black text-[#071022] mb-4">طلب معاينة</h3>
                    {submitted ? (
                      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span>تم تسجيل طلب المعاينة بنجاح! سيتواصل معك مستشارنا قريبًا.</span>
                      </div>
                    ) : (
                      <form onSubmit={handleInquiry} className="space-y-3.5">
                        <input
                          type="text"
                          required
                          minLength={2}
                          placeholder="الاسم بالكامل"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-[#C6A769]"
                        />
                        <input
                          type="tel"
                          required
                          minLength={7}
                          placeholder="رقم الهاتف / واتساب"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-[#C6A769]"
                        />
                        <textarea
                          rows={3}
                          placeholder="الموعد المناسب للمعاينة أو أي استفسار..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-[#C6A769]"
                        />
                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full py-3.5 rounded-full bg-[#071022] hover:bg-[#16294E] text-white font-black text-xs transition disabled:opacity-50"
                        >
                          {submitting ? 'جاري الإرسال...' : 'تأكيد طلب المعاينة'}
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* FULLSCREEN INTERACTIVE LIGHTBOX */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="معرض صور العقار"
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            aria-label="إغلاق المعرض"
            className="absolute top-6 left-6 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-6 h-6" />
          </button>

          {galleryImages.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                aria-label="الصورة السابقة"
                className="absolute right-5 p-3 rounded-full bg-white/10 hover:bg-[#C6A769] hover:text-[#071022] text-white transition"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                aria-label="الصورة التالية"
                className="absolute left-5 p-3 rounded-full bg-white/10 hover:bg-[#C6A769] hover:text-[#071022] text-white transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-5xl max-h-[85vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={galleryImages[activeImg]}
              alt={property?.title || ''}
              className="max-h-[80vh] max-w-full object-contain rounded-2xl shadow-2xl"
            />
            <div className="mt-4 text-xs text-white/75 font-bold">
              {activeImg + 1} / {galleryImages.length}
            </div>
          </div>
        </div>
      )}

      <PublicFooter content={content} />
    </div>
  );
}
