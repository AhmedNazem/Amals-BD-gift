import type { Metadata } from 'next';
import { preferredLocale } from '@/lib/locale';
import type { Tab } from './dashboard-types';
import { dashboardSections } from './dashboard-navigation';

type Props = { params: Promise<{ lang: string }> };

/** A studio page's name in the browser tab and history, in her language. */
export const pageMetadata = (en: string, ar: string) => async ({ params }: Props): Promise<Metadata> =>
  ({ title: preferredLocale((await params).lang) === 'ar' ? ar : en });

export const sectionMetadata = (tab: Tab) => {
  const section = dashboardSections.find((item) => item.id === tab);
  return pageMetadata(section?.en ?? '', section?.ar ?? '');
};
