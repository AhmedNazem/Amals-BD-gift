/**
 * Local scale tests only (Round 5): `npm run scale:seed -w @amal/api -- 250` fills the local gallery to 250 works,
 * each with its own image so textures load as they would for real; `-- --remove` takes every one away again.
 * Refuses to run against anything but the local database and local storage.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import './config.js';
import { bucket } from './config.js';
import { db } from './db.js';
import { s3 } from './media-storage.js';
import { prepareStorage, processImage } from './media.js';
import { GalleryService } from './gallery.service.js';

const isLocal = (address = '') => ['127.0.0.1', 'localhost'].includes(new URL(address).hostname);
if (!isLocal(process.env.DATABASE_URL) || !isLocal(process.env.S3_ENDPOINT || 'https://s3.amazonaws.com'))
  throw new Error('Scale works are for the local database and storage only.');

const prefix = 'scale-';
const arg = process.argv.slice(2).find((value) => value !== '--');

if (arg === '--remove') {
  const works = await db.artwork.findMany({ where: { slug: { startsWith: prefix } }, include: { image: true } });
  await db.artwork.deleteMany({ where: { id: { in: works.map((work) => work.id) } } });
  for (const { image } of works) {
    if (!image) continue;
    for (const key of [image.originalKey, image.thumbnailKey, image.textureKey, image.detailKey])
      if (key) await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key })).catch(() => undefined);
    await db.imageAsset.delete({ where: { id: image.id } }).catch(() => undefined);
  }
  console.log(`Removed ${works.length} scale works.`);
} else {
  const target = Number(arg);
  if (!Number.isInteger(target) || target < 1 || target > 1000) throw new Error('Give the collection size, e.g. 250.');
  await prepareStorage();
  const studies = await Promise.all(['rose-study.png', 'leaf-study.png', 'nocturne-study.png']
    .map((file) => readFile(path.resolve('../../assets/studies', file)).catch(() => null)));
  const sources = studies.flatMap((bytes) => (bytes ? [bytes] : []));
  if (!sources.length) throw new Error('The sample studies are missing from assets/studies.');
  const existing = await db.artwork.count();
  const motifs = ['rose', 'leaf', 'music'] as const;
  for (let index = existing; index < target; index++) {
    const id = crypto.randomUUID();
    // A distinct image per work: a hue turn and a mirror make every texture its own download.
    const bytes = await sharp(sources[index % sources.length])
      .modulate({ hue: (index * 47) % 360 }).flop(index % 2 === 1).resize({ width: 1400, withoutEnlargement: true })
      .png().toBuffer();
    await db.imageAsset.create({ data: { id, originalKey: `staging/${id}/original` } });
    await processImage(id, bytes);
    const number = index + 1;
    const work = await db.artwork.create({ data: {
      slug: `${prefix}${number}`, title: `Scale study ${number}`, titleAr: `دراسة اختبار ${number}`,
      alt: `Sample study ${number} for scale tests`, altAr: `دراسة تجريبية ${number} لاختبار الحجم`,
      medium: number % 3 ? 'Graphite on paper' : 'Ink and wash', mediumAr: number % 3 ? 'جرافيت على ورق' : 'حبر وغسل',
      dimensions: `${30 + (number % 5) * 10} × ${40 + (number % 4) * 10} cm`, price: String(120 + (number % 9) * 15),
      currency: 'USD', motif: motifs[index % 3], order: index, imageId: id, sample: true,
    } });
    // Every fifth stays a draft, so the studio's status counts have something to count.
    if (number % 5) await new GalleryService().publish(work.id, work.revision, true, 'local-scale-seed');
    if (number % 25 === 0) console.log(`${number} of ${target}`);
  }
  console.log(`The local collection now holds ${Math.max(existing, target)} works.`);
}
await db.$disconnect();
