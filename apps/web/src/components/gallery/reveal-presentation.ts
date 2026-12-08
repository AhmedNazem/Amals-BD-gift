import type { Artwork } from '@amal/shared';
import { getRevealPreset, revealMap } from '@amal/shared/reveal-presets';
import { revealCurve } from '@amal/shared/reveal-curves';

const classics = {
  leaf: { map: 'ginkgo', x: 50, y: 61 },
  rose: { map: 'rose', x: 55, y: 26 },
  music: { map: 'nocturne', x: 58, y: 55 },
} as const;

export function revealPresentation(art: Artwork) {
  const preset = getRevealPreset(art.revealPreset, art.revealVersion ?? 1);
  if (preset) return {
    id: preset.id, x: preset.x * 100, y: preset.y * 100, impact: preset.impact,
    map: revealMap(preset.id, art.image.width / art.image.height, preset.version)!,
    ...revealCurve(preset.curve),
  };
  const classic = classics[art.motif] ?? classics.rose;
  return {
    id: `classic-${art.motif}`, x: classic.x, y: classic.y, impact: 'drop' as const,
    map: `/reveals/${classic.map}-arrival.png`,
    values: '-14;-14;-10;-5;1', keyTimes: '0;.14;.40;.68;1',
  };
}

export function revealPreviewKey(art: Artwork) {
  return [art.id, art.image.id, art.image.detail, art.revealPreset, art.revealVersion, art.motif, art.revealDuration].join(':');
}
