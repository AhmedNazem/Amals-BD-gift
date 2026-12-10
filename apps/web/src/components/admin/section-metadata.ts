import type { Metadata } from 'next';
import { preferredLocale } from '@/lib/locale';
import type { Tab } from './dashboard-types';
import { dashboardSections } from './dashboard-navigation';

type Props = { params: Promise<{ lang: string }> };

/** Each studio page is named in the browser tab and history, in her language. */
export const sectionMetadata = (tab: Tab) => async ({ params }: Props): Promise<Metadata> => {
  const lang = preferredLocale((await params).lang);
  const section = dashboardSections.find((item) => item.id === tab);
  return section ? { title: lang === 'ar' ? section.ar : section.en } : {};
};
