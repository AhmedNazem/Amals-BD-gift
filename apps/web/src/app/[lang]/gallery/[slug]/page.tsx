import { artworkNeighbors } from '@/lib/artwork-neighbors';
import { notFound } from 'next/navigation';
import { getArtwork, getGallery } from '@/lib/api';
import { ArtworkDetail } from '@/components/artwork-detail';
import { Wordmark } from '@/components/brand';
import { LanguageSwitch } from '@/components/language-switch';
import { localePath, preferredLocale } from '@/lib/locale';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug } = await params;
  const art = await getArtwork(slug);
  return {
    title: art?.title || 'Artwork',
    description: art?.description,
    robots: { index: false, follow: false },
  };
}
export default async function ArtworkPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const [art, data] = await Promise.all([getArtwork(slug), getGallery()]);
  if (!art || !data) notFound();
  const index = data.artworks.findIndex((a) => a.id === art.id);
  return (
    <main className="standalone-detail">
      <header className="site-header">
        <Wordmark />
        <div className="header-actions">
          <LanguageSwitch />
          <a className="text-link" href={localePath(preferredLocale(lang), '/catalog')}>
            Collection / الأعمال
          </a>
        </div>
      </header>
      <ArtworkDetail
        art={art}
        settings={data.settings}
        neighbors={artworkNeighbors(data.artworks, index)}
      />
    </main>
  );
}
