import type { Language } from '@amal/shared';

/** How many of these letters she has not opened. */
export const unreadCount = (letters: { readAt: string | null }[]) => letters.filter((letter) => !letter.readAt).length;

/** The menu's small count: nothing when all are read, her own digits, and 99+ past that. */
export function unreadBadge(count: number, lang: Language) {
  if (count <= 0) return '';
  const digits = new Intl.NumberFormat(lang === 'ar' ? 'ar-IQ' : 'en-GB');
  return count > 99 ? `${digits.format(99)}+` : digits.format(count);
}
