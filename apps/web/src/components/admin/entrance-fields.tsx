'use client';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
import { morph } from '@/lib/view-transition';
import { unfold } from '@/lib/motion';
import { slotsFor } from './entrance-slots';
import { pickerChoices, placeInSlot } from './picker-choices';
import { PicturePicker } from './picture-picker';
import { RowPicture } from './row-picture';

/** The three wall positions, each showing its painting; tapping one opens a sheet of her paintings to choose from. */
export function EntranceFields({layout, works, change, onActive, picking, setPicking}: {
  layout: RoomLayout;
  works: AdminArtwork[];
  change: (patch: Partial<RoomLayout>) => void;
  onActive: (position: number | null) => void;
  picking: number | null;
  setPicking: (position: number | null) => void;
}) {
  const { t } = useTranslation('adminRoom');
  const { lang } = useLanguage();
  const number = (position: number) => (position + 1).toLocaleString(lang === 'ar' ? 'ar-IQ' : 'en-GB');
  const wall = (position: number) => t('wallPosition', { number: number(position) });
  const slots = slotsFor(layout, works);
  const choices = pickerChoices(works, slots);
  // With reduced motion the sheet only fades: an unfolding height is movement too.
  const fold = useReducedMotion() ? { opacity: 0 } : { height: 0, opacity: 0 };
  const close = (position: number) => {
    setPicking(null);
    document.getElementById(`wall-position-${position}`)?.focus({ preventScroll: true });
  };
  // A swap glides: the two paintings travel to their new places on the drawing and in this list.
  const choose = (position: number, id: string | null) => {
    morph(() => change({ entranceSlots: placeInSlot(slots, position, id), featured: null }));
    close(position);
  };
  return <fieldset className="studio-group">
    <legend><span>02</span>{t('entrancePaintings')}</legend>
    {slots.map((id, position) => {
      const work = id ? works.find((w) => w.id === id) : undefined;
      const open = picking === position;
      const title = work ? pick(lang, work.title, work.titleAr) : id ? t('unavailable') : t('leaveEmpty');
      return <div className={'wall-row' + (open ? ' open' : '')} key={position}>
        <button type="button" id={`wall-position-${position}`} className="wall-choice"
          aria-expanded={open} aria-controls={`wall-picker-${position}`}
          onFocus={() => onActive(position)} onBlur={() => onActive(null)}
          onClick={() => setPicking(open ? null : position)}>
          <span className={'wall-thumb' + (work?.image ? '' : ' empty')} aria-hidden="true">
            <AnimatePresence initial={false}>
              {work?.image && <RowPicture key={work.id} id={work.id} src={work.image.thumbnail} />}
            </AnimatePresence>
          </span>
          <span className="wall-text">
            <small>{wall(position)}</small>
            <span>{title}{work?.status === 'DRAFT' && <em> · {t('draftTag')}</em>}</span>
          </span>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
        {/* The sheet unfolds under its row and folds away again, rather than appearing and vanishing. */}
        <AnimatePresence initial={false}>
          {open && <m.div key="sheet" className="picker-fold"
            initial={fold} animate={{ height: 'auto', opacity: 1 }} exit={fold} transition={unfold}>
            <PicturePicker id={`wall-picker-${position}`} label={wall(position)} current={id} choices={choices}
              number={number} onPick={(next) => choose(position, next)} onClose={() => close(position)} />
          </m.div>}
        </AnimatePresence>
      </div>;
    })}
  </fieldset>;
}
