import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { twoFactor } from 'better-auth/plugins';
import { createAuthMiddleware, APIError } from 'better-auth/api';
import nodemailer from 'nodemailer';
import { db } from './db.js';
import { local, siteUrl } from './config.js';
import { canManage } from './policy.js';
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
    emailAndPassword: {
      enabled: true,
      disableSignUp: !provision,
      requireEmailVerification: true,
      autoSignIn: false,
      minPasswordLength: 12,
    },
    emailVerification: {
      sendOnSignIn: true,
      autoSignInAfterVerification: false,
      sendVerificationEmail: async ({ user, url }) => {
        await transport.sendMail({
          from: process.env.MAIL_FROM,
          to: user.email,
          subject: 'Verify your Amal Gallery artist account',
          text: `Verify your artist email to continue:\n${url}\n\nIf you did not request this, ignore this message.`,
        });
      },
    },
    session: {
      expiresIn: 60 * 60 * 12,
      updateAge: 60 * 30,
      cookieCache: { enabled: false },
      additionalFields: { mfaVerifiedAt: { type: 'date', required: false, input: false } },
    },
    user: { additionalFields: { mfaEnrolledAt: { type: 'date', required: false, input: false } } },
    databaseHooks: {
      user: {
        update: {
          before: async (data) => {
            if ('twoFactorEnabled' in data)
              return { data: { ...data, mfaEnrolledAt: data.twoFactorEnabled ? new Date() : null } };
            return { data };
          },
        },
      },
    },
    plugins: [twoFactor({ issuer: 'Amal Gallery' })],
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.body?.trustDevice === true)
          throw new APIError('BAD_REQUEST', {
            message: 'Use an authenticator code for each artist sign-in.',
          });
        const challengePaths = [
          '/get-session',
          '/sign-in/email',
          '/sign-out',
          '/two-factor/verify-totp',
          '/two-factor/verify-backup-code',
          '/verify-email',
        ];
        if (!challengePaths.includes(ctx.path) && ctx.headers) {
          const session = await auth.api.getSession({ headers: ctx.headers });
          if (session?.user.twoFactorEnabled && !canManage(session.user, session.session, session.user.id)) {
            throw new APIError('FORBIDDEN', {
              message: 'Complete two-factor sign-in before changing account security.',
            });
          }
        }
      }),
      after: createAuthMiddleware(async (ctx) => {
        if (
          ['/two-factor/verify-totp', '/two-factor/verify-backup-code'].includes(ctx.path) &&
          ctx.context.newSession
        ) {
          // A server-created replacement session proves that the second factor succeeded.
          // Better Auth can preserve createdAt when replacing the enrollment session.
          const verified = ctx.context.newSession.session;
          await db.$transaction(async (tx) => {
            await tx.session.update({ where: { id: verified.id }, data: { mfaVerifiedAt: new Date() } });
            await tx.session.deleteMany({
              where: { userId: verified.userId, id: { not: verified.id }, mfaVerifiedAt: null },
            });
          });
        }
      }),
    },
    advanced: { useSecureCookies: !local },
    rateLimit: { enabled: true, window: 60, max: 25 },
  });
}
export const auth = createAuth();
