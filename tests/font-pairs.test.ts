import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { defaultFontPair, fontPair, fontPairIds, fontPairs, fontVariables } from '../packages/shared/src/font-pairs.js';

const css = (file: string) => readFileSync(new URL(`../apps/web/src/app/styles/${file}`, import.meta.url), 'utf8');
const variable = (file: string, name: string) => css(file).match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();

describe('font pairs', () => {
  it('offers a short curated list with the current faces as the default', () => {
    expect(fontPairIds[0]).toBe(defaultFontPair);
    expect(new Set(fontPairIds).size).toBe(fontPairIds.length);
    expect(fontPairs.length).toBeGreaterThanOrEqual(3);
    expect(fontPairs.length).toBeLessThanOrEqual(6);
    for (const pair of fontPairs) {
      expect(pair.name && pair.nameAr && pair.display && pair.arabicDisplay && pair.arabicText).toBeTruthy();
    }
  });

  it('gives the default exactly the variables the stylesheets set today', () => {
    const vars = fontVariables(defaultFontPair);
    expect(vars['--display']).toBe(variable('globals/root-11.css', '--display'));
    expect(vars['--arabic']).toBe(variable('globals/root-11.css', '--arabic'));
    // The exhibition stylesheet loads last, so its --body is the one in force.
    expect(vars['--body']).toBe(variable('exhibition/root-1.css', '--body'));
  });

  it('keeps Arabic letters in Arabic faces first, as the brief asks', () => {
    for (const id of fontPairIds) {
      const pair = fontPair(id);
      const vars = fontVariables(id);
      expect(vars['--display'].startsWith(`'${pair.arabicText}'`)).toBe(true);
      expect(vars['--body'].startsWith(`'${pair.arabicText}'`)).toBe(true);
      expect(vars['--arabic'].startsWith(`'${pair.arabicDisplay}'`)).toBe(true);
    }
  });

  it('falls back to the default for an unknown or missing choice', () => {
    expect(fontPair('nonsense').id).toBe(defaultFontPair);
    expect(fontPair(undefined).id).toBe(defaultFontPair);
  });

  it('declares every face a pair names, limited to its own letters', () => {
    const faces = ['manuscript', 'garden', 'studio'].map((name) => css(`globals/fonts-${name}.css`)).join('\n');
    for (const pair of fontPairs.slice(1)) {
      for (const family of [pair.display, pair.body, pair.arabicDisplay, pair.arabicText].filter(Boolean)) {
        if (family === 'Noto Sans Arabic') continue; // declared in arabic-fonts.css
        expect(faces).toContain(`font-family: '${family}'`);
      }
    }
    for (const block of faces.split('@font-face').slice(1)) expect(block).toContain('unicode-range');
  });
});

describe('the settings the API accepts', async () => {
  const { settingsSchema } = await import('../apps/api/src/gallery-input');
  const base = { title: 'A room for Amal', titleAr: '', statement: '', statementAr: '', email: '', whatsapp: '', instagram: '', revision: 1 };

  it('takes a curated pair', () => {
    expect(settingsSchema.parse({ ...base, fontPair: 'studio' }).fontPair).toBe('studio');
  });

  it('refuses a pair that is not on the list', () => {
    expect(settingsSchema.safeParse({ ...base, fontPair: 'comic-sans' }).success).toBe(false);
  });

  it('leaves her choice alone when an older dashboard sends none', () => {
    expect('fontPair' in settingsSchema.parse(base)).toBe(false);
  });
});
