import type { MetadataRoute } from 'next';
import { getGallery } from '@/lib/api';
import { siteUrl, sitemapEntries } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await getGallery();
  return sitemapEntries(siteUrl(), data?.artworks ?? []);
}
