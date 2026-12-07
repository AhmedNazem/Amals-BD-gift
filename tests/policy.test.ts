import { describe, it, expect } from 'vitest';
import { canManage, validPrice, publicArtwork } from '../apps/api/src/policy';
describe('private gallery boundaries', () => {
  it('requires a session proved by email OTP', () => {
    const user = { id: 'artist', emailVerified: true };
    expect(canManage(user, { userId: 'artist', emailOtpVerifiedAt: new Date() }, 'artist')).toBe(true);
    expect(canManage(user, { userId: 'artist' }, 'artist')).toBe(false);
  });
  it('rejects legacy sessions, unverified users, invalid proof and other identities', () => {
    const user = { id: 'artist', emailVerified: true };
    const proof = { userId: 'artist', emailOtpVerifiedAt: new Date() };
    expect(canManage(user, { userId: 'artist' }, 'artist')).toBe(false);
    expect(canManage({ ...user, emailVerified: false }, proof, 'artist')).toBe(false);
    expect(canManage(user, { ...proof, emailOtpVerifiedAt: 'invalid' }, 'artist')).toBe(false);
    expect(canManage(user, { ...proof, userId: 'other' }, 'artist')).toBe(false);
    expect(canManage(user, proof, 'other')).toBe(false);
  });
  it('validates exact currency precision without floating point money', () => {
    expect(validPrice('125.50', 'USD')).toBe(true);
    expect(validPrice('125.501', 'USD')).toBe(false);
    expect(validPrice('125.501', 'IQD')).toBe(true);
    expect(validPrice('-1', 'USD')).toBe(false);
    expect(validPrice('1e8', 'USD')).toBe(false);
    expect(validPrice('125', 'XXX')).toBe(false);
  });
  it('never returns draft fields or unpublished snapshots', () => {
    const snapshot = { id: 'a', title: 'Published', image: { id: 'old' } };
    expect(publicArtwork({ status: 'DRAFT', published: snapshot, order: 0 })).toBeNull();
    expect(
      publicArtwork({
        status: 'PUBLISHED',
        published: snapshot,
        order: 1,
        title: 'Secret draft',
        letter: 'Private',
      }),
    ).toEqual({ ...snapshot, order: 1 });
  });
  it('adds when a published work entered the collection', () => {
    const snapshot = { id: 'a', title: 'Published' };
    const createdAt = new Date('2026-11-30T08:00:00.000Z');
    expect(publicArtwork({ status: 'PUBLISHED', published: snapshot, order: 2, createdAt })).toEqual({
      ...snapshot,
      order: 2,
      addedAt: '2026-11-30T08:00:00.000Z',
    });
  });
});
