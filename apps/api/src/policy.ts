type AuthUser = { id: string; emailVerified: boolean };
export function canManage(
  user: AuthUser,
  session: { userId: string; emailOtpVerifiedAt?: Date | string | null },
  ownerId: string,
) {
  return user.id === ownerId && session.userId === ownerId && user.emailVerified &&
    !!session.emailOtpVerifiedAt && Number.isFinite(new Date(session.emailOtpVerifiedAt).getTime());
}
const tidy = (value: unknown) => (typeof value === 'string' ? value.trim().toLowerCase() : '');
// The studio addresses set on the server, comma-separated: Amal's first, then anyone she trusts.
export function ownerAddresses(owner: string | undefined) {
  return (owner ?? '').split(',').map(tidy).filter(Boolean);
}
// A second key next to the enabled owner record: the address must be one set on the server.
export function isOwnerAddress(email: unknown, owner: string | undefined) {
  const address = tidy(email);
  return !!address && ownerAddresses(owner).includes(address);
}
// The daily notes are Amal's: only the first studio address receives them. Others see a preview that records nothing.
export function isNoteRecipient(email: unknown, owner: string | undefined) {
  const address = tidy(email);
  return !!address && ownerAddresses(owner)[0] === address;
}
// Shared with the editor, which applies the same rule while she types.
export { validPrice } from '@amal/shared/price';
export function publicArtwork<T extends { status: string; published: unknown; order: number; createdAt?: Date }>(
  record: T,
) {
  if (record.status !== 'PUBLISHED' || !record.published || typeof record.published !== 'object') return null;
  // When the work first entered the collection, for "Recently added"; never a draft's own fields.
  return { ...record.published, order: record.order, ...(record.createdAt && { addedAt: record.createdAt.toISOString() }) };
}
