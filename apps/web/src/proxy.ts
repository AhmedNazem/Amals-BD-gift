import { NextResponse, type NextRequest } from 'next/server';
import { localeCookie, localePath, needsLocale, preferredLocale } from '@/lib/locale';

export function proxy(request: NextRequest) {
  const expected = process.env.EDGE_ORIGIN_SECRET;
  if (expected && request.headers.get('x-amal-origin') !== expected)
    return new NextResponse('Origin access is restricted.', {
      status: 403,
      headers: { 'Cache-Control': 'no-store' },
    });
  const { pathname } = request.nextUrl;
  if (!needsLocale(pathname)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = localePath(preferredLocale(request.cookies.get(localeCookie)?.value), pathname);
  return NextResponse.redirect(url, 307);
}
export const config = { matcher: '/:path*' };
