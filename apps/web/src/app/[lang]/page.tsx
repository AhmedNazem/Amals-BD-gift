import { getGallery } from '@/lib/api';
import { GalleryExperience } from '@/components/gallery/experience';
import { localePath, preferredLocale } from '@/lib/locale';
export const dynamic = 'force-dynamic';
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ work?: string; room?: string }>;
}) {
  const [data, query, { lang }] = await Promise.all([getGallery(), searchParams, params]);
  return data ? (
    <GalleryExperience
      data={data}
      initialSlug={query.work}
      initialRoom={query.room === 'gallery' ? 'gallery' : 'home'}
    />
  ) : (
    <main className="recovery-page">
      <span className="wordmark">
        Amal
      </span>
      <h1>The atelier is getting ready.</h1>
      <p>Start the local gallery API, then refresh this page.</p>
      <a className="button dark" href={localePath(preferredLocale(lang))}>
        Try again
      </a>
      
    </main>
  );
}
