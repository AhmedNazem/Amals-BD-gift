import { db } from './db.js';
import { local } from './config.js';
if (!local) throw new Error('This sample cleanup is restricted to the local preview.');
const fields = [
  'title',
  'titleAr',
  'alt',
  'altAr',
  'description',
  'descriptionAr',
  'medium',
  'mediumAr',
  'dimensions',
  'currency',
  'motif',
  'sample',
] as const;
let reconciled = 0;
for (const work of await db.artwork.findMany({ where: { sample: true, status: 'PUBLISHED' } })) {
  if (!work.published || typeof work.published !== 'object' || Array.isArray(work.published)) continue;
  const snapshot = work.published as Record<string, unknown>;
  const image = snapshot.image as { id?: string } | null;
  if (
    fields.every((key) => snapshot[key] === work[key]) &&
    snapshot.price === work.price.toString() &&
    image?.id === work.imageId
  ) {
    const updated = await db.artwork.updateMany({
      where: { id: work.id, revision: work.revision },
      data: { publishedRevision: work.revision },
    });
    reconciled += updated.count;
  }
}
console.log(`Reconciled publication markers for ${reconciled} unchanged local samples.`);
await db.$disconnect();
