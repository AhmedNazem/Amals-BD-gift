import { StudioPage } from '@/components/admin/pages/studio-page';
import { sectionMetadata } from '@/components/admin/section-metadata';

export const generateMetadata = sectionMetadata('studio');

export default function Page() {
  return <StudioPage />;
}
