import { describe, it, expect } from 'vitest';
import { canManage, validPrice, publicArtwork } from '../apps/api/src/policy';
describe('private gallery boundaries', () => {
  it('binds MFA to this session even when the auth library preserves its original creation time', () => {
    const user = { id: 'artist', emailVerified: true, twoFactorEnabled: true, mfaEnrolledAt: new Date(2000) };
    expect(
      canManage(
        user,
        { userId: 'artist', createdAt: new Date(1000), mfaVerifiedAt: new Date(3000) },
        'artist',
      ),
    ).toBe(true);
    expect(canManage(user, { userId: 'artist', createdAt: new Date(3000) }, 'artist')).toBe(false);
  });
  it('rejects password-only and stale pre-enrollment sessions', () => {
    const user = { id: 'artist', emailVerified: true, twoFactorEnabled: true, mfaEnrolledAt: new Date(2000) };
    expect(canManage(user, { userId: 'artist', createdAt: new Date(1000) }, 'artist')).toBe(false);
    expect(
      canManage(
        { ...user, twoFactorEnabled: false },
        { userId: 'artist', createdAt: new Date(3000) },
        'artist',
      ),
    ).toBe(false);
    expect(
      canManage(
        user,
        { userId: 'artist', createdAt: new Date(3000), mfaVerifiedAt: new Date(3000) },
        'artist',
      ),
    ).toBe(true);
    expect(canManage(user, { userId: 'artist', createdAt: new Date(3000) }, 'someone-else')).toBe(false);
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
