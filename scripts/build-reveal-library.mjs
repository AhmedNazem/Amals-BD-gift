import sharp from 'sharp';
import { mkdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { revealPresetIds, revealVersion } from '@amal/shared/reveal-presets';
import { fieldFor } from './reveals/fields.mjs';
import { clamp } from './reveals/noise.mjs';

const output = `apps/web/public/reveals/presets/v${revealVersion}/`;
const requested = [...new Set(process.argv.slice(2))];
for (const id of requested) if (!revealPresetIds.includes(id)) throw new Error(`Unknown reveal preset: ${id}`);
const ids = requested.length ? requested : revealPresetIds;
const variants = { portrait: 2 / 3, square: 1, landscape: 1.5 };
const size = 512, hashes = new Map(), summaries = [];
await mkdir(output, { recursive: true });
function sample(id, aspect, side) {
  const field = fieldFor(id, aspect), values = new Float64Array(side * side);
  let min = Infinity, max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const value = field((i % side + .5) / side, (Math.floor(i / side) + .5) / side);
    if (!Number.isFinite(value)) throw new Error(`${id}: non-finite field at ${i}`);
    values[i] = value; min = Math.min(min, value); max = Math.max(max, value);
  }
  if (max - min < .01) throw new Error(`${id}: flat arrival field`);
  return Array.from(values, value => .95 * (value - min) / (max - min));
}
for (const id of ids) {
  let bytes = 0, stages;
  for (const [variant, aspect] of Object.entries(variants)) {
    const values = sample(id, aspect, size);
    const pixels = Buffer.from(values.map(value => Math.round(255 * (1 - value))));
    const hash = createHash('sha256').update(pixels).digest('hex');
    if (hashes.has(hash) && hashes.get(hash) !== id) throw new Error(`${id}-${variant}: duplicate arrival map`);
    hashes.set(hash, id);
    const coverage = [.25, .5, .75].map(reach =>
      values.reduce((total, value) => total + clamp(14 * (reach - value)), 0) / values.length);
    if (!(coverage[0] > .005 && coverage[1] > coverage[0] + .04
      && coverage[2] > coverage[1] + .04 && coverage[2] < .995)) {
      throw new Error(`${id}-${variant}: unusable stage coverage ${coverage}`);
    }
    if (values.some(value => clamp(14 * (1.08 - value)) < 1)) throw new Error(`${id}: incomplete final`);
    const path = `${output}${id}-${variant}.png`;
    await sharp(pixels, { raw: { width: size, height: size, channels: 1 } })
      .toColourspace('b-w').png({ compressionLevel: 9 }).toFile(path);
    bytes += (await stat(path)).size;
    if (variant === 'square') stages = coverage.map(value => `${Math.round(value * 100)}%`).join('/');
  }
  const side = 96, values = sample(id, 1, side), pixels = Buffer.alloc(side * side * 4);
  for (let i = 0; i < values.length; i++) {
    pixels[i * 4] = pixels[i * 4 + 1] = pixels[i * 4 + 2] = 255;
    pixels[i * 4 + 3] = Math.round(255 * clamp(14 * (.45 - values[i])));
  }
  const path = `${output}${id}-stencil.png`;
  await sharp(pixels, { raw: { width: side, height: side, channels: 4 } })
    .png({ compressionLevel: 9 }).toFile(path);
  bytes += (await stat(path)).size;
  summaries.push({ id, KiB: Math.round(bytes / 1024), coverage: stages });
}
console.table(summaries);
console.log(`Checked ${ids.length * 3} arrival maps across ${ids.length} distinct motions and stencils in ${output}`);
console.log(`Total ${summaries.reduce((total, entry) => total + entry.KiB, 0)} KiB; coverage columns at reach .25/.5/.75.`);
