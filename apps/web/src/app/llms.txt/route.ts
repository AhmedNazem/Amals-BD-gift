import { getGallery } from '@/lib/api';
import { llmsText } from '@/lib/llms-text';
import { isIndexable, siteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

/** The gallery in plain words for AI assistants (llmstxt.org); empty while the site is closed to search. */
export async function GET() {
  const data = isIndexable() ? await getGallery() : null;
  if (!data) return new Response('Not found.', { status: 404, headers: { 'X-Robots-Tag': 'noindex' } });
  return new Response(llmsText(data, siteUrl()), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=600' },
  });
}
