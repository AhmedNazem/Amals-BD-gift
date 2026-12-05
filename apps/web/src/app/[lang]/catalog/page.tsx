import { getGallery } from '@/lib/api';
import { CatalogBrowser } from '@/components/catalog-browser';
import { localePath, preferredLocale } from '@/lib/locale';
export const metadata = { title: 'The collection' };
export const dynamic = 'force-dynamic';
export default async function CatalogPage({ params }: { params: Promise<{ lang: string }> }) {
  const [data, { lang }] = await Promise.all([getGallery(), params]);
  return data ? (
    <CatalogBrowser data={data} />
  ) : (
    <main className="recovery-page">
      <h1>The collection is getting ready.</h1>
      <a href={localePath(preferredLocale(lang), '/catalog')}>Try again / حاولي مجدداً</a>
    </main>
  );
}
