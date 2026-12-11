'use client';
import { useLanguage } from '@/lib/i18n';
import { useModalFocus } from '@/lib/use-modal-focus';

/** Asks before unsaved work is lost. `plain` is for forms without images: the painting editor mentions uploads. */
export function LeaveDraftDialog({stay,discard,saving,plain=false}: {stay:() => void;discard:() => void;saving:boolean;plain?:boolean}) {
  const { t } = useLanguage();
  useModalFocus(true,'.leave-draft',stay);
  return <div className="confirmation-backdrop"><section className="confirmation leave-draft"
    role="alertdialog" aria-modal="true" aria-labelledby="leave-draft-title" aria-describedby="leave-draft-description">
    <h2 id="leave-draft-title">{plain ? t('Leave without saving?','المغادرة دون حفظ؟') : t('Leave this draft?','مغادرة المسودة؟')}</h2>
    <p id="leave-draft-description">{saving
      ? t('Your draft is being saved. Please wait for it to finish.','جارٍ حفظ مسودتكِ. انتظري حتى يكتمل الحفظ.')
      : plain ? t('Your changes have not been saved. Leaving will discard them.','لم تُحفظ تعديلاتكِ بعد. المغادرة ستلغيها.')
      : t('Your changes have not been saved. Leaving will discard them and cancel any image upload.',
        'لم تُحفظ تعديلاتكِ بعد. المغادرة ستلغيها وتوقف أي رفع للصورة.')}</p>
    <div><button className="button outline" onClick={stay}>{t('Keep editing','متابعة التعديل')}</button>
      <button className="button dark" disabled={saving} onClick={discard}>{t('Discard and leave','تجاهل ومغادرة')}</button></div>
  </section></div>;
}
