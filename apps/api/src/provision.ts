import { randomBytes } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { db } from './db.js';
import { createAuth } from './auth.js';
import { local, siteUrl } from './config.js';
import { ownerAddresses } from './policy.js';
// Every address in OWNER_EMAIL gets a studio account; the first is Amal's. Existing ones are left alone.
const addresses = ownerAddresses(process.env.OWNER_EMAIL);
if (!addresses.length) throw new Error('Set OWNER_EMAIL in the private .env file.');
const password = process.env.OWNER_INITIAL_PASSWORD || randomBytes(20).toString('base64url');
let email = '';
for (const [index, address] of addresses.entries()) {
  if (await db.user.findUnique({ where: { email: address } })) {
    console.log('This identity already exists. Its credentials and verification were not changed.');
    continue;
  }
  const result = await createAuth(true).api.signUpEmail({
    body: { name: index ? 'Studio' : 'Amal', email: address, password, callbackURL: `${siteUrl}/admin` },
  });
  await db.owner.create({ data: { userId: result.user.id, role: 'artist' } });
  email ||= address;
}
if (!email) {
  await db.$disconnect();
  process.exit(0);
}
if (local) {
  const folder = path.resolve('../../.data');
  await mkdir(folder, { recursive: true });
  await writeFile(
    path.join(folder, 'owner-access.txt'),
    `LOCAL TEST ACCOUNT ONLY\nSign in: ${siteUrl}/admin\nEmail: ${email}\nPassword: ${password}\nRequest a sign-in code and read it at http://127.0.0.1:8025.\n`,
    { mode: 0o600 },
  );
  console.log(
    'Local test identity provisioned. Credentials saved to .data/owner-access.txt. Request the sign-in code and read it in Mailpit.',
  );
} else console.log('Invited studio account created. Sign in using an email code.');
await db.$disconnect();
