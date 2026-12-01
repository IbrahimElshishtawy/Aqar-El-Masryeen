import React from 'react';
import { ListingsCatalogView } from '@/components/public/ListingsCatalogView';

export default function ForRentPage() {
  return (
    <ListingsCatalogView
      title="العقارات للإيجار"
      subtitle="وحدات سكنية وتجارية وإدارية جاهزة للإيجار في أفضل المواقع الحيوية."
      fixedOperation="rent"
    />
  );
}
