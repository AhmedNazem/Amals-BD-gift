import { NextResponse, type NextRequest } from 'next/server';
import { localeCookie, localePath, needsLocale, preferredLocale } from '@/lib/locale';
import { robotsHeader } from '@/lib/seo';

export function proxy(request: NextRequest) {
  const expected = process.env.EDGE_ORIGIN_SECRET;
  if (expected && request.headers.get('x-amal-origin') !== expected)
    return new NextResponse('Origin access is restricted.', {
      status: 403,
      headers: { 'Cache-Control': 'no-store' },
    });
  const { pathname } = request.nextUrl;
  let response = NextResponse.next();
  if (needsLocale(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = localePath(preferredLocale(request.cookies.get(localeCookie)?.value), pathname);
    response = NextResponse.redirect(url, 307);
  }
  const robots = robotsHeader(pathname);
  if (robots) response.headers.set('X-Robots-Tag', robots);
  return response;
}
export const config = { matcher: '/:path*' };
