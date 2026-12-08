'use client';
import { useLanguage } from '@/lib/i18n';
import { useModalFocus } from '@/lib/use-modal-focus';

export function LeaveDraftDialog({stay,discard,saving}: {stay:() => void;discard:() => void;saving:boolean}) {
  const { t } = useLanguage();
  useModalFocus(true,'.leave-draft',stay);
  return <div className="confirmation-backdrop"><section className="confirmation leave-draft"
    role="alertdialog" aria-modal="true" aria-labelledby="leave-draft-title" aria-describedby="leave-draft-description">
    <h2 id="leave-draft-title">{t('Leave this draft?','مغادرة المسودة؟')}</h2>
    <p id="leave-draft-description">{saving
      ? t('Your draft is being saved. Please wait for it to finish.','جارٍ حفظ مسودتكِ. انتظري حتى يكتمل الحفظ.')
      : t('Your changes have not been saved. Leaving will discard them and cancel any image upload.',
        'لم تُحفظ تعديلاتكِ بعد. المغادرة ستلغيها وتوقف أي رفع للصورة.')}</p>
    <div><button className="button outline" onClick={stay}>{t('Keep editing','متابعة التعديل')}</button>
      <button className="button dark" disabled={saving} onClick={discard}>{t('Discard and leave','تجاهل ومغادرة')}</button></div>
  </section></div>;
}
