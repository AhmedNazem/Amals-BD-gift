import { NotFoundException } from '@nestjs/common';
import { db } from './db.js';
import { imageInfo } from './media.js';
import { Prisma } from './generated/prisma/client.js';
import { publicArtwork } from './policy.js';
import { siteUrl } from './config.js';
import { hideEmail } from '@amal/shared/contact-email';

export const publicSettings = (s: {
  roomLayout?: Prisma.JsonValue;
  title: string;
  titleAr: string;
  statement: string;
  statementAr: string;
  email: string | null;
  whatsapp: string | null;
  instagram: string | null;
  fontPair: string;
  revealStyle?: Prisma.JsonValue;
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
  fontPair: s.fontPair,
  revealStyle: s.revealStyle ?? null,
  revision: s.revision,
  siteUrl,
});
export async function gallery() {
  const [settings, items, total] = await Promise.all([
    db.gallerySettings.findUniqueOrThrow({ where: { id: 'main' } }),
    db.artwork.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
      take: 100,
    }),
    db.artwork.count({ where: { status: 'PUBLISHED' } }),
  ]);
  // The public gallery carries her email scrambled; her own settings page (also publicSettings) gets it plain.
  const visibleSettings = { ...publicSettings(settings), email: hideEmail(settings.email) };
  const layout = settings.roomLayout;
  if (layout && typeof layout === 'object' && !Array.isArray(layout)) {
    const assigned = Array.isArray(layout.entranceSlots) ? layout.entranceSlots : [];
    const ids = [...assigned, layout.featured].filter((id): id is string => typeof id === 'string');
    const published = ids.length ? await db.artwork.findMany({
      where: { id: { in: ids }, status: 'PUBLISHED' }, select: { id: true },
    }) : [];
    const available = new Set(published.map(work => work.id));
    const resolve = (id: unknown) => typeof id === 'string' && available.has(id) ? id : null;
    visibleSettings.roomLayout = { ...layout, featured: resolve(layout.featured),
      ...(Array.isArray(layout.entranceSlots) ? { entranceSlots: assigned.map(resolve) } : {}) };
  }
  return { settings: visibleSettings, artworks: items.map(publicArtwork).filter(Boolean), total };
}

export async function list(offset = 0, limit = 24) {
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

export async function published(slug: string) {
  const item = await db.artwork.findUnique({ where: { slug } });
  const data = item && publicArtwork(item);
  if (!data) throw new NotFoundException();
  return data;
}

/** One page of her collection, with how many works it holds in each status so filters count the whole of it. */
export async function adminList(offset = 0) {
  const [items, total, statuses] = await Promise.all([
    db.artwork.findMany({
      include: { image: true },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
      skip: offset,
      take: 100,
    }),
    db.artwork.count(),
    db.artwork.groupBy({ by: ['status'], _count: { _all: true } }),
  ]);
  return {
    counts: Object.fromEntries(statuses.map((group) => [group.status, group._count._all])),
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
