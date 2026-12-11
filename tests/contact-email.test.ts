import { describe, it, expect } from 'vitest';
import { hideEmail, revealEmail } from '../packages/shared/src/contact-email.js';

const harvester = /[\w.+-]+@[\w-]+\.[\w.]+/;

describe("Amal's public contact email in the page", () => {
  it('leaves nothing a bot scanning for addresses would recognise', () => {
    const hidden = hideEmail('amal.studio@example.com')!;
    expect(hidden).not.toMatch(harvester);
    expect(hidden).not.toContain('@');
    expect(hidden).not.toContain('amal.studio');
  });
  it('comes back exactly when a visitor taps to write', () => {
    for (const email of ['amal.studio@example.com', 'a+gallery@sub.example.co.uk', 'أمل@example.com'])
      expect(revealEmail(hideEmail(email))).toBe(email);
  });
  it('passes empty and already-plain values through', () => {
    expect(hideEmail(null)).toBeNull();
    expect(revealEmail(null)).toBeNull();
    expect(revealEmail('plain@example.com')).toBe('plain@example.com');
  });
});

it('is not scrambled twice when the API has already done it', () => {
  const once = hideEmail('amal.studio@example.com');
  expect(hideEmail(once)).toBe(once);
});
