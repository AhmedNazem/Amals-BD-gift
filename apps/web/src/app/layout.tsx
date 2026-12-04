import { ArtistEntry } from '@/components/artist-entry';
import type { Metadata } from 'next';
import '@fontsource/bodoni-moda/400.css';
import '@fontsource/bodoni-moda/400-italic.css';
import './globals.css';
import './enquiries.css';
import './exhibition.css';
import { LanguageProvider } from '@/lib/i18n';
export const metadata: Metadata = {
  title: { default: 'Amal · A room for art', template: '%s · Amal' },
  description: 'A quiet place for things that bloom. Explore Amal’s virtual atelier and collection.',
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body>
        <LanguageProvider><ArtistEntry />{children}</LanguageProvider>
      </body>
    </html>
  );
}
