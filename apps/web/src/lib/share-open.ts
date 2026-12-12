import { useSyncExternalStore } from 'react';

/** Whether a share card is open: the 3D room behind it stops drawing while it is. */
let open = false;
const listeners = new Set<() => void>();
export const sharingNow = () => open;
export function onSharing(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function setSharing(value: boolean) {
  if (value === open) return;
  open = value;
  listeners.forEach((listener) => listener());
}
export const useSharing = () => useSyncExternalStore(onSharing, sharingNow, () => false);
