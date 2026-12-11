import { CollectionPage } from '@/components/admin/pages/collection-page';
import { pageMetadata } from '@/components/admin/section-metadata';

export const generateMetadata = pageMetadata('Add a work', 'أضيفي عملاً');

// A new painting opens over her collection, which reads the address to know what to show.
export default function NewWork() {
  return <CollectionPage />;
}
