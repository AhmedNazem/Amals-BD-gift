import type { Metadata } from 'next';
import { getGallery } from '@/lib/api';
import { CatalogBrowser } from '@/components/catalog-browser';
import { JsonLd } from '@/components/json-ld';
import { getTranslation } from '@/i18n/server';
import { localePath, preferredLocale } from '@/lib/locale';
import { languageAlternates, pick, siteUrl, socialFor } from '@/lib/seo';
import { collectionStructuredData } from '@/lib/structured-data';
import { FontPairStyle } from '@/components/font-pair-style';
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = preferredLocale((await params).lang);
  const [t, data] = await Promise.all([getTranslation(lang), getGallery()]);
  const title = t('catalog.title');
  const description = t('catalog.description');
  const first = data?.artworks[0];
  const image = first ? { url: first.image.detail, alt: pick(lang, first.alt, first.altAr) } : undefined;
  return {
    title,
    description,
    alternates: languageAlternates(lang, '/catalog'),
    ...socialFor(lang, { title, description, path: '/catalog', image }, t('meta.siteName')),
  };
}

export default async function CatalogPage({ params }: Props) {
  const [data, { lang: requested }] = await Promise.all([getGallery(), params]);
  const lang = preferredLocale(requested);
  if (!data) {
    const tv = await getTranslation(lang, 'visitor');
    return (
      <main className="recovery-page">
        <h1>{tv('recovery.collectionNotReady')}</h1>
        <p>{tv('recovery.comeBack')}</p>
        <a href={localePath(lang, '/catalog')}>{tv('recovery.tryAgain')}</a>
      </main>
    );
  }
  const t = await getTranslation(lang);
  return (
    <>
      <FontPairStyle id={data.settings.fontPair} />
      <CatalogBrowser data={data} />
      <JsonLd data={collectionStructuredData(data.artworks, lang, siteUrl(), t('catalog.title'))} />
    </>
  );
}
