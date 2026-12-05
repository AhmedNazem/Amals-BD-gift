import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { artworkNeighbors } from '@/lib/artwork-neighbors';
import { getArtwork, getGallery } from '@/lib/api';
import { ArtworkDetail } from '@/components/artwork-detail';
import { Wordmark } from '@/components/brand';
import { JsonLd } from '@/components/json-ld';
import { LanguageSwitch } from '@/components/language-switch';
import { getTranslation } from '@/i18n/server';
import { localePath, preferredLocale } from '@/lib/locale';
import { languageAlternates, pick, robotsMeta, siteUrl, socialFor, summarize } from '@/lib/seo';
import { artworkStructuredData } from '@/lib/structured-data';
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: requested, slug } = await params;
  const lang = preferredLocale(requested);
  const [art, t] = await Promise.all([getArtwork(slug), getTranslation(lang)]);
  if (!art) return { title: t('artwork.fallbackTitle') };
  const path = `/gallery/${art.slug}`;
  const title = pick(lang, art.title, art.titleAr);
  const alt = pick(lang, art.alt, art.altAr);
  const description = summarize(pick(lang, art.description, art.descriptionAr) || alt);
  return {
    title,
    description,
    alternates: languageAlternates(lang, path),
    ...socialFor(lang, { title, description, path, image: { url: art.image.detail, alt } }, t('meta.siteName')),
    robots: art.sample ? { ...robotsMeta(), index: false } : robotsMeta(),
  };
}

export default async function ArtworkPage({ params }: Props) {
  const { lang: requested, slug } = await params;
  const lang = preferredLocale(requested);
  const [art, data, t, tv] = await Promise.all([
    getArtwork(slug),
    getGallery(),
    getTranslation(lang),
    getTranslation(lang, 'visitor'),
  ]);
  if (!art || !data) notFound();
  const index = data.artworks.findIndex((a) => a.id === art.id);
  return (
    <main className="standalone-detail">
      <header className="site-header">
        <Wordmark />
        <div className="header-actions">
          <LanguageSwitch />
          <a className="text-link" href={localePath(lang, '/catalog')}>
            {tv('nav.collection')}
          </a>
        </div>
      </header>
      <ArtworkDetail art={art} settings={data.settings} neighbors={artworkNeighbors(data.artworks, index)} />
      <JsonLd data={artworkStructuredData(art, lang, siteUrl(), t('artist.name'))} />
    </main>
  );
}
