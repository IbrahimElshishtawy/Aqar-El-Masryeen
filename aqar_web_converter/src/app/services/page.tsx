'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  KeyRound,
  Home,
  Store,
  MapPin,
  Handshake,
  Briefcase,
  TrendingUp,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';
import { WebsiteContent } from '@/types/domain';
import { fetchWebsiteContent, DEFAULT_WEBSITE_CONTENT } from '@/services/firestore-service';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';

const ALL_SERVICES = [
  { icon: Building2, title: 'بيع العقارات', desc: 'تسويق وإتمام عمليات بيع الشقق والفيلات والأراضي والمباني بأفضل سعر سوقي.' },
  { icon: CheckCircle2, title: 'شراء العقارات', desc: 'البحث عن العقار الأنسب لميزانيتك ومراجعة الأوراق القانونية قبل التعاقد.' },
  { icon: KeyRound, title: 'تأجير الوحدات', desc: 'تأجير الوحدات السكنية والتجارية والإدارية بعقود واضحة ومضمونة.' },
  { icon: Home, title: 'تسويق الشقق السكنية', desc: 'عرض احترافي للشقق والدوبلكس والبنتهاوس في أرقى الكمبوندات والأحياء.' },
  { icon: Store, title: 'تسويق المحلات التجارية', desc: 'توفير محلات ومواقع تجارية حيوية بعوائد تشغيلية واستثمارية مرتفعة.' },
  { icon: MapPin, title: 'تسويق الأراضي', desc: 'أراضٍ سكنية وتجارية واستثمارية بمساحات متنوعة وتراخيص معتمدة.' },
  { icon: Briefcase, title: 'تسويق المكاتب الإدارية', desc: 'مقرات إدارية وعيادات طبية جاهزة في المولات والأبراج الحديثة.' },
  { icon: TrendingUp, title: 'تسويق الوحدات الاستثمارية', desc: 'دراسة العائد الاستثماري وترشيح أفضل الوحدات المدرّة للدخل.' },
  { icon: Handshake, title: 'التسويق العقاري للغير', desc: 'تولي تسويق عقارك بالكامل بالتصوير والحملات الإعلانية حتى البيع أو التأجير.' },
  { icon: Building2, title: 'الوساطة العقارية الاحترافية', desc: 'إدارة التفاوض بين البائع والمشتري بأعلى درجات الأمانة والشفافية.' },
];

export default function ServicesPage() {
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);

  useEffect(() => {
    fetchWebsiteContent().then(setContent);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB]" dir="rtl">
      <PublicNavbar content={content} />

      <section className="bg-gradient-to-l from-[#0B1426] to-[#14274E] text-white py-14 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-black text-[#C5A059] block mb-2">ماذا نقدم؟</span>
          <h1 className="text-3xl sm:text-4xl font-black mb-3">خدمات شركة عمار المصريين للتسويق العقاري</h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            منظومة خدمات عقارية متكاملة تغطي البيع والشراء والتأجير والوساطة والتسويق العقاري للغير.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ALL_SERVICES.map((srv, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-slate-200 p-6 hover:border-[#C5A059] hover:shadow-md transition"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#0F1D3A] text-[#C5A059] flex items-center justify-center mb-4">
                <srv.icon className="w-6 h-6" />
              </div>
              <h2 className="text-base font-black text-[#0F1D3A] mb-2">{srv.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{srv.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-[#0F1D3A] text-white rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-black mb-1">هل لديك عقار ترغب في بيعه أو تأجيره؟</h3>
            <p className="text-xs text-slate-300">
              أرسل تفاصيل عقارك الآن وسيتولى فريقنا التسويق الاحترافي والوصول للمشتري المناسب.
            </p>
          </div>
          <Link
            href="/list-property"
            className="px-6 py-3.5 rounded-2xl bg-[#C5A059] text-[#081020] font-black text-xs inline-flex items-center gap-2 shrink-0 hover:bg-[#D4B06A] transition"
          >
            <span>طلب تسويق عقار</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <PublicFooter content={content} />
    </div>
  );
}
