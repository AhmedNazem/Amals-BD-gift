import { db } from './db.js';
import { local } from './config.js';
if (!local || process.env.OWNER_EMAIL !== 'artist@amal.test')
  throw new Error('This command is restricted to the loopback test identity.');
const user = await db.user.findUnique({ where: { email: 'artist@amal.test' } });
if (!user) throw new Error('Provision the local test identity first.');
await db.$transaction(async (tx) => {
  await tx.session.deleteMany({ where: { userId: user.id } });
  await tx.twoFactor.deleteMany({ where: { userId: user.id } });
  await tx.user.update({
    where: { id: user.id },
    data: { twoFactorEnabled: false, mfaEnrolledAt: null, emailVerified: false },
  });
  await tx.gallerySettings.updateMany({
    where: { id: 'main', email: { in: ['enquiries@amal.test', 'second-enquiry@amal.test'] } },
    data: { email: null, revision: { increment: 1 } },
  });
  await tx.auditEvent.create({
    data: { actor: 'local-test-runner', action: 'test-owner.reset', target: user.id },
  });
});
console.log(
  'Local test account verification and MFA state reset. Paintings, password and gallery settings preserved.',
);
await db.$disconnect();
