import { describe, it, expect } from 'vitest';
import { startupReason } from '../apps/api/src/startup-reason';

describe('the startup failure names its cause without leaking secrets', () => {
  it('gives the error name, code and message', () => {
    const error = Object.assign(new Error('The specified bucket does not exist'), { name: 'NoSuchBucket', code: 'P1001' });
    expect(startupReason(error)).toBe('NoSuchBucket P1001: The specified bucket does not exist');
  });
  it('masks the user and password of any address in the message', () => {
    const error = new Error("Can't reach postgresql://amal:s3cret@ep-x-pooler.neon.tech/db");
    expect(startupReason(error)).toBe("Error: Can't reach postgresql://****@ep-x-pooler.neon.tech/db");
  });
  it('copes with something that is not an error', () => {
    expect(startupReason('nope')).toBe('nope');
  });
});
