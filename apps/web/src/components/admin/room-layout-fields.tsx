'use client';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { EntranceFields } from './entrance-fields';
import type { AdminArtwork, RoomLayout } from '@amal/shared';

export function RoomLayoutFields({layout, works, change, onActive, picking, setPicking}: {
  layout: RoomLayout;
  works: AdminArtwork[];
  change: (patch: Partial<RoomLayout>) => void;
  onActive: (position: number | null) => void;
  picking: number | null;
  setPicking: Dispatch<SetStateAction<number | null>>;
}) {
  const { t } = useTranslation('adminRoom');
  return (
        <div className="studio-fields">
          <fieldset className="studio-group">
            <legend><span>01</span>{t('floorPlan')}</legend>
            <select
              aria-label={t('floorPlan')}
              value={layout.shape}
              onChange={(e) => change({ shape: e.target.value as RoomLayout['shape'] })}
            >
              <option value="crescent">{t('crescent')}</option>
              <option value="wide">{t('wide')}</option>
              <option value="intimate">{t('intimate')}</option>
            </select>
          </fieldset>
          <EntranceFields {...{ layout, works, change, onActive, picking, setPicking }} />
          {layout.shape !== "crescent" && (
            <fieldset className="studio-group">
              <legend><span>03</span>{t('cabinetGroup')}</legend>
              <label>
                {t('cabinetAcross')}
                {/* Left stays left, matching the floor plan, in Arabic too. */}
                <input
                  dir="ltr"
                  type="range"
                  min="-3.45"
                  max="3.45"
                  step=".05"
                  value={layout.cabinetX}
                  onChange={(e) => change({ cabinetX: +e.target.value })}
                />
              </label>
              <label>
                {t('cabinetDepth')}
                <input
                  type="range"
                  min="-4"
                  max="2"
                  step=".05"
                  value={layout.cabinetZ}
                  onChange={(e) => change({ cabinetZ: +e.target.value })}
                />
              </label>
              <label className="studio-check">
                <input
                  type="checkbox"
                  checked={layout.turned}
                  onChange={(e) => change({ turned: e.target.checked })}
                />
                {t('turnCabinet')}
              </label>
              <label>
                {t('roseHeight')}
                <input
                  type="range"
                  min=".14"
                  max=".31"
                  step=".01"
                  value={layout.roseScale}
                  onChange={(e) => change({ roseScale: +e.target.value })}
                />
              </label>
            </fieldset>
          )}
        </div>
  );
}
