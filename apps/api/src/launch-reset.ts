/**
 * Clears test data before Amal starts: sample and scale paintings with their images, abandoned uploads, test
 * enquiries and visitor codes, test accounts and test contact addresses, and the daily-note history so her notes
 * begin at the first. Her settings, letter, notes and any painting she added are kept.
 *
 *   npm run launch:reset -w @amal/api                      dry run: lists what would go
 *   npm run launch:reset -w @amal/api -- --apply           on this machine
 *   npm run launch:reset -w @amal/api -- --apply --confirm=<database host>   anywhere else
 */
import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import { Prisma } from './generated/prisma/client.js';
import { bucket } from './config.js';
import { db } from './db.js';
import { s3 } from './media-storage.js';
import { canApply, isTestAddress, pruneRoom } from './launch-reset-rules.js';

const args = process.argv.slice(2);
const apply = canApply(process.env.DATABASE_URL!, args);
const host = new URL(process.env.DATABASE_URL!).hostname;
const dayAgo = new Date(Date.now() - 86_400_000);

const samples = await db.artwork.findMany({ where: { sample: true }, select: { id: true, imageId: true, title: true } });
const removed = new Set(samples.map((work) => work.id));
const kept = await db.artwork.findMany({ where: { sample: false }, select: { imageId: true } });
const keptImages = new Set(kept.map((work) => work.imageId));
const images = await db.imageAsset.findMany({
  where: { OR: [{ id: { in: samples.flatMap((work) => (work.imageId ? [work.imageId] : [])) } },
    { artworks: { none: {} }, createdAt: { lt: dayAgo } }] },
});
const unusedImages = images.filter((image) => !keptImages.has(image.id));
const users = (await db.user.findMany({ select: { id: true, email: true } })).filter((user) => isTestAddress(user.email));
const enquiries = await db.customerEnquiry.findMany({ select: { id: true, email: true, artworkId: true } });
const testEnquiries = enquiries.filter((enquiry) => removed.has(enquiry.artworkId) || isTestAddress(enquiry.email));
const settings = await db.gallerySettings.findUnique({ where: { id: 'main' } });
const deliveries = await db.noteDelivery.count();

console.log(`${apply ? 'Clearing' : 'Dry run: would clear'} test data on ${host}`);
console.log(`  sample paintings     ${samples.length}`);
console.log(`  unused images        ${unusedImages.length}`);
console.log(`  test enquiries       ${testEnquiries.length} of ${enquiries.length}`);
console.log(`  visitor codes        ${await db.customerCode.count()} codes, ${await db.customerSession.count()} sessions`);
console.log(`  test accounts        ${users.map((user) => user.email).join(', ') || 'none'}`);
console.log(`  delivered notes      ${deliveries} (her notes start again at the first)`);
console.log(`  test contact address ${isTestAddress(settings?.email) ? settings!.email : 'none'}`);
console.log(`  kept: ${kept.length} of her paintings, her settings, letter and notes`);

if (!apply) {
  console.log(host === '127.0.0.1' || host === 'localhost'
    ? 'Nothing changed. Add --apply to clear it.'
    : `Nothing changed. Add --apply --confirm=${host} to clear it.`);
} else {
  const json = (value: Prisma.JsonValue | null) => (value === null ? Prisma.DbNull : (value as Prisma.InputJsonValue));
  await db.$transaction(async (tx) => {
    await tx.customerEnquiry.deleteMany({ where: { id: { in: testEnquiries.map((enquiry) => enquiry.id) } } });
    await tx.customerCode.deleteMany({});
    await tx.customerSession.deleteMany({});
    await tx.artwork.deleteMany({ where: { id: { in: [...removed] } } });
    await tx.imageAsset.deleteMany({ where: { id: { in: unusedImages.map((image) => image.id) } } });
    await tx.owner.deleteMany({ where: { userId: { in: users.map((user) => user.id) } } });
    await tx.user.deleteMany({ where: { id: { in: users.map((user) => user.id) } } });
    await tx.noteDelivery.deleteMany({});
    if (settings) await tx.gallerySettings.update({ where: { id: 'main' }, data: {
      ...(isTestAddress(settings.email) ? { email: null } : {}),
      roomLayout: json(pruneRoom(settings.roomLayout, removed)),
      roomDraft: json(pruneRoom(settings.roomDraft, removed)),
      roomPrevious: json(pruneRoom(settings.roomPrevious, removed)),
      revision: { increment: 1 },
    } });
    await tx.auditEvent.create({ data: { actor: 'launch-reset', action: 'launch.reset', target: `${removed.size} samples` } });
  });
  // Storage last: if a file fails to go, the database is already clean and the file is simply unreferenced.
  for (const image of unusedImages)
    for (const key of [image.originalKey, image.thumbnailKey, image.textureKey, image.detailKey])
      if (key) await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })).catch(() => undefined);
  console.log('Done. The gallery is ready for her own paintings.');
}
await db.$disconnect();
