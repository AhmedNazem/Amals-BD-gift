type SettingsStore = { gallerySettings: { upsert(args: { where: { id: string }; update: object; create: { id: string } }): Promise<unknown> } };
// A new database has no settings row, and every read of the gallery needs one: create it, empty, with the
// schema's defaults. An existing row is left exactly as it is.
export function ensureSettings(db: SettingsStore) {
  return db.gallerySettings.upsert({ where: { id: 'main' }, update: {}, create: { id: 'main' } });
}
