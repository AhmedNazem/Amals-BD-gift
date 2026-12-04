import { NextResponse, type NextRequest } from 'next/server';
export function proxy(request: NextRequest) {
  const expected = process.env.EDGE_ORIGIN_SECRET;
  if (expected && request.headers.get('x-amal-origin') !== expected)
    return new NextResponse('Origin access is restricted.', {
      status: 403,
      headers: { 'Cache-Control': 'no-store' },
    });
  return NextResponse.next();
}
export const config = { matcher: '/:path*' };
