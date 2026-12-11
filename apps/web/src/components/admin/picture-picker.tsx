'use client';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { useIsPresent } from 'motion/react';
import * as m from 'motion/react-m';
import { quick, stagger } from '@/lib/motion';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
import type { PickerChoice } from './picker-choices';

/**
 * A sheet of her paintings for one wall position: "Leave empty" first, published paintings, then drafts.
 * The current choice is ringed; a painting hung elsewhere says where, because choosing it trades their places.
 */
export function PicturePicker({ id, label, current, choices, number, onPick, onClose }: {
  id: string;
  label: string;
  current: string | null;
  choices: PickerChoice[];
  number: (position: number) => string;
  onPick: (id: string | null, picture: HTMLImageElement | null) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation('adminRoom');
  const { lang } = useLanguage();
  const sheet = useRef<HTMLDivElement>(null);
  // While the sheet folds away it can no longer be chosen from.
  const present = useIsPresent();
  // Opening moves the keyboard onto the current choice, so arrows start from where she is.
  useEffect(() => {
    sheet.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
  }, []);
  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const tiles = [...(sheet.current?.querySelectorAll<HTMLElement>('[role="radio"]') ?? [])];
    const at = tiles.indexOf(document.activeElement as HTMLElement);
    const back = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft', ahead = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight';
    const step = { [back]: -1, ArrowUp: -1, [ahead]: 1, ArrowDown: 1 }[event.key];
    if (event.key === 'Escape') { event.preventDefault(); onClose(); return; }
    let next = step ? (at + step + tiles.length) % tiles.length : -1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tiles.length - 1;
    if (next < 0) return;
    event.preventDefault();
    tiles[next]?.focus();
  };
  let order = 0;
  // Each picture arrives a moment after the one before it.
  const tile = (value: string | null, body: React.ReactNode, extra = '') => {
    const checked = value === current;
    return <m.button type="button" role="radio" aria-checked={checked} tabIndex={checked ? 0 : -1}
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ ...quick, delay: 0.06 + stagger(order++) }}
      className={'picker-tile' + extra} onClick={(event) => onPick(value, event.currentTarget.querySelector('img'))} key={value ?? 'empty'}>{body}</m.button>;
  };
  const hasCurrent = current === null || choices.some((choice) => choice.work.id === current);
  return (
    <div className="picture-picker" id={id} inert={!present}>
      <div className="picker-head">
        <p>{t('pickerHint')}</p>
        <button type="button" className="picker-close" onClick={onClose} aria-label={t('closePicker')}><X size={16} /></button>
      </div>
      <div role="radiogroup" aria-label={label} ref={sheet} onKeyDown={move} className="picker-sheet">
        {tile(null, <><span className="picker-frame" aria-hidden="true" /><span className="picker-title">{t('leaveEmpty')}</span></>, ' empty')}
        {!hasCurrent && tile(current, <><span className="picker-frame" aria-hidden="true" />
          <span className="picker-title">{t('unavailable')}</span></>, ' empty')}
        {choices.map(({ work, hungAt }) => tile(work.id, <>
          <img src={work.image!.thumbnail} alt="" loading="lazy" decoding="async" />
          <span className="picker-title">{pick(lang, work.title, work.titleAr)}</span>
          {work.status === 'DRAFT' && <span className="picker-tag">{t('draftTag')}</span>}
          {hungAt !== null && work.id !== current && <span className="picker-where">{t('hungAt', { number: number(hungAt) })}</span>}
        </>, work.status === 'DRAFT' ? ' draft' : ''))}
      </div>
    </div>
  );
}
