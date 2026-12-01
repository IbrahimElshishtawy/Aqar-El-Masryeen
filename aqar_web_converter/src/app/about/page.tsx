'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Target, Eye, Award, ArrowLeft } from 'lucide-react';
import { WebsiteContent } from '@/types/domain';
import { fetchWebsiteContent, DEFAULT_WEBSITE_CONTENT } from '@/services/firestore-service';
import { PublicNavbar } from '@/components/public/PublicNavbar';
import { PublicFooter } from '@/components/public/PublicFooter';

export default function AboutPage() {
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);

  useEffect(() => {
    fetchWebsiteContent().then(setContent);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB]" dir="rtl">
      <PublicNavbar content={content} />

      <section className="bg-gradient-to-l from-[#0B1426] to-[#14274E] text-white py-14 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-black text-[#C5A059] block mb-2">تعرف علينا</span>
          <h1 className="text-3xl sm:text-4xl font-black mb-3">{content.aboutTitle}</h1>
          <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">{content.aboutDescription}</p>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-8">
            <div className="w-12 h-12 rounded-2xl bg-[#0F1D3A] text-[#C5A059] flex items-center justify-center mb-4">
              <Target className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-black text-[#0F1D3A] mb-3">رسالتنا</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{content.aboutMission}</p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-8">
            <div className="w-12 h-12 rounded-2xl bg-[#0F1D3A] text-[#C5A059] flex items-center justify-center mb-4">
              <Eye className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-black text-[#0F1D3A] mb-3">رؤيتنا</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{content.aboutVision}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: ShieldCheck, title: 'المصداقية والوضوح', desc: 'نلتزم بالشفافية الكاملة في التسعير وتفاصيل العقود دون أي رسوم مخفية.' },
            { icon: Award, title: 'خبرة سوقية حقيقية', desc: 'فريق متخصص يفهم حركة السوق العقاري المصري ويعرف كيفية تعظيم قيمة عقارك.' },
            { icon: Target, title: 'إدارة احترافية', desc: 'نظام إداري ومحاسبي دقيق يضمن حقوق الملاك والمشترين والمستثمرين.' },
          ].map((item, idx) => (
            <div key={idx} className="bg-white rounded-3xl border border-slate-200 p-6">
              <item.icon className="w-7 h-7 text-[#C5A059] mb-3" />
              <h3 className="text-base font-black text-[#0F1D3A] mb-2">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="text-center pt-4">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-[#0F1D3A] text-white font-black text-sm hover:bg-[#192D56] transition"
          >
            <span>تواصل معنا الآن</span>
            <ArrowLeft className="w-4 h-4 text-[#C5A059]" />
          </Link>
        </div>
      </main>

      <PublicFooter content={content} />
    </div>
  );
}
