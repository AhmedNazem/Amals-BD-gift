import type { Locale } from '@/lib/locale';
import enCommon from './locales/en/common.json';
import arCommon from './locales/ar/common.json';

export const namespaces = ['common'] as const;
export type Namespace = (typeof namespaces)[number];

export const resources = {
  en: { common: enCommon },
  ar: { common: arCommon },
} satisfies Record<Locale, Record<Namespace, object>>;
