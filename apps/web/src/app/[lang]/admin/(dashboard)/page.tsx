import { CollectionPage } from '@/components/admin/pages/collection-page';
import { sectionMetadata } from '@/components/admin/section-metadata';

export const generateMetadata = sectionMetadata('collection');

export default function Collection() {
  return <CollectionPage />;
}
