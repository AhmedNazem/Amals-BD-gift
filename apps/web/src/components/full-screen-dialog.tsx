'use client';
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

type Props = {
  className: string; label: string; onClose: () => void;
  onKeyDown?: (event: KeyboardEvent) => void; children: ReactNode;
};

/** A modal over the whole screen. Mount it to open it; focus returns where it was when it goes. */
export function FullScreenDialog({ className, label, onClose, onKeyDown, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    const previous = document.activeElement as HTMLElement | null;
    element.showModal();
    return () => {
      element.close();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(
    // The page underneath listens for Escape, arrows and swipes; none of them may reach it from here.
    <dialog
      ref={dialog}
      className={className}
      aria-label={label}
      data-lenis-prevent
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onKeyDown={(event) => { event.stopPropagation(); onKeyDown?.(event); }}
      onTouchStart={(event) => event.stopPropagation()}
      onTouchEnd={(event) => event.stopPropagation()}
    >
      {children}
    </dialog>,
    document.body,
  );
}
