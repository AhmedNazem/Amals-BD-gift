import { expect, it } from 'vitest';
import { unreadBadge, unreadCount } from '../apps/web/src/components/admin/unread';

it('counts the letters she has not read', () => {
  expect(unreadCount([])).toBe(0);
  expect(unreadCount([{ readAt: null }, { readAt: '2026-12-09T10:00:00Z' }, { readAt: null }])).toBe(2);
});

it('shows nothing for none, the number in her language, and caps a long list', () => {
  expect(unreadBadge(0, 'en')).toBe('');
  expect(unreadBadge(3, 'en')).toBe('3');
  expect(unreadBadge(3, 'ar')).toBe('٣');
  expect(unreadBadge(100, 'en')).toBe('99+');
  expect(unreadBadge(250, 'ar')).toBe('٩٩+');
});
