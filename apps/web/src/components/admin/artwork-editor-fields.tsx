'use client';
import type { Dispatch, SetStateAction } from 'react';
import type { Draft } from './artwork-draft';
import { ArtworkSizeOptions } from './artwork-size-options';
import { useLanguage } from '@/lib/i18n';
import { ArabicField } from './arabic-field';
import { validPrice } from '@amal/shared/price';
import { DimensionsField } from './dimensions-field';
import { SizePreview } from './size-preview';

export function ArtworkEditorFields({draft, change, setDraft, saving}: {
  draft: Draft;
  change: (key: keyof Draft, value: string) => void;
  setDraft: Dispatch<SetStateAction<Draft>>;
  saving: boolean;
}) {
  const {t} = useLanguage();
  return (
    <fieldset className="editor-fields" disabled={saving}>
      <div className="field-pair">
        <label>
          {t('Title', 'العنوان · إنجليزي')}
          <input
            required
            maxLength={160}
            value={draft.title}
            onChange={(e) => change('title', e.target.value)}
          />
        </label>
        <ArabicField label={t('Title · Arabic', 'العنوان · عربي')} value={draft.titleAr} onChange={(v) => change('titleAr', v)} maxLength={160} />
      </div>
      <div className="field-pair">
        <label>
          {t('Price', 'السعر')}
          <input
            required
            type="text"
            inputMode="decimal"
            placeholder="180"
            value={draft.price}
            aria-invalid={!!draft.price && !validPrice(draft.price, draft.currency)}
            onChange={(e) => change('price', e.target.value)}
          />
          {!!draft.price && !validPrice(draft.price, draft.currency) && <small className="field-note" role="alert">
            {t('A plain amount, like 180 or 180.50, without commas.', 'رقم فقط، مثل 180 أو 180.50، دون فواصل.')}</small>}
        </label>
        <label>
          {t('Currency', 'العملة')}
          <select value={draft.currency} onChange={(e) => change('currency', e.target.value)}>
            {['USD', 'IQD', 'EUR', 'GBP', 'AED', 'SAR', 'KWD', 'BHD', 'JOD'].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="field-pair">
        <label>
          {t('Medium', 'الخامة · إنجليزي')}
          <input value={draft.medium} onChange={(e) => change('medium', e.target.value)} />
        </label>
        <ArabicField label={t('Medium · Arabic', 'الخامة · عربي')} value={draft.mediumAr} onChange={(v) => change('mediumAr', v)} maxLength={200} />
      </div>
      <DimensionsField label={t('Dimensions', 'الأبعاد')} value={draft.dimensions} onChange={(v) => change('dimensions', v)} />
      <ArtworkSizeOptions draft={draft} setDraft={setDraft} />
      <SizePreview draft={draft} />
      <label>
        {t('The story', 'الحكاية · إنجليزي')}
        <textarea
          aria-label={t('The story', 'الحكاية · إنجليزي')}
          maxLength={6000}
          value={draft.description}
          onChange={(e) => change('description', e.target.value)}
        />
      </label>
      <ArabicField multiline label={t('The story · Arabic', 'الحكاية · عربي')} value={draft.descriptionAr} onChange={(v) => change('descriptionAr', v)} maxLength={6000} />

      <div className="field-pair">
        <label>
          {t('Image description', 'وصف الصورة · إنجليزي')}
          <input
            required
            maxLength={400}
            value={draft.alt}
            onChange={(e) => change('alt', e.target.value)}
          />
        </label>
        <ArabicField label={t('Image description · Arabic', 'وصف الصورة · عربي')} value={draft.altAr} onChange={(v) => change('altAr', v)} maxLength={400} />
      </div>
      <p className="fine-print">
        {t(
          'Describe what is visible for visitors using screen readers.',
          'صفي محتوى الصورة لزوار قارئات الشاشة.',
        )}
      </p>
      <p className="fine-print">
        {t('Arabic fields are optional. Arabic pages show the English text when one is empty.', 'الحقول العربية اختيارية، وتظهر النسخة الإنجليزية في الصفحات العربية عند تركها فارغة.')}
      </p>
    </fieldset>
  );
}
