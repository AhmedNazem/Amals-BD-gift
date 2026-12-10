'use client';
import type { ReactNode } from 'react';

export type SaveState = 'idle' | 'saving' | 'saved';

/** A save button's words: a turning ring while saving, then a check that draws itself. */
export function SaveLabel({ state, idle, saving, saved, icon }: {
  state: SaveState;
  idle: string;
  saving: string;
  saved: string;
  icon?: ReactNode;
}) {
  if (state === 'saving') return <><i className="working-ring" aria-hidden="true" />{saving}</>;
  if (state === 'saved')
    return (
      <>
        <svg className="save-check" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8.6 6.4 12 13 4.6" pathLength={1} />
        </svg>
        {saved}
      </>
    );
  return <>{idle}{icon}</>;
}
