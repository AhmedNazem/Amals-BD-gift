import type { ReactNode } from 'react';
import { DashboardFrame } from '@/components/admin/dashboard-frame';
import { ArtistPreview } from '@/components/admin/artist-preview';
import { storefrontPreview } from '@/lib/storefront-mode';

// The studio's pages share one frame (sign-in, menu, greeting, notices), which stays put between them.
export default function StudioLayout({ children }: { children: ReactNode }) {
  return storefrontPreview ? <ArtistPreview /> : <DashboardFrame>{children}</DashboardFrame>;
}
