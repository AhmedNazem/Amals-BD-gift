import { NextResponse, type NextRequest } from 'next/server';
import { localeCookie, localePath, needsLocale, preferredLocale, splitLocale } from '@/lib/locale';
import { robotsHeader } from '@/lib/seo';
import { storefrontPreview } from '@/lib/storefront-mode';
import { legacyTabAddress } from '@/components/admin/dashboard-sections';
import { forwardedHeaders } from '@/lib/api-proxy';

export function proxy(request: NextRequest) {
  const expected = process.env.EDGE_ORIGIN_SECRET;
  if (expected && request.headers.get('x-amal-origin') !== expected)
    return new NextResponse('Origin access is restricted.', {
      status: 403,
      headers: { 'Cache-Control': 'no-store' },
    });
  const { pathname } = request.nextUrl;
  const { locale, rest } = splitLocale(pathname);
  if (storefrontPreview && locale && rest.startsWith('/admin/')) {
    const missing = request.nextUrl.clone();
    missing.pathname = localePath(locale, '/unavailable');
    return NextResponse.rewrite(missing, { headers: { 'X-Robots-Tag': 'noindex' } });
  }
  // The studio's sections used to open as /admin?tab=…; old links and bookmarks land on their own page.
  const moved = rest === '/admin' ? legacyTabAddress(request.nextUrl.search) : null;
  if (locale && moved) return NextResponse.redirect(new URL(localePath(locale, moved), request.url), 307);
  if (storefrontPreview && /^\/(?:api|artist-status)(?:\/|$)/.test(pathname))
    return new NextResponse(null, { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
  const remembered = request.cookies.get(localeCookie)?.value;
  let response = /^\/api(?:\/|$)/.test(pathname)
    ? NextResponse.next({ request: { headers: forwardedHeaders(request.headers) } })
    : NextResponse.next();
  if (needsLocale(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = localePath(preferredLocale(remembered, request.headers.get('accept-language')), pathname);
    response = NextResponse.redirect(url, 307);
    response.headers.set('Vary', 'Cookie, Accept-Language');
  } else {
    const { locale } = splitLocale(pathname);
    if (locale && locale !== remembered)
      response.cookies.set(localeCookie, locale, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  }
  const robots = robotsHeader(pathname);
  if (robots) response.headers.set('X-Robots-Tag', robots);
  return response;
}
export const config = { matcher: '/:path*' };
