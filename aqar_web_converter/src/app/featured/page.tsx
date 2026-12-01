import React from 'react';
import { ListingsCatalogView } from '@/components/public/ListingsCatalogView';

export default function FeaturedListingsPage() {
  return (
    <ListingsCatalogView
      title="العقارات المميزة"
      subtitle="مجموعة مختارة من أفضل الفرص العقارية والاستثمارية الحصرية لدى عمار المصريين."
      featuredOnly
    />
  );
}
