'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Maximize2, BedDouble, Bath, Star, Building2 } from 'lucide-react';
import {
  PublicProperty,
  RealEstateTypeLabels,
  OperationTypeLabels,
  PropertyAvailabilityLabels,
  FinishingStatusLabels,
  formatPiasters,
} from '@/types/domain';

interface PropertyCardProps {
  property: PublicProperty;
}

const STATUS_BADGE_STYLES: Record<PublicProperty['status'], string> = {
  available: 'bg-emerald-600 text-white',
  reserved: 'bg-amber-500 text-white',
  sold: 'bg-rose-600 text-white',
  rented: 'bg-indigo-600 text-white',
};

export function PropertyCard({ property }: PropertyCardProps) {
  const coverImage =
    property.images?.[0] ||
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80';

  return (
    <Link
      href={`/listings/detail?id=${encodeURIComponent(property.id)}`}
      className="group bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:border-[#C5A059]/60 transition duration-300 flex flex-col"
    >
      {/* Image */}
      <div className="relative h-56 w-full overflow-hidden bg-slate-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverImage}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <div className="absolute top-3 right-3 flex flex-wrap gap-1.5">
          <span className="px-3 py-1 rounded-full bg-[#0F1D3A]/90 text-white text-[11px] font-bold">
            {OperationTypeLabels[property.operationType]}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-bold ${STATUS_BADGE_STYLES[property.status]}`}
          >
            {PropertyAvailabilityLabels[property.status]}
          </span>
        </div>
        {property.isFeatured && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C5A059] text-[#081020] text-[11px] font-black shadow">
            <Star className="w-3 h-3 fill-current" />
            <span>مميز</span>
          </span>
        )}
        <div className="absolute bottom-3 right-3 px-3 py-1 rounded-xl bg-white/95 backdrop-blur-xs text-[#0F1D3A] text-xs font-black shadow">
          {formatPiasters(property.pricePiasters)}
          {property.operationType === 'rent' ? ' / شهريًا' : ''}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#C5A059] mb-1.5">
            <span className="inline-flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5" />
              {RealEstateTypeLabels[property.propertyType]}
            </span>
            <span className="text-slate-400">{FinishingStatusLabels[property.finishing]}</span>
          </div>

          <h3 className="text-base font-black text-[#0F1D3A] group-hover:text-[#C5A059] transition line-clamp-1 mb-2">
            {property.title}
          </h3>

          <p className="text-xs text-slate-500 flex items-center gap-1.5 mb-4 line-clamp-1">
            <MapPin className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
            <span>
              {property.governorate} — {property.areaName}
            </span>
          </p>
        </div>

        {/* Specs */}
        <div className="pt-3.5 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs text-slate-600 font-bold">
          <div className="flex items-center gap-1.5">
            <Maximize2 className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>{property.areaSqm} م²</span>
          </div>
          <div className="flex items-center gap-1.5">
            <BedDouble className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>{property.rooms} غرف</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>{property.bathrooms} حمام</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
