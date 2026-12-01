import React from 'react';
import { ListingsCatalogView } from '@/components/public/ListingsCatalogView';

export default function AllListingsPage() {
  return (
    <ListingsCatalogView
      title="جميع العقارات المتاحة"
      subtitle="استعرض أحدث الشقق السكنية، المحلات التجارية، المكاتب الإدارية، الأراضي والوحدات الاستثمارية للبيع والإيجار."
    />
  );
}
