import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** Room Studio keeps its words in i18n/locales/{en,ar}/admin-room.json, so Arabic gets all of them. */
const files = [
  'components/admin/room-studio.tsx',
  'components/admin/room-layout-fields.tsx',
  'components/admin/room-floor-plan.tsx',
  'components/admin/entrance-fields.tsx',
  'components/admin/crescent-stations.tsx',
  'components/admin/use-room-draft.ts',
  'components/admin/room-walkthrough.tsx',
  'app/[lang]/admin/room-preview/page.tsx',
];

it.each(files)('%s has no inline words', (file) => {
  const source = readFileSync(new URL(`../apps/web/src/${file}`, import.meta.url), 'utf8');
  expect(source).toContain("useTranslation('adminRoom')");
  expect(source).not.toMatch(/[؀-ۿ]/);
  const english = [...source.matchAll(/(?<![=-])>(?:\{' '\})?\s*([A-Z][A-Za-z’']*(?:\s+[A-Za-z’'↗↙.,!?]+)*)\s*(?=<|\{)/g)].map((m) => m[1]);
  expect(english, 'English text in JSX').toEqual([]);
  expect(source, 'English accessible label').not.toMatch(/(?:aria-label|placeholder|title|alt)=(?:"|\{`)[^"`]*[a-z]{3}/);
  expect(source, 'English message').not.toMatch(/'[A-Z][a-z]+ [^']*\.'/);
});
