import type { ReactNode } from 'react';
import { locales } from '@/lib/locale';

// The artist's space is private: no page under it is ever indexed.
export const metadata = { title: 'Artist space', robots: { index: false, follow: false } };

// Her pages hold no server data, so each is built once per language. The menu can then fetch a page
// ahead of time and moving between them is instant.
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}
