'use client';
import { parseDimensions, toCentimetres } from '@amal/shared/dimensions';
import { validPrice } from '@amal/shared/price';
import { money, useLanguage } from '@/lib/i18n';
import type { Draft } from './artwork-draft';

const box = 112;

/** Every size she offers as visitors will read it, with the sizes drawn to scale against each other. */
export function SizePreview({ draft }: { draft: Draft }) {
  const { t, lang } = useLanguage();
  const sizes = [{ dimensions: draft.dimensions, price: draft.price }, ...draft.sizeOptions].map((size) => {
    const parsed = parseDimensions(size.dimensions);
    return { ...size, cm: parsed && toCentimetres(parsed) };
  });
  const largest = Math.max(1, ...sizes.flatMap((size) => (size.cm ? [size.cm.width, size.cm.height] : [])));
  return (
    <figure className="size-preview">
      <figcaption>{t('What visitors see', 'كما يراها الزوار')}</figcaption>
      <ol>
        {sizes.map((size, index) => (
          <li key={index}>
            <span className="size-preview-frame" aria-hidden="true">
              {size.cm && <i style={{ width: `${(size.cm.width / largest) * box}px`, height: `${(size.cm.height / largest) * box}px` }} />}
            </span>
            <span>{size.dimensions ? <bdi dir="ltr">{size.dimensions}</bdi> : t('Original size', 'المقاس الأصلي')}</span>
            <strong>
              <bdi>{validPrice(size.price, draft.currency) ? money(size.price, draft.currency, lang) : t('Price needed', 'السعر مطلوب')}</bdi>
            </strong>
          </li>
        ))}
      </ol>
    </figure>
  );
}
