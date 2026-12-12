import { describe, expect, it } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { revisionFrom } from '../apps/api/src/request-shape';

describe('the revision a write is based on', () => {
  it('is read from a well-formed request', () => {
    expect(revisionFrom({ revision: 3 })).toBe(3);
  });
  it('turns a missing or malformed revision into a clear refusal, not a server error', () => {
    for (const body of [undefined, null, {}, { revision: '3' }, { revision: 1.5 }])
      expect(() => revisionFrom(body)).toThrow(BadRequestException);
  });
});
