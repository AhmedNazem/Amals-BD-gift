import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** Visitor screens keep their words in i18n/locales/{en,ar}/visitor.json, never inline. */
const files = [
  'app/[lang]/page.tsx',
  'app/[lang]/catalog/page.tsx',
  'app/[lang]/gallery/[slug]/page.tsx',
  'app/[lang]/error.tsx',
  'app/[lang]/not-found.tsx',
  'components/artwork-detail.tsx',
  'components/artwork-enquiry.tsx',
  'components/artwork-inspection.tsx',
  'components/customer-enquiry.tsx',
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
];

it.each(files)('%s has no inline Arabic or two-language pairs', (file) => {
  const source = readFileSync(new URL(`../apps/web/src/${file}`, import.meta.url), 'utf8');
  expect(source).not.toMatch(/[\u0600-\u06FF]/);
  expect(source).not.toMatch(/\bt\(\s*['`][^'`]*['`]\s*,\s*['`]/);
});
