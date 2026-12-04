import { Injectable, BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { z } from 'zod';
import { db } from './db.js';
import { imageInfo } from './media.js';
import { validPrice, publicArtwork } from './policy.js';
import { Prisma } from './generated/prisma/client.js';
import { siteUrl } from './config.js';
const fields = z.object({
  title: z.string().trim().min(1).max(160),
  titleAr: z.string().max(160).default(''),
  alt: z.string().trim().min(1).max(400),
  altAr: z.string().max(400).default(''),
  description: z.string().max(6000).default(''),
  descriptionAr: z.string().max(6000).default(''),
  medium: z.string().max(200).default(''),
  mediumAr: z.string().max(200).default(''),
  sizeOptions:z.array(z.object({dimensions:z.string().trim().min(1).max(100),price:z.string()})).max(20).optional(),
  dimensions: z.string().max(200).default(''),
  price: z.string(),
  currency: z.string().length(3),
  motif: z.enum(['rose', 'leaf', 'music']).default('rose'),
  imageId: z.string().uuid().nullable().optional(),
  revision: z.number().int().positive().optional(),
});
const settingsSchema = z.object({
  title: z.string().trim().min(1).max(200),
  titleAr: z.string().max(200),
  statement: z.string().max(3000),
  statementAr: z.string().max(3000),
  email: z.union([z.email(), z.literal('')]).transform((v) => v || null),
  whatsapp: z
    .string()
    .regex(/^\+?[\d\s]{7,20}$|^$/)
    .transform((v) => v.replace(/\s/g, '') || null),
  instagram: z
    .union([z.url().refine((v) => /^https:\/\/(www\.)?instagram\.com\//.test(v)), z.literal('')])
    .transform((v) => v || null),
  revision: z.number().int().positive(),
});
function parse<T>(schema: z.ZodType<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success)
    throw new BadRequestException(
      result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
    );
  return result.data;
}
export const publicSettings = (s: {
  roomLayout?: Prisma.JsonValue;
  title: string;
  titleAr: string;
  statement: string;
  statementAr: string;
  email: string | null;
  whatsapp: string | null;
  instagram: string | null;
  revision: number;
}) => ({
  roomLayout: s.roomLayout,
  title: s.title,
  titleAr: s.titleAr,
  statement: s.statement,
  statementAr: s.statementAr,
  email: s.email,
  whatsapp: s.whatsapp,
  instagram: s.instagram,
  revision: s.revision,
  siteUrl,
});
@Injectable()
export class GalleryService {
  async studio() {
    return db.gallerySettings.findUniqueOrThrow({where:{id:'main'},select:{roomLayout:true,roomDraft:true,roomPrevious:true,roomRevision:true}});
  }
  async editStudio(body:unknown, actor:string) {
    const input=parse(z.object({revision:z.number().int().positive(), action:z.enum(['save','publish','restore']),
      layout:z.object({shape:z.enum(['crescent','wide','intimate']),cabinetX:z.number().min(-3.45).max(3.45),cabinetZ:z.number().min(-4).max(2),
        turned:z.boolean(),roseScale:z.number().min(.14).max(.31),featured:z.string().uuid().nullable()})}),body);
    return db.$transaction(async tx=>{
      const current=await tx.gallerySettings.findUniqueOrThrow({where:{id:'main'}});
      const fallback={shape:'crescent',cabinetX:-3.1,cabinetZ:-3.5,turned:false,roseScale:.23,featured:null};
      if(input.action==='restore'&&!current.roomPrevious)throw new BadRequestException('No previous room to restore.');
      if(input.action==='publish' && input.layout.featured && !await tx.artwork.count({where:{id:input.layout.featured,status:'PUBLISHED'}}))
        throw new BadRequestException('Publish the featured artwork before publishing this room.');
      const next=input.action==='restore'?current.roomPrevious as Prisma.InputJsonValue:input.layout;
      // The door lane and the arrival position must stay clear in both orientations.
      const halfX=input.layout.turned?.46:1.225, halfZ=input.layout.turned?1.225:.46;
      if(input.action!=='restore' && input.layout.shape!=='crescent' && input.layout.cabinetZ-halfZ < -4.3 && input.layout.cabinetX+halfX>1.55)
        throw new BadRequestException('Move the cabinet away from the gallery entrance.');
      const changed=await tx.gallerySettings.updateMany({where:{id:'main',roomRevision:input.revision},data:{
        roomDraft:next,roomRevision:{increment:1},...(input.action==='save'?{}:{roomPrevious:current.roomLayout??fallback,roomLayout:next})}});
      if(!changed.count)throw new ConflictException('The room changed in another session. Reopen Room Studio.');
      await tx.auditEvent.create({data:{actor,action:'room.'+input.action,target:'main'}});
      return tx.gallerySettings.findUniqueOrThrow({where:{id:'main'},select:{roomLayout:true,roomDraft:true,roomPrevious:true,roomRevision:true}});
    });
  }
  async gallery() {
    const [settings, items, total] = await Promise.all([
      db.gallerySettings.findUniqueOrThrow({ where: { id: 'main' } }),
      db.artwork.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: [{ order: 'asc' }, { id: 'asc' }],
        take: 100,
      }),
      db.artwork.count({ where: { status: 'PUBLISHED' } }),
    ]);
    return { settings: publicSettings(settings), artworks: items.map(publicArtwork).filter(Boolean), total };
  }
  async list(offset = 0, limit = 24) {
    const [items, total] = await Promise.all([
      db.artwork.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: [{ order: 'asc' }, { id: 'asc' }],
        skip: Math.max(0, offset),
        take: Math.max(1, Math.min(100, limit)),
      }),
      db.artwork.count({ where: { status: 'PUBLISHED' } }),
    ]);
    return { items: items.map(publicArtwork).filter(Boolean), total };
  }
  async published(slug: string) {
    const item = await db.artwork.findUnique({ where: { slug } });
    const data = item && publicArtwork(item);
    if (!data) throw new NotFoundException();
    return data;
  }
  async adminList(offset = 0) {
    const [items, total] = await Promise.all([
      db.artwork.findMany({
        include: { image: true },
        orderBy: [{ order: 'asc' }, { id: 'asc' }],
        skip: offset,
        take: 100,
      }),
      db.artwork.count(),
    ]);
    return {
      items: items.map((a) => ({
        ...a,
        price: a.price.toString(),
        published: undefined,
        image: a.image ? imageInfo(a.image, true) : null,
        hasUnpublishedChanges: a.revision !== a.publishedRevision,
      })),
      total,
    };
  }
  async save(body: unknown, actor: string, id?: string) {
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
  async publish(id: string, revision: number, publish: boolean, actor: string) {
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
  async reorder(body: unknown, actor: string) {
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
  async remove(id: string, revision: number, actor: string) {
    return db.$transaction(async (tx) => {
      const deleted = await tx.artwork.deleteMany({ where: { id, revision } });
      if (!deleted.count) throw new ConflictException('This work changed. Reload before deleting.');
      await tx.auditEvent.create({ data: { actor, action: 'artwork.delete', target: id } });
      return { ok: true };
    });
  }
  async settings(body: unknown, actor: string) {
    const { revision, ...values } = parse(settingsSchema, body);
    const changed = await db.gallerySettings.updateMany({
      where: { id: 'main', revision },
      data: { ...values, revision: { increment: 1 } },
    });
    if (!changed.count) throw new ConflictException('Settings changed. Reload.');
    await db.auditEvent.create({ data: { actor, action: 'settings.edit', target: 'main' } });
    return { ok: true };
  }
  async letter(body?: unknown, actor?: string) {
    if (body) {
      const data = parse(
        z.object({
          letter: z.string().max(12000),
          letterAr: z.string().max(12000),
          signature: z.string().max(200),
          revision: z.number().int(),
        }),
        body,
      );
      const { revision, ...values } = data;
      const result = await db.gallerySettings.updateMany({
        where: { id: 'main', revision },
        data: { ...values, revision: { increment: 1 } },
      });
      if (!result.count) throw new ConflictException('The letter changed. Reload.');
      await db.auditEvent.create({ data: { actor: actor!, action: 'letter.edit', target: 'main' } });
    }
    const s = await db.gallerySettings.findUniqueOrThrow({ where: { id: 'main' } });
    return { letter: s.letter, letterAr: s.letterAr, signature: s.signature, revision: s.revision };
  }
}
