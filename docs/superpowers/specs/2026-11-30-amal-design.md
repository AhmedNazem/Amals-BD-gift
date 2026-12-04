# Amal gallery, confirmed direction

The implementation follows Blueprint.md, Motion.md, AGENTS.md and the user's November 30 personalization. Where they differ, Motion.md's character home and side gallery win. Start with three generated studies instead of six artworks. The client and API share published records. Public contact values begin unset and show an honest unavailable state.

Amal's identity is bilingual Arabic and English. The initial language is English with a persistent Arabic switch; every main visitor and owner action has both labels. Arabic uses RTL HTML without reversing physical movement keys. Use original geometry, avatar and identity rather than reproducing the reference artist's assets.

The canvas remains mounted when switching rooms or opening a work. Save character, room, camera, lateral offset and initiating control. Restore them after Close or browser Back. Cold deep links return usable server HTML and allow entering 3D. A searchable ink menu previews on hover/focus without committing its URL, and has an explicit touch Open action. Preview masks differ per painting.

An invite only artist account is provisioned by a local command. Verified email and MFA are required for owner mutations and the letter. Generic visitors have no account. The letter is stored only on the API database and returned by an authenticated endpoint, never by public gallery data, public HTML, static files or metadata. Until a real email is configured, use a local test identity with Mailpit for development and record that it is a test inbox. The default letter is a short editable sample with no invented relationship claims.

Use Next.js, TypeScript, Tailwind, Three.js, R3F and Drei for frontend and CMS. Use separate NestJS, supported Prisma, PostgreSQL, and private S3 compatible media storage (MinIO locally). Uploaded originals and drafts remain private. Authorize staged uploads, process via Sharp, publish derivatives only, check revision on writes, preserve the old public snapshot until publication, and revoke public media when unpublishing. Configure production AWS edge protections through infrastructure templates; do not claim local tests verify AWS.

Artist provisioning, mail delivery credentials, production object storage, artist originals, final prices/currency, contact channels, signed personal text and real mobile testing remain delivery setup items rather than fabricated results.
