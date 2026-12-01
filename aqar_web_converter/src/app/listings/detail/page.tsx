'use client';

import React, { useEffect, useState, Suspense } from 'react';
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
  Loader2,
  Building2,
  Video,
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
        <div className="min-h-screen flex items-center justify-center bg-[#F8F9FB]">
          <Loader2 className="w-8 h-8 animate-spin text-[#C5A059]" />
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

  // Inquiry Form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([fetchWebsiteContent(), id ? fetchPublicPropertyById(id) : Promise.resolve(null)]).then(
      ([cms, prop]) => {
        if (!mounted) return;
        setContent(cms);
        setProperty(prop);
        setLoading(false);
      }
    );
    return () => {
      mounted = false;
    };
  }, [id]);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setSubmitting(true);
    try {
      await submitContactRequest({
        type: 'property_inquiry',
        name,
        phone,
        message: message || `استفسار عن العقار: ${property.title}`,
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
    <div className="min-h-screen flex flex-col bg-[#F8F9FB]" dir="rtl">
      <PublicNavbar content={content} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/listings"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#0F1D3A] mb-6"
        >
          <ArrowRight className="w-4 h-4" />
          <span>العودة إلى جميع العقارات</span>
        </Link>

        {loading ? (
          <div className="py-24 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#C5A059]" />
          </div>
        ) : !property ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h1 className="text-xl font-black text-[#0F1D3A] mb-2">العقار غير موجود أو تم إخفاؤه</h1>
            <Link href="/listings" className="text-xs font-bold text-[#C5A059] underline">
              تصفح العقارات المتاحة
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Gallery */}
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
                <div className="relative h-80 sm:h-[420px] bg-slate-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      property.images?.[activeImg] ||
                      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80'
                    }
                    alt={property.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <span className="px-3.5 py-1.5 rounded-full bg-[#0F1D3A] text-white text-xs font-bold">
                      {OperationTypeLabels[property.operationType]}
                    </span>
                    <span className="px-3.5 py-1.5 rounded-full bg-[#C5A059] text-[#081020] text-xs font-black">
                      {PropertyAvailabilityLabels[property.status]}
                    </span>
                  </div>
                </div>

                {property.images?.length > 1 && (
                  <div className="p-4 flex gap-2.5 overflow-x-auto">
                    {property.images.map((img, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImg(i)}
                        className={`w-20 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition ${
                          activeImg === i ? 'border-[#C5A059]' : 'border-transparent opacity-70'
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Title & Core Info */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <span className="text-xs font-black text-[#C5A059] block mb-1">
                      {RealEstateTypeLabels[property.propertyType]} • كود: {property.code}
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-black text-[#0F1D3A]">
                      {property.title}
                    </h1>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-2">
                      <MapPin className="w-4 h-4 text-[#C5A059]" />
                      <span>
                        {property.governorate} — {property.areaName} — {property.address}
                      </span>
                    </p>
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-black text-[#0F1D3A]">
                      {formatPiasters(property.pricePiasters)}
                    </div>
                    {property.operationType === 'rent' && (
                      <span className="text-xs text-slate-500 font-bold">إيجار شهري</span>
                    )}
                  </div>
                </div>

                {/* Specs Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {[
                    { icon: Maximize2, label: 'المساحة', value: `${property.areaSqm} م²` },
                    { icon: BedDouble, label: 'الغرف', value: `${property.rooms}` },
                    { icon: Bath, label: 'الحمامات', value: `${property.bathrooms}` },
                    { icon: Layers, label: 'الدور', value: `${property.floor}` },
                    { icon: Paintbrush, label: 'التشطيب', value: FinishingStatusLabels[property.finishing] },
                  ].map((spec, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-[#F8F9FB] border border-slate-200/70 text-center"
                    >
                      <spec.icon className="w-4 h-4 text-[#C5A059] mx-auto mb-1.5" />
                      <div className="text-[11px] text-slate-500">{spec.label}</div>
                      <div className="text-xs font-black text-[#0F1D3A] mt-0.5">{spec.value}</div>
                    </div>
                  ))}
                </div>

                {/* Description */}
                <div>
                  <h2 className="text-base font-black text-[#0F1D3A] mb-2">الوصف التفصيلي</h2>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    {property.description}
                  </p>
                </div>

                {/* Video if available */}
                {property.videoUrl && (
                  <div>
                    <h2 className="text-base font-black text-[#0F1D3A] mb-3 flex items-center gap-2">
                      <Video className="w-4 h-4 text-[#C5A059]" />
                      <span>فيديو العقار</span>
                    </h2>
                    <video
                      src={property.videoUrl}
                      controls
                      className="w-full rounded-2xl bg-black max-h-96"
                    />
                  </div>
                )}

                {/* Map if available */}
                {property.mapEmbedUrl && (
                  <div>
                    <h2 className="text-base font-black text-[#0F1D3A] mb-3">موقع العقار على الخريطة</h2>
                    <iframe
                      src={property.mapEmbedUrl}
                      className="w-full h-72 rounded-2xl border border-slate-200"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar Contact & Inquiry */}
            <div className="space-y-5">
              <div className="bg-[#0F1D3A] text-white rounded-3xl p-6 space-y-4">
                <h3 className="text-base font-black">تواصل فوري بخصوص العقار</h3>
                <p className="text-xs text-slate-300">
                  فريق عمار المصريين جاهز للرد على استفساراتك وتحديد موعد معاينة ميدانية.
                </p>
                <a
                  href={`https://wa.me/${property.contactWhatsapp || content.whatsapp}?text=${encodeURIComponent(
                    `مرحبًا، أرغب في الاستفسار عن العقار: ${property.title} (${property.code})`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-2 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>تواصل عبر واتساب</span>
                </a>
                <a
                  href={`tel:${property.contactPhone || content.phone}`}
                  className="w-full py-3 rounded-2xl bg-[#C5A059] hover:bg-[#D4B06A] text-[#081020] font-black text-xs flex items-center justify-center gap-2 transition"
                >
                  <Phone className="w-4 h-4" />
                  <span>اتصل: {property.contactPhone || content.phone}</span>
                </a>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-6">
                <h3 className="text-base font-black text-[#0F1D3A] mb-4">اطلب معاينة أو تفاصيل إضافية</h3>
                {submitted ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>تم إرسال طلبك بنجاح! سنتواصل معك في أقرب وقت.</span>
                  </div>
                ) : (
                  <form onSubmit={handleInquiry} className="space-y-3">
                    <input
                      type="text"
                      required
                      minLength={2}
                      placeholder="الاسم بالكامل"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#C5A059]"
                    />
                    <input
                      type="tel"
                      required
                      minLength={7}
                      placeholder="رقم الهاتف / واتساب"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#C5A059]"
                    />
                    <textarea
                      rows={3}
                      placeholder="اكتب استفسارك أو موعد المعاينة المناسب..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#C5A059]"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-[#0F1D3A] hover:bg-[#192D56] text-white font-black text-xs transition disabled:opacity-50"
                    >
                      {submitting ? 'جاري الإرسال...' : 'إرسال الطلب'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <PublicFooter content={content} />
    </div>
  );
}
