import { describe, it, expect } from 'vitest';
import { isOwnerAddress } from '../apps/api/src/policy';

describe('only the configured artist address may sign in', () => {
  it('accepts the address set on the server, ignoring case and spaces', () => {
    expect(isOwnerAddress('amal@example.test', 'amal@example.test')).toBe(true);
    expect(isOwnerAddress('  Amal@Example.TEST ', 'amal@example.test')).toBe(true);
  });
  it('refuses any other address', () => {
    expect(isOwnerAddress('visitor@example.test', 'amal@example.test')).toBe(false);
    expect(isOwnerAddress('amal@example.test.evil', 'amal@example.test')).toBe(false);
  });
  it('refuses everyone when the server has no address set', () => {
    expect(isOwnerAddress('amal@example.test', undefined)).toBe(false);
    expect(isOwnerAddress('', '')).toBe(false);
    expect(isOwnerAddress(undefined, 'amal@example.test')).toBe(false);
  });
});
