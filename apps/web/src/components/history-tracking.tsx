'use client';
import { useLayoutEffect } from 'react';
import { installHistoryGuard } from '@/lib/navigation/history-guard';

export function HistoryTracking() {
  useLayoutEffect(() => { installHistoryGuard(); }, []);
  return null;
}
