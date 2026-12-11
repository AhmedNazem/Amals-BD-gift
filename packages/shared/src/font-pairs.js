/**
 * The lettering the artist can choose for her gallery: a short, curated list of open-licence (SIL OFL) faces. Each
 * pair names a Latin display face, a Latin body face (null keeps the system's Arial), an Arabic display face and an
 * Arabic text face. The first is the gallery's original lettering and the default.
 */
export const fontPairs = Object.freeze([
  { id: 'atelier', name: 'Atelier', nameAr: 'المرسم', display: 'Bodoni Moda', body: null, arabicDisplay: 'Aref Ruqaa', arabicText: 'Noto Sans Arabic' },
  { id: 'manuscript', name: 'Manuscript', nameAr: 'المخطوطة', display: 'Playfair Display', body: 'Source Sans 3', arabicDisplay: 'Amiri', arabicText: 'Noto Naskh Arabic' },
  { id: 'garden', name: 'Garden', nameAr: 'الحديقة', display: 'Cormorant Garamond', body: 'Jost', arabicDisplay: 'El Messiri', arabicText: 'Noto Sans Arabic' },
  { id: 'studio', name: 'Studio', nameAr: 'الاستوديو', display: 'Fraunces', body: 'Inter', arabicDisplay: 'Reem Kufi', arabicText: 'IBM Plex Sans Arabic' },
].map(Object.freeze));

export const fontPairIds = fontPairs.map((pair) => pair.id);
export const defaultFontPair = fontPairIds[0];

export function fontPair(id) {
  return fontPairs.find((pair) => pair.id === id) ?? fontPairs[0];
}

/**
 * The CSS variables a pair sets. Arabic text faces carry Arabic letters only (their faces declare an Arabic
 * unicode-range), so they lead every list and Latin text falls through to the Latin face.
 */
export function fontVariables(id) {
  const pair = fontPair(id);
  return {
    '--display': `'${pair.arabicText}', '${pair.display}', Georgia, serif`,
    '--arabic': `'${pair.arabicDisplay}', '${pair.arabicText}', serif`,
    '--body': `'${pair.arabicText}', ${pair.body ? `'${pair.body}', ` : ''}Arial, Helvetica, sans-serif`,
  };
}
