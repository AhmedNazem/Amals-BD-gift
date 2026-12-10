import type { Locale } from '@/lib/locale';
import enCommon from './locales/en/common.json';
import arCommon from './locales/ar/common.json';
import enVisitor from './locales/en/visitor.json';
import arVisitor from './locales/ar/visitor.json';
import enReveal from './locales/en/admin-reveal.json';
import arReveal from './locales/ar/admin-reveal.json';
import enPresets from './locales/en/reveal-presets.json';
import arPresets from './locales/ar/reveal-presets.json';

import enRoom from './locales/en/admin-room.json';
import arRoom from './locales/ar/admin-room.json';
import enNotes from './locales/en/admin-notes.json';
import arNotes from './locales/ar/admin-notes.json';

export const namespaces = ['common', 'visitor', 'adminReveal', 'adminNotes', 'adminRoom'] as const;
export type Namespace = (typeof namespaces)[number];

export const resources = {
  en: { adminRoom: enRoom, adminNotes:enNotes, common: enCommon, visitor: enVisitor, adminReveal: { ...enReveal, ...enPresets } },
  ar: { adminRoom: arRoom, adminNotes:arNotes, common: arCommon, visitor: arVisitor, adminReveal: { ...arReveal, ...arPresets } },
} satisfies Record<Locale, Record<Namespace, object>>;
