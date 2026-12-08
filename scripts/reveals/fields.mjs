import { organicField } from './organic.mjs';
import { waterField } from './water.mjs';
import { lightField } from './light.mjs';
import { markField } from './marks.mjs';

// x/y are artwork-relative [0,1]. Aspect is physical width / height.
// Values are deterministic raw arrival times; the generator normalizes to [0,.95].
export function fieldFor(id, aspect = 1) {
  if (!Number.isFinite(aspect) || aspect <= 0) throw new Error('Invalid reveal aspect');
  const field = organicField(id, aspect) ?? waterField(id, aspect)
    ?? lightField(id, aspect) ?? markField(id, aspect);
  if (!field) throw new Error(`Unknown reveal field: ${id}`);
  return field;
}
