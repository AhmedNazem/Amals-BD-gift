import { z } from 'zod';

// Five wall positions. A studio page opened before there were five still sends three.
export const entranceSlotsSchema = z.array(z.string().uuid().nullable())
  .refine((values) => values.length === 5 || values.length === 3, 'Choose the five entrance positions.')
  .refine((values) => {
    const assigned = values.filter(Boolean);
    return new Set(assigned).size === assigned.length;
  }, 'Choose each entrance painting only once.');
