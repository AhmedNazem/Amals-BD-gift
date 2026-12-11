import { describe, it, expect } from 'vitest';
import { fromGallery, clientAddress, codeAllowed } from '../apps/api/src/proxy-guard';

const secret = 'a-long-shared-secret-value-0123456789';

describe('only the gallery website may reach the API', () => {
  it('lets every request through when no secret is set (local development)', () => {
    expect(fromGallery(undefined, undefined)).toBe(true);
  });
  it('accepts the matching secret and refuses anything else', () => {
    expect(fromGallery(secret, secret)).toBe(true);
    expect(fromGallery(undefined, secret)).toBe(false);
    expect(fromGallery('wrong', secret)).toBe(false);
    expect(fromGallery(secret + 'x', secret)).toBe(false);
    expect(fromGallery([secret, secret], secret)).toBe(false);
  });
});

describe("the visitor's own address", () => {
  it('uses the address the website passed on, once the request is proven to come from it', () => {
    expect(clientAddress('203.0.113.7', '10.0.0.1', true)).toBe('203.0.113.7');
    expect(clientAddress('2001:db8::1', '10.0.0.1', true)).toBe('2001:db8::1');
  });
  it('falls back to the connection when the passed address is missing, malformed or untrusted', () => {
    expect(clientAddress(undefined, '10.0.0.1', true)).toBe('10.0.0.1');
    expect(clientAddress('not-an-ip', '10.0.0.1', true)).toBe('10.0.0.1');
    expect(clientAddress('203.0.113.7, 198.51.100.2', '10.0.0.1', true)).toBe('10.0.0.1');
    expect(clientAddress('203.0.113.7', '10.0.0.1', false)).toBe('10.0.0.1');
    expect(clientAddress(undefined, undefined, true)).toBe('unknown');
  });
});

describe('sign-in codes to the artist address, whoever asks', () => {
  const now = new Date('2026-12-11T12:00:00Z');
  const ago = (seconds: number) => new Date(now.getTime() - seconds * 1000);
  it('allows the first code', () => {
    expect(codeAllowed([], now)).toBe(true);
  });
  it('waits a minute between codes', () => {
    expect(codeAllowed([ago(30)], now)).toBe(false);
    expect(codeAllowed([ago(61)], now)).toBe(true);
  });
  it('allows at most five in an hour', () => {
    expect(codeAllowed([ago(100), ago(900), ago(1800), ago(2400), ago(3000)], now)).toBe(false);
    expect(codeAllowed([ago(100), ago(900), ago(1800), ago(2400)], now)).toBe(true);
    expect(codeAllowed([ago(100), ago(900), ago(1800), ago(2400), ago(3700)], now)).toBe(true);
  });
});
