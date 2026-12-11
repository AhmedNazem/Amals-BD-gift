import { NextRequest, NextResponse } from 'next/server';
import { apiHeaders } from '@/lib/api-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  let canManage = false;
  const cookie = request.headers.get('cookie');
  if (cookie) {
    try {
      const api = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';
      const response = await fetch(api + '/v1/admin/settings', {
        headers: apiHeaders({ cookie }), cache: 'no-store', signal: AbortSignal.timeout(3000),
      });
      canManage = response.ok;
      await response.body?.cancel();
    } catch { /* Keep sign-in accessible while the API reconnects. */ }
  }
  return NextResponse.json({ canManage }, { headers: { 'Cache-Control': 'private, no-store', Vary: 'Cookie' } });
}
