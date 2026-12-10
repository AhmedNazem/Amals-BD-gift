'use client';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import { SaveLabel } from './save-label';
import type { Draft } from './artwork-draft';

/**
 * Save and Cancel stay within reach while she works down the page, with one quiet line
 * that says what saving will do, or what it is still waiting for.
 */
export function EditorSaveBar({ draft, hasImage, uploading, uploadFailed, saving, saved, error, onCancel }: {
  draft: Draft;
  hasImage: boolean;
  uploading: boolean;
  uploadFailed: boolean;
  saving: boolean;
  saved: boolean;
  error: string;
  onCancel: () => void;
}) {
  const { t, lang } = useLanguage();
  const missing = [
    !draft.title.trim() && t('a title', 'العنوان'),
    !draft.price.trim() && t('a price', 'السعر'),
    !draft.alt.trim() && t('an image description', 'وصف الصورة'),
  ].filter((item): item is string => !!item);
  const list = new Intl.ListFormat(lang, { type: 'conjunction' }).format(missing);
  const waiting = !hasImage || uploading;
  const hint = error ? error
    : saved ? t('Saved as a private draft.', 'حُفظت كمسودة خاصة.')
    : uploading ? t('Your image is still uploading. Save opens as soon as it is ready.', 'ما زالت الصورة تُرفع. يصبح الحفظ متاحاً حين تجهز.')
    : !hasImage && uploadFailed ? t('The image did not finish uploading. Retry it, or choose another, to save.', 'لم يكتمل رفع الصورة. أعيدي المحاولة أو اختاري صورة أخرى لتتمكني من الحفظ.')
    : !hasImage ? t('Add the painting’s image first, then you can save.', 'أضيفي صورة اللوحة أولاً، ثم يمكنكِ الحفظ.')
    : missing.length ? t(`Still needed: ${list}.`, `ما زال مطلوباً: ${list}.`)
    : t('Saves as a private draft. Visitors see it only after you publish.', 'تُحفظ كمسودة خاصة، ولا يراها الزوار إلا بعد النشر.');
  const state = error ? 'error' : saved ? 'saved' : waiting ? 'waiting' : missing.length ? 'missing' : 'ready';
  return (
    <div className="editor-save-bar" data-state={state}>
      <p id="save-hint" className="save-hint" role={error ? 'alert' : 'status'}>{hint}</p>
      <div className="editor-actions">
        <button type="button" className="text-link" onClick={onCancel} disabled={saving}>
          {t('Cancel', 'إلغاء')}
        </button>
        <button type="submit" className="button dark" disabled={waiting || saving} aria-describedby="save-hint"
          data-state={saved ? 'saved' : saving ? 'saving' : undefined}>
          <SaveLabel state={saved ? 'saved' : saving ? 'saving' : 'idle'} idle={t('Save draft', 'احفظي المسودة')}
            saving={t('Saving…', 'جارٍ الحفظ…')} saved={t('Saved', 'تم الحفظ')} icon={<ArrowUpRight size={17} />} />
        </button>
      </div>
    </div>
  );
}
