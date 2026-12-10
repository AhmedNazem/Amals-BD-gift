import { LetterPage } from '@/components/admin/pages/letter-page';
import { sectionMetadata } from '@/components/admin/section-metadata';

export const generateMetadata = sectionMetadata('letter');

export default function Page() {
  return <LetterPage />;
}
