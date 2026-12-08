export const artworks = [
  { title: 'The way leaves listen', slug: 'the-way-leaves-listen', ratio: 1, map: 'ginkgo', focus: [.5, .47] },
  { title: 'A rose in the quiet', slug: 'a-rose-in-the-quiet', ratio: 2 / 3, map: 'rose', focus: [.55, .3] },
  { title: 'A little nocturne', slug: 'a-little-nocturne', ratio: 1.5, map: 'nocturne', focus: [.58, .5] },
];
export const studies = [
  { id: 'ink', letter: 'A', title: 'Ink Drop', description: 'One quiet impact. A wet, irregular bloom sends fine fingers through the paper before the wash gathers into the painting.' },
  { id: 'rose', letter: 'B', title: 'Rose Unfurl', description: 'A small heart opens in overlapping, turning petals. The outer layers breathe outward, then rest at the paper edge.' },
  { id: 'tide', letter: 'C', title: 'Tidal Wash', description: 'A curling waterline rises from below. Fine wavelets soften its edge as the whole composition comes into view.' },
  { id: 'halo', letter: 'D', title: 'Portrait Halo', description: 'The focal detail arrives first. A soft, luminous oval opens around it and slowly releases the rest of the image.' },
];
export async function loadImage(url) {
  const image = new Image(); image.src = url; await image.decode(); return image;
}
