import { SettingsPage } from '@/components/admin/pages/settings-page';
import { sectionMetadata } from '@/components/admin/section-metadata';

export const generateMetadata = sectionMetadata('settings');

export default function Page() {
  return <SettingsPage />;
}
