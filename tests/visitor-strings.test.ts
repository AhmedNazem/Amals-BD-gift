import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** Visitor screens keep their words in i18n/locales/{en,ar}/visitor.json, never inline. */
const files = [
  'app/[lang]/page.tsx',
  'components/artist-entry.tsx',
  'app/[lang]/catalog/page.tsx',
  'app/[lang]/gallery/[slug]/page.tsx',
  'app/[lang]/error.tsx',
  'app/[lang]/not-found.tsx',
  'components/artwork-detail.tsx',
  'components/artwork-enquiry.tsx',
  'components/artwork-inspection.tsx',
  'components/painting-page.tsx',
  'components/artwork-quote.tsx',
  'components/wall-preview.tsx',
  'components/catalog.tsx',
  'components/catalog-heading.tsx',
  'components/catalog-footer.tsx',
  'components/gallery/experience.tsx',
  'components/gallery/gallery-fallback.tsx',
  'components/gallery/gallery-entrance-cover.tsx',
  'components/gallery/ink-menu.tsx',
  'components/gallery/ink-preview.tsx',
  'components/gallery/painting-prompt.tsx',
  'components/gallery/scene.tsx',
  'components/gallery/world-display.tsx',
  'components/gallery/gallery-overlays.tsx',
  'components/brand.tsx',
];

// The hall plaque and the atelier inscription are drawn in the page's language, so her name is never typed in.
it.each(['components/gallery/framing.tsx', 'components/gallery/world-display.tsx'])('%s takes the plaque words from the strings', (file) => {
  const source = readFileSync(new URL(`../apps/web/src/${file}`, import.meta.url), 'utf8');
  expect(source).not.toMatch(/['"`>](Amal\.|Happy birthday,?)['"`<]/);
});

// Words shown as-is in both languages.
const names = new Set(['Amal', 'Instagram']);

it.each(files)('%s has no inline Arabic or two-language pairs', (file) => {
  const source = readFileSync(new URL(`../apps/web/src/${file}`, import.meta.url), 'utf8');
  expect(source).not.toMatch(/[\u0600-\u06FF]/);
  if (file === 'components/artist-entry.tsx') expect(source).not.toMatch(/'Artist (login|CMS|access)'|"Artist access"/);
  expect(source).not.toMatch(/\bt\(\s*['`][^'`]*['`]\s*,\s*['`]/);
  const english = [...source.matchAll(/(?<![=-])>\s*([A-Z][A-Za-z’']*(?:\s+[A-Za-z’'↗↙.,!?]+)*)\s*</g)].map((m) => m[1]);
  expect(english.filter((text) => !names.has(text)), 'English text in JSX').toEqual([]);
  expect(source, 'English accessible label').not.toMatch(/(?:aria-label|placeholder|title|alt)="[^"]*[a-z]{3}/);
});
