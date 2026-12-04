# Implementation map

## Request flow

The browser talks to Next.js on port 3000. `/api/auth/*` is forwarded unchanged to Better Auth on NestJS; `/api/v1/*` is forwarded to NestJS `/v1/*`. This keeps auth and CMS cookies on one origin. Server rendered catalog and artwork pages read the API through its internal address without loading WebGL.

The browser visitor controller owns room changes, overlays and browser history. A single React Three Fiber canvas stays mounted for home, lateral gallery and artwork selection. Frame updates mutate a runtime ref rather than React state. A separate saved snapshot holds room, character pose, camera and look target. The tested journey helpers preserve the initiating control ID. After closing, the controller resolves the new DOM element with that ID, rather than assuming the previous button still exists.

The companion has a sculpted hair mesh and a contoured garment with pleats. Velocity drives the walk cycle, diagonal input is normalized, acceleration and damping use delta time, and large delta values are clamped. Inputs clear on blur, visibility changes, menus, sheets and room transitions. The atelier adds a bay for each additional pair of works. The gallery wall extends continuously and mounts frames near the visitor. Every published work also remains available through catalog and stable deep link.

HTML owns the interface, price, enquiry links, menu, CMS, scene signs and artwork inspection. The selected work uses a contained high resolution HTML image in a paper mount alongside the artist label so its color and full proportions remain clear independently of WebGL.

## Publication

An Artwork row holds editable draft fields and a separate published JSON snapshot. Public DTOs are built from that snapshot plus current ordering. Draft slugs return 404. Public media checks the current `publishedImageId` reference before opening its private object. Publication validates exact decimal price/currency precision, title, alt text and a ready image. Revisions and transactions protect edit, reorder and publication from stale writes.

Images use UUID scoped staging keys and bounded presigned POST policies. Sharp normalizes and generates variants on the API. The old published image remains reachable during replacement preparation and drafting. Publication switches the snapshot and reference atomically. Unpublish removes those public references. Storage contains no anonymously readable bucket objects.

## Authentication and private note

Better Auth provides password hashing, invite-only credential sign-in, email verification, TOTP, recovery codes, HTTP-only cookies, request origin checks, rate limits and account lockout. An independent Owner row allows the immutable user ID and records whether that invitation is enabled.

The CMS policy requires the invitation, a verified email, MFA enabled, and a server-recorded MFA completion stamp on this particular session. Successful TOTP enrollment/sign-in or recovery creates that stamp and revokes other sessions which only passed the first factor. Authentication administration also rejects an enrolled user's session without its own MFA stamp. This closes the stale-session path to authenticator secrets and recovery management.

`/v1/admin/letter` additionally requires role `artist`. Private text is stored in GallerySettings, but public settings are explicitly selected to exclude it. Neither metadata nor static assets include the note. Cookie caches and shared API/media caches are disabled.

## Local and production boundaries

The local Docker stack has PostgreSQL, RustFS S3 compatible storage and a Mailpit capture inbox, all bound to loopback. NestJS and Next.js are separately buildable and runnable. Production configuration changes the mail and storage endpoints and uses the supplied CloudFront/WAF/private bucket setup artifacts. No cloud account was configured or deployed during this task.
