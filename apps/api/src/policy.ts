type AuthUser = { id: string; emailVerified: boolean };
export function canManage(
  user: AuthUser,
  session: { userId: string; emailOtpVerifiedAt?: Date | string | null },
  ownerId: string,
) {
  return user.id === ownerId && session.userId === ownerId && user.emailVerified &&
    !!session.emailOtpVerifiedAt && Number.isFinite(new Date(session.emailOtpVerifiedAt).getTime());
}
// The artist address set on the server: a second key next to the enabled owner record.
export function isOwnerAddress(email: unknown, owner: string | undefined) {
  const tidy = (value: unknown) => (typeof value === 'string' ? value.trim().toLowerCase() : '');
  return !!tidy(owner) && tidy(email) === tidy(owner);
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
