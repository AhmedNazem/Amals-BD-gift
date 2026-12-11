import { BadRequestException, Body, Controller, Get, NotFoundException, Param, Patch, Query, Req } from '@nestjs/common';
import type { Request } from 'express';
import { z } from 'zod';
import { db } from './db.js';
import { ownerSession } from './owner.js';

// Visitors no longer sign in or write here: they contact the artist outside the site.
// What remains is the owner's read-only inbox of messages already received.
function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw new BadRequestException('Please check the details and try again.');
  return result.data;
}

@Controller('v1')
export class CustomerController {
  @Get('admin/enquiries')
  async inbox(@Req() req: Request, @Query('offset') offset = '0') {
    await ownerSession(req);
    const start = parse(z.coerce.number().int().min(0).max(2147483647), offset);
    const enquiries = await db.$queryRaw`SELECT id, email, artwork_id AS "artworkId", title,
      dimensions, price, currency, message, created_at AS "createdAt", read_at AS "readAt"
      FROM customer_enquiry ORDER BY created_at DESC, id DESC LIMIT 100 OFFSET ${start}`;
    return { enquiries };
  }

  @Patch('admin/enquiries/:id')
  async mark(@Req() req: Request, @Param('id') id: string, @Body() body: unknown) {
    await ownerSession(req);
    parse(z.uuid(), id);
    const { read } = parse(z.object({ read: z.boolean() }), body);
    const changed = await db.$executeRaw`UPDATE customer_enquiry
      SET read_at = CASE WHEN ${read} THEN COALESCE(read_at, now()) ELSE NULL END WHERE id = ${id}::uuid`;
    if (!changed) throw new NotFoundException();
    return { ok: true };
  }
}
