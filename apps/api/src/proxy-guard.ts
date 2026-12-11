import { createHash, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';

// The website adds a shared secret to every request it passes on. Without it, a request came straight
// to the API's own address, around the site, and is refused. With no secret set (local development)
// every request is let through.
export function fromGallery(header: string | string[] | undefined, secret: string | undefined) {
  if (!secret) return true;
  if (typeof header !== 'string') return false;
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(header), digest(secret));
}

// The visitor's own address, as the website saw it. Trusted only on requests proven to come from the
// website, which replaces whatever the visitor sent. Otherwise, the connection's address.
export function clientAddress(header: string | string[] | undefined, connection: string | undefined, trusted: boolean) {
  if (trusted && typeof header === 'string' && isIP(header.trim())) return header.trim();
  return connection || 'unknown';
}

// Codes to the artist address, whoever asks: one a minute, five an hour.
export function codeAllowed(sent: Date[], now = new Date()) {
  const age = (when: Date) => now.getTime() - when.getTime();
  return !sent.some((when) => age(when) < 60_000) && sent.filter((when) => age(when) < 3_600_000).length < 5;
}
