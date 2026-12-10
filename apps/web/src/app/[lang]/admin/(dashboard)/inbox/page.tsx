import { InboxPage } from '@/components/admin/pages/inbox-page';
import { sectionMetadata } from '@/components/admin/section-metadata';

export const generateMetadata = sectionMetadata('inbox');

export default function Page() {
  return <InboxPage />;
}
