/** Rules for `launch:reset`, kept apart from the database so they can be tested. */

const localHosts = ['127.0.0.1', 'localhost'];

/** A dry run unless --apply; anywhere but this machine also needs --confirm=<database host>, typed out. */
export function canApply(databaseUrl: string, args: string[]) {
  if (!args.includes('--apply')) return false;
  const host = new URL(databaseUrl).hostname;
  return localHosts.includes(host) || args.includes(`--confirm=${host}`);
}

/** Takes removed paintings out of a room plan, leaving every other placement where it was. */
export function pruneRoom<T>(room: T, removed: Set<string>): T {
  if (!room || typeof room !== 'object' || Array.isArray(room)) return room;
  const plan = room as { featured?: unknown; entranceSlots?: unknown };
  const gone = (id: unknown) => typeof id === 'string' && removed.has(id);
  const slots = Array.isArray(plan.entranceSlots) ? plan.entranceSlots : null;
  if (!gone(plan.featured) && !slots?.some(gone)) return room;
  return {
    ...room,
    ...(gone(plan.featured) ? { featured: null } : {}),
    ...(slots ? { entranceSlots: slots.map((id) => (gone(id) ? null : id)) } : {}),
  };
}

/** Addresses used only by tests and local runs: reserved domains that never reach a real inbox. */
export function isTestAddress(email: string | null | undefined) {
  return !!email && /@([\w-]+\.)*(test|example\.(com|org|net))$/i.test(email.trim());
}
