import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Request } from 'express';

const { getSession, findOwner } = vi.hoisted(() => ({ getSession: vi.fn(), findOwner: vi.fn() }));
vi.mock('../apps/api/src/auth.js', () => ({ auth: { api: { getSession } } }));
vi.mock('../apps/api/src/db.js', () => ({ db: { owner: { findUnique: findOwner } } }));
vi.mock('../apps/api/src/config.js', () => ({ ownerEmail: 'artist@amal.test' }));
import { ownerSession } from '../apps/api/src/owner';

const signedIn = {
  user: { id: 'artist', email: 'artist@amal.test', emailVerified: true },
  session: { userId: 'artist', emailOtpVerifiedAt: new Date() },
};
const renewed = 'better-auth.session_token=abc; Max-Age=2592000; Path=/; HttpOnly';
// Answers as Better Auth does: the session alone, or with its headers when they are asked for.
function answer(response: unknown, cookies: string[] = []) {
  const headers = new Headers();
  for (const cookie of cookies) headers.append('set-cookie', cookie);
  getSession.mockImplementation(async (options: { returnHeaders?: boolean }) =>
    options.returnHeaders ? { headers, response } : response);
}
function visit() {
  const append = vi.fn();
  return { append, req: { headers: {}, res: { append } } as unknown as Request };
}

describe('an active studio session', () => {
  beforeEach(() => findOwner.mockResolvedValue({ userId: 'artist', enabled: true, role: 'artist' }));

  it('sends the renewed cookie to the browser, so using the studio keeps her signed in', async () => {
    answer(signedIn, [renewed]);
    const { req, append } = visit();
    expect((await ownerSession(req)).user.id).toBe('artist');
    expect(append).toHaveBeenCalledWith('Set-Cookie', [renewed]);
  });
  it('leaves the cookie alone when no renewal was due', async () => {
    answer(signedIn);
    const { req, append } = visit();
    await ownerSession(req);
    expect(append).not.toHaveBeenCalled();
  });
  it('refuses a missing session without setting a cookie', async () => {
    answer(null, [renewed]);
    const { req, append } = visit();
    await expect(ownerSession(req)).rejects.toMatchObject({ status: 401 });
    expect(append).not.toHaveBeenCalled();
  });
  it('never renews for an account that may no longer manage the studio', async () => {
    answer(signedIn, [renewed]);
    findOwner.mockResolvedValue({ userId: 'artist', enabled: false, role: 'artist' });
    const { req, append } = visit();
    await expect(ownerSession(req)).rejects.toMatchObject({ status: 403 });
    expect(append).not.toHaveBeenCalled();
  });
});
