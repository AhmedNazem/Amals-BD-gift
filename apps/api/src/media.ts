import {
  S3Client,
  HeadBucketCommand,
  CreateBucketCommand,
  PutBucketCorsCommand,
  PutPublicAccessBlockCommand,
  PutBucketLifecycleConfigurationCommand,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { createPresignedPost } from '@aws-sdk/s3-presigned-post';
import sharp from 'sharp';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { db } from './db.js';
import { bucket, siteUrl } from './config.js';
export const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT || undefined,
  region: process.env.S3_REGION || 'us-east-1',
  forcePathStyle: !!process.env.S3_ENDPOINT,
  credentials: process.env.S3_ACCESS_KEY_ID
    ? { accessKeyId: process.env.S3_ACCESS_KEY_ID, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! }
    : undefined,
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
});
export const MAX_BYTES = 12 * 1024 * 1024;
export async function prepareStorage() {
  try {
    await s3.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch {
    await s3.send(new CreateBucketCommand({ Bucket: bucket }));
  }
  await s3.send(
    new PutBucketCorsCommand({
      Bucket: bucket,
      CORSConfiguration: {
        CORSRules: [
          { AllowedOrigins: [siteUrl], AllowedMethods: ['POST'], AllowedHeaders: ['*'], MaxAgeSeconds: 300 },
        ],
      },
    }),
  );
  if (!process.env.S3_ENDPOINT) {
    await s3.send(
      new PutPublicAccessBlockCommand({
        Bucket: bucket,
        PublicAccessBlockConfiguration: {
          BlockPublicAcls: true,
          BlockPublicPolicy: true,
          IgnorePublicAcls: true,
          RestrictPublicBuckets: true,
        },
      }),
    );
  }
  await s3.send(
    new PutBucketLifecycleConfigurationCommand({
      Bucket: bucket,
      LifecycleConfiguration: {
        Rules: [
          {
            ID: 'abandoned-staging',
            Status: 'Enabled',
            Filter: { Prefix: 'staging/' },
            Expiration: { Days: 1 },
            AbortIncompleteMultipartUpload: { DaysAfterInitiation: 1 },
          },
        ],
      },
    }),
  );
}
export async function beginUpload(contentType: string) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(contentType))
    throw new BadRequestException('Choose a JPEG, PNG or WebP image.');
  const id = crypto.randomUUID();
  const asset = await db.imageAsset.create({ data: { id, originalKey: `staging/${id}/original` } });
  const post = await createPresignedPost(s3, {
    Bucket: bucket,
    Key: asset.originalKey,
    Expires: 300,
    Fields: { 'Content-Type': contentType },
    Conditions: [['content-length-range', 1, MAX_BYTES], { 'Content-Type': contentType }],
  });
  return { id, ...post, maxBytes: MAX_BYTES };
}
export async function processImage(id: string, provided?: Buffer) {
  const asset = await db.imageAsset.findUnique({ where: { id } });
  if (!asset) throw new NotFoundException();
  if (asset.status === 'READY') return imageInfo(asset, true);
  try {
    let bytes = provided;
    if (!bytes) {
      const original = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: asset.originalKey }));
      if (!original.ContentLength || original.ContentLength > MAX_BYTES)
        throw new Error('Image exceeds 12 MB.');
      bytes = Buffer.from(await original.Body!.transformToByteArray());
    }
    if (bytes.length > MAX_BYTES) throw new Error('Image exceeds 12 MB.');
    const metadata = await sharp(bytes, { limitInputPixels: 30_000_000, animated: false }).metadata();
    if (
      !['jpeg', 'png', 'webp'].includes(metadata.format || '') ||
      !metadata.width ||
      !metadata.height ||
      metadata.width > 10000 ||
      metadata.height > 10000 ||
      (metadata.pages || 1) > 1
    )
      throw new Error('Image format or dimensions are unsupported.');
    const normalized = await sharp(bytes, { limitInputPixels: 30_000_000 })
      .rotate()
      .toColourspace('srgb')
      .png()
      .toBuffer({ resolveWithObject: true });
    const originalKey = `originals/${id}.png`;
    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: originalKey,
        Body: normalized.data,
        ContentType: 'image/png',
      }),
    );
    const keys: Record<string, string> = {};
    for (const [variant, size] of [
      ['thumbnail', 400],
      ['texture', 1024],
      ['detail', 2400],
    ] as const) {
      const key = `derivatives/${id}/${variant}.webp`;
      const data = await sharp(normalized.data)
        .resize(size, size, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: variant === 'detail' ? 92 : 85 })
        .toBuffer();
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: data,
          ContentType: 'image/webp',
          CacheControl: 'private, no-store',
        }),
      );
      keys[`${variant}Key`] = key;
    }
    const ready = await db.imageAsset.update({
      where: { id },
      data: {
        ...keys,
        originalKey,
        width: normalized.info.width,
        height: normalized.info.height,
        format: 'webp',
        status: 'READY',
      },
    });
    if (asset.originalKey.startsWith('staging/'))
      await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: asset.originalKey }));
    return imageInfo(ready, true);
  } catch (error) {
    await db.imageAsset.update({ where: { id }, data: { status: 'FAILED' } });
    throw new BadRequestException(
      error instanceof Error ? error.message : 'Image processing failed. Try again.',
    );
  }
}
export function imageInfo(asset: { id: string; width: number | null; height: number | null }, admin = false) {
  const base = `/api/v1/${admin ? 'admin/' : ''}media/${asset.id}`;
  return {
    id: asset.id,
    width: asset.width || 1,
    height: asset.height || 1,
    thumbnail: `${base}/thumbnail`,
    texture: `${base}/texture`,
    detail: `${base}/detail`,
  };
}
export async function mediaObject(id: string, variant: string, admin = false) {
  if (!['thumbnail', 'texture', 'detail'].includes(variant)) throw new NotFoundException();
  if (!admin && !(await db.artwork.findFirst({ where: { status: 'PUBLISHED', publishedImageId: id } })))
    throw new NotFoundException();
  const asset = await db.imageAsset.findUnique({ where: { id } });
  if (!asset || asset.status !== 'READY') throw new NotFoundException();
  const key =
    variant === 'thumbnail' ? asset.thumbnailKey : variant === 'texture' ? asset.textureKey : asset.detailKey;
  if (!key) throw new NotFoundException();
  return s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
}
