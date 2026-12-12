'use client';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
import { canMorph, morph } from '@/lib/view-transition';
import { unfold } from '@/lib/motion';
import { slotsFor } from './entrance-slots';
import { pickerChoices, placeInSlot } from './picker-choices';
import { PicturePicker } from './picture-picker';
import { RowPicture } from './row-picture';
import { fliesIn, prepareFlight } from './room-flight';

/** The three wall positions, each showing its painting; tapping one opens a sheet of her paintings to choose from. */
export function EntranceFields({layout, works, change, onActive, picking, setPicking}: {
  layout: RoomLayout;
  works: AdminArtwork[];
  change: (patch: Partial<RoomLayout>) => void;
  onActive: (position: number | null) => void;
  picking: number | null;
  setPicking: Dispatch<SetStateAction<number | null>>;
}) {
  const { t } = useTranslation('adminRoom');
  const { lang } = useLanguage();
  const number = (position: number) => (position + 1).toLocaleString(lang === 'ar' ? 'ar-IQ' : 'en-GB');
  const wall = (position: number) => t('wallPosition', { number: number(position) });
  const slots = slotsFor(layout, works);
  const choices = pickerChoices(works, slots);
  // With reduced motion the sheet only fades: an unfolding height is movement too.
  const fold = useReducedMotion() ? { opacity: 0 } : { height: 0, opacity: 0 };
  // The painting that just flew in lands as itself, without fading in on top of its own flight.
  const [flown, setFlown] = useState<string | null>(null);
  const back = (position: number) => document.getElementById(`wall-position-${position}`)?.focus({ preventScroll: true });
  const close = (position: number) => { setPicking(null); back(position); };
  // A swap glides: the two paintings travel to their new places on the drawing and in this list. A painting new to
  // the walls flies there from the sheet instead. The sheet folds only once they have landed: folding shortens the
  // page, and a page that moves under pictures in flight would leave them where it used to be.
  const choose = (position: number, id: string | null, picture: HTMLImageElement | null) => {
    const fly = !!picture && canMorph() && fliesIn(slots, position, id);
    const land = fly ? prepareFlight(picture, id!) : () => {};
    morph(() => {
      land();
      setFlown(fly ? id : null);
      change({ entranceSlots: placeInSlot(slots, position, id), featured: null });
    }, 'room-swap').then(() => setPicking((open) => (open === position ? null : open)));
    back(position);
  };
  return <fieldset className="studio-group">
    <legend><span>01</span>{t('entrancePaintings')}</legend>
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
              {work?.image && <RowPicture key={work.id} id={work.id} src={work.image.thumbnail} arrive={flown !== work.id} />}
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
              number={number} onPick={(next, picture) => choose(position, next, picture)} onClose={() => close(position)} />
          </m.div>}
        </AnimatePresence>
      </div>;
    })}
  </fieldset>;
}
