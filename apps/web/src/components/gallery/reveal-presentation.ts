import type { Artwork } from '@amal/shared';
import { getRevealPreset, revealMap } from '@amal/shared/reveal-presets';
import { revealCurve } from '@amal/shared/reveal-curves';
import { revealFocusWarp } from '@amal/shared/reveal-focus';
import { revealAccentColor, revealSweep } from '@amal/shared/reveal-style';

const classics = {
  leaf: { map: 'ginkgo', x: 50, y: 61 },
  rose: { map: 'rose', x: 55, y: 26 },
  music: { map: 'nocturne', x: 58, y: 55 },
} as const;

export function revealPresentation(art: Artwork) {
  const base = effectPresentation(art), sweep = revealSweep(base, art.revealStyle);
  // An inward reveal starts at the edges, so the effect's impact at the centre would land on bare paper.
  return { ...base, ...sweep, impact: sweep.inward ? 'none' as const : base.impact, accent: revealAccentColor(art.revealStyle) };
}

function effectPresentation(art: Artwork) {
  const preset = getRevealPreset(art.revealPreset, art.revealVersion ?? 1);
  const warp = revealFocusWarp(art);
  if (preset) return {
    id: preset.id, x: (warp?.to.x ?? preset.x) * 100, y: (warp?.to.y ?? preset.y) * 100, impact: preset.impact, warp,
    map: revealMap(preset.id, art.image.width / art.image.height, preset.version)!,
    ...revealCurve(preset.curve),
  };
  const classic = classics[art.motif] ?? classics.rose;
  return {
    id: `classic-${art.motif}`, x: warp ? warp.to.x*100 : classic.x, y: warp ? warp.to.y*100 : classic.y, impact: 'drop' as const, warp,
    map: `/reveals/${classic.map}-arrival.png`,
    values: '-14;-14;-10;-5;1', keyTimes: '0;.14;.40;.68;1',
  };
}

/** Whether the effect leaves a mark (drop, petals or glow) where it starts: the only thing an accent colours. */
export function revealMark(art: Pick<Artwork, 'revealPreset' | 'revealVersion'>) {
  const preset = getRevealPreset(art.revealPreset, art.revealVersion ?? 1);
  return preset ? preset.impact !== 'none' : true;
}

export function revealPreviewKey(art: Artwork) {
  return [art.id, art.image.id, art.image.detail, art.revealPreset, art.revealVersion, art.motif, art.revealDuration, art.revealFocus?.x, art.revealFocus?.y,
    art.revealStyle?.softness, art.revealStyle?.spread, art.revealStyle?.direction, art.revealStyle?.accent].join(':');
}
