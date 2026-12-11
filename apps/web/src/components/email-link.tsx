'use client';
import type { AnchorHTMLAttributes } from 'react';
import { useEmailLink } from './use-email-link';

/** A link to write to Amal; her address appears only when a visitor reaches for it. */
export function EmailLink({ address, query, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & {
  address: string | null; query?: string;
}) {
  return <a {...rest} {...useEmailLink(address, query)} />;
}
