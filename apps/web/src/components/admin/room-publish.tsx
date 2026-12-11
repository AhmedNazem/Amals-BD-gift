'use client';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { AnimatePresence, useIsPresent } from 'motion/react';
import * as m from 'motion/react-m';
import { rise, veil } from '@/lib/motion';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
import { useModalFocus } from '@/lib/use-modal-focus';
import { Toast } from './dashboard-toasts';
import type { RoomChange } from './room-changes';

/** Publishing asks once, listing what visitors will see change, so the live room never changes by surprise. */
export function PublishDialog({ changes, works, publish, cancel }: {
  changes: RoomChange[];
  works: AdminArtwork[];
  publish: () => void;
  cancel: () => void;
}) {
  const { t } = useTranslation('adminRoom');
  const { lang } = useLanguage();
  const present = useIsPresent();
  useModalFocus(present, '.publish-room', cancel);
  const number = (position: number) => (position + 1).toLocaleString(lang === 'ar' ? 'ar-IQ' : 'en-GB');
  const title = (id: string | null) => {
    if (!id) return t('emptyWall');
    const work = works.find((w) => w.id === id);
    return work ? pick(lang, work.title, work.titleAr) : t('unavailable');
  };
  const line = (change: RoomChange) => {
    if (change.kind === 'shape') return t('changeShape', { from: t(change.from), to: t(change.to) });
    if (change.kind === 'wall') return t('changeWall', {
      position: t('wallPosition', { number: number(change.position) }), from: title(change.from), to: title(change.to),
    });
    return t(change.kind === 'cabinet' ? 'changeCabinet' : 'changeRose');
  };
  return <m.div className="confirmation-backdrop" {...veil}><m.section className="confirmation publish-room" {...rise} inert={!present}
    role="alertdialog" aria-modal="true" aria-labelledby="publish-room-title" aria-describedby="publish-room-changes">
    <h2 id="publish-room-title">{t('publishTitle')}</h2>
    <div id="publish-room-changes" className="publish-summary">
      <p>{t(changes.length ? 'publishIntro' : 'publishNoList')}</p>
      {changes.length > 0 && <ul className="publish-changes">
        {changes.map((change, i) => <li key={i}>{line(change)}</li>)}
      </ul>}
    </div>
    <div><button className="button outline" onClick={cancel}>{t('keepEditing')}</button>
      <button className="button dark" onClick={publish}>{t('publish')}</button></div>
  </m.section></m.div>;
}

/** After publishing, a notice offers to put the previous room back, for a short while. */
export function PublishedNotice({ open, undo, close, busy }: { open: boolean; undo: () => void; close: () => void; busy: boolean }) {
  const { t } = useTranslation('adminRoom');
  return <div className="dashboard-toasts room-published">
    {/* The region stays, so the notice can leave gracefully and screen readers keep listening. */}
    <div role="status">
      <AnimatePresence>
        {open && <Toast key="published" tone="notice" seconds={12} onDone={close} label={t('dismiss')}>
          <Check size={16} aria-hidden="true" />
          <span>{t('published')}</span>
          <button disabled={busy} onClick={undo}>{t('undo')}</button>
        </Toast>}
      </AnimatePresence>
    </div>
  </div>;
}
