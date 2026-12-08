'use client';
import type { Dispatch, SetStateAction } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Draft } from './artwork-draft';
import { ArtworkSizeOptions } from './artwork-size-options';
import { useLanguage } from '@/lib/i18n';
import { ArabicField } from './arabic-field';

export function ArtworkEditorFields({draft, change, setDraft, error, busy, hasImage, onClose, saving}: {
  draft: Draft;
  change: (key: keyof Draft, value: string) => void;
  setDraft: Dispatch<SetStateAction<Draft>>;
  error: string;
  busy: boolean;
  hasImage: boolean;
  onClose: () => void;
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
            onChange={(e) => change('price', e.target.value)}
          />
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
      <ArtworkSizeOptions draft={draft} setDraft={setDraft} />
      <label>
        {t('Dimensions', 'الأبعاد')}
        <input
          placeholder="40 × 60 cm"
          value={draft.dimensions}
          onChange={(e) => change('dimensions', e.target.value)}
        />
      </label>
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
      <label>
        {t('Menu reveal shape', 'شكل ظهور المعاينة')}
        <select value={draft.motif} onChange={(e) => change('motif', e.target.value)}>
          <option value="rose">{t('Rose', 'وردة')}</option>
          <option value="leaf">{t('Leaf', 'ورقة')}</option>
          <option value="music">{t('Melody', 'لحن')}</option>
        </select>
      </label>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <div className="editor-actions">
        <button type="submit" className="button dark" disabled={busy || !hasImage}>
          {busy ? t('Saving…', 'جارٍ الحفظ…') : t('Save draft', 'احفظي المسودة')}
          <ArrowUpRight size={17} />
        </button>
        <button type="button" className="text-link" onClick={onClose}>
          {t('Cancel', 'إلغاء')}
        </button>
      </div>
    </fieldset>
  );
}
