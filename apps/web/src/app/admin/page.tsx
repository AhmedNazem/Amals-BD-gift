import { ArtistDashboard } from '@/components/admin/dashboard';
export const metadata = { title: 'Artist space', robots: { index: false, follow: false } };
export default function AdminPage() {
  return <ArtistDashboard />;
}
