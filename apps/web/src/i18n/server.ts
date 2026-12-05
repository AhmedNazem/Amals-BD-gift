import { createInstance, type TFunction } from 'i18next';
import type { Locale } from '@/lib/locale';
import { resources, type Namespace } from './resources';

/** A translator for one request. Use in server components and generateMetadata. */
export async function getTranslation(locale: Locale, namespace: Namespace = 'common'): Promise<TFunction> {
  const i18n = createInstance();
  await i18n.init({
    lng: locale,
    fallbackLng: 'en',
    resources,
    ns: [namespace],
    defaultNS: namespace,
    interpolation: { escapeValue: false },
  });
  return i18n.getFixedT(locale, namespace);
}
