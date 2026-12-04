import { createHash, createHmac } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import nodemailer from 'nodemailer';
import type { Request } from 'express';
import type { z } from 'zod';
import { local } from './config.js';

export const cookie = 'amal_customer';
export const cookieOptions = { httpOnly: true, sameSite: 'lax', secure: !local, path: '/' } as const;
export const sessionDays = 14;
export const mail = nodemailer.createTransport({
  host: local ? '127.0.0.1' : 'smtp.resend.com',
  port: local ? Number(process.env.SMTP_PORT || 1025) : 465,
  secure: !local,
  auth: local ? undefined : { user: 'resend', pass: process.env.RESEND_API_KEY },
  disableFileAccess: true, disableUrlAccess: true,
  connectionTimeout: 8000, socketTimeout: 15000,
});
export function parse<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw new BadRequestException('Please check the details and try again.');
  return result.data;
}
export function codeDigest(email: string, code: string) {
  return createHmac('sha256', process.env.BETTER_AUTH_SECRET!).update(['customer-code', email, code].join('\0')).digest('hex');
}
export function hash(token: string) {
  return createHash('sha256').update(token).digest('hex');
}
export function tokenFrom(req: Request) {
  return req.headers.cookie?.match(/(?:^|;\s*)amal_customer=([a-f0-9]{64})(?:;|$)/)?.[1];
}
