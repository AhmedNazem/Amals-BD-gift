import type { Metadata } from 'next';
import { getGallery } from '@/lib/api';
import { GalleryExperience } from '@/components/gallery/experience';
import { JsonLd } from '@/components/json-ld';
import { getTranslation } from '@/i18n/server';
import { localePath, pick, preferredLocale } from '@/lib/locale';
import { languageAlternates, siteUrl, socialFor } from '@/lib/seo';
import { siteStructuredData } from '@/lib/structured-data';
import { FontPairStyle } from '@/components/font-pair-style';
export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ work?: string; room?: string; view?: string }>;
};

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const [lang, data] = [preferredLocale((await params).lang), await getGallery()];
  // A shared link to the gallery shows the first painting of her collection, not text alone.
  const art = data?.artworks[0];
  if (!art) return { alternates: languageAlternates(lang, '/') };
  const t = await getTranslation(lang);
  const image = { url: art.image.detail, alt: pick(lang, art.alt, art.altAr) };
  return {
    alternates: languageAlternates(lang, '/'),
    ...socialFor(lang, { title: t('meta.title'), description: t('meta.description'), path: '/', image }, t('meta.siteName')),
  };
}

export default async function Page({ params, searchParams }: Props) {
  const [data, query, { lang: requested }] = await Promise.all([getGallery(), searchParams, params]);
  const lang = preferredLocale(requested);
  const [t, tv] = await Promise.all([getTranslation(lang), getTranslation(lang, 'visitor')]);
  return (
    <>
      <FontPairStyle id={data?.settings.fontPair} />
      {data ? (
        <GalleryExperience
          data={data}
          initialSlug={query.work}
          initialMenu={query.view === 'menu'}
          initialRoom={query.room === 'gallery' ? 'gallery' : 'home'}
        />
      ) : (
        <main className="recovery-page">
          <span className="wordmark">Amal</span>
          <h1>{tv('recovery.atelierNotReady')}</h1>
          {/* Visitors see an invitation to come back; only a developer's own machine is told to start the API. */}
          <p>{tv(process.env.NODE_ENV === 'production' ? 'recovery.comeBack' : 'recovery.startApi')}</p>
          <a className="button dark" href={localePath(lang)}>
            {tv('recovery.tryAgain')}
          </a>
        </main>
      )}
      <JsonLd data={siteStructuredData(lang, siteUrl(), t('meta.siteName'), t('artist.name'), {
        about: data ? pick(lang, data.settings.statement, data.settings.statementAr) : undefined, instagram: data?.settings.instagram,
      })} />
    </>
  );
}
