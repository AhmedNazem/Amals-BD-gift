import { it, expect } from 'vitest';
import { resources } from '../apps/web/src/i18n/resources';

type Tree = { [key: string]: string | Tree };

function leaves(tree: Tree, prefix = ''): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]): [string, string][] =>
    typeof value === 'string' ? [[prefix + key, value]] : leaves(value, `${prefix}${key}.`),
  );
}

it('gives English and Arabic the same keys in every namespace', () => {
  for (const namespace of Object.keys(resources.en) as (keyof typeof resources.en)[]) {
    const en = leaves(resources.en[namespace] as Tree).map(([key]) => key).sort();
    const ar = leaves(resources.ar[namespace] as Tree).map(([key]) => key).sort();
    expect(ar, namespace).toEqual(en);
  }
});

it('leaves no translation empty', () => {
  for (const locale of ['en', 'ar'] as const)
    for (const tree of Object.values(resources[locale]))
      for (const [key, value] of leaves(tree as Tree)) expect(value.trim(), `${locale}:${key}`).not.toBe('');
});

it('addresses visitors without feminine-only forms', () => {
  const feminine = ['ابحثي', 'استفسري', 'شاهدي', 'حاولي', 'اختاري', 'افتحي', 'انسخي', 'أرسلي', 'قولي', 'اكتشفي', 'تصفّحي', 'تصفحي', 'استخدمي', 'انتقلي', 'معكِ'];
  const text = JSON.stringify(resources.ar.visitor);
  expect(text, 'visitor namespace exists').toBeDefined();
  for (const word of feminine) expect(text, word).not.toContain(word);
});
