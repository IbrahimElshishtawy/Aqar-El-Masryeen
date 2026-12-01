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
  ArrowUpLeft,
} from 'lucide-react';
import { WebsiteContent } from '@/types/domain';
import { fetchWebsiteContent, DEFAULT_WEBSITE_CONTENT } from '@/services/firestore-service';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { RevealSection } from '@/components/public/RevealSection';

const LUXURY_SERVICES = [
  { icon: Building2, title: 'بيع العقارات', desc: 'تسويق احترافي وتقييم عادل لإتمام عمليات بيع الشقق والفيلات والأراضي والمباني بأفضل قيمة سوقية.' },
  { icon: Home, title: 'شراء العقارات', desc: 'ترشيح وحدات مختارة بعناية وفق ميزانيتك وتطلعاتك مع مراجعة قانونية كاملة قبل التعاقد.' },
  { icon: KeyRound, title: 'تأجير الوحدات', desc: 'تأجير الوحدات السكنية والتجارية والإدارية بعقود واضحة وموثقة ومضمونة.' },
  { icon: Store, title: 'التسويق العقاري', desc: 'تصوير معماري احترافي وحملات رقمية مستهدفة تصل إلى المشتري والمستثمر الجاد بأسرع وقت.' },
  { icon: MapPin, title: 'إدارة العقارات', desc: 'إدارة شاملة للوحدات والعقود والتحصيلات والصيانة لتعظيم العائد دون أي عناء.' },
  { icon: Handshake, title: 'الاستشارات العقارية', desc: 'تحليل السوق العقاري ومشورة استثمارية دقيقة لاختيار الفرص الأعلى نموًا وعائدًا.' },
];

export default function ServicesPage() {
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);

  useEffect(() => {
    fetchWebsiteContent().then(setContent);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F2]" dir="rtl">
      <PublicNavbar content={content} />

      <section className="bg-[#071022] text-white pt-32 pb-16 px-5 sm:px-8 border-b border-[#C6A769]/20">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-black text-[#C6A769] tracking-widest block mb-2.5">
            خدمات إعمار المصريين
          </span>
          <h1 className="text-3xl sm:text-5xl font-black mb-3">حلول عقارية متكاملة بمستوى عالمي</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            نقدم منظومة خدمات عقارية احترافية تغطي البيع والشراء والتأجير والتسويق وإدارة العقارات والاستشارات.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-5 sm:px-8 py-16">
        <RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {LUXURY_SERVICES.map((srv, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-[#E6E0D4] p-8 hover:border-[#C6A769] hover:shadow-xl transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#071022] text-[#C6A769] flex items-center justify-center mb-6">
                  <srv.icon className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-black text-[#071022] mb-2.5">{srv.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-7">{srv.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 bg-[#071022] text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-xs font-black text-[#C6A769] block mb-1.5">التسويق العقاري للغير</span>
              <h3 className="text-2xl font-black mb-2">هل لديك عقار ترغب في بيعه أو تأجيره؟</h3>
              <p className="text-xs sm:text-sm text-slate-300">
                أرسل تفاصيل عقارك الآن وسيتولى فريق إعمار المصريين التسويق الاحترافي حتى إتمام الصفقة.
              </p>
            </div>
            <Link
              href="/list-property"
              className="px-7 py-3.5 rounded-full bg-[#C6A769] hover:bg-[#D8BE87] text-[#071022] font-black text-xs inline-flex items-center gap-2 shrink-0 transition"
            >
              <span>اعرض عقارك الآن</span>
              <ArrowUpLeft className="w-4 h-4" />
            </Link>
          </div>
        </RevealSection>
      </main>

      <PublicFooter content={content} />
    </div>
  );
}
