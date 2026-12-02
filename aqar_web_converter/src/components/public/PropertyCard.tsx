'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Maximize2, BedDouble, ArrowUpLeft } from 'lucide-react';
import {
  PublicProperty,
  RealEstateTypeLabels,
  OperationTypeLabels,
  formatPiasters,
} from '@/types/domain';

interface PropertyCardProps {
  property: PublicProperty;
  variant?: 'default' | 'featured-large' | 'horizontal';
}

export function PropertyCard({ property, variant = 'default' }: PropertyCardProps) {
  const coverImage =
    property.images?.[0] ||
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80';

  const heightClass =
    variant === 'featured-large'
      ? 'h-[420px] sm:h-[520px]'
      : variant === 'horizontal'
      ? 'h-[360px] w-[310px] sm:w-[370px]'
      : 'h-[380px]';

  return (
    <Link
      href={`/listings/detail?id=${encodeURIComponent(property.id)}`}
      className={`group relative block overflow-hidden rounded-3xl bg-[#0A0D14] shadow-md hover:shadow-2xl transition-all duration-500 shrink-0 ${heightClass}`}
    >
      {/* Full-Bleed Architectural Photo */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={coverImage}
        alt={property.title}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />

      {/* Refined Cinematic Vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#071022] via-[#071022]/35 to-transparent opacity-90 group-hover:opacity-95 transition-opacity duration-500" />

      {/* Top Badges */}
      <div className="absolute top-5 right-5 left-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1 rounded-full bg-[#071022]/80 backdrop-blur-md border border-white/15 text-white text-[11px] font-bold">
            {OperationTypeLabels[property.operationType]}
          </span>
          <span className="px-3.5 py-1 rounded-full bg-[#C6A769]/90 text-[#071022] text-[11px] font-black">
            {RealEstateTypeLabels[property.propertyType]}
          </span>
        </div>

        <span className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center group-hover:bg-[#C6A769] group-hover:text-[#071022] group-hover:border-[#C6A769] transition-all duration-300">
          <ArrowUpLeft className="w-4 h-4" />
        </span>
      </div>

      {/* Bottom Editorial Details */}
      <div className="absolute bottom-0 inset-x-0 p-6 sm:p-7 text-white">
        <p className="text-xs text-[#D8BE87] font-semibold flex items-center gap-1.5 mb-2">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="line-clamp-1">
            {property.governorate} — {property.areaName}
          </span>
        </p>

        <h3
          className={`font-black text-white leading-snug mb-3 group-hover:text-[#D8BE87] transition-colors line-clamp-2 ${
            variant === 'featured-large' ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
          }`}
        >
          {property.title}
        </h3>

        <div className="pt-3.5 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 tabular-nums">
          <div className="text-base sm:text-lg font-black text-white">
            {formatPiasters(property.pricePiasters)}
            {property.operationType === 'rent' && (
              <span className="text-[11px] font-medium text-white/70"> / شهريًا</span>
            )}
          </div>

          <div className="flex items-center gap-3.5 text-xs text-white/80 font-semibold">
            <span className="inline-flex items-center gap-1">
              <Maximize2 className="w-3.5 h-3.5 text-[#C6A769]" />
              {property.areaSqm} م²
            </span>
            {property.rooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5 text-[#C6A769]" />
                {property.rooms} غرف
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
