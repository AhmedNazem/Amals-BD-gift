import { createHash, createHmac, randomBytes, randomInt, randomUUID } from 'node:crypto';
import {
  BadRequestException, Body, ConflictException, Controller, Get, HttpException, NotFoundException,
  Param, Patch, Post, Query, Req, Res, ServiceUnavailableException, UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { local } from './config.js';
import { db } from './db.js';
import { ownerSession } from './owner.js';

const emailField = z.string().trim().toLowerCase().email().max(254);
const codeFields = z.object({ email: emailField });
const verifyFields = codeFields.extend({ code: z.string().regex(/^\d{6}$/) });
const enquiryFields = z.object({
  artworkId: z.string().min(1).max(100),
  dimensions: z.string().max(200).optional(),
  message: z.string().trim().min(1).max(4000),
  requestId: z.uuid(),
  price: z.string().max(32).optional(),
  currency: z.string().length(3).optional(),
});
const option = z.object({ dimensions: z.string(), price: z.string() });
const snapshotSchema = option.extend({
  title: z.string(), currency: z.string(), sizeOptions: z.array(option).optional(),
});
const cookie = 'amal_customer';
const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: !local, path: '/' } as const;
const sessionDays = 14;
const mail = nodemailer.createTransport({
  host: local ? '127.0.0.1' : 'smtp.resend.com',
  port: local ? Number(process.env.SMTP_PORT || 1025) : 465,
  secure: !local,
  auth: local ? undefined : { user: 'resend', pass: process.env.RESEND_API_KEY },
  disableFileAccess: true, disableUrlAccess: true,
  connectionTimeout: 8000, socketTimeout: 15000,
});
function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw new BadRequestException('Please check the details and try again.');
  return result.data;
}
function codeDigest(email: string, code: string) {
  return createHmac('sha256', process.env.BETTER_AUTH_SECRET!).update(['customer-code', email, code].join('\0')).digest('hex');
}
function hash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}
function tokenFrom(req: Request) {
  return req.headers.cookie?.match(/(?:^|;\s*)amal_customer=([a-f0-9]{64})(?:;|$)/)?.[1];
}

@Controller('v1')
export class CustomerController {
  @Post('customer/code')
  async sendCode(@Body() body: unknown) {
    const { email } = parse(codeFields, body);
    const code = String(randomInt(1000000)).padStart(6, '0');
    const digest = codeDigest(email, code);
    await db.$executeRaw`DELETE FROM customer_code WHERE window_start < now() - interval '1 day'`;
    const changed = await db.$executeRaw`
      INSERT INTO customer_code (email, digest) VALUES (${email}, ${digest})
      ON CONFLICT (email) DO UPDATE SET digest = excluded.digest, attempts = 0, sent_at = now(),
        window_start = CASE WHEN customer_code.window_start < now() - interval '1 hour' THEN now() ELSE customer_code.window_start END,
        send_count = CASE WHEN customer_code.window_start < now() - interval '1 hour' THEN 1 ELSE customer_code.send_count + 1 END
      WHERE customer_code.sent_at <= now() - interval '1 minute'
        AND (customer_code.window_start < now() - interval '1 hour' OR customer_code.send_count < 5)`;
    if (!changed) throw new HttpException('Please wait before requesting another code.', 429);
    try {
      await mail.sendMail({
        from: process.env.MAIL_FROM, to: email, subject: 'Your Amal Gallery sign-in code',
        text: `Your Amal Gallery sign-in code is ${code}. It expires in 10 minutes. If you did not ask for this code, ignore this email.`,
      });
    } catch {
      // Permit a retry after transport failure while leaving the hourly send limit intact.
      await db.$executeRaw`UPDATE customer_code SET digest = '', sent_at = now() - interval '1 minute' WHERE email = ${email} AND digest = ${digest}`;
      throw new ServiceUnavailableException('Email delivery is unavailable. Please try again.');
    }
    return { ok: true };
  }

  @Post('customer/verify')
  async verify(@Req() req: Request, @Res({ passthrough: true }) res: Response, @Body() body: unknown) {
    const { email, code } = parse(verifyFields, body);
    const token = randomBytes(32).toString('hex');
    const previous = tokenFrom(req);
    const verified = await db.$transaction(async (tx) => {
      const [attempt] = await tx.$queryRaw<{ matches: boolean }[]>`
        UPDATE customer_code SET attempts = attempts + 1 WHERE email = ${email} AND digest <> ''
          AND attempts < 5 AND sent_at > now() - interval '10 minutes'
        RETURNING digest = ${codeDigest(email, code)} AS matches`;
      if (!attempt?.matches) return false;
      await tx.$executeRaw`UPDATE customer_code SET digest = '' WHERE email = ${email}`;
      if (previous) await tx.$executeRaw`DELETE FROM customer_session WHERE token_hash = ${hash(previous)}`;
      await tx.$executeRaw`DELETE FROM customer_session WHERE expires_at <= now()`;
      await tx.$executeRaw`INSERT INTO customer_session (token_hash, email, expires_at)
        VALUES (${hash(token)}, ${email}, now() + make_interval(days => ${sessionDays}::int))`;
      return true;
    });
    if (!verified) throw new UnauthorizedException('The code is incorrect or has expired.');
    res.cookie(cookie, token, { ...cookieOptions, maxAge: sessionDays * 86400000 });
    return { email };
  }

  @Get('customer/session')
  async session(@Req() req: Request) {
    const token = tokenFrom(req);
    if (!token) return { email: null };
    const [session] = await db.$queryRaw<{ email: string }[]>`
      SELECT email FROM customer_session WHERE token_hash = ${hash(token)} AND expires_at > now()`;
    return { email: session?.email ?? null };
  }

  @Post('customer/logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = tokenFrom(req);
    if (token) await db.$executeRaw`DELETE FROM customer_session WHERE token_hash = ${hash(token)}`;
    res.clearCookie(cookie, cookieOptions);
    return { ok: true };
  }

  @Post('customer/enquiries')
  async enquire(@Req() req: Request, @Body() body: unknown) {
    const { email } = await this.session(req);
    if (!email) throw new UnauthorizedException('Verify your email to send the enquiry.');
    const { artworkId, dimensions, message, requestId, price, currency } = parse(enquiryFields, body);
    return db.$transaction(async (tx) => {
      // Serialize retries by this customer, including a retry after the artwork has been withdrawn.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${email}, 0))`;
      const [prior] = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM customer_enquiry WHERE email = ${email} AND request_id = ${requestId}::uuid`;
      if (prior) return prior;
      const [record] = await tx.$queryRaw<{ published: unknown }[]>`
        SELECT published FROM "Artwork" WHERE id = ${artworkId} AND status = 'PUBLISHED' FOR SHARE`;
      if (!record?.published) throw new NotFoundException('This work is no longer available.');
      const work = parse(snapshotSchema, record.published);
      const choices = [work, ...(work.sizeOptions ?? [])];
      const quote = dimensions === undefined ? work : choices.find((item) => item.dimensions === dimensions);
      if (!quote) throw new ConflictException('That size has changed. Reopen the work to choose an available size.');
      if ((price !== undefined && price !== quote.price) || (currency !== undefined && currency !== work.currency)) {
        throw new ConflictException('The price has changed. Reopen the work to review the new price.');
      }
      const id = randomUUID();
      await tx.$executeRaw`INSERT INTO customer_enquiry
        (id, request_id, email, artwork_id, title, dimensions, price, currency, message)
        VALUES (${id}::uuid, ${requestId}::uuid, ${email}, ${artworkId}, ${work.title}, ${quote.dimensions}, ${quote.price}, ${work.currency}, ${message})`;
      return { id };
    });
  }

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


