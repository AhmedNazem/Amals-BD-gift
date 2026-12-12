'use client';
import type { Dispatch, SetStateAction } from 'react';
import { EntranceFields } from './entrance-fields';
import type { AdminArtwork, RoomLayout } from '@amal/shared';

// The atelier has one floor plan, the Crescent Gallery, so the studio only asks which paintings hang where.
export function RoomLayoutFields({layout, works, change, onActive, picking, setPicking}: {
  layout: RoomLayout;
  works: AdminArtwork[];
  change: (patch: Partial<RoomLayout>) => void;
  onActive: (position: number | null) => void;
  picking: number | null;
  setPicking: Dispatch<SetStateAction<number | null>>;
}) {
  return (
        <div className="studio-fields">
          <EntranceFields {...{ layout, works, change, onActive, picking, setPicking }} />
        </div>
  );
}
