import { getGallery } from '@/lib/api';
import { Catalog } from '@/components/catalog';
export const metadata = { title: 'The collection' };
export const dynamic = 'force-dynamic';
export default async function CatalogPage() {
  const data = await getGallery();
  return data ? (
    <Catalog data={data} />
  ) : (
    <main className="recovery-page">
      <h1>The collection is getting ready.</h1>
      <a href="/catalog">Try again / حاولي مجدداً</a>
    </main>
  );
}
