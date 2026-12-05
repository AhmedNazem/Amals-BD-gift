'use client';
import type { Dispatch, SetStateAction } from 'react';
import type { Draft } from './artwork-draft';
import { useLanguage } from '@/lib/i18n';

export function ArtworkSizeOptions({draft, setDraft}: {draft: Draft; setDraft: Dispatch<SetStateAction<Draft>>}) {
  const { t } = useLanguage();
  const changeSize = (index: number, key: 'dimensions' | 'price', value: string) => {
    setDraft(current => ({
      ...current,
      sizeOptions: current.sizeOptions.map((size, position) => index === position ? {...size, [key]: value} : size),
    }));
  };
  return (
    <fieldset className="sizes-editor">
      <legend>{t('Additional sizes', 'مقاسات إضافية')}</legend>
      {draft.sizeOptions.map((size, index) => (
        <div key={index}>
          {(['dimensions', 'price'] as const).map(key => (
            <label key={key}>
              {key === 'price' ? t('Total price', 'السعر الإجمالي') + ' (' + draft.currency + ')' : t('Size, including units', 'المقاس مع الوحدة')}
              <input required value={size[key]} onChange={event => changeSize(index, key, event.target.value)} />
            </label>
          ))}
          <button type="button" aria-label={t('Remove size', 'إزالة المقاس') + ' ' + (index + 1)} onClick={() => setDraft(current => ({
            ...current,
            sizeOptions: current.sizeOptions.filter((_, position) => position !== index),
          }))}>{t('Remove', 'إزالة')}</button>
        </div>
      ))}
      <button type="button" disabled={draft.sizeOptions.length >= 20} onClick={() => setDraft(current => ({
        ...current,
        sizeOptions: [...current.sizeOptions, {dimensions: '', price: current.price}],
      }))}>{t('Add a size', 'إضافة مقاس')}</button>
    </fieldset>
  );
}
