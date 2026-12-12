import { BadRequestException } from '@nestjs/common';

/** The revision a delete or publication is based on; a request without one is refused rather than crashing. */
export function revisionFrom(body: unknown): number {
  const revision = (body as { revision?: unknown } | null | undefined)?.revision;
  if (!Number.isInteger(revision)) throw new BadRequestException('Send the revision this change is based on.');
  return revision as number;
}
