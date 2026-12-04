import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync, mkdirSync } from 'node:fs';
if (existsSync('.env')) {
  console.log('Existing .env preserved.');
  process.exit(0);
}
const password = randomBytes(24).toString('hex');
const storage = randomBytes(24).toString('hex');
const secret = randomBytes(48).toString('hex');
const env = `POSTGRES_PASSWORD=${password}\nDATABASE_URL=postgresql://amal:${password}@127.0.0.1:54329/amal\nS3_ENDPOINT=http://127.0.0.1:9000\nS3_REGION=us-east-1\nS3_BUCKET=amal-private\nS3_ACCESS_KEY_ID=amal_local\nS3_SECRET_ACCESS_KEY=${storage}\nBETTER_AUTH_SECRET=${secret}\nSITE_URL=http://127.0.0.1:3000\nAPI_INTERNAL_URL=http://127.0.0.1:4000\nPORT=4000\nSMTP_HOST=127.0.0.1\nSMTP_PORT=1025\nMAIL_FROM=Amal Gallery <atelier@amal.test>\nOWNER_EMAIL=artist@amal.test\nREVEAL_PUBLISHED=false\n`;
writeFileSync('.env', env, { mode: 0o600 });
mkdirSync('apps/web', { recursive: true });
writeFileSync('apps/web/.env.local', 'API_INTERNAL_URL=http://127.0.0.1:4000\n');
console.log(
  'Private local configuration created. Run npm run infra:up, db:generate, db:migrate, seed, owner:provision, dev.',
);
