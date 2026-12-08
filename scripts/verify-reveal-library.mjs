import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { verifyLibraryCase } from './verification/reveal-library-case.mjs';
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base + '/api/v1/gallery')).json();
await mkdir('.preview-logs/reveal-library', { recursive:true });
const browser = await chromium.launch({ channel:'chrome' });
try {
  for (const lang of ['en','ar']) for (const width of [1366,768,390,320]) {
    await verifyLibraryCase({ browser, base, gallery, lang, width, capture:true });
  }
} finally { await browser.close(); }
