# Brief for Codex · 6 December 2026

One page to resume from. Read this, then the decisions and "Suggested next tasks" in [HANDOFF.md](HANDOFF.md). The task log there has every merged branch if you need detail; you do not need to re-read the older plans.

## Where things stand

Everything below is merged to `main` and runs locally (web on port 3000, API on 4000; setup in [SETUP.md](SETUP.md)). The visitor path works end to end in English and Arabic: the curved hall, the side-view gallery, the menu, All works, painting pages, enquiries. The artist dashboard works with email-code sign-in, publishing, Room Studio and the 30 daily notes.

## What changed on 6 December (Claude, at the owner's request)

**The hall** (`components/gallery/crescent-entrance.tsx` is the curved hall; `world-display.tsx` is the side-view gallery)
- Opening shot: when the loading cover lifts, the camera descends from high on the outer wall and glides to rest behind her, about 4 s (`use-hall-intro.ts`). First arrival only, never with reduced motion.
- Tapping a painting opens it from any distance; the gallery's "Menu ↗" sign opens the menu at once.
- The "View painting" label draws behind her figure (`painting-prompt.tsx`).
- The wall plaque opens as an artist card with her title, statement and links (`artist-plaque.tsx`).
- Her shadow is cast from the animated figure itself, so it steps and turns with her (`avatar-shadow.tsx`).

**All works**
- A "Recently added" slider beside the heading: no arrows and no timer, each work dissolves into the next (`recent-works.tsx`, `recent-works.css`). The API now sends `addedAt` on public artworks.
- The exhibition-name line above the heading is gone, at the owner's request.
- Silky Lenis scrolling and an ink-stroke scrollbar on pages that scroll (`ink-scroll.tsx`). Off in the 3D rooms, on touch and with reduced motion.

**Languages and type**
- The language switch is on every page and keeps the current page and room (`language-switch.tsx`, `catalog-address.ts`). Each studio section is its own page under `/admin` (`dashboard-sections.ts`).
- Every Arabic text that is not calligraphy now reads in Noto Sans Arabic. Aref Ruqaa stays for Arabic headings. English is unchanged: Bodoni Moda for display, Arial for body.

**Sign-in:** one screen with no scrolling, the form on a frosted card, and a WebGL "ink bloom" behind it that swirls toward the pointer (`ink-bloom.tsx`, `auth-ink.css`).

## Things that will trip you up

- **File length:** at most 150 lines per file, CSS included. Lint enforces it (`npm run check:file-length`).
- **No Arabic in source files:** components contain no Arabic characters. Strings live in `apps/web/src/i18n/locales/{en,ar}/*.json`, and the `visitor-strings` test fails otherwise.
- **Stylesheet order:** `app/globals.css` import order is the cascade. Add new files before `arabic-direction.css`. `exhibition.css` loads after it, so `--body` from `styles/exhibition/root-1.css` is the one in force.
- **Fonts:** Noto Sans Arabic is declared with an Arabic-only `unicode-range` (`styles/globals/arabic-fonts.css`) and placed first in `--display`, `--body` and as the fallback of `--arabic`. Arabic must keep letter-spacing 0 and is never slanted (`font-synthesis-style: none` on right-to-left pages).
- **The 3D scene has its own React tree:** page overlays react to scene clicks through window events (`amal:artist-plaque`).
- **Scene rendering:** the three.js renderer has no stencil buffer. In `useFrame`, a positive priority switches off automatic rendering; use a negative one to run earlier.
- **The loading cover matters to the camera:** the hall intro waits for `.entrance-cover` to leave the page, so keep that class or update `use-hall-intro.ts`.
- **Before committing:** restore `apps/web/next-env.d.ts` if the build changed it. History stays linear.
- **Flaky check:** `verify:touch` sometimes stops at the menu-preview step, on `main` too. Making it wait for the preview is a known small task.

## How work is checked here

- Run `npm run lint`, `npm run typecheck` and `npx vitest run` (96 tests). Against a running production build, run `npm run verify:rtl`, `verify:arabic`, `verify:admin-arabic`, `verify:locale` and `verify:seo`, with `GALLERY_VERIFY_URL` set when it is not port 3000.
- Look at the result in Chrome at desktop and phone sizes, in English and Arabic, with and without reduced motion.
- To confirm which font a text really renders in, ask Chrome per element with `CSS.getPlatformFontsForNode`.

## Your tasks, handed over by the owner

Work in this order, one branch each. Show the owner, and only the owner merges. Images and visual assets are yours to generate.

**Tasks 1 and 2 are done** (confirmed by the owner, 10 December). The logo is the animated ML monogram (`public/identity/`) and the loading screen draws its candle version. Do not redo them. Their original text stays below for reference; task 3 is still open.

**1. Animated bilingual logo.** Amal means hope. The logo reads "Amal" on English pages and "أمل" on Arabic pages, and its animation expresses hope in both, each in its own script, not one translated into the other. The owner has not designed it yet: start by showing two or three concepts and wait for a choice.
- Where it goes: `Wordmark` in `components/brand.tsx`, used by the site header, the ink menu and the loading cover. Styles: `.wordmark` and `.brand-en` in `app/styles/globals/eyebrow-12.css`, with header and loading-cover overrides in `site-header-23.css`, `entrance-progress-16.css` and `exhibition/root-1.css`.
- Keep the home link and its `aria-label`.
- Animate once on arrival, and subtly on hover. With reduced motion it stays still.
- Keep it light: SVG, or a small Lottie or CSS animation, not video. It must stay crisp from 24px to the large cover size.

**2. A colourful loading screen to match.** The cover shown on refresh and first visit is `components/gallery/gallery-entrance-cover.tsx`. It has a progress bar with an accessible label and a "Browse the collection" button; keep both.
- Make it colourful and about hope, sharing the logo's animation language, in both languages.
- Keep phones smooth and honour reduced motion.
- When it fades out, the hall's opening camera move begins (see "The loading cover matters to the camera" above).

**3. Fonts the artist chooses in her dashboard.** Done 11 December by Claude: see the `artist-font-pairs` entry in HANDOFF.md. Offer a short, curated list of licensed pairs, each with an Arabic text face, an Arabic display face, a Latin display face and a Latin body face. She picks one in Settings.
- Store the choice on `GallerySettings`: add a Prisma migration, and keep the API's public settings in step.
- Apply it as the `--display`, `--body` and `--arabic` variables in `app/[lang]/layout.tsx`.
- Self-host with `@fontsource`, Arabic faces limited to Arabic letters as now.
- The current faces are the default. Show a live preview in both languages before saving.
- Unit tests for the setting, plus a check that English pages stay pixel-identical when the default is chosen.

## Still with the owner

Approve the 30 daily notes and replace note 30's placeholder invitation. Then empty the `NoteDelivery` table before Amal uses the site.

The artist-plaque-paper branch prepares the public hall identification card for owner review. See the artist plaque entry in HANDOFF.md.

The owner selected all three ML studies. The artist-identity-light review branch integrates them and the revised wall plaque. See the latest HANDOFF.md entry.

The artist-petal-garden branch refines the loader sizing and adds interactive bilingual petal motion to the hall plaque. See HANDOFF.md for details.

The sakura-hall-reveal review branch refines the cover-to-hall transition and the Arabic artist card composition.

Gallery-motion-polish updates the hall header, uses a canvas for sakura petals, warms the renderer before the fade and adds a gathered-hem walk. See HANDOFF.md for controls and verification.

The plaque-rose-header-access branch updates the lower rose and the hall login placement for owner review.

The bilingual-sakura-interaction review branch enables the artist card sprig in both languages and adds click and hold petal scattering.

The ml-ink-sign-in branch updates the artist sign-in background in both languages.

The approved ML sign-in checkpoint is on main. The painting-menu-polish branch restores the painting menu on refresh and enlarges wide-screen previews.

The vercel-storefront-preview branch lets the owner share the bilingual storefront independently of the local API.

The mobile-thumbstick branch adds proportional thumb steering to both visitor rooms.

The gallery-recovery-pages branch adds bilingual recovery folios and widens handheld camera framing by three degrees.

Phone review: use /ar/preview/500 for the unexpected-error design and /ar/missing-frame for an actual 404.

The missing-room layout and server-failure console now have independent compositions.

The final storefront checkpoint fixes candle glow clipping, exposes the About card, and gives its default heading a hope theme.

The shareable artist welcome is accessible from the header. Real account management still uses the hosted API when configured.

Portrait gallery framing and offscreen painting prompts are corrected in fix-gallery-forward-framing.

Artist email OTP replaces authenticator enrollment. Apply the additive session migration. Local mail goes to Mailpit; production SMTP can use Resend.

Next dashboard checkpoint: reliable session loading, expired-session recovery and sign-out races. Visitor analytics are deferred in Blueprint.md, PRODUCT.md and GALLERY-ROADMAP.md. Google Analytics is the proposed reporting service.

Dashboard phase 1 access checks passed. Next focus is dashboard navigation and collection structure. Visitor analytics remain deferred.

Dashboard navigation and collection improved. Search applies to loaded rows, with counts disclosed. Next editor focus is unsaved changes and upload recovery.

Artwork editor now protects unsaved changes and supports upload/processing retries. Client-router Back and Forward confirmation is implemented and checked with npm run verify:editor-history.

Artwork reveal preview shares the visitor menu renderer. The library now has 24 versioned effects and keeps the original rose, leaf and melody as classic options. Duration remains 2 to 8 seconds, defaulting to 3.4 for older paintings. Apply both additive reveal migrations. Repeat full picker checks with npm run verify:reveal-library and real local publication checks with npm run verify:reveal-persistence.

The owner approved the full 24-effect library after the four motion studies. The standalone review at port 3050 now browses all 24 in six groups of four using the production flow maps. Run node scripts/serve-reveal-study.mjs. Artist focal points are implemented; contour, softness, spread and accent controls remain later studio work.

The review header now switches English/Arabic with RTL fonts and preserves its selected artwork, group, timing and shortlist. The CMS language link remains visible during editing and uses the existing draft confirmation. The artist-selected focal-point task is complete, with keyboard alternatives and preview before publication.

The review introduction now uses a framed interactive miniature instead of the long paragraph. Three phase buttons seek the existing timeline. Effect descriptions and review notes expand on demand. The gallery application is unchanged by this review polish. Verify with npm run verify:review-intro.

Reveal focal point: the editor holds the painting still for tap/click positioning, physical arrow keys (Shift for larger steps, Home to reset, Escape to preview), or 5–95% numeric inputs. Fourteen version-1 effects and classic rose/melody support an origin; fixed-path effects explain their limitation. Only the arrival map is reshaped; art, aspect and deckled edges stay unchanged. Apply migration 202612080004_reveal_focus. Nullable revealFocus persists in drafts and publication snapshots; omission preserves older-client values. Next studio task: hand-placed contours, then spread/direction/softness/accent and exhibition defaults.

The reveal editor now uses a family tray of native radio swatches instead of a large OS dropdown. The workbench spans the editor width, with preview and controls side by side on desktop and stacked on phones. Verification uses scripts/verification/reveal-picker.mjs to operate visible choices.

Illustrated notes: migration 202612080005_note_illustration stores an optional scene. Six layered SVG scenes match explicit note metadata, with local language switching, touch/keyboard replay and reduced motion. The 30 revised English/Iraqi-Arabic drafts are private in .data/daily-notes-illustrated.draft.json, NOT loaded or committed. Local authenticated review is in A note for you, Preview the illustrated notes. It does not change delivery history and is disabled for a remote configured SITE_URL. Read SETUP.md before choosing to load revised messages. Do not put private copy in a client bundle or overwrite delivered notes during tests.

The owner disliked repeated greetings/sign-offs and scrolling. The private study now has 30 shorter original gently romantic pairs, with the previous wording backed up in .data/daily-notes-gentle.before-romance.json. The local entry is Read the month’s notes. The paper uses measured page turns, not scrolling, and preserves long text/signatures. useNotePages measures unscaled scrollHeight in a bounded grid; retain explicit stretch/min-height rules and constrain SVGs to their reserved area. Daily refresh now follows dashboard visits, focus/resume and the server day boundary, defers while painting edits are open, queues a rollover note behind an existing envelope, and rechecks expired access. Delivery still preserves unread notes on missed days. See verify:daily-note-visits and the updated verify:note-folio.

The owner then requested a distinct infographic per message. The study now has thirty separate subjects/compositions and finite motion details, explicitly stored with each private note; no position/modulo-based selection. note-study-artwork.tsx maps the thirty IDs to six focused drawing modules. Migration 202612080006_unique_note_scenes retains all six legacy IDs alongside them. The prior assignments are privately backed up in .data/daily-notes-before-unique-scenes.json, and the text/live deliveries are unchanged. Generic contact sheet: references/note-illustrations/contact-sheet.png. Check every new scene with verify:unique-note-scenes; verify:note-folio continues testing the six legacy scenes and paging behavior.

## Private rose · 17 December 2026

In the CMS, the daily seal leads to a hold-to-bloom rose with a direct reading option. The private letter page also has a permanent “A rose for Amal” button. It replays the flower and shows the existing saved letter, independent of daily deliveries. The three prints are the bundled gallery studies. No upload, schema change, new recipient or external service. Use npm run verify:note-bloom with a running web app.

## Bouquets beside the letter · 17 December 2026

The rose screen is now optional. Opening the seal reveals a bouquet, followed by the text beside it. The private page shows the saved letter and peonies together, with the original hold-to-bloom keepsake available from that bouquet. The monthly review and daily reader share the same ten arrangements. See bouquet-catalog.ts and run npm run verify:bouquets.
