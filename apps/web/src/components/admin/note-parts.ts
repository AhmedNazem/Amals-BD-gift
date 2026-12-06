/**
 * A letter's paragraphs. In the final note the last paragraph is set apart as its invitation,
 * as long as at least one paragraph is left for the letter itself.
 */
export function letterParts(body: string, finale: boolean) {
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const invitation = finale && paragraphs.length > 1 ? paragraphs.pop()! : null;
  return { paragraphs, invitation };
}

/** The finale can be reviewed on any day by opening the artist space with ?preview=finale. */
export const previewingFinale = () => typeof location !== 'undefined' && new URLSearchParams(location.search).get('preview') === 'finale';
