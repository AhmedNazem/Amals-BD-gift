'use client';
import { useEffect, useState } from 'react';
import { request } from './api';
import { unreadCount } from './unread';

/** Unread enquiries, counted once she is signed in; Enquiries keeps the count current as she reads. */
export function useUnreadLetters(signedIn: string | undefined) {
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    if (!signedIn) { setUnread(0); return; }
    let live = true;
    request<{ enquiries: { readAt: string | null }[] }>('enquiries?offset=0')
      .then((v) => { if (live) setUnread(unreadCount(v.enquiries)); })
      .catch(() => { /* The count is a courtesy; Enquiries itself reports a failure. */ });
    return () => { live = false; };
  }, [signedIn]);
  return [unread, setUnread] as const;
}
