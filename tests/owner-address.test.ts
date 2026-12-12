import { describe, it, expect } from 'vitest';
import { isOwnerAddress, ownerAddresses } from '../apps/api/src/policy';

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
  it('accepts each address in a comma-separated list, and only those', () => {
    const list = 'amal@example.test, Helper@Example.test';
    expect(isOwnerAddress('amal@example.test', list)).toBe(true);
    expect(isOwnerAddress('helper@example.test', list)).toBe(true);
    expect(isOwnerAddress('visitor@example.test', list)).toBe(false);
    expect(isOwnerAddress('', 'amal@example.test,,')).toBe(false);
  });
  it('lists the configured addresses tidied, skipping blanks', () => {
    expect(ownerAddresses(' Amal@Example.test ,, helper@example.test ')).toEqual(['amal@example.test', 'helper@example.test']);
    expect(ownerAddresses(undefined)).toEqual([]);
  });
});
