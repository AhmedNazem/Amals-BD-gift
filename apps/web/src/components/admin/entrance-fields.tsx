'use client';
import type { AdminArtwork, RoomLayout } from '@amal/shared';
import { entranceWorks } from '@/lib/entrance-works';

export function EntranceFields({layout, works, change}: {
  layout: RoomLayout;
  works: AdminArtwork[];
  change: (patch: Partial<RoomLayout>) => void;
}) {
  const eligible = works.filter(work => work.image);
  const old = entranceWorks(eligible.filter(work => work.status === 'PUBLISHED' || work.id === layout.featured), layout);
  const slots = layout.entranceSlots ?? [0, 1, 2].map(i => old[i]?.id ?? null);
  function choose(position: number, id: string | null) {
    const next = [...slots];
    const previous = id ? slots.indexOf(id) : -1;
    if (previous >= 0) next[previous] = slots[position];
    next[position] = id;
    change({ entranceSlots: next, featured: null });
  }
  return <fieldset className="studio-fields">
    <legend>Entrance paintings</legend>
    {slots.map((id, position) => <label key={position}>
      Wall position {position + 1}
      <select aria-label={`Wall position ${position + 1}`} value={id ?? ''} onChange={event => choose(position, event.target.value || null)}>
        <option value="">Leave empty</option>
        {id && !eligible.some(work => work.id === id) && <option value={id}>Unavailable painting</option>}
        {eligible.map(work => <option value={work.id} key={work.id}>
          {work.title}{work.status === 'DRAFT' ? ' · draft' : ''}
        </option>)}
      </select>
    </label>)}
  </fieldset>;
}
