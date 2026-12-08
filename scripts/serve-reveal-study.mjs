import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const study = resolve(root, 'docs/studies/reveal-review');
const assets = resolve(root, 'apps/web/public');
const port = Number(process.env.REVEAL_REVIEW_PORT || 3050);
const types = { '.html':'text/html', '.css':'text/css', '.mjs':'text/javascript', '.frag':'text/plain', '.png':'image/png', '.webp':'image/webp', '.woff2':'font/woff2' };
const font = resolve(root, 'node_modules/@fontsource/bodoni-moda/files/bodoni-moda-latin-400-normal.woff2');
const server = createServer(async (request, response) => {
  try {
    if (!['GET','HEAD'].includes(request.method)) { response.writeHead(405); response.end(); return; }
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const asset = pathname.startsWith('/studies/') || pathname.startsWith('/reveals/');
    const base = asset ? assets : study;
    const file = pathname === '/fonts/display.woff2' ? font : resolve(base, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (file !== font && !file.startsWith(base + sep)) { response.writeHead(404); response.end(); return; }
    if (!(await stat(file)).isFile()) throw new Error('Missing');
    response.writeHead(200, { 'Content-Type': (types[extname(file)] || 'application/octet-stream') + (/\.(html|css|mjs|frag)$/.test(file) ? '; charset=utf-8' : ''),
      'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', 'X-Robots-Tag':'noindex, nofollow' });
    response.end(request.method === 'HEAD' ? undefined : await readFile(file));
  } catch { response.writeHead(404); response.end('Study asset not found.'); }
});
server.listen(port, '127.0.0.1', () => console.log(`Reveal review: http://127.0.0.1:${port}`));
