import React from 'react';
import { ListingsCatalogView } from '@/components/public/ListingsCatalogView';

export default function FeaturedListingsPage() {
  return (
    <ListingsCatalogView
      title="عقارات تستحق الاكتشاف"
      subtitle="مجموعة مختارة من أرقى الوحدات السكنية والتجارية والاستثمارية الحصرية لدى إعمار المصريين."
      featuredOnly
    />
  );
}
