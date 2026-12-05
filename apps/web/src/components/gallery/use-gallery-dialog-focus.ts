'use client';
import { useEffect, useRef } from 'react';
export function useGalleryDialogFocus(overlay: boolean, menu: boolean, selectedSlug: string | null) {
  const dialog = useRef<HTMLDivElement>(null);
  const lastWork = useRef<string | null>(null);
  useEffect(() => {
    const returningToMenu = !!lastWork.current && menu && !selectedSlug;
    lastWork.current = selectedSlug;
    if (!overlay) return;
    const previous = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    const focusables = () =>
      Array.from(
        element?.querySelectorAll<HTMLElement>(
          'button:not([disabled]),a[href],input,textarea,[tabindex="0"]',
        ) || [],
      ).filter((e) => e.getClientRects().length);
    const title = returningToMenu ? element?.querySelector<HTMLElement>('.menu-works button.active') : null;
    (title || focusables()[0])?.focus({ preventScroll: true });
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
      window.removeEventListener('keydown', trap);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [overlay, menu, selectedSlug]);
  return dialog;
}
