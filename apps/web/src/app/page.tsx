import { getGallery } from '@/lib/api';
import { GalleryExperience } from '@/components/gallery/experience';
export const dynamic = 'force-dynamic';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ work?: string; room?: string }>;
}) {
  const [data, params] = await Promise.all([getGallery(), searchParams]);
  return data ? (
    <GalleryExperience
      data={data}
      initialSlug={params.work}
      initialRoom={params.room === 'gallery' ? 'gallery' : 'home'}
    />
  ) : (
    <main className="recovery-page">
      <span className="wordmark">
        Amal
      </span>
      <h1>The atelier is getting ready.</h1>
      <p>Start the local gallery API, then refresh this page.</p>
      <a className="button dark" href="/">
        Try again
      </a>
      
    </main>
  );
}
