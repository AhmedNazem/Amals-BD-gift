import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { db } from './db.js';
import { imageInfo } from './media.js';
import { Prisma } from './generated/prisma/client.js';
import { z } from 'zod';
import { validPrice } from './policy.js';
import { fields, parseGalleryInput as parse } from './gallery-input.js';

export async function save(body: unknown, actor: string, id?: string) {
  const data = parse(fields, body);
  if (!validPrice(data.price, data.currency))
    throw new BadRequestException(
      'Enter a valid price and ISO currency with the correct decimal precision.',
    );
  const labels=new Set([data.dimensions.trim().toLowerCase()]);
  for(const option of data.sizeOptions??[]){const label=option.dimensions.toLowerCase(); if(labels.has(label)||!validPrice(option.price,data.currency))throw new BadRequestException('Each size needs a distinct label and a valid price.'); labels.add(label);}
  const { revision, ...values } = data;
  if (values.imageId) {
    const image = await db.imageAsset.findUnique({ where: { id: values.imageId } });
    if (!image || image.status !== 'READY')
      throw new BadRequestException('Wait for the image to finish processing.');
  }
  if (id) {
    if (!revision) throw new BadRequestException('A revision is required.');
    return db.$transaction(async (tx) => {
      const changed = await tx.artwork.updateMany({
        where: { id, revision },
        data: { ...values, revision: { increment: 1 } },
      });
      if (changed.count !== 1)
        throw new ConflictException('This work changed in another session. Reload before saving.');
      await tx.auditEvent.create({ data: { actor, action: 'artwork.edit', target: id } });
      return tx.artwork.findUnique({ where: { id } });
    });
  }
  const slug =
    values.title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
      .replace(/^-|-$/g, '') || 'artwork';
  const last = await db.artwork.aggregate({ _max: { order: true } });
  const item = await db.artwork.create({
    data: {
      ...values,
      slug: `${slug}-${crypto.randomUUID().slice(0, 6)}`,
      order: (last._max.order ?? -1) + 1,
    },
  });
  await db.auditEvent.create({ data: { actor, action: 'artwork.create', target: item.id } });
  return item;
}

export async function publish(id: string, revision: number, publish: boolean, actor: string) {
  return db.$transaction(async (tx) => {
    const item = await tx.artwork.findUnique({ where: { id }, include: { image: true } });
    if (!item) throw new NotFoundException();
    if (item.revision !== revision)
      throw new ConflictException('This work changed. Reload before publishing.');
    if (
      publish &&
      (!item.image ||
        item.image.status !== 'READY' ||
        !item.alt ||
        !validPrice(item.price.toString(), item.currency))
    )
      throw new BadRequestException('A title, alt text, valid price and processed image are required.');
    const snapshot = {
      id: item.id,
      slug: item.slug,
      title: item.title,
      titleAr: item.titleAr,
      alt: item.alt,
      altAr: item.altAr,
      description: item.description,
      descriptionAr: item.descriptionAr,
      medium: item.medium,
      mediumAr: item.mediumAr,
      dimensions: item.dimensions,
      sizeOptions: Array.isArray(item.sizeOptions) ? item.sizeOptions : [],
      price: item.price.toString(),
      currency: item.currency,
      order: item.order,
      motif: item.motif,
      revealDuration: item.revealDuration,
      sample: item.sample,
      image: item.image ? imageInfo(item.image) : null,
    };
    const changed = await tx.artwork.updateMany({
      where: { id, revision },
      data: {
        status: publish ? 'PUBLISHED' : 'DRAFT',
        published: publish ? snapshot : Prisma.DbNull,
        publishedImageId: publish ? item.imageId : null,
        publishedRevision: publish ? revision + 1 : null,
        revision: { increment: 1 },
      },
    });
    if (changed.count !== 1) throw new ConflictException('This work changed. Reload.');
    await tx.auditEvent.create({
      data: { actor, action: publish ? 'artwork.publish' : 'artwork.unpublish', target: id },
    });
    return { ok: true };
  });
}

export async function reorder(body: unknown, actor: string) {
  const items = parse(
    z
      .array(
        z.object({ id: z.string().uuid(), revision: z.number().int(), order: z.number().int().min(0) }),
      )
      .min(1)
      .max(100),
    body,
  );
  if (new Set(items.map((i) => i.id)).size !== items.length)
    throw new BadRequestException('Duplicate artwork.');
  return db.$transaction(async (tx) => {
    for (const item of items) {
      const current = await tx.artwork.findUnique({
        where: { id: item.id },
        select: { publishedRevision: true },
      });
      const changed = await tx.artwork.updateMany({
        where: { id: item.id, revision: item.revision },
        data: {
          order: item.order,
          revision: { increment: 1 },
          ...(current?.publishedRevision === item.revision ? { publishedRevision: item.revision + 1 } : {}),
        },
      });
      if (changed.count !== 1) throw new ConflictException('The collection changed. Reload its order.');
    }
    await tx.auditEvent.create({ data: { actor, action: 'artwork.reorder', target: 'gallery' } });
    return { ok: true };
  });
}

export async function remove(id: string, revision: number, actor: string) {
  return db.$transaction(async (tx) => {
    const deleted = await tx.artwork.deleteMany({ where: { id, revision } });
    if (!deleted.count) throw new ConflictException('This work changed. Reload before deleting.');
    await tx.auditEvent.create({ data: { actor, action: 'artwork.delete', target: id } });
    return { ok: true };
  });
}
