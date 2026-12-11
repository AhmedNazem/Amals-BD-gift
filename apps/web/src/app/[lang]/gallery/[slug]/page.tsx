import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { artworkNeighbors } from '@/lib/artwork-neighbors';
import { getArtwork, getGallery } from '@/lib/api';
import { PaintingPage } from '@/components/painting-page';
import { JsonLd } from '@/components/json-ld';
import { getTranslation } from '@/i18n/server';
import { preferredLocale } from '@/lib/locale';
import { languageAlternates, pick, robotsMeta, siteUrl, socialFor, summarize } from '@/lib/seo';
import { artworkStructuredData } from '@/lib/structured-data';
import { FontPairStyle } from '@/components/font-pair-style';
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
  const [art, data, t] = await Promise.all([getArtwork(slug), getGallery(), getTranslation(lang)]);
  if (!art || !data) notFound();
  const index = data.artworks.findIndex((a) => a.id === art.id);
  return (
    <>
      <FontPairStyle id={data.settings.fontPair} />
      <PaintingPage art={art} settings={data.settings} neighbors={artworkNeighbors(data.artworks, index)} />
      <JsonLd data={artworkStructuredData(art, lang, siteUrl(), t('artist.name'))} />
    </>
  );
}
