import type { Request } from 'express';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from './auth.js';
import { db } from './db.js';
import { canManage, isOwnerAddress } from './policy.js';
import { ownerEmail } from './config.js';
export async function ownerSession(req: Request) {
  const data = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!data) throw new UnauthorizedException('Sign in to the artist account.');
  const owner = await db.owner.findUnique({ where: { userId: data.user.id } });
  if (!owner?.enabled || !data.user.emailVerified || !isOwnerAddress(data.user.email, ownerEmail))
    throw new ForbiddenException('An invited, verified artist account is required.');
  if (!canManage(data.user, data.session, owner.userId))
    throw new ForbiddenException('Sign in with a fresh email code to continue.');
  return { ...data, owner };
}
