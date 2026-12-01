'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, Building2, X } from 'lucide-react';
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

export function ListingsCatalogView(props: ListingsCatalogViewProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F9F7F2] pt-28 px-8 max-w-7xl mx-auto">
          <div className="h-72 rounded-3xl bg-[#EAE4D7] animate-pulse" />
        </div>
      }
    >
      <ListingsCatalogInner {...props} />
    </Suspense>
  );
}

function ListingsCatalogInner({
  title,
  subtitle,
  fixedOperation,
  featuredOnly = false,
}: ListingsCatalogViewProps) {
  const searchParams = useSearchParams();

  const [content, setContent] = useState<WebsiteContent>(DEFAULT_WEBSITE_CONTENT);
  const [properties, setProperties] = useState<PublicProperty[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<RealEstateType | 'all'>(
    (searchParams.get('type') as RealEstateType) || 'all'
  );
  const [selectedOp, setSelectedOp] = useState<OperationType | 'all'>(
    fixedOperation || (searchParams.get('op') as OperationType) || 'all'
  );
  const [selectedArea, setSelectedArea] = useState(searchParams.get('area') || '');
  const [minPriceEgp, setMinPriceEgp] = useState(searchParams.get('minPrice') || '');
  const [maxPriceEgp, setMaxPriceEgp] = useState(searchParams.get('maxPrice') || '');
  const [minRooms, setMinRooms] = useState(searchParams.get('rooms') || '');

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
    const minP = minPriceEgp ? egpToPiasters(Number(minPriceEgp)) : 0;
    const maxP = maxPriceEgp ? egpToPiasters(Number(maxPriceEgp)) : 0;
    const roomsMin = minRooms ? Number(minRooms) : 0;

    return properties.filter((p) => {
      if (selectedType !== 'all' && p.propertyType !== selectedType) return false;
      if (!fixedOperation && selectedOp !== 'all' && p.operationType !== selectedOp) return false;
      if (minP > 0 && p.pricePiasters < minP) return false;
      if (maxP > 0 && p.pricePiasters > maxP) return false;
      if (roomsMin > 0 && (p.rooms || 0) < roomsMin) return false;
      if (areaQ && !`${p.governorate} ${p.areaName} ${p.address}`.toLowerCase().includes(areaQ)) {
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
  }, [
    properties,
    searchQuery,
    selectedType,
    selectedOp,
    fixedOperation,
    selectedArea,
    minPriceEgp,
    maxPriceEgp,
    minRooms,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    if (!fixedOperation) setSelectedOp('all');
    setSelectedArea('');
    setMinPriceEgp('');
    setMaxPriceEgp('');
    setMinRooms('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F7F2]" dir="rtl">
      <PublicNavbar content={content} />

      {/* Editorial Dark Header */}
      <section className="bg-[#071022] text-white pt-32 pb-16 px-5 sm:px-8 border-b border-[#C6A769]/20">
        <div className="max-w-7xl mx-auto">
          <span className="text-xs font-black text-[#C6A769] tracking-widest block mb-2.5">
            إعمار المصريين للتسويق العقاري
          </span>
          <h1 className="text-3xl sm:text-5xl font-black mb-3">{title}</h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">{subtitle}</p>
        </div>
      </section>

      {/* Luxury Filter Bar */}
      <section className="max-w-7xl mx-auto w-full px-5 sm:px-8 -mt-8 z-10">
        <div className="bg-white rounded-3xl border border-[#E6E0D4] shadow-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3.5" />
            <input
              type="text"
              placeholder="بحث بالاسم أو الكود..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl pr-10 pl-3 py-2.5 text-xs focus:outline-none focus:border-[#C6A769]"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as RealEstateType | 'all')}
            className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-[#071022] focus:outline-none focus:border-[#C6A769]"
          >
            <option value="all">كل أنواع العقارات</option>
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
              className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-[#071022] focus:outline-none focus:border-[#C6A769]"
            >
              <option value="all">بيع أو إيجار</option>
              <option value="sale">للبيع</option>
              <option value="rent">للإيجار</option>
            </select>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#F1ECE1] text-[#071022] text-xs font-black">
              <SlidersHorizontal className="w-4 h-4 text-[#A68649]" />
              <span>{fixedOperation === 'sale' ? 'عروض البيع' : 'عروض الإيجار'}</span>
            </div>
          )}

          <input
            type="text"
            placeholder="المنطقة أو المحافظة..."
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#C6A769]"
          />

          <input
            type="number"
            min="0"
            placeholder="أقل سعر (ج.م)"
            value={minPriceEgp}
            onChange={(e) => setMinPriceEgp(e.target.value)}
            className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#C6A769]"
          />

          <input
            type="number"
            min="0"
            placeholder="أعلى سعر (ج.م)"
            value={maxPriceEgp}
            onChange={(e) => setMaxPriceEgp(e.target.value)}
            className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#C6A769]"
          />

          <select
            value={minRooms}
            onChange={(e) => setMinRooms(e.target.value)}
            className="w-full bg-[#F9F7F2] border border-[#E6E0D4] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-[#071022] focus:outline-none focus:border-[#C6A769]"
          >
            <option value="">عدد الغرف</option>
            <option value="1">1+ غرفة</option>
            <option value="2">2+ غرف</option>
            <option value="3">3+ غرف</option>
            <option value="4">4+ غرف</option>
            <option value="5">5+ غرف</option>
          </select>
        </div>
      </section>

      {/* Editorial Results */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-5 sm:px-8 py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-[380px] rounded-3xl bg-[#EAE4D7] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E6E0D4] p-14 text-center">
            <Building2 className="w-12 h-12 text-[#C6A769] mx-auto mb-4" />
            <h3 className="text-xl font-black text-[#071022] mb-2">لا توجد عقارات مطابقة لبحثك</h3>
            <p className="text-xs text-slate-500 mb-6">
              جرب تعديل الفلاتر أو إعادة ضبط البحث لاستعراض جميع الوحدات المتاحة.
            </p>
            <button
              onClick={resetFilters}
              className="px-6 py-2.5 rounded-full bg-[#071022] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5 text-[#C6A769]" />
              <span>إعادة ضبط الفلاتر</span>
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-xs font-bold text-slate-500">
                يعرض <span className="text-[#071022] font-black">{filtered.length}</span> وحدة عقارية
              </p>
              <button
                onClick={resetFilters}
                className="text-xs font-bold text-[#A68649] hover:underline"
              >
                إعادة ضبط البحث
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((prop, idx) => (
                <div
                  key={prop.id}
                  className={idx === 0 && filtered.length >= 4 ? 'md:col-span-2' : ''}
                >
                  <PropertyCard
                    property={prop}
                    variant={idx === 0 && filtered.length >= 4 ? 'featured-large' : 'default'}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      <PublicFooter content={content} />
    </div>
  );
}
