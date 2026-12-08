'use client';
import { useEffect, useRef, useState } from 'react';

export function useDraftNavigation(dirty: boolean) {
  const [pending,setPending] = useState<(() => void)|null>(null);
  const bypass = useRef(false);
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event:BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    const click = (event:MouseEvent) => {
      if (bypass.current || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : null;
      const control = target?.closest<HTMLElement>('a[href],.admin-sidebar nav button,.sidebar-bottom button:not(.note-button)');
      if (!control || control.closest('.private-preview') || control.getAttribute('target') === '_blank') return;
      event.preventDefault(); event.stopPropagation();
      setPending(() => () => {
        bypass.current = true;
        try { control.click(); } finally { bypass.current = false; }
      });
    };
    window.addEventListener('beforeunload',beforeUnload);
    document.addEventListener('click',click,true);
    return () => {
      window.removeEventListener('beforeunload',beforeUnload);
      document.removeEventListener('click',click,true);
    };
  }, [dirty]);
  return {
    pending: !!pending,
    leave: (action:() => void) => { if (dirty) setPending(() => action); else action(); },
    stay: () => setPending(null),
    discard: () => { const action = pending; setPending(null); action?.(); },
  };
}
