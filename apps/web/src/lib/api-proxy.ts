// The API answers only requests that carry this shared secret, so it cannot be reached around the site.
// Server-side only: API_PROXY_SECRET is never sent to the browser (it has no NEXT_PUBLIC_ prefix).
export function apiHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const secret = process.env.API_PROXY_SECRET;
  return secret ? { ...extra, 'x-amal-proxy': secret } : extra;
}

// For browser requests passed on to the API: the secret, plus the visitor's address as the host saw it.
// Whatever the visitor sent under these names is dropped first.
export function forwardedHeaders(incoming: Headers): Headers {
  const headers = new Headers(incoming);
  headers.delete('x-amal-proxy');
  headers.delete('x-amal-client-ip');
  for (const [key, value] of Object.entries(apiHeaders())) headers.set(key, value);
  const visitor = incoming.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (visitor) headers.set('x-amal-client-ip', visitor);
  return headers;
}
