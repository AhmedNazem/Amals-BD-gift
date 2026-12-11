'use client';
import { useState, type MouseEvent } from 'react';
import { revealEmail } from '@/lib/contact-email';

/** Props for an email link whose address is put together only when a visitor reaches for it. */
export function useEmailLink(hidden: string | null, query = '') {
  const [href, setHref] = useState('#');
  const reveal = () => {
    const email = revealEmail(hidden);
    if (email) setHref(`mailto:${email}${query}`);
    return email;
  };
  return {
    href,
    onPointerEnter: reveal,
    onPointerDown: reveal,
    onFocus: reveal,
    onClick: (event: MouseEvent<HTMLAnchorElement>) => {
      if (href !== '#') return;
      event.preventDefault();
      const email = reveal();
      if (email) window.location.href = `mailto:${email}${query}`;
    },
  };
}
