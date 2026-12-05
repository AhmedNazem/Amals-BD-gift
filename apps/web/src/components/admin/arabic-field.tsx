'use client';
import type { ChangeEvent } from 'react';

/** Arabic twin of an English field: right-to-left, optional; Arabic pages fall back to English when empty. */
export function ArabicField({ label, value, onChange, maxLength, multiline = false }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  multiline?: boolean;
}) {
  const field = {
    dir: 'rtl' as const,
    lang: 'ar',
    maxLength,
    value,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  return (
    <label className="arabic-field">
      {label}
      {multiline ? <textarea aria-label={label} {...field} /> : <input {...field} />}
    </label>
  );
}
