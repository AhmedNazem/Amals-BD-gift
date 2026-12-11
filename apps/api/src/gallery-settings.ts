import { BadRequestException, ConflictException } from '@nestjs/common';
import { db } from './db.js';
import { Prisma } from './generated/prisma/client.js';
import { z } from 'zod';
import { settingsSchema, parseGalleryInput as parse } from './gallery-input.js';

const slots = z.array(z.string().uuid().nullable()).length(3).refine(values => {
  const assigned = values.filter(Boolean);
  return new Set(assigned).size === assigned.length;
}, 'Choose each entrance painting only once.');

export async function studio() {
  return db.gallerySettings.findUniqueOrThrow({where:{id:'main'},select:{roomLayout:true,roomDraft:true,roomPrevious:true,roomRevision:true}});
}

export async function editStudio(body:unknown, actor:string) {
  const input=parse(z.object({revision:z.number().int().positive(), action:z.enum(['save','publish','restore']),
    layout:z.object({shape:z.enum(['crescent','wide','intimate']),cabinetX:z.number().min(-3.45).max(3.45),cabinetZ:z.number().min(-4).max(2),
      turned:z.boolean(),roseScale:z.number().min(.14).max(.31),featured:z.string().uuid().nullable(),
      entranceSlots:slots.optional()})}),body);
  return db.$transaction(async tx=>{
    const current=await tx.gallerySettings.findUniqueOrThrow({where:{id:'main'}});
    const fallback={shape:'crescent',cabinetX:-3.1,cabinetZ:-3.5,turned:false,roseScale:.23,featured:null};
    if(input.action==='restore'&&!current.roomPrevious)throw new BadRequestException('No previous room to restore.');
    const next=input.action==='restore'?current.roomPrevious as Prisma.InputJsonValue:input.layout;
    const layout = next as { entranceSlots?: (string | null)[]; featured?: string | null };
    const ids = (layout.entranceSlots ?? [layout.featured]).filter((id): id is string => !!id);
    if (ids.length) {
      const count = await tx.artwork.count({where:{id:{in:ids},
        ...(input.action === 'save' ? {} : {status:'PUBLISHED'})}});
      if (count !== ids.length) throw new BadRequestException(input.action === 'save'
        ? 'Clear or replace the unavailable painting before saving.'
        : 'Publish every assigned painting or clear its wall position.');
    }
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

export async function settings(body: unknown, actor: string) {
  const { revision, revealStyle, ...values } = parse(settingsSchema, body);
  const style = revealStyle === undefined ? {} : { revealStyle: revealStyle === null ? Prisma.DbNull : revealStyle };
  const changed = await db.gallerySettings.updateMany({
    where: { id: 'main', revision },
    data: { ...values, ...style, revision: { increment: 1 } },
  });
  if (!changed.count) throw new ConflictException('Settings changed. Reload.');
  await db.auditEvent.create({ data: { actor, action: 'settings.edit', target: 'main' } });
  return { ok: true };
}

export async function letter(body?: unknown, actor?: string) {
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
