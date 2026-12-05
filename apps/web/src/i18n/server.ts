import { createInstance } from 'i18next';
import type { Locale } from '@/lib/locale';
import { resources, type Namespace } from './resources';

/** A translator for one request and namespace. Use in server components and generateMetadata. */
export async function getTranslation<N extends Namespace = 'common'>(locale: Locale, namespace: N = 'common' as N) {
  const i18n = createInstance();
  await i18n.init({
    lng: locale,
    fallbackLng: 'en',
    resources,
    ns: [namespace],
    defaultNS: namespace,
    interpolation: { escapeValue: false },
  });
  return i18n.getFixedT<N>(locale, namespace);
}
