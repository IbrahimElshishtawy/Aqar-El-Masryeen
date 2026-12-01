import { initialProjects } from '@/services/store';
import PropertyDetailClient from './PropertyDetailClient';

export function generateStaticParams() {
  return initialProjects.map((project) => ({
    id: project.id,
  }));
}

export default function PropertyDetailPage() {
  return <PropertyDetailClient />;
}
