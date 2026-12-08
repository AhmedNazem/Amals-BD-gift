import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '@fontsource/bodoni-moda/400.css';
import '@fontsource/bodoni-moda/400-italic.css';
import '../globals.css';
import '../enquiries.css';
import '../exhibition.css';
import { ArtistAccessLayout } from '@/components/artist-entry';
import { InkScroll } from '@/components/ink-scroll';
import { HistoryTracking } from '@/components/history-tracking';
import { LanguageProvider } from '@/lib/i18n';
import { directionOf, isLocale } from '@/lib/locale';
import { getTranslation } from '@/i18n/server';
import { robotsMeta, siteUrl, socialFor } from '@/lib/seo';

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getTranslation(lang);
  const title = t('meta.title');
  const description = t('meta.description');
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: t('meta.titleTemplate') },
    description,
    robots: robotsMeta(),
    icons: { icon: '/favicon.svg' },
    ...socialFor(lang, { title, description, path: '/' }, t('meta.siteName')),
  };
}

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} dir={directionOf(lang)} suppressHydrationWarning>
      <body>
        <HistoryTracking />
        <LanguageProvider key={lang} locale={lang}>
          <ArtistAccessLayout>{children}</ArtistAccessLayout>
          <InkScroll />
        </LanguageProvider>
      </body>
    </html>
  );
}
