'use client';
import { useRef, type Dispatch, type SetStateAction } from 'react';
import { validPrice } from '@amal/shared/price';
import type { Draft } from './artwork-draft';
import { DimensionsField } from './dimensions-field';
import { useLanguage } from '@/lib/i18n';

export function ArtworkSizeOptions({draft, setDraft}: {draft: Draft; setDraft: Dispatch<SetStateAction<Draft>>}) {
  const { t } = useLanguage();
  // A steady key per size, so removing one keeps each remaining size's fields with it.
  const keys = useRef(draft.sizeOptions.map((_, index) => index));
  const next = useRef(draft.sizeOptions.length);
  const changeSize = (index: number, key: 'dimensions' | 'price', value: string) => {
    setDraft(current => ({
      ...current,
      sizeOptions: current.sizeOptions.map((size, position) => index === position ? {...size, [key]: value} : size),
    }));
  };
  return (
    <fieldset className="sizes-editor">
      <legend>{t('Additional sizes', 'مقاسات إضافية')}</legend>
      {draft.sizeOptions.map((size, index) => {
        const priced = validPrice(size.price, draft.currency);
        return (
          <div key={keys.current[index]}>
            <DimensionsField required label={t(`Size ${index + 2}`, `المقاس ${index + 2}`)} value={size.dimensions}
              onChange={value => changeSize(index, 'dimensions', value)} />
            <label>
              {t('Total price', 'السعر الإجمالي') + ' (' + draft.currency + ')'}
              <input required inputMode="decimal" value={size.price} aria-invalid={!!size.price && !priced}
                onChange={event => changeSize(index, 'price', event.target.value)} />
              {!!size.price && !priced && <small className="field-note" role="alert">
                {t('A plain amount, like 180 or 180.50, without commas.', 'رقم فقط، مثل 180 أو 180.50، دون فواصل.')}</small>}
            </label>
            <button type="button" aria-label={t('Remove size', 'إزالة المقاس') + ' ' + (index + 2)} onClick={() => {
              keys.current = keys.current.filter((_, position) => position !== index);
              setDraft(current => ({ ...current, sizeOptions: current.sizeOptions.filter((_, position) => position !== index) }));
            }}>{t('Remove', 'إزالة')}</button>
          </div>
        );
      })}
      <button type="button" disabled={draft.sizeOptions.length >= 20} onClick={() => {
        keys.current = [...keys.current, next.current++];
        setDraft(current => ({ ...current, sizeOptions: [...current.sizeOptions, {dimensions: '', price: current.price}] }));
      }}>{t('Add a size', 'إضافة مقاس')}</button>
    </fieldset>
  );
}
