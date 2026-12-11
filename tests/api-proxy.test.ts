import { afterEach, describe, it, expect, vi } from 'vitest';
import { apiHeaders, forwardedHeaders } from '../apps/web/src/lib/api-proxy';

afterEach(() => vi.unstubAllEnvs());

describe('requests the website passes on to the API', () => {
  it('adds the shared secret when one is set, and nothing otherwise', () => {
    vi.stubEnv('API_PROXY_SECRET', '');
    expect(apiHeaders({ cookie: 'a=1' })).toEqual({ cookie: 'a=1' });
    vi.stubEnv('API_PROXY_SECRET', 'secret-value');
    expect(apiHeaders({ cookie: 'a=1' })).toEqual({ cookie: 'a=1', 'x-amal-proxy': 'secret-value' });
  });
  it("replaces a visitor's own copies of the secret and address headers", () => {
    vi.stubEnv('API_PROXY_SECRET', 'secret-value');
    const sent = new Headers({ 'x-amal-proxy': 'guess', 'x-amal-client-ip': '1.2.3.4', 'x-forwarded-for': '203.0.113.7, 10.0.0.1', cookie: 'a=1' });
    const out = forwardedHeaders(sent);
    expect(out.get('x-amal-proxy')).toBe('secret-value');
    expect(out.get('x-amal-client-ip')).toBe('203.0.113.7');
    expect(out.get('cookie')).toBe('a=1');
  });
  it('sends no secret and no address when there is nothing to send', () => {
    vi.stubEnv('API_PROXY_SECRET', '');
    const out = forwardedHeaders(new Headers({ 'x-amal-proxy': 'guess', 'x-amal-client-ip': '1.2.3.4' }));
    expect(out.has('x-amal-proxy')).toBe(false);
    expect(out.has('x-amal-client-ip')).toBe(false);
  });
});
