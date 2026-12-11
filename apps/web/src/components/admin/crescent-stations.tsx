'use client';
import { useTranslation } from 'react-i18next';
import type { AdminArtwork } from '@amal/shared';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';
import { stationOnPlan } from './room-stations';

/** The three wall positions drawn on the crescent: her painting's thumbnail, or an empty frame. Tapping one opens its choice. */
export function CrescentStations({ slots, works, active, choose }: {
  slots: (string | null)[];
  works: AdminArtwork[];
  active: number | null;
  choose: (position: number) => void;
}) {
  const { t } = useTranslation('adminRoom');
  const { lang } = useLanguage();
  return <>
    {slots.map((id, position) => {
      const point = stationOnPlan(position), work = id ? works.find(w => w.id === id) : undefined;
      const number = (position + 1).toLocaleString(lang === 'ar' ? 'ar-IQ' : 'en-GB');
      const what = work ? pick(lang, work.title, work.titleAr) : id ? t('unavailable') : t('leaveEmpty');
      return <button type="button" key={position} onClick={() => choose(position)}
        className={'plan-station' + (active === position ? ' active' : '') + (work?.image ? '' : ' empty')}
        style={{ left: (point.x / 280) * 100 + '%', top: (point.y / 180) * 100 + '%' }}
        aria-label={t('stationLabel', { position: t('wallPosition', { number }), painting: what })}>
        {work?.image && <img key={work.id} src={work.image.thumbnail} alt="" loading="lazy" decoding="async"
          style={{ viewTransitionName: `station-${work.id}`, viewTransitionClass: 'room-swap' }} />}
        <span aria-hidden="true">{number}</span>
      </button>;
    })}
  </>;
}
