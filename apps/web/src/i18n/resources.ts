import type { Locale } from '@/lib/locale';
import enCommon from './locales/en/common.json';
import arCommon from './locales/ar/common.json';
import enVisitor from './locales/en/visitor.json';
import arVisitor from './locales/ar/visitor.json';

export const namespaces = ['common', 'visitor'] as const;
export type Namespace = (typeof namespaces)[number];

export const resources = {
  en: { common: enCommon, visitor: enVisitor },
  ar: { common: arCommon, visitor: arVisitor },
} satisfies Record<Locale, Record<Namespace, object>>;
