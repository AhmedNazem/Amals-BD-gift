'use client';
import { useEffect, useRef } from 'react';
export function useGalleryDialogFocus(overlay: boolean, menu: boolean, selectedSlug: string | null) {
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!overlay) return;
    const previous = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    const focusables = () =>
      Array.from(
        element?.querySelectorAll<HTMLElement>(
          'button:not([disabled]),a[href],input,textarea,[tabindex="0"]',
        ) || [],
      ).filter((e) => e.getClientRects().length);
    const timer = setTimeout(() => focusables()[0]?.focus({ preventScroll: true }), 50);
    const trap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const all = focusables(),
        first = all[0],
        last = all.at(-1);
      if (!first) return;
      if (
        event.shiftKey &&
        (document.activeElement === first || !element?.contains(document.activeElement))
      ) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', trap);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', trap);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [overlay, menu, selectedSlug]);
  return dialog;
}
