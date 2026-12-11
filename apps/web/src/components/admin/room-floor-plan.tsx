'use client';
import { useTranslation } from 'react-i18next';
import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { cabinetSize } from '@/lib/room-layout';
import { CrescentStations } from './crescent-stations';
import { slotsFor } from './entrance-slots';

export function RoomFloorPlan({layout, works, blocked, change, active, choose}: {
  layout: RoomLayout;
  works: AdminArtwork[];
  blocked: boolean;
  change: (patch: Partial<RoomLayout>) => void;
  active: number | null;
  choose: (position: number) => void;
}) {
  const { t } = useTranslation('adminRoom');
  const size = cabinetSize(layout);
  return (
    <>
        {layout.shape === "crescent" ? (
          <div
            className="studio-plan crescent-plan"
            aria-label={t('crescentStations')}
          >
            <div className="crescent-map">
            <svg viewBox="0 0 280 180" role="img" aria-label={t('crescentPlan')}>
              <path
                d="M18 145 A126 126 0 0 1 262 145 L211 145 A76 76 0 0 0 69 145Z"
                fill="#d8cdbb"
                stroke="#524a41"
                strokeWidth="5"
              />
              <path
                d="M43 143 A100 100 0 0 1 237 143"
                fill="none"
                stroke="#726250"
                strokeWidth="2"
                strokeDasharray="3 5"
              />
              {/* Centred on each foot, so right-to-left words stay inside the drawing. */}
              <text x="44" y="169" textAnchor="middle">
                {t('entrance')}
              </text>
              <text x="236" y="169" textAnchor="middle">
                {t('gallery')}
              </text>
            </svg>
            <CrescentStations slots={slotsFor(layout, works)} works={works} active={active} choose={choose} />
            </div>
          </div>
        ) : (
          <div
            className="studio-plan"
            aria-label={t('atelierPlan')}
            onPointerDown={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              change({
                cabinetX: Math.max(
                  -3.45,
                  Math.min(3.45, Math.round((((e.clientX - rect.left) / rect.width) * 10 - 5) * 10) / 10),
                ),
                cabinetZ: Math.max(
                  -4,
                  Math.min(2, Math.round((((e.clientY - rect.top) / rect.height) * 14 - 8.4) * 10) / 10),
                ),
              });
            }}
          >
            <span className="studio-exit">{t('gallery')}</span>
            <span
              className={'studio-cabinet' + (blocked ? ' blocked' : '')}
              style={{
                left: (layout.cabinetX + 5) * 10 + '%',
                top: ((layout.cabinetZ + 8.4) / 14) * 100 + '%',
                width: size.x * 10 + '%',
                height: (size.z / 14) * 100 + '%',
              }}
            >
              {t('cabinet')}
            </span>
            <span className="studio-start">{t('entrance')}</span>
          </div>
        )}
    </>
  );
}
