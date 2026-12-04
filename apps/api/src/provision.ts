import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { db } from './db.js';
import { createAuth } from './auth.js';
import { local, siteUrl } from './config.js';
const email = process.env.OWNER_EMAIL;
if (!email) throw new Error('Set OWNER_EMAIL in the private .env file.');
if (await db.user.findUnique({ where: { email } })) {
  console.log('This identity already exists. Its credentials and verification were not changed.');
  await db.$disconnect();
  process.exit(0);
}
const password = process.env.OWNER_INITIAL_PASSWORD || randomBytes(20).toString('base64url');
if (!local && !process.env.OWNER_INITIAL_PASSWORD)
  throw new Error('Set OWNER_INITIAL_PASSWORD privately for production provisioning.');
const result = await createAuth(true).api.signUpEmail({
  body: { name: 'Amal', email, password, callbackURL: `${siteUrl}/admin` },
});
await db.owner.create({ data: { userId: result.user.id, role: 'artist' } });
if (local) {
  const folder = path.resolve('../../.data');
  await mkdir(folder, { recursive: true });
  await writeFile(
    path.join(folder, 'owner-access.txt'),
    `LOCAL TEST ACCOUNT ONLY\nSign in: ${siteUrl}/admin\nEmail: ${email}\nPassword: ${password}\nVerify email through http://127.0.0.1:8025, then enroll an authenticator.\n`,
    { mode: 0o600 },
  );
  console.log(
    'Local test identity provisioned. Credentials saved to .data/owner-access.txt. Verify the email in Mailpit and enroll MFA.',
  );
} else console.log('Invited artist created. Email verification and MFA enrollment are required.');
await db.$disconnect();
