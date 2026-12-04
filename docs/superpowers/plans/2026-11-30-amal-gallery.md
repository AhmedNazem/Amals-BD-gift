# Amal Gallery Implementation Plan

> For agentic workers: use the develop workflow for implementation, with a read only documentation researcher and independent final reviews. Continue through each step without another approval round; the supplied specifications and personalization authorize the build.

**Goal:** Deliver a working local bilingual gallery, interactive character journey, private artist CMS and protected birthday letter.

**Architecture:** Npm workspaces contain a Next.js frontend and a NestJS API. PostgreSQL persists artworks, settings and authentication, and private S3 compatible storage holds processed images. Next.js forwards API requests on the same origin. A persistent client canvas and HTML interface share a visitor state controller.

**Tech Stack:** Next.js, React, TypeScript, Tailwind, R3F, Three.js, Drei, NestJS, Prisma, PostgreSQL, Better Auth, Sharp, S3 and Mailpit.

## Build order

- [x] Scaffold apps/web, apps/api and packages/shared, install compatible dependencies and configure lint/typecheck/build.
- [x] Generate three original study paintings (portrait rose, square leaves, landscape music), save prompts and media inside the workspace.
- [x] Add PostgreSQL/S3/Mailpit local infrastructure, Prisma models and applied migration, seed records and invite only authentication.
- [x] Test public data boundaries, exact money validation, letter authorization, draft media isolation and revision conflict behavior before exposing writes.
- [x] Implement home room, original avatar and costumes, lateral gallery, bounds, approach selection and saved return pose. Test controller snapshots before expansion.
- [x] Implement responsive HTML HUD, bilingual wordmark, menu with three organic reveal masks, artwork detail and browser Back/focus restoration.
- [x] Add catalog and server rendered deep links with images, prices, accessible enquiry and robust 3D retry/fallback.
- [x] Connect phone CMS to upload, edit, reorder, preview, publish/unpublish, contact settings and protected letter. Verify reload persistence and both visitor views.
- [x] Run meaningful integration/browser checks, responsive emulation, reduced motion, WebGL failure, lint, strict type checks and production builds.
- [x] Record actual measurements, untested devices, migration/provisioning and production infrastructure setup; leave the local preview running.

## Verification contract

API integration checks create a draft, reject its public slug/media, publish it, edit without altering the public snapshot, detect stale revisions, and unpublish with media revocation. Unauthorized letter and CMS calls must return 401/403 and never contain private text. Real database reloads prove persistence.

Visitor checks walk from home to gallery, select and close a work, verify the saved room/pose/focus, preview and commit menu selection, navigate Back, cold reload a deep link, switch languages, customize the avatar, rotate a mobile viewport, scroll the detail sheet and use keyboard only. Browser automation is simulation, not a physical phone test.

