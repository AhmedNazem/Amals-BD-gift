/**
 * A painting's physical size: read from the way sizes are written ("60 × 40 cm", "8 x 10 in", "30 × 40 × 2.5 cm",
 * Arabic digits and سم too) and written back one way. Anything it cannot read with certainty returns null, so the
 * editor keeps it as free text rather than guessing.
 */
const arabicDigits = /[٠-٩۰-۹]/g;
const units = { cm: 'cm', 'سم': 'cm', in: 'in', inch: 'in', inches: 'in', '"': 'in', '″': 'in' };
const number = String.raw`(\d+(?:\.\d+)?)`;
const shape = new RegExp(String.raw`^${number}\s*(?:×|x|\*)\s*${number}(?:\s*(?:×|x|\*)\s*${number})?\s*(cm|سم|inches|inch|in|"|″)$`, 'i');

export function parseDimensions(text) {
  const plain = String(text ?? '').replace(arabicDigits, (d) => String(d.charCodeAt(0) & 0xf)).replace(/٫/g, '.').trim();
  const match = plain.match(shape);
  if (!match) return null;
  const [width, height, depth] = [match[1], match[2], match[3]].map((value) => (value === undefined ? null : Number(value)));
  if (!(width > 0 && height > 0) || depth === 0) return null;
  return { width, height, depth, unit: units[match[4].toLowerCase()] };
}

export function formatDimensions({ width, height, depth, unit }) {
  return `${[width, height, depth].filter((value) => value !== null && value !== undefined).join(' × ')} ${unit}`;
}

/** Centimetres, for drawing sizes to scale against each other. */
export function toCentimetres(size) {
  return size.unit === 'in' ? { width: size.width * 2.54, height: size.height * 2.54 } : { width: size.width, height: size.height };
}
