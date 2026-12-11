import type { AdminArtwork } from '@amal/shared';

export type PickerChoice = { work: AdminArtwork; hungAt: number | null };

/** Paintings she can hang: published first, then drafts, each with the wall position it already holds. */
export function pickerChoices(works: AdminArtwork[], slots: (string | null)[]): PickerChoice[] {
  const pictured = works.filter((work) => work.image);
  const ordered = [...pictured.filter((w) => w.status === 'PUBLISHED'), ...pictured.filter((w) => w.status !== 'PUBLISHED')];
  return ordered.map((work) => {
    const at = slots.indexOf(work.id);
    return { work, hungAt: at >= 0 ? at : null };
  });
}

/** Hangs `id` at `position`; a painting already hung elsewhere trades places with what was there. */
export function placeInSlot(slots: (string | null)[], position: number, id: string | null): (string | null)[] {
  const next = [...slots];
  const previous = id ? slots.indexOf(id) : -1;
  if (previous >= 0) next[previous] = slots[position];
  next[position] = id;
  return next;
}
