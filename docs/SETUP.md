# Run Amal's gallery

The public Vercel preview serves the bundled sample storefront and artist welcome. The working CMS runs locally until its API is hosted. Next.js serves the gallery and dashboard; the separate NestJS API owns authentication, publication and media access.

## Requirements

Node.js 22.13 or newer, npm, and Docker Desktop running Linux containers. The automated browser checks use installed Google Chrome on this Windows computer. Font files are bundled locally through Fontsource; visitors make no Google Fonts request.

## Fresh local setup

From the project directory, run these commands in order:

```powershell
npm ci
npm run setup
npm run infra:up
npm run db:generate
npm run db:migrate
npm run seed
npm run owner:provision
npm run dev
```

`setup` generates private database, object storage and authentication secrets in the ignored `.env`. It preserves existing configuration. Docker exposes PostgreSQL, RustFS and Mailpit only on loopback addresses. Both web and API preview servers also bind to loopback.

Open the gallery at `http://127.0.0.1:3000/en`, catalog at `/en/catalog`, and artist dashboard at `/en/admin`. Arabic pages use `/ar` in place of `/en`. Addresses without a language redirect to the last language chosen, otherwise English, so older links and email links keep working. Use `127.0.0.1` consistently because authentication and upload CORS use that exact origin.

PostgreSQL is on port 54329. S3 compatible storage is on port 9000 with its console on 9001. Mailpit's test inbox is `http://127.0.0.1:8025`. Mailpit captures mail locally; no email goes to Amal or another real person.

## Artist sign-in with an email code

The invited artist enters her email address and receives a six-digit sign-in code. The code expires after five minutes, is single-use and permits three attempts. Resending creates a new code. Signup is disabled and CMS requests require an enabled owner record and a session proved by an email code. Existing authenticator and password sessions must sign in again.

Locally, request the code at http://127.0.0.1:3000/en/admin and read the message at http://127.0.0.1:8025. The provisioned test email is recorded in the ignored .data/owner-access.txt. The legacy password in that file is for old provisioning records. The running application accepts email codes.

Provision the artist with OWNER_EMAIL and npm run owner:provision on the API. A supplied OWNER_INITIAL_PASSWORD is optional for the provisioning utility. The artist signs in using her inbox. Keep the owner enabled only while she should have access.

For Resend delivery, verify a sending domain and create a sending API key, then configure the API server environment.

    SMTP_HOST=smtp.resend.com
    SMTP_PORT=465
    SMTP_SECURE=true
    SMTP_USER=resend
    SMTP_PASSWORD=<private Resend API key>
    MAIL_FROM=Amal Gallery <atelier@your-verified-domain>

Resend SMTP setup is documented at https://resend.com/docs/send-with-smtp. Its free plan currently permits 100 messages per day. Check https://resend.com/pricing for current limits. Set SITE_URL to the actual frontend origin for secure cookies and origin checks. The public storefront preview continues to show its welcome card until the API is hosted and configured.

After pulling this change, run npm run db:generate and npm run db:migrate before starting the API. The additive emailOtpVerifiedAt session field leaves old account and authenticator data intact. It grants access only after a successful code sign-in.

## Optimized preview

```powershell
npm run build
```

Then use two terminals:

```powershell
npm run start -w @amal/api
```

```powershell
npm run start -w @amal/web
```

The delivered preview uses these production builds. `npm run dev` is available for continued development.

## Checks

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run verify:cms
npm run verify:visitor
npm run verify:touch
npm run verify:locale
npm run verify:seo
npm run verify:arabic
npm run verify:admin-arabic
npm run verify:rtl
```

Keep web, API and Docker services running for browser verification. Run the browser suites in the displayed order. The CMS suite temporarily changes published records; visitor suites assume the three sample works are present. `verify:cms` explicitly resets only the loopback test identity and clears known test enquiry addresses. It leaves the account ready for personal authenticator enrollment when finished. Avoid running it after you start using the local test account for personal content.

The detailed browser reports and screenshots are in `.preview-logs/`. They are ignored by Git and Docker. Tests use emulation and headless Chrome; they do not establish behavior on a physical iPhone or Android phone.

The complete CMS sequence also has a phone-size mode:

```powershell
$env:CMS_MOBILE='true'
npm run verify:cms
Remove-Item Env:CMS_MOBILE
```

Additional recovery and origin checks are `node scripts/verify-retry.mjs` and `node scripts/verify-origin.mjs`. Firefox was installed into the ignored project data directory and tested with:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH=Join-Path (Get-Location) '.data\browsers'
npm exec -- playwright install firefox
node scripts/verify-firefox.mjs
```

## Files and migrations

- `apps/web/src/components/gallery/`: persistent scene, original avatar, visitor controller, menu masks and wardrobe.
- `apps/web/src/components/admin/`: login, MFA setup, collection editor, settings and private letter.
- `apps/api/src/`: separate NestJS API, owner policy, processing, publication snapshots and authentication hooks.
- `apps/api/prisma/migrations/`: PostgreSQL migrations, applied with `npm run db:migrate`.
- `packages/shared/src/index.ts`: public artwork and settings contracts.
- `assets/studies/`: original ChatGPT generated samples and exact generation prompts.

Public artworks use a stable slug. Draft edits do not change the published snapshot until the next explicit Publish action. Replacing an image preserves the artwork URL. Reordering is transactional and uses revision checks. Conflicts return 409 and ask the editor to reload.

## Media and privacy

Uploads use a five minute presigned POST with a 12 MB size limit. The API decodes JPEG, PNG or WebP, checks dimensions and pixel count, normalizes orientation and color, strips metadata, and generates 400, 1024 and 2400 pixel variants without upscaling. Staging objects expire after one day.

All originals and derivatives stay in a private bucket. Public image URLs stream through the API, which verifies a current publication reference on every request. Admin images require the invited artist session. API responses and the studio's own images use `private, no-store`. Published images are sent with `Cache-Control: public, max-age=3600` and `CDN-Cache-Control: public, max-age=86400` (since 11 December), so a browser may keep one for an hour and Vercel's edge for a day. Unpublishing or replacing an image revokes the old URL at the API at once (`npm run verify:concurrency` sees the 404 within the same run), but a copy already held at the edge stays reachable until it expires: there is no purge job. Already downloaded images cannot be recalled from a visitor's device.

This authenticated streaming model intentionally replaces direct S3/CDN delivery from a public derivative prefix. It trades extra origin requests for straightforward draft isolation and revocation. Do not add shared image optimization or caching to private routes. Future public caching requires tested invalidation, a measured revocation window and pending-cleanup tracking.

## Production setup, not deployed

`infra/aws/media.yaml` defines a private, encrypted, versioned S3 bucket. `infra/aws/edge.yaml` defines CloudFront, targeted WAF rates and an origin header. Deploy the edge stack in `us-east-1`. These templates are provided as setup artifacts and have not been applied to an AWS account.

Use HTTPS, a private PostgreSQL database and least privilege runtime credentials. Next.js needs `API_INTERNAL_URL` for a private API address and `SITE_URL` for its public HTTPS address (Next.js does not read the root `.env`). The API needs `SITE_URL`, database, SMTP and S3 configuration from `.env.example`. For AWS IAM roles, omit explicit S3 credential variables and the S3 endpoint. The runtime also needs narrowly scoped bucket setup permissions for CORS and lifecycle initialization, or an equivalent deployment initialization role.

Set the same long random `EDGE_ORIGIN_SECRET` on the Next.js runtime and CloudFront's `x-amal-origin` custom header. The proxy rejects requests that lack it. Also restrict the HTTPS origin's security group to CloudFront's origin-facing managed prefix list. Keep API and database ports private. CloudFront forwards cookies and request headers; caching is disabled so artist sessions, previews and private text are never shared.

Leave `REVEAL_PUBLISHED=false` before approval. Public API content is denied on a nonlocal production origin until it becomes `true`. The local loopback preview can show the sample exhibition for review. No personal birthday text is ever made public by this switch. Search engine indexing has its own switch on the Next.js runtime; see Search engines below.

Connect alarms for API/origin errors, WAF blocks, abnormal upload volume and storage failures. Check legitimate shared-network sign-ins before tightening rates. Configure encrypted automated database backups and retention. The local backup/restore check is recorded in `VERIFICATION.md`; production disaster recovery still needs its own rehearsal.

AWS implementation references: [managed cache policies](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-cache-policies.html), [managed origin request policies](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/using-managed-origin-request-policies.html), [restricting origin access](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/restrict-access-to-load-balancer.html).

## Search engines

Public pages carry canonical and English/Arabic hreflang links, translated titles and descriptions, share previews with the painting, schema.org data (`VisualArtwork`, plus `Product` with a price `Offer` for real works), `/sitemap.xml` and `/robots.txt`.

Nothing is indexed until launch. The Next.js process reads two variables at run time; changing them needs a restart, not a rebuild:

- `SITE_URL`: the public HTTPS origin, for example `https://amal.art`. Defaults to `http://127.0.0.1:3000`.
- `SITE_INDEXABLE`: `true` allows indexing of public pages. Anything else keeps every page `noindex` and `robots.txt` closed to all crawlers.

The artist space (`/en/admin`, `/ar/admin`) and `/artist-status` always send `noindex`. Responses forwarded to the API under `/api/` do not get Next.js headers; after launch `robots.txt` keeps `/api/auth/` and `/api/v1/admin/` out of crawling, and those need a signed-in session anyway. Painting images under `/api/v1/media/` stay crawlable for image search. Sample studies are left out of the sitemap, marked `noindex` and never given a price offer.

Launch order: replace the sample studies with real works, set `REVEAL_PUBLISHED=true` on the API, set `SITE_URL` and `SITE_INDEXABLE=true` on the web process, then submit `https://<site>/sitemap.xml` in Google Search Console and Bing Webmaster Tools and check one artwork page with Google's Rich Results Test. To check a server, run `npm run verify:seo` with `GALLERY_VERIFY_URL` (the server), `EXPECT_SITE_URL` (its `SITE_URL`) and, after launch, `EXPECT_INDEXABLE=true`.

## Daily notes

Thirty notes for Amal, one per day she opens her artist space, in order; a day she does not visit uses no note. Each note has English and Arabic text and she sees her dashboard language. The day follows `NOTES_TIME_ZONE` (default `Asia/Baghdad`).

The notes live in a private file that is never committed: `.data/daily-notes.json` (or the path in `NOTES_FILE`), a list of up to thirty `{ "text", "textAr", "signature", "signatureAr" }`. Load or update them with:

```bash
npm run db:migrate
npm run notes:load
```

The command prints counts only. It refuses a file that would remove a note she has already received. There is deliberately no screen for writing notes in her dashboard, so she cannot read them ahead of time.

### Illustrated note study

Migration 202612080005_note_illustration adds an optional scene to DailyNote. Run npm run db:generate and npm run db:migrate before starting the API. Private note files may include illustration with one of dawn, lantern, steps, shelter, tide or constellation. Missing metadata keeps the original text-only presentation. Loading a file without a scene clears an older scene assignment.

Thirty revised English and Iraqi-Arabic messages are prepared locally in the ignored .data/daily-notes-illustrated.draft.json. They do not replace .data/daily-notes.json or any database records. Keep a private backup when moving machines; this file is deliberately absent from Git and Vercel.

For review, sign in at http://127.0.0.1:3000/en/admin/letter and select **Preview the illustrated notes**. Break the seal, switch language inside the envelope, and use Earlier/Next to inspect the collection. Tap, hover or press Enter on an illustration to replay its layers. Long messages scroll inside the paper. This study never marks a note delivered/opened. It is restricted to the local configured SITE_URL and the authenticated artist, with no-store responses; the review entry is absent on remote hosts. NOTES_REVIEW_FILE can select a different private file on the local API.

After approving the wording, the owner may choose to load this file using NOTES_FILE and the existing notes:load command. Do not load it during development without approval: changing the file updates existing positions, including already delivered notes. There is no automatic promotion from preview. Normal daily delivery remains artist-only and sends only received notes to the browser.

The private study now uses thirty distinct SVG compositions, one assigned explicitly to each message. They use vector layers with no image downloads. Their motion settles, respects reduced motion, and can be replayed on demand. Personal copy stays in the private API response. Run verify:note-folio for controlled browser checks and verify:note-review-private for the real local authorization and study-file check.

Migration 202612080006_unique_note_scenes extends the scene constraint to the thirty new IDs and retains the six earlier IDs. Apply it with npm run db:migrate before deploying the updated API. The private draft's previous illustration assignments are backed up in .data/daily-notes-before-unique-scenes.json; its text and signatures were not changed, and no live notes were loaded. The same meaning-matched artwork serves both translations. Review all thirty generic subjects in references/note-illustrations/contact-sheet.png. Run npm run verify:unique-note-scenes to check every composition and regenerate that sheet locally.

### Daily reading and dashboard visits

The revised private study has 30 brief original messages in English and Iraqi Arabic, with a gently romantic tone. Repeated greetings, illustration captions and stock sign-offs are removed. The previous study is backed up privately as .data/daily-notes-gentle.before-romance.json. Existing delivered notes and the live source remain unchanged until the owner chooses to load approved copy.

The paper is bounded by the viewport and has no inner scrolling. Long custom messages and signatures turn into measured pages with visible page controls; all text remains selectable. Very short portrait screens prioritize reading over the illustration. The return action says Back to studio / رجوع للمرسم. The local review button is Read the month’s notes / رسائل الشهر.

Normal delivery is triggered by visiting the dashboard with an active artist session, not only by signing in. The browser refreshes on focus, page restore, visible-tab return and the server's next day boundary. It makes no requests while hidden, deduplicates in-flight reads and retries transient failures. The existing rule is one new message per day she visits, preserving the next unread note on missed days. It is 30 delivery days, not an automatically expiring calendar month. Same-day opened notes do not repeatedly pop up and remain accessible through Today’s note.

An arriving note waits while a painting is being edited. If yesterday's envelope is already open, today's waits until it closes. Opening an older envelope after midnight marks that delivery day only. Expired access clears the private note and refreshes the dashboard session. Use npm run verify:daily-note-visits for these controlled browser cases. The API's notes/today response includes refreshAt and refreshAfterMs; older clients may ignore them. No migration is needed for this reading/refresh revision.

## Personalization still to supply

Amal's actual paintings, final titles/descriptions, real prices and currency, chosen contact details, final dedication and signature, and her verified owner email. Replace the sample works through the CMS. Their generated-study labels and prices are intentionally explicit. The interface, room, English typography and character choices are already implemented.

For the first real collection, add Amal's paintings as new works and remove the generated studies. Editing an existing generated study preserves its sample label. Subsequent image replacement for a real work preserves its shareable artwork URL.

## Room Studio

Apply the room-layout migration with the existing database migration command. After artist sign-in, open **Room Studio**. Choose the atelier proportions and featured painting, tap the floor plan or use the position sliders to place the cabinet, turn it and adjust the roses. Save a private draft or walk through the arrangement. Publish a draft artwork separately before featuring it in the public room. **Publish room** applies the arrangement. **Restore previous room** switches the live room back to the preceding published layout.

Crescent Gallery is the default entrance for an unconfigured room. Select **Crescent Gallery** in Room Studio to preview or publish the curved layout for a previously customized room. It displays up to three works in the entrance, starting with the featured work, and connects to Stone Court. The cabinet and planting controls apply to the two atelier layouts.

## Vercel storefront preview

Use the Next.js preset with project root `apps/web` and the repository lockfile. Keep workspace sources outside the project root available for `@amal/shared`. The web project's vercel.json sets NEXT_PUBLIC_STOREFRONT_PREVIEW=1 for the build and runtime. The preview needs only the three bundled sample works. Artist access, private routes and enquiry submission are disabled. Both languages, sizes, prices and the interactive rooms are available. Anyone with the shared public URL can visit.

To test locally, set NEXT_PUBLIC_STOREFRONT_PREVIEW=1 before building and starting the web workspace. For a future live CMS deployment, remove the preview flag from the build and runtime, configure API_INTERNAL_URL and SITE_URL, and rebuild. Keep search indexing off until the artist approves the public launch.

## Artwork reveal settings

Run npm run db:generate and npm run db:migrate before starting the updated API. Migration 202612080002_artwork_reveal_duration adds a duration with a default of 3.4 seconds and a database check for the supported 2 to 8 second range. Existing published snapshots continue using 3.4 seconds until republished.

Migration 202612080003_reveal_library adds an optional preset ID and version. Older snapshots keep their existing classic effect. Current presets use version 1. All flow assets are committed, so deployment does not run the generator. When preparing assets, npm run build:reveal-library generates all 24 effects; the generator also accepts selected preset IDs. Released versioned files are cached as immutable and must remain stable.

In Your collection, edit a painting and find A moment to bloom below the upload panel. Choose a family to see a small set of actual-artwork radio swatches. Classics contains the original rose, leaf and melody. The desktop workbench keeps the painting beside these controls; phones stack them. Arrow keys move between studies in the selected family. Choose a shape and duration, then replay it. Save draft keeps the change private. Publish edits applies it to the visitor menu. Reduced motion or a failed flow asset shows the completed image. Selecting a classic clears the new preset.

The standalone local review uses node scripts/serve-reveal-study.mjs on port 3050, with all 24 effects in groups of four. It has no API or database connection. Artist-controlled focal points are available in the CMS; contours and other visual parameters are later studio enhancements.

Open http://127.0.0.1:3050/?lang=ar for the Arabic review, or use the header's Arabic/English link. The review preserves its current selections when switching. The CMS language link also stays available while editing; save or confirm discard before leaving an unsaved draft.

### Reveal focal point

Apply migration 202612080004_reveal_focus using npm run db:migrate and regenerate Prisma with npm run db:generate before starting the API. It adds nullable JSONB coordinates with a database constraint. Older published snapshots and drafts retain their default origin.

Edit a painting, select a point-based effect such as Ink Drop, and choose **Set focal point**. Tap the painting, use arrow keys (Shift moves 10%, Home resets), or enter percentages from the left and top between 5 and 95. Enter or leaving a numeric field applies a valid value; invalid values prevent saving. **Preview this point** or Escape replays the animation. **Reset to default** clears the override. Save draft, then Publish edits when approved. Fourteen new effects and classic rose/melody support this control; fixed directional effects keep their designed path. Switching presets retains the stored override, so reset it when a new default is desired.

The stored point reshapes only the existing arrival map and moves its impact accents. It does not crop/stretch the artwork or change released version-1 assets. Run npm run verify:reveal-focus for controlled browser checks, and verify:reveal-persistence for real local email-code, database and publication checks.

Migration 202612110001_font_pair adds `GallerySettings.fontPair` (the lettering the artist chooses in Settings, `atelier` by default). Run npm run db:generate and npm run db:migrate before starting the API, and against the production database before deploying it: Render's build does not apply migrations.

## Before Amal starts: clear test data

`npm run launch:reset -w @amal/api` lists what it would remove from the database in `DATABASE_URL`: paintings marked as samples (the generated studies and any scale-test works) with their images, uploads abandoned for over a day, test enquiries, visitor sign-in codes, accounts on test addresses (`*.test`, `example.com`), a test contact address, and the daily-note history, so her notes begin at the first. Her own paintings, settings, letter and notes are kept.

Nothing changes until you add `-- --apply`. Against any database other than this machine it also needs the host typed out: `-- --apply --confirm=<host>` (the dry run prints the exact line). On 12 December the Neon database had nothing to clear.
