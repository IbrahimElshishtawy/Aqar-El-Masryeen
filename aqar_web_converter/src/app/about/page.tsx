'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Target, Eye, Award, ArrowUpLeft } from 'lucide-react';
import { WebsiteContent } from '@/types/domain';
import { fetchWebsiteContent, DEFAULT_WEBSITE_CONTENT } from '@/services/firestore-service';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';
import { RevealSection } from '@/components/public/RevealSection';

export default function AboutPage() {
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
            عن إعمار المصريين
          </span>
          <h1 className="text-3xl sm:text-5xl font-black mb-4">{content.aboutTitle}</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-8">
            {content.aboutDescription}
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-5 sm:px-8 py-16 space-y-12">
        <RevealSection>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            <div className="bg-white rounded-3xl border border-[#E6E0D4] p-9">
              <div className="w-12 h-12 rounded-2xl bg-[#071022] text-[#C6A769] flex items-center justify-center mb-5">
                <Target className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-[#071022] mb-3">رسالتنا</h2>
              <p className="text-sm text-slate-600 leading-8">{content.aboutMission}</p>
            </div>

            <div className="bg-white rounded-3xl border border-[#E6E0D4] p-9">
              <div className="w-12 h-12 rounded-2xl bg-[#071022] text-[#C6A769] flex items-center justify-center mb-5">
                <Eye className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black text-[#071022] mb-3">رؤيتنا</h2>
              <p className="text-sm text-slate-600 leading-8">{content.aboutVision}</p>
            </div>
          </div>
        </RevealSection>

        <RevealSection delayMs={100}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: ShieldCheck, title: 'المصداقية والوضوح', desc: 'نلتزم بالشفافية الكاملة في التسعير وتفاصيل العقود دون أي رسوم مخفية.' },
              { icon: Award, title: 'خبرة سوقية حقيقية', desc: 'فريق متخصص يفهم حركة السوق العقاري المصري ويعرف كيفية تعظيم قيمة عقارك.' },
              { icon: Target, title: 'متابعة حتى الإتمام', desc: 'نرافق عملاءنا من لحظة الاستشارة والمعاينة حتى التوقيع واستلام الوحدة.' },
            ].map((item, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-[#E6E0D4] p-7">
                <item.icon className="w-7 h-7 text-[#A68649] mb-4" />
                <h3 className="text-base font-black text-[#071022] mb-2">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-7">{item.desc}</p>
              </div>
            ))}
          </div>
        </RevealSection>

        <div className="text-center pt-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#071022] hover:bg-[#16294E] text-white font-black text-sm transition"
          >
            <span>تواصل مع مستشارينا</span>
            <ArrowUpLeft className="w-4 h-4 text-[#C6A769]" />
          </Link>
        </div>
      </main>

      <PublicFooter content={content} />
    </div>
  );
}
