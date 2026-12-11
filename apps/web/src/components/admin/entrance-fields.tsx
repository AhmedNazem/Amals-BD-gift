'use client';
import { useTranslation } from 'react-i18next';
import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
import { slotsFor } from './entrance-slots';

export function EntranceFields({layout, works, change, onActive}: {
  layout: RoomLayout;
  works: AdminArtwork[];
  change: (patch: Partial<RoomLayout>) => void;
  onActive: (position: number | null) => void;
}) {
  const { t } = useTranslation('adminRoom');
  const { lang } = useLanguage();
  const wall = (position: number) => t('wallPosition', { number: (position + 1).toLocaleString(lang === 'ar' ? 'ar-IQ' : 'en-GB') });
  const eligible = works.filter(work => work.image);
  const slots = slotsFor(layout, works);
  function choose(position: number, id: string | null) {
    const next = [...slots];
    const previous = id ? slots.indexOf(id) : -1;
    if (previous >= 0) next[previous] = slots[position];
    next[position] = id;
    change({ entranceSlots: next, featured: null });
  }
  return <fieldset className="studio-group">
    <legend><span>02</span>{t('entrancePaintings')}</legend>
    {slots.map((id, position) => <label key={position}>
      {wall(position)}
      <select id={`wall-position-${position}`} aria-label={wall(position)} value={id ?? ''}
        onFocus={() => onActive(position)} onBlur={() => onActive(null)} onChange={event => choose(position, event.target.value || null)}>
        <option value="">{t('leaveEmpty')}</option>
        {id && !eligible.some(work => work.id === id) && <option value={id}>{t('unavailable')}</option>}
        {eligible.map(work => <option value={work.id} key={work.id}>
          {work.status === 'DRAFT' ? t('draftWork', { title: pick(lang, work.title, work.titleAr) }) : pick(lang, work.title, work.titleAr)}
        </option>)}
      </select>
    </label>)}
  </fieldset>;
}
