import { config } from 'dotenv';
import path from 'node:path';
config({ path: path.resolve(process.cwd(), '../../.env'), quiet: true });
config({ path: path.resolve(process.cwd(), '.env'), quiet: true });
export const siteUrl = process.env.SITE_URL || 'http://127.0.0.1:3000';
export const local = siteUrl.startsWith('http://127.0.0.1:') || siteUrl.startsWith('http://localhost:');
if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32)
  throw new Error('Run npm run setup or configure BETTER_AUTH_SECRET.');
// The addresses allowed to sign in to the dashboard, comma-separated (Amal's first).
export const ownerEmail = process.env.OWNER_EMAIL;
if (!ownerEmail) throw new Error('Set OWNER_EMAIL to the artist sign-in address.');
// Shared with the website, which adds it to every request it passes on. Required once deployed.
export const proxySecret = process.env.API_PROXY_SECRET || undefined;
if (!local && (!proxySecret || proxySecret.length < 32))
  throw new Error('Set API_PROXY_SECRET (32 characters or more) on both the API and the website.');
export const bucket = process.env.S3_BUCKET || 'amal-private';
