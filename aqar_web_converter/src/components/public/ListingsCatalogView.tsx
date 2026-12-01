'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { Search, SlidersHorizontal, Building2, Loader2 } from 'lucide-react';
import {
  PublicProperty,
  RealEstateType,
  RealEstateTypeLabels,
  OperationType,
  WebsiteContent,
  egpToPiasters,
} from '@/types/domain';
import {
  fetchPublishedProperties,
  fetchWebsiteContent,
  DEFAULT_WEBSITE_CONTENT,
} from '@/services/firestore-service';
import { PublicNavbar } from './PublicNavbar';
import { PublicFooter } from './PublicFooter';
import { PropertyCard } from './PropertyCard';

interface ListingsCatalogViewProps {
  title: string;
  subtitle: string;
  fixedOperation?: OperationType;
  featuredOnly?: boolean;
}

export function ListingsCatalogView({
  title,
  subtitle,
  fixedOperation,
  featuredOnly = false,
}: ListingsCatalogViewProps) {
  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<RealEstateType | 'all'>('all');
  const [selectedOp, setSelectedOp] = useState<OperationType | 'all'>(fixedOperation || 'all');
  const [selectedArea, setSelectedArea] = useState('');
  const [maxPriceEgp, setMaxPriceEgp] = useState('');

  useEffect(() => {
    let mounted = true;
    Promise.all([
      fetchWebsiteContent(),
      fetchPublishedProperties({
        operationType: fixedOperation,
        featuredOnly,
      }),
    ]).then(([cms, props]) => {
      if (!mounted) return;
      setContent(cms);
      setProperties(props);
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [fixedOperation, featuredOnly]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const areaQ = selectedArea.trim().toLowerCase();
    const maxPiasters = maxPriceEgp ? egpToPiasters(Number(maxPriceEgp)) : 0;

    return properties.filter((p) => {
      if (selectedType !== 'all' && p.propertyType !== selectedType) return false;
      if (!fixedOperation && selectedOp !== 'all' && p.operationType !== selectedOp) return false;
      if (maxPiasters > 0 && p.pricePiasters > maxPiasters) return false;
      if (
        areaQ &&
        !`${p.governorate} ${p.areaName} ${p.address}`.toLowerCase().includes(areaQ)
      ) {
        return false;
      }
      if (
        q &&
        !`${p.title} ${p.description} ${p.governorate} ${p.areaName} ${p.code}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [properties, searchQuery, selectedType, selectedOp, fixedOperation, selectedArea, maxPriceEgp]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB]" dir="rtl">
      <PublicNavbar content={content} />

      {/* Page Header */}
      <section className="bg-gradient-to-l from-[#0B1426] to-[#14274E] text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <span className="inline-block px-3 py-1 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/40 text-[#C5A059] text-xs font-bold mb-3">
            {content.companyName}
          </span>
          <h1 className="text-3xl md:text-4xl font-black mb-2">{title}</h1>
          <p className="text-sm text-slate-300 max-w-2xl">{subtitle}</p>
        </div>
      </section>

      {/* Filters Bar */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 -mt-6 z-10">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input
              type="text"
              placeholder="ابحث بالاسم أو الكود..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl pr-10 pl-3 py-2.5 text-xs focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as RealEstateType | 'all')}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-[#0F1D3A] focus:outline-none focus:border-[#C5A059]"
          >
            <option value="all">جميع أنواع العقارات</option>
            {Object.entries(RealEstateTypeLabels).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          {!fixedOperation ? (
            <select
              value={selectedOp}
              onChange={(e) => setSelectedOp(e.target.value as OperationType | 'all')}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-[#0F1D3A] focus:outline-none focus:border-[#C5A059]"
            >
              <option value="all">بيع أو إيجار</option>
              <option value="sale">للبيع</option>
              <option value="rent">للإيجار</option>
            </select>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#F7F1E3] text-[#0F1D3A] text-xs font-black">
              <SlidersHorizontal className="w-4 h-4 text-[#C5A059]" />
              <span>{fixedOperation === 'sale' ? 'عروض البيع فقط' : 'عروض الإيجار فقط'}</span>
            </div>
          )}

          <input
            type="text"
            placeholder="المنطقة أو المحافظة..."
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#C5A059]"
          />

          <input
            type="number"
            min="0"
            placeholder="الحد الأقصى للسعر (ج.م)"
            value={maxPriceEgp}
            onChange={(e) => setMaxPriceEgp(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#C5A059]"
          />
        </div>
      </section>

      {/* Results Grid */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-[#C5A059]" />
            <p className="text-sm font-bold">جاري تحميل العقارات المتاحة...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-black text-[#0F1D3A] mb-1">لا توجد عقارات مطابقة حاليًا</h3>
            <p className="text-xs text-slate-500">
              جرب تعديل معايير البحث أو تواصل معنا لترشيح عقارات مناسبة لطلبك.
            </p>
          </div>
        ) : (
          <>
            <p className="text-xs font-bold text-slate-500 mb-5">
              تم العثور على <span className="text-[#0F1D3A] font-black">{filtered.length}</span> عقار
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          </>
        )}
      </main>

      <PublicFooter content={content} />
    </div>
  );
}
