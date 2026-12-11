'use client';
import { useEffect, useRef, useState } from 'react';
import { registerHistoryCheck } from '@/lib/navigation/history-guard';

export function useDraftNavigation(dirty: boolean) {
  const [pending,setPending] = useState<(() => void)|null>(null);
  const [historyPending,setHistoryPending] = useState(false);
  const decision = useRef<((accept:boolean) => void)|null>(null);
  const bypass = useRef(false);
  const approvedLanguageExit = useRef(false);
  useEffect(() => {
    if (!dirty) return;
    const unregister = registerHistoryCheck(() => new Promise<boolean>(resolve => {
      decision.current = resolve;
      setHistoryPending(true);
    }));
    const beforeUnload = (event:BeforeUnloadEvent) => {
      if (approvedLanguageExit.current) return;
      event.preventDefault(); event.returnValue = '';
    };
    const click = (event:MouseEvent) => {
      if (bypass.current || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const target = event.target instanceof Element ? event.target : null;
      const control = target?.closest<HTMLElement>('a[href],.sidebar-bottom button:not(.note-button)');
      if (!control || control.closest('.private-preview') || control.getAttribute('target') === '_blank' || control.getAttribute('href')?.startsWith('#')) return;
      event.preventDefault(); event.stopPropagation();
      setPending(() => () => {
        if (control.matches('a.language-switch')) approvedLanguageExit.current = true;
        bypass.current = true;
        try { control.click(); } finally { bypass.current = false; }
      });
    };
    window.addEventListener('beforeunload',beforeUnload);
    document.addEventListener('click',click,true);
    return () => {
      unregister();
      decision.current?.(false);
      decision.current = null;
      window.removeEventListener('beforeunload',beforeUnload);
      document.removeEventListener('click',click,true);
    };
  }, [dirty]);
  const resolveHistory = (accept:boolean) => {
    decision.current?.(accept);
    decision.current = null;
    setHistoryPending(false);
  };
  return {
    pending: !!pending || historyPending,
    leave: (action:() => void) => { if (dirty) setPending(() => action); else action(); },
    stay: () => { setPending(null); resolveHistory(false); },
    discard: () => {
      if (historyPending) { resolveHistory(true); return; }
      const action = pending; setPending(null); action?.();
    },
  };
}
