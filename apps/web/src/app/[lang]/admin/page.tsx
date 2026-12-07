import { ArtistDashboard } from '@/components/admin/dashboard';
import { ArtistPreview } from '@/components/admin/artist-preview';
import { storefrontPreview } from '@/lib/storefront-mode';
export const metadata = { title: 'Artist space', robots: { index: false, follow: false } };
export default function AdminPage() {
  return storefrontPreview ? <ArtistPreview /> : <ArtistDashboard />;
}
