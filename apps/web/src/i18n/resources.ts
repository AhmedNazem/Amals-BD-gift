import type { Locale } from '@/lib/locale';
import enCommon from './locales/en/common.json';
import arCommon from './locales/ar/common.json';
import enVisitor from './locales/en/visitor.json';
import arVisitor from './locales/ar/visitor.json';
import enReveal from './locales/en/admin-reveal.json';
import arReveal from './locales/ar/admin-reveal.json';

export const namespaces = ['common', 'visitor', 'adminReveal'] as const;
export type Namespace = (typeof namespaces)[number];

export const resources = {
  en: { common: enCommon, visitor: enVisitor, adminReveal: enReveal },
  ar: { common: arCommon, visitor: arVisitor, adminReveal: arReveal },
} satisfies Record<Locale, Record<Namespace, object>>;
