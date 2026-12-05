import type { resources } from './resources';

/** Makes every translation key a compile-time check. English is the source of truth. */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: (typeof resources)['en'];
  }
}
