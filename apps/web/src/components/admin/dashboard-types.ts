'use client';
export type Owner = { name: string; email: string; twoFactorEnabled: boolean; role: string };
export type Tab = 'studio' | 'inbox' | 'collection' | 'settings' | 'letter';
