import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '@fontsource/bodoni-moda/400.css';
import '@fontsource/bodoni-moda/400-italic.css';
import '../globals.css';
import '../enquiries.css';
import '../exhibition.css';
import { ArtistEntry } from '@/components/artist-entry';
import { LanguageProvider } from '@/lib/i18n';
import { directionOf, isLocale } from '@/lib/locale';
import { getTranslation } from '@/i18n/server';

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getTranslation(lang);
  return {
    title: { default: t('meta.title'), template: t('meta.titleTemplate') },
    description: t('meta.description'),
    robots: { index: false, follow: false },
    icons: { icon: '/favicon.svg' },
  };
}

export default async function RootLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} dir={directionOf(lang)} suppressHydrationWarning>
      <body>
        <LanguageProvider key={lang} locale={lang}>
          <ArtistEntry />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
