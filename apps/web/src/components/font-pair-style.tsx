import { defaultFontPair, fontPair, fontVariables } from '@amal/shared/font-pairs';

/**
 * The lettering the artist chose, set as the font variables before the page paints (React hoists the style into the
 * head). The original lettering adds nothing, so the gallery stays exactly as it was until she picks another.
 */
export function FontPairStyle({ id }: { id?: string | null }) {
  const pair = fontPair(id);
  if (pair.id === defaultFontPair) return null;
  const rules = Object.entries(fontVariables(pair.id)).map(([name, value]) => `${name}: ${value};`).join(' ');
  return <style href={`font-pair-${pair.id}`} precedence="high">{`:root:root { ${rules} }`}</style>;
}
