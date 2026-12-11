import { CollectionPage } from '@/components/admin/pages/collection-page';
import { pageMetadata } from '@/components/admin/section-metadata';

export const generateMetadata = pageMetadata('Edit painting', 'تعديل اللوحة');

// A painting's editor opens over her collection, which reads the address to know which painting to show.
export default function EditWork() {
  return <CollectionPage />;
}
