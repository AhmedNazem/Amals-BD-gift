import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { emailOTP } from 'better-auth/plugins';
import { createAuthMiddleware, APIError } from 'better-auth/api';
import nodemailer from 'nodemailer';
import { db } from './db.js';
import { local, siteUrl, ownerEmail, proxySecret } from './config.js';
import { isOwnerAddress } from './policy.js';
import { codeAllowed } from './proxy-guard.js';

const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === 'true',
  auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
  disableFileAccess: true,
  disableUrlAccess: true,
});
export function createAuth(provision = false) {
  return betterAuth({
    appName: 'Amal Gallery',
    baseURL: siteUrl,
    basePath: '/api/auth',
    secret: process.env.BETTER_AUTH_SECRET,
    database: prismaAdapter(db, { provider: 'postgresql' }),
    trustedOrigins: [siteUrl],
    emailAndPassword: { enabled: provision, disableSignUp: !provision, minPasswordLength: 12 },
    session: {
      // Thirty days since the last visit, renewed at most once a day. owner.ts passes the new cookie on.
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: false },
      additionalFields: { emailOtpVerifiedAt: { type: 'date', required: false, input: false } },
    },
    plugins: [emailOTP({
      disableSignUp: true,
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 3,
      storeOTP: 'hashed',
      rateLimit: { window: 60, max: 3 },
      async sendVerificationOTP({ email, otp, type }) {
        // Any other address gets the same "sent" answer and no email.
        if (type !== 'sign-in' || !isOwnerAddress(email, ownerEmail)) return;
        const user = await db.user.findUnique({ where: { email: email.toLowerCase() } });
        const owner = user && await db.owner.findUnique({ where: { userId: user.id } });
        if (!owner?.enabled) return;
        // Sent in the background, so the reply takes as long for her address as for any other.
        transport.sendMail({
          from: process.env.MAIL_FROM,
          to: email,
          subject: 'Your Amal Gallery sign-in code',
          text: `Your artist sign-in code is ${otp}.

It expires in 5 minutes and works once. If you did not request it, ignore this email.`,
        }).catch(() => console.error('The sign-in code email could not be sent.'));
      },
    })],
    hooks: {
      before: createAuthMiddleware(async ctx => {
        const allowed = ['/email-otp/send-verification-otp', '/sign-in/email-otp', '/get-session', '/sign-out'];
        if (!provision && !allowed.includes(ctx.path))
          throw new APIError('NOT_FOUND', { message: 'Use an email code to sign in.' });
        if (ctx.path === '/email-otp/send-verification-otp' && ctx.body?.type !== 'sign-in')
          throw new APIError('BAD_REQUEST', { message: 'Request a sign-in code.' });
        // Answered here, before a new code replaces her current one: any other address, and a sixth code
        // in an hour or a second within a minute, get the same "sent" reply and nothing else happens.
        if (!provision && ctx.path === '/email-otp/send-verification-otp') {
          if (!isOwnerAddress(ctx.body?.email, ownerEmail)) return ctx.json({ success: true });
          const since = new Date(Date.now() - 3_600_000);
          const sent = await db.auditEvent.findMany({
            where: { action: 'owner.code', createdAt: { gte: since } }, select: { createdAt: true },
          });
          if (!codeAllowed(sent.map((event) => event.createdAt))) return ctx.json({ success: true });
          await db.auditEvent.create({ data: { actor: 'sign-in', action: 'owner.code', target: 'owner' } });
        }
        // Same refusal as a wrong code, so the reply never confirms which address is the artist's.
        if (!provision && ctx.path === '/sign-in/email-otp' && !isOwnerAddress(ctx.body?.email, ownerEmail))
          throw new APIError('BAD_REQUEST', { message: 'Invalid OTP', code: 'INVALID_OTP' });
      }),
      after: createAuthMiddleware(async ctx => {
        if (ctx.path !== '/sign-in/email-otp' || !ctx.context.newSession) return;
        const session = ctx.context.newSession.session;
        await db.session.update({ where: { id: session.id }, data: { emailOtpVerifiedAt: new Date() } });
      }),
    },
    advanced: {
      useSecureCookies: !local,
      // Behind the website, the visitor's address arrives in this header, set by the website alone.
      ...(proxySecret && { ipAddress: { ipAddressHeaders: ['x-amal-client-ip'] } }),
    },
    rateLimit: { enabled: true, window: 60, max: 25 },
  });
}
export const auth = createAuth();
