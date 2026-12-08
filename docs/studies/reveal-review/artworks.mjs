export const artworks = [
  { title: 'The way leaves listen', slug: 'the-way-leaves-listen', ratio: 1, map: 'ginkgo', focus: [.5, .47] },
  { title: 'A rose in the quiet', slug: 'a-rose-in-the-quiet', ratio: 2 / 3, map: 'rose', focus: [.55, .3] },
  { title: 'A little nocturne', slug: 'a-little-nocturne', ratio: 1.5, map: 'nocturne', focus: [.58, .5] },
];
import { revealPresets } from '/shared/reveal-presets.js';
import { lang, t } from './locale.mjs';
const first = ['ink-drop', 'rose-unfurl', 'tidal-wash', 'portrait-halo'];
export async function loadStudies() {
  const response = await fetch(`/copy/${lang}/reveal-presets.json`);
  if (!response.ok) throw new Error(t('namesFailed'));
  const { presets } = await response.json();
  return [...first.map(id => revealPresets.find(study => study.id === id)), ...revealPresets.filter(study => !first.includes(study.id))]
    .map((study, index) => ({ ...study, letter: String.fromCharCode(65 + index), title: presets[study.id].name, description: presets[study.id].description }));
}
export async function loadImage(url) {
  const image = new Image(); image.src = url; await image.decode(); return image;
}
