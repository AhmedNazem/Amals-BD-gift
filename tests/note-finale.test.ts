import { describe, expect, it } from 'vitest';
import { letterParts } from '../apps/web/src/components/admin/note-parts';

describe('letterParts', () => {
  const body = 'The last note, for now.\n\nCoffee this week, somewhere quiet?';

  it('keeps every paragraph in the letter on an ordinary day', () => {
    expect(letterParts(body, false)).toEqual({ paragraphs: ['The last note, for now.', 'Coffee this week, somewhere quiet?'], invitation: null });
  });

  it('turns the last paragraph of the final note into its invitation', () => {
    expect(letterParts(body, true)).toEqual({ paragraphs: ['The last note, for now.'], invitation: 'Coffee this week, somewhere quiet?' });
  });

  it('never empties a one-paragraph letter to make an invitation', () => {
    expect(letterParts('Only this.', true)).toEqual({ paragraphs: ['Only this.'], invitation: null });
  });

  it('ignores blank lines around paragraphs', () => {
    expect(letterParts('One.\n\n  \n\nTwo.\n\n', true)).toEqual({ paragraphs: ['One.'], invitation: 'Two.' });
  });
});
