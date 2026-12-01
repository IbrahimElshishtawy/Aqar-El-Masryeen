import React from 'react';
import { ListingsCatalogView } from '@/components/public/ListingsCatalogView';

export default function ForSalePage() {
  return (
    <ListingsCatalogView
      title="العقارات للبيع"
      subtitle="فرص تملك مميزة للشقق والفيلات والمحلات التجارية والأراضي بأنظمة سداد مرنة."
      fixedOperation="sale"
    />
  );
}
