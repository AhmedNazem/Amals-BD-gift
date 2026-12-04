'use client';
import type { AdminArtwork, RoomLayout } from '@amal/shared';

export function RoomLayoutFields({layout, works, change}: {
  layout: RoomLayout;
  works: AdminArtwork[];
  change: (patch: Partial<RoomLayout>) => void;
}) {
  return (
        <div className="studio-fields">
          <label>
            Floor plan
            <select
              value={layout.shape}
              onChange={(e) => change({ shape: e.target.value as RoomLayout['shape'] })}
            >
              <option value="crescent">Crescent Gallery</option>
              <option value="wide">Wide atelier</option>
              <option value="intimate">Intimate atelier</option>
            </select>
          </label>
          <label>
            Featured painting
            <select
              value={layout.featured ?? ''}
              onChange={(e) => change({ featured: e.target.value || null })}
            >
              <option value="">First published work</option>
              {works
                .filter((a) => a.image)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                    {a.status === 'DRAFT' ? ' · draft' : ''}
                  </option>
                ))}
            </select>
          </label>
          {layout.shape !== "crescent" && (
            <>
              <label>
                Cabinet across
                <input
                  type="range"
                  min="-3.45"
                  max="3.45"
                  step=".05"
                  value={layout.cabinetX}
                  onChange={(e) => change({ cabinetX: +e.target.value })}
                />
              </label>
              <label>
                Cabinet depth
                <input
                  type="range"
                  min="-4"
                  max="2"
                  step=".05"
                  value={layout.cabinetZ}
                  onChange={(e) => change({ cabinetZ: +e.target.value })}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={layout.turned}
                  onChange={(e) => change({ turned: e.target.checked })}
                />{' '}
                Turn cabinet sideways
              </label>
              <label>
                Rose height
                <input
                  type="range"
                  min=".14"
                  max=".31"
                  step=".01"
                  value={layout.roseScale}
                  onChange={(e) => change({ roseScale: +e.target.value })}
                />
              </label>
            </>
          )}
        </div>
  );
}
