'use client';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { useIsPresent } from 'motion/react';
import * as m from 'motion/react-m';
import { rise, veil } from '@/lib/motion';

export function DeleteArtworkDialog({deleting, busy, cancel, remove}: {
  deleting: AdminArtwork;
  busy: string;
  cancel: () => void;
  remove: () => void;
}) {
  const {t} = useLanguage();
  const present = useIsPresent();
  return (
        <m.div className="confirmation-backdrop" {...veil}>
          <m.section
            {...rise}
            inert={!present}
            className="confirmation"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <p className="eyebrow">{t('A PERMANENT CHANGE', 'تغيير دائم')}</p>
            <h2 id="delete-title">{t('Remove this work?', 'حذف هذا العمل؟')}</h2>
            <p>
              {t(
                `“${deleting.title}” will leave your collection and the gallery. Its old public image link will stop working.`,
                `ستُحذف «${deleting.titleAr || deleting.title}» من أعمالكِ والمعرض ويتوقف رابط صورتها العام.`,
              )}
            </p>
            <div>
              <button className="button outline" onClick={cancel}>
                {t('Keep it', 'احتفظي به')}
              </button>
              <button className="button dark" disabled={!!busy} aria-busy={!!busy} onClick={remove}>
                {busy && <i className="working-ring" aria-hidden="true" />}
                {busy ? t('Deleting…', 'جارٍ الحذف…') : t('Delete work', 'احذفي العمل')}
              </button>
            </div>
          </m.section>
        </m.div>

  );
}
