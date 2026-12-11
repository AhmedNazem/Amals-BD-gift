# Session handoff

Read [CODEX-BRIEF.md](CODEX-BRIEF.md) first for a one-page summary, then this file. Update both at the end of every task.

## Working agreement

- One small task per branch. Commit when the task is done, then stop for the owner's review. Only the owner merges to `main`.
- Do not restyle or refactor existing work outside the task.
- New images and visual assets are produced by Codex. Code-drawn placeholders are marked as such below.

## Decisions, 5 December 2026

These override the older roadmap where they differ.

- **Daily notes.** A set of 30 notes. Each day the artist opens her dashboard she receives the next note in sequence; a day without a visit does not use up a note. Presented as an animated envelope that opens to a signed letter. It should feel like a gift, never like an advertisement.
- **Birthday letter.** Appears only on 30 November 2027, once, as a spectacular reveal. It cannot be reopened afterwards. Needs a private preview path so the creator can review it before then.
- **Painting reveals.** 20–30 reveal animations at the quality of the existing rose, ginkgo and nocturne reveals.
- **Languages.** Done: Arabic and English through i18next with locale URLs (`/en`, `/ar`), hreflang and translated metadata; SEO is the priority.
- **Dark mode.** Deferred. Later it should add 3D objects such as candles and reflective lights.
- **Room Studio.** Leave unchanged for now; a larger rework comes later.
- **Design references.** `wow-frontend` skill, MengTo/Skills, INSANE0777/awwwards-website-skill, freshtechbro/claudedesignskills, lottiefiles/motion-design-skill, frankxai/awesome-motion-design-agent-skills.

## Decisions, 6 December 2026

- Paintings and the Menu sign in the 3D rooms open directly; walking up to them still works.
- Sign-in fills one screen with an interactive ink background. Pages that scroll get silky scrolling and a custom scrollbar.
- The hall opens with a "descend and glide" camera move. Her figure covers the "View painting" label; her shadow follows her movement.
- The language switch is on every page and never sends the visitor elsewhere.
- "Recently added" beside the All works heading, with no arrows and no timer, only a slow dissolve. The exhibition-name line ("A room for Amal" / "مساحة لأمل") is not shown on the catalog.
- Typography: keep the Arabic calligraphy headings; every other Arabic text uses a plain, readable face (Noto Sans Arabic). Fixing a font means fixing it everywhere it occurs.
- The wall plaque in the hall opens as an artist card.
- Handed to Codex (see the brief): the animated bilingual logo, the colourful loading screen and fonts the artist chooses.

## Task log

| Branch | Status | Summary |
| --- | --- | --- |
| `remove-flower-glyph` | Merged | Removed the flower glyph that read as a React logo from the admin, its CSS, and the lucide flower placeholder. Favicon is a temporary typographic "A." until Codex supplies an icon. |
| `admin-readable-text` | Merged | One stylesheet, `styles/globals/admin-type.css`, sets a 12 / 13 / 15 / 16 px scale for the artist space only. Inputs are 16 px so iPhone Safari doesn't zoom. Room Studio's floor-plan diagram labels were left as they are. |
| `i18n-foundation` | Merged and pushed | Phase 1 of the bilingual plan. Pages live under `app/[lang]` (`/en`, `/ar`); `proxy.ts` redirects unprefixed URLs; i18next is wired into the root layout and `useLanguage()` (which now also returns `href()`). No visible change in English. `verify:visitor` and `verify:journey` fail at the same step on the unchanged build too (pre-existing). |
| `seo-metadata` | Merged and pushed | Phase 2. Translated titles and descriptions, canonical and hreflang links, share previews with the painting, schema.org data (price offer for real works only), `sitemap.xml`, `robots.txt`. One run-time switch, `SITE_INDEXABLE`, off by default; sample studies are never listed or offered. Checked with `npm run verify:seo` on a clean build in both switch states. |
| `i18n-visitor-strings` | Merged and pushed | Phase 3. Visitor words live in `i18n/locales/{en,ar}/visitor.json` with typed keys; English is unchanged word for word. Arabic uses neutral forms (owner to review). Language switch in the catalog header, artwork page and 3D menu; the proxy remembers the language in `NEXT_LOCALE` and follows `Accept-Language` on a first visit. Also fixed: in Arabic the floating artist link covered the mirrored 3D Menu button. `verify:arabic`, `verify:locale`, `verify:seo` and `verify:touch` pass on a clean build. |
| `i18n-admin` | Merged and pushed | Phase 4. Arabic title, medium, story and image description in the artwork editor, Arabic exhibition title and statement in Gallery details, each beside its English twin (optional; Arabic pages fall back to English). Language switch at the bottom of the artist sidebar, hidden while a painting is open. "Artist login" reads in Arabic. The Enquiries tab, inbox and sizes editor, which were English-only, now have Arabic labels. Admin interface strings stay as inline pairs until the dashboard redesign; Room Studio untouched. `verify:admin-arabic` (fixtures, no sign-in, no writes) passes. |
| `i18n-rtl` | Merged and pushed | Phase 5. Arabic-only stylesheet `arabic-direction.css`: Arabic visitor text at least 12px with no letter-spacing, back/previous/next arrows mirrored, English fields in the Arabic artist space keep their own direction. Sizes and prices isolated inside Arabic text; every price passes the page language (Arabic-Indic digits, as `money()` already chose), and Latin symbols such as US$ stay whole. English screens are pixel-identical to before. `verify:rtl` passes. |
| `daily-notes-api` | Merged and pushed | Daily notes, part 1. Tables `DailyNote` and `NoteDelivery` (migration `202612060001_daily_notes`), pure rules in `note-sequence.ts` (Amal's calendar day, next written note, file shape), artist-only endpoints `GET admin/notes/today`, `POST admin/notes/today/opened`, `GET admin/notes`, and `npm run notes:load` from the private `.data/daily-notes.json`. Checked on a scratch database: same day, skipped days, midnight in Baghdad, two tabs, last note, load guard. |
| `daily-notes-envelope` | Merged and pushed | Daily notes, part 2. `use-daily-note.ts` opens the envelope once a day until it is opened; `note-envelope.tsx` (rose wax seal, flap, letter slides out) and `note-letter.tsx` (words appear in turn, signature last, Earlier/Next through received notes, Keep it). "Today's note" in the sidebar reopens it. CSS-only motion in `note-envelope.css`, `note-seal.css`, `note-letter.css`; reduced motion shows the letter at once. English and Arabic (RTL, Arabic dates). Checked in a browser with fixtures on desktop and phone. |
| `hall-label-fix` | Merged and pushed | The "View painting" label in the 3D hall no longer dips behind the curved wall or off a phone screen: `painting-prompt.tsx` places it along the camera ray, nearer the eye, at the same screen size, clamped inside the viewport. `verify:touch` passes. |
| `arabic-fonts` | Merged and pushed | `arabic-fonts.css` loads Aref Ruqaa (Arabic letters only, 400 and 700) for the Arabic headings and language switch that already asked for it. English pages unchanged apart from the "العربية" switch. Body text still computes to Arial (left as is, owner to decide). |
| `birthday-morning` | Merged and pushed | On 30 November by her Baghdad calendar (`lib/birthday.ts`), or with `?preview=birthday`: `hall-lights.tsx` warms the hall over seven seconds (at once with reduced motion), the plaque reads "Happy birthday, Amal.", and that day's envelope has a gold seal and a birthday greeting. The hall's walls, floor and ceiling are unlit custom shaders, so the warmth is a full-screen multiplied colour grade, mounted only on her birthday and excluded from raycasts; set its strength through the material ref, since R3F copies a `uniforms` prop. On phones the plaque starts off-screen (unchanged). |
| `note-finale` | Merged and pushed | On the last written note (or with `?preview=finale`): `note-petals.tsx` drifts sixteen CSS petals across the letter twice (hidden with reduced motion, never blocking taps), and `note-parts.ts` sets the note's last paragraph apart under the signature as its invitation (a one-paragraph note keeps all its text). Styles in `note-finale.css`. |
| `plaque-phone` | Merged and pushed | On slim screens (narrower than 0.8 wide to tall, the camera's own rule in `use-crescent-movement.tsx`) the hall plaque fell outside the view. `crescent-entrance.tsx` now hangs it there at arc 0.62, 1.3× larger, between the first two paintings and clear of the visitor. Wider screens pixel-identical. Checked at eight sizes from 360 to 1440 wide. |
| `language-keep-page` | Merged and pushed | The language switch aims at the address at the moment of the click, so the gallery room, an open painting and the dashboard tab survive a switch. The dashboard keeps its tab in the address (`?tab=inbox`, `dashboard-tab.ts`). |
| `label-behind-her` | Merged and pushed | `painting-prompt.tsx`: the "View painting" sprite ignores depth and draws after the walls but before the see-through visitor, so she covers it. |
| `menu-sign-opens` | Merged and pushed | The Menu ↗ sign in the gallery room opens the menu at once (`onGalleryEnd`). Tapping a 3D painting already opened it directly. |
| `menu-breathing` | Merged and pushed | `paper-preview.css`: responsive top margin for the 3D menu content; no scrollbar at five sizes. |
| `signin-ink` | Merged and pushed | Sign-in fits one screen at every size (`auth-ink.css`, loaded after `admin-type.css`); form on a frosted card; `ink-bloom.tsx` paints rose/charcoal watercolour in WebGL at half resolution, 30 fps, turning toward the pointer; still with reduced motion, gradient without WebGL. |
| `silky-scroll` | Merged and pushed | `ink-scroll.tsx`: Lenis smooth scrolling and an ink-stroke scrollbar (drag, click to glide) only where the document scrolls, never in the 3D rooms or on touch; inner lists native with thin rose rails (`ink-scroll.css`). New dependency: `lenis`. |
| `hall-intro` | Merged and pushed | `use-hall-intro.ts`: as the loading cover lifts, the camera descends from high against the outer wall and glides to rest behind her (about 4 s). Runs after `useCrescentMovement` and hands back its resting position each frame, so that file is untouched. First arrival only; not with reduced motion. |
| `recent-slider` | Merged and pushed | "Recently added" beside the All works heading (`recent-works.tsx`, `recent-works.css`): wipe reveal, rising captions, 6 s dwell, held by hover, keyboard focus or scrolling away. The public artwork now carries `addedAt` (`policy.ts`, shared type); `recentWorks()` falls back to the last placed works. |
| `language-everywhere` | Merged and pushed | The menu's All works shows the catalog in place without a page load; `catalog-address.ts` gives it `/catalog` in the address while open (restored on Back to the room), so a language switch or reload stays there. The switch also sits in the hall's top bar, beside Close on an open painting, and on the sign-in (`language-everywhere.css`). |
| `slider-dissolve` | Merged and pushed | Recently added has no arrows or timer line: a 6.5 s rest, then the work fades and softens while the next surfaces (`recent-works.css`, a timeout in `recent-works.tsx`). Hover, keyboard focus or scrolling away hold it; swipe on touch. |
| `catalog-heading-quiet` | Merged and pushed | The exhibition name above the catalog heading is gone (the header already names her). The Arabic statement uses Noto Sans Arabic, loaded for Arabic letters only (`arabic-fonts.css`); note `--body` resolves to Arial site-wide via `exhibition/root-1.css`. `verifyGallerySettings` no longer reads the catalog name. |
| `artist-card-opens` | Merged and pushed | The hall's wall plaque (a mesh in `crescent-entrance.tsx`) opens `ArtistPlaque`, a native modal card with title, statement and contact links, via a page event since the scene renders apart from the page tree. Mouse and touch only; the hidden plaque transcript carries the text for screen readers. |
| `arabic-text-face` | Merged and pushed | No loaded font had Arabic letters apart from Aref Ruqaa, so Arabic text fell back to Arial, Times New Roman or Tahoma. Noto Sans Arabic (Arabic letters only) now leads `--display` and `--body` and backs `--arabic`; no faked Arabic italics; Arabic painting titles at letter-spacing 0; the hall's View painting label is upright Noto in Arabic. English pages pixel-identical. |
| `shadow-follows-her` | Merged and pushed | `avatar-shadow.tsx` casts her hall shadow from the same deforming figure layers (live atlas frame, boots below the hem only), laid from her feet in the old direction. `rooms/crescent-shadow.webp` still loads with the hall's maps but is no longer drawn. Gallery room unchanged. |
| `arabic-heading-spacing` | Merged | Wrapped Arabic headings (collection heading, painting titles) collided: their line heights were tuned for Latin. `arabic-direction.css` gives them 1.5. English unchanged. `verify:rtl` passes. |
| `gallery-nameplates` | Merged | The blank grey bar under each painting in the gallery room is now a nameplate with its title in the page's language (`nameplate.tsx`; long titles take two lines, `nameplate-lines.ts`). The View painting label moved below it. Not checked in the Room Studio atelier layouts, which share the frame. On the dev server `verify:touch` stops at the menu preview with or without this change. |
| `arabic-wall-plaque` | Merged | The hall's wall plaque and the atelier inscription stayed English on Arabic pages. Both now use the Arabic title, statement, name and birthday greeting; the plaque is set right to left in Aref Ruqaa and Noto Sans Arabic. The English plaque is pixel-identical, with and without the birthday greeting. |
| `birthday-artist-card` | Merged | On her birthday (or `?preview=birthday`) the artist card now greets her above her name; before, only the wall plaque did. |
| `closer-look` | Merged | A painting opens full screen from its page and from the gallery view; pinch, scroll, double tap, drag, buttons or keys zoom into the brushwork. |
| `share-card` | Merged | Share turns a painting into a gallery card with a code that opens its page; send, copy the link, or save it as a picture to post or print. On Vercel, link previews now use the public address, so their picture loads. |
| `share-card-fit` | Merged | The card keeps its painting large in real browser windows: beside the words on laptops and sideways phones, sharing a row with the code on short phones. |
| `painting-page-view` | Merged | A painting's own address (language switch, reload, shared link) shows the same full-screen view as opening it from a room or the collection; it used to load a second layout that cut the painting off. Arabic previous/next moved off the figure. The old page's styles are now unused and still in the stylesheets. |
| `plaque-sprig` | Merged | The blossom on the About the artist card starts at the paper's edge in both languages, and sits just below Close. |
| `no-gallery-loop` | Merged | Removed "Find this work in the 3D gallery" from a painting's own address: it loaded the hall and reopened the same view. The 3D rooms stay reachable through Close, then The atelier. |
| `dashboard-arabic-fit` | Merged | Artist dashboard: Room Studio is in Arabic too; narrow-phone tab labels no longer break mid-word; enquiries keep the visitor's punctuation and show the date in the page language; on laptop windows the whole side menu fits, Sign out included. Checked with stand-in data, not the real backend. |
| `dashboard-polish` | Merged | Room Studio and Enquiries now look like the rest of the artist space: the same heading, numbered groups and rose sliders in Room Studio with Publish as the main button, enquiries as paper cards (unread marked in rose) with Reply by email, a proper empty state, and Back to editing at the walkthrough's bottom right. Appearance only; saving, publishing and replying are unchanged. |
| `dashboard-behaviour` | Merged | Dashboard batch 1: each tab opens at its top and closing the painting editor returns to the same place in the collection; saved/published/removed messages float at the bottom of the work area and fade by themselves (problems stay until dismissed); only the painting being changed shows it is working, with Publishing… or Deleting…; the loading screen shows the candle monogram. |
| `dashboard-motion` | Merged | Dashboard batch 2: sections fade in and one marker slides between them (side menu and phone tab bar); reordered rows glide, a removed painting fades before the list closes, a new one blooms in; dialogs rise over a blurred page; the painting she opens grows from its row into the editor's frame and shrinks back (view transitions); Save draft and Save gallery details draw a check. Reduced motion keeps all of it still. Also fixes the sign-in card's frosted glass, which Chrome never blurred: the CSS build kept only the -webkit- copy when both were written. |
| `dashboard-editor-flow` | Merged | Dashboard batch 3: a new painting starts with its picture (reveal settings follow below); a file dropped anywhere on the editor uploads, with a veil while dragging, and the page never navigates away to open the file; the chosen picture shows at once, faded, while it uploads; Save and Cancel live in a bar that stays in view (a compact single row on phones, above the tab bar) with one line saying why Save is waiting (image first, still uploading, upload failed) or what is still needed (title, price, image description), else what saving does; Save no longer says "Saving…" during an upload; notices rise above the bar. |
| `dashboard-delights` | Merged | Dashboard batch 4: the top bar greets her for the hour (morning, afternoon, evening, late night); a three-page welcome on her first visit (remembered in this browser; `?welcome` on the admin address shows it again), and the day's note waits until she has finished it; the sign-in code opens her space by itself once six digits are typed or pasted (spaces ignored), and a wrong code is selected so the next one replaces it. |
| `room-preview-progress-fix` | Merged | Walking through the draft room (and any 3D room) no longer logs "Cannot update a component (`LoadingProgress`) while rendering a different component (`CrescentPainting`)". three.js reports a texture starting to load while React renders the painting that asked for it; the loading bar now hears about it just afterwards, once per burst, instead of re-rendering mid-render. |
| `dashboard-pages` | Merged | Each studio section is its own page inside one shared frame (sign-in, menu, greeting, notices, welcome, day's note): `/admin` (collection), `/admin/inbox`, `/admin/settings`, `/admin/studio`, `/admin/letter`. The menu items are real links; Back and Forward step between pages; a reload stays on the page; each page names itself in the browser tab. Old `/admin?tab=…` links get a 307 from the proxy to their page (other query kept). Pages are built ahead of time per language so moving between them is instant in production; Room Studio's 3D code loads only on its page. A page that breaks shows a quiet error with Try again inside the frame; the rest of the studio keeps working. The painting editor still opens over the collection; it gets its own address in the next branch. The language switch no longer reads the query while rendering; it still aims at the whole address on click. |
| `dashboard-editor-pages` | Merged | The painting editor has its own address: `/admin/works/<id>` and `/admin/works/new` (real routes, so a reload, a shared link, Back and Forward all work). Opening one from the list writes the address in place (Next.js-integrated `history.pushState`), so the painting still grows from its row and the list keeps its place; Close steps back to the list's own entry, so Back does not reopen it. The list's filter and search live in its address (`?filter=DRAFT&q=…`) and survive opening a painting and a reload. An address for a painting not yet loaded loads more until it is found; one that is gone says so calmly. The browser tab names the open painting. Notices now clear when she changes section rather than address, so "Draft saved" survives the editor closing. The menu's visit counter is gone (the address now closes the editor). |
| `studio-plans` | Awaiting review | Plans only, no code. [Room Studio rework](superpowers/specs/2026-12-11-room-studio-rework.md): what gets in her way today and four small branches to fix it, with two questions for the owner. [Reveal fine controls](superpowers/specs/2026-12-11-reveal-fine-controls.md): softness, spread, contour and accent on top of the 24 existing maps, waiting on back-end fields. Font pairs were not taken up: HANDOFF hands artist-chosen fonts to Codex. |
| `dashboard-sections-polish` | Awaiting review | Enquiries: an unread count beside its menu item (side menu and phone tab bar, Arabic digits, read aloud), Mark as read changes at once and changes back if the studio refuses, Reply by email marks the letter read, Refresh turns while it works, a page turn returns to the top. Gallery details and A note for you ask before unsaved changes are lost, with plain words that do not mention uploads. The note gains its Arabic letter field (the Arabic page showed it, but nothing could edit it), Cancel restores the saved words instead of showing unsaved ones, and saving uses the turning ring. |
| `dashboard-quality-pass` | Awaiting review | Stacked on `dashboard-sections-polish`. An automated accessibility check (axe) of all seven dashboard pages, English and Arabic, desk and phone, now finds nothing: three faint rose and grey texts were darkened to read at 4.5:1, and the unread count is spoken as "1 unread". A "Skip to your work" link appears on the first Tab, on the reading side in both languages, and is not mistaken for leaving a draft. Keyboard: every control shows a focus ring. Reduced motion: no long animation on any page. Load: dashboard pages are prerendered; about 230 KB of compressed script, the 3D engine stays out of the shared scripts. |

The 30 drafts in `.data/daily-notes.json` (git-ignored) await the owner's approval before `npm run notes:load` on the real database. Note 30's second paragraph is a placeholder invitation for the owner to replace. Testing on that database records real deliveries: empty the `NoteDelivery` table before Amal uses it.

## Suggested next tasks

1. Owner-chosen additions still open: paper sound on the seal, guestbook, evening mode, share cards.
2. `verify:touch` stops at its menu-preview step on some runs, on main too (timing); worth making it wait for the preview.
3. Bilingual launch step: set `SITE_URL` and `SITE_INDEXABLE=true` on the real domain (docs/SETUP.md, "Search engines").
4. Birthday letter reveal with a private preview.
5. **Done.** Reveal preset library (24 approved reveals).
6. Admin dashboard structure and motion.
7. **Done** (confirmed 10 December). Animated logo: the ML monogram in its candle, door and morning versions.
8. **Done** (confirmed 10 December). Loading screen: the candle monogram draws itself over the progress line. The owner accepts it as it is.
9. **Codex · Fonts the artist chooses in the dashboard.** Several curated, licensed pairs (an Arabic text face, an Arabic display face, Latin text and display) she can pick in Settings, applied through the `--display`, `--body` and `--arabic` variables. Today: Bodoni Moda and Arial for English, Aref Ruqaa for Arabic headings, Noto Sans Arabic for all other Arabic text.

## Artist plaque review branch

The hall plaque opens an ivory artist folio with a generated rose studio study. Its native dialog pauses gallery input. The image, localized heading and statement appear in sequence, with decorative petals during the text reveal. The keyboard opener is About the artist. Reduced motion shows the finished card immediately. The separate birthday-letter sequence remains a future task.

## Artist identity review branch

The artist-identity-light branch builds on artist-plaque-paper. Candle Signature introduces the gallery, Open Door appears in the header, and First Morning closes the catalog and ink menu. The hall plaque now travels from the tap point into a single sheet with the localized name, a line-by-line statement and rose petals. Selecting the sheet settles the motion immediately. The original three motion studies are in references/ml-motion.

## Petal garden review branch

Artist-petal-garden enlarges and centers the candle on the gallery loader. The artist card releases petals along the localized name into a bounded bed beneath the statement. Pointer movement stirs settled petals, while the graphite rose and three drifting petals continue a gentle loop. Reduced motion opens with a still arrangement.

## Sakura and hall transition

The sakura-hall-reveal branch synchronizes the first camera glide with a compositor opacity fade. The cover dismisses on animation completion. The Arabic plaque has a watercolor cherry sprig opposite the name, and both languages use 108 small pink petals with pointer interaction in the bed.

## Gallery motion polish

Hold Shift while walking, or toggle ⇧ on touch devices, for a 23% faster walk with the gown gathered on one side. The gallery header places the logo at the left in Arabic and the right in English. The language switch occupies the opposite edge. The Arabic blossom sprig sways and unfolds on hover, focus or tap. The plaque uses a single transparent canvas for the 108 petals, and the inscription uses opacity and translation. The hall observes initial WebGL frames under the cover and can lower its starting resolution before the fade.

## Graphite rose and artist access

The plaque-rose-header-access branch gives the graphite drawing more room in the lower corner and groups the hall language switch and artist access in one row. The shared artist link continues to follow the visitor session.

## Bilingual sakura interaction

The English sprig mirrors the Arabic one. Click, tap or keyboard activation scatters a burst; holding a primary pointer releases successive small showers. Reduced motion retains the branch toggle. Scrollbars are visually hidden on the hall and plaque while long statements remain scrollable.

The ml-ink-sign-in branch shapes the sign-in watercolour around the Open Door ML silhouette. Pointer movement stirs the wash and pausing lets it gather again.

Painting menu polish: the room URL carries view=menu while the list is open. Desktop previews use the space above the list and a shared caption/action row to fit larger artwork at its original ratio. Check with scripts/verify-paper-menu.mjs.

Vercel storefront preview uses three published sample studies and their WebP derivatives. Deployment settings and the transition to the hosted API are in SETUP.md.

Mobile walking uses a pressure-independent analog thumbstick. Drag farther for faster walking, steer in two axes in the hall, and follow the horizontal axis in the gallery. Releasing or leaving the room clears the input.

Missing pages and unexpected failures share a keyboard-operable reversible art study with reduced-motion styling. Root errors render independently of gallery providers. The preview admin URL uses the visitor 404 while API requests retain plain error responses.

The unlisted /ar/preview/500 and /en/preview/500 links display the actual recovery folio on a healthy route. Retry returns to the atelier. The failure boundaries retain their own retry behavior.

404 keeps its artwork in one viewport and omits the visible flip caption. Both 500 boundaries and the preview use a dedicated broken-signal design.

Finishing storefront: the candle viewBox now contains the entire halo. Both hall headers have an About the artist link. The default artist-card heading is Where hope blooms / حيث يُزهر الأمل. Custom CMS headings remain supported. Owner authorized merging all reviewed storefront branches into main.

Public artist preview: /ar/admin and /en/admin now show the animated ML welcome page in storefront mode, with an explicit coming-soon message. Management APIs stay authenticated. Portrait camera follows from farther back and eases its direction of view toward movement.

Gallery regression fix: portrait gallery uses a small constant viewing offset, preventing forward movement from pushing the avatar to the edge. Painting prompts remain anchored to the artwork and hide outside the viewport instead of sticking to its edge.

Portrait artist inscription now uses the midpoint between the first two painting stations, so its placement follows the same wall geometry as the paintings.

Artist email-code sign-in: six digits, five-minute expiry, hashed storage, three attempts, three code requests per minute. Only server-created email-code sessions can access CMS endpoints. Legacy password and MFA routes are disabled. Existing account data remains compatible. SETUP.md includes production Resend SMTP settings.

Verification: 96 unit tests, lint, type checks and production builds passed. Real Mailpit email delivery, invalid-code rejection, single-use codes, desktop and phone sign-in, Arabic login, publication and private access checks passed locally. The CMS suite now dismisses the daily envelope and targets only the scene canvas in walkthroughs.

Dashboard phase-one plan: stabilize session state before extending editors. The current data hook can retain the owner after a failed refresh, so expired-session recovery is the first task. Future visitor analytics are recorded in the blueprint, product requirements and roadmap, with private-route exclusions and performance criteria.

First session checkpoint implemented: one initial/reload path, status-aware API errors, private-state clearing on confirmed 401/403, request generations guarding sign-out races, guarded pagination and visible sign-out failures. Phone-sized Chrome checks cover an API outage and retry, session expiry, failed sign-out and a delayed session response after sign-out. Lint, types, 96 tests and the web production build passed.

Bilingual access checkpoint completed. Repeat with npm run verify:artist-access. Login now distinguishes rate-limited attempts from invalid codes and returns focus to the email field after Change email. Checked both languages at desktop, 390px and 320px widths with controlled API responses. Next dashboard task is the navigation and collection structure.

Dashboard collection checkpoint: a shared navigation registry, clearer current sections, phone-friendly controls, loaded-row search and pagination progress. Filtered rows now preserve their true collection positions for reorder actions. Search and filters survive editor visits. Repeat verification with npm run verify:dashboard-collection. The next editor task is unsaved-change protection and image-upload recovery.

Draft recovery checkpoint: separate useArtworkUpload and useDraftNavigation hooks keep the editor modular. Upload retry retains the selected file, reissues failed transfer tickets and reuses completed uploads for processing retries. Discard confirmation covers editor controls, sidebar navigation, sign-out and gallery links. Saving fields are locked until completion. Native document-exit prompts are registered while dirty. Client-router Back and Forward now use the local history tracker and the existing draft dialog. Repeat controlled-failure checks with npm run verify:artwork-recovery.

History checkpoint: HistoryTracking installs before the App Router effects, tracks real entries while preserving Next.js state, restores the active entry before confirmation and performs accepted traversals using history.go. It adds no entries. Draft checks unregister when clean or unmounted. No new dependency was added. Verification covers both directions, repeated Back presses, retained fields/files and normal clean navigation.

Artwork reveal checkpoint: ArtworkRevealPreview reuses PaperPreview for the uploaded image, original aspect ratio, deckled edge and three existing masks. The shared reveal module supplies the 3.4 second default and 2 to 8 second limits to the API and web. Its JavaScript entry supports the Node API at runtime without adding a shared build step. The duration column and database constraint are additive. Draft fields are published only through the existing snapshot transaction. Older snapshots fall back to the default. Replay does not dirty the form. Editing shape or duration uses the existing unsaved-change guard. Reduced motion shows the completed painting. See docs/specs/artwork-reveal-preview.md and the two reveal verification commands. The real integration check creates and deletes one temporary artwork and signs out afterward.

The owner approved all 24 reveals. The library uses deterministic flow maps through the existing PaperPreview SVG filter, curated origins and shared sampled timing curves. Versioned public maps cover portrait, square and landscape ratios, with small static stencils for the bilingual CMS picker. No new client library or WebGL context is added. Existing classic settings remain unchanged, null clears a new preset, and omitted new fields preserve older-client edits. The migration adds preset/version fields and constraints. The publication snapshot helper was extracted to keep the write module under 150 lines. The standalone review now browses all 24 production maps in six groups of four. Verification commands and future focal-point controls are recorded in SETUP.md and GALLERY-ROADMAP.md.

Arabic access checkpoint: the review has a persistent header language link, JSON copy, shared translated preset names and Arabic font aliases. Query parameters preserve its group, composition, duration, comparison and scrub position; shortlists share stable IDs across languages. The CMS sidebar no longer hides LanguageSwitch in the editor. Approved language exits skip a duplicate native unload prompt, while Keep editing retains the draft. Repeat npm run verify:review-language and verify:editor-language. The next studio task is focal-point selection.

Review composition polish: intro-motion.mjs reuses the SVG renderer for a miniature sharing the selected artwork, group and timeline. The renderer takes an optional ID scope to prevent mask collisions. Three phase controls seek the whole group; pointer tilt is coalesced to one frame. Offscreen miniature rendering and CSS accent animation pause, and reduced motion stays still. Descriptions and footer notes use native details elements. The next functional task remains focal-point selection.

## Reveal focal-point checkpoint · 8 December 2026

The CMS now positions a reveal origin directly on the still painting, with physical-direction arrows, Shift steps, Home reset, Escape preview and percentage fields. Coordinates are measured against the displayed image, in either language. Pending numeric edits participate in draft navigation protection; invalid values block submission, unchanged fields retain curated precision, and committing one axis preserves an unfinished edit on the other. Controls lock during saving.

The shared @amal/shared/reveal-focus runtime entry owns bounds, supported anchors, validation and map geometry. Four nested SVG slices remap the arrival texture and pin its outer edges. Explicit user-space filter bounds prevent the expanded source image bounding boxes from truncating the reveal. Artwork pixels and the permanent deckle are unchanged. Fixed-path effects have an explanatory label instead of a misleading point control.

Migration 202612080004_reveal_focus adds a constrained optional JSONB point. API omission preserves a prior value, null resets it, and the publication snapshot stores the point. The real local integration verifies draft isolation, reload, publish, anonymous playback, old-client omission and null reset; its temporary artwork is deleted. Use verify:reveal-focus for geometry, browser touch/keyboard, numeric precision and coverage checks. The next studio task is contour placement, followed by remaining visual parameters and exhibition defaults.

## Reveal tray and illustrated notes

The picker now shows one family at a time using native radio inputs, artwork swatches, rose selection and a dark keyboard outline. The painting and controls share a full-width workbench on desktop; controls stack below it on phones. Family switching itself does not change a draft. Arrow keys change studies inside the visible group. Preview, focal point, draft and publication semantics are unchanged.

The note folio has six layered SVG scenes, assigned explicitly by the private note's illustration field. Scenes settle after one short sequence and replay on hover, click/tap or Enter/Space, with a still reduced-motion version. The sealed envelope pauses while focused/hovered. Text animation is capped for long paragraphs and the remainder wraps normally. NoteEnvelope offers an internal Arabic/English switch; local collection navigation preserves its choice. The reader retains the focus trap and Escape, focuses the seal/reading heading on arrival, and returns to its persistent opener after reviewing several notes.

Thirty new English/Iraqi-Arabic drafts are in the ignored .data/daily-notes-illustrated.draft.json. The existing private source and database are untouched. A local authenticated study in A note for you reads that private file without recording deliveries or exposing it to visitors. It returns 404 with a remote SITE_URL even if the private file exists. The deployed artist still sees only delivered notes. No private message is in Git or the web bundle. Apply the additive scene migration and preserve a private backup of the draft file when moving machines. The owner must approve copy before choosing to run notes:load with that file.

## Quiet daily reading revision

The visible stock salutation and repeated illustration captions are removed. The revised private draft has 30 original, brief, gently romantic messages and empty sign-offs in both languages; the earlier wording is privately backed up. Inspiration was the principle of small, sincere expressions of affection and appreciation in https://www.gottman.com/blog/small-actions-make-big-impacts/, not copied quotations or invented shared memories. The owner can review the wording through Read the month’s notes before deciding to load it.

The reader is a viewport-bounded grid. A hidden probe measures the same fonts and paragraph styles, using unscaled scrollHeight so the arrival transform cannot distort fitting. Oversized text turns into pages, preserving paragraph identity, signatures and Arabic graphemes. Ordinary page boundaries prefer whole words; unusually long unbroken words split according to actual fit. Resize/font changes remeasure; reduced motion stays still. Short portrait layouts hide the decorative illustration when necessary. Preserve the stronger .note-letter[data-illustrated] .note-folio selector: the older centered grid rule otherwise lets the reading column escape its height. SVG height must also stay within its reserved row.

observeDailyNotes owns visible-tab refresh, server timing, in-flight deduplication, timeouts and cleanup. useDailyNote owns presentation, local opened state, queued arrivals and editor deferral. It refreshes when visiting an existing session, returning focus or crossing the server calendar boundary. It clears note state after confirmed access loss and asks the dashboard to recheck the session. The API accepts an optional opened day so opening yesterday's envelope cannot mark today's as read. The existing one-message-per-visit-day sequence remains; missed days preserve unread content, and the collection ends after 30 deliveries.

## Thirty distinct illustrations

The owner requested individual meaning-matched artwork for all thirty messages. Each private draft now has a distinct explicit scene ID, preserved across English and Arabic. The previous assignments were backed up privately; wording, signatures and delivered records are unchanged. No modulo/position lookup chooses the artwork at runtime.

The shared registry contains thirty new IDs plus six earlier IDs. An exhaustive renderer map dispatches to six modules of five subjects, with separate geometry and finite motion details. SVGs share the established arch/paper framing and small gradient definitions. Only the current scene renders, with no bitmap requests, canvas or new package. Reduced motion remains a still composition; existing keyboard/touch replay and viewport bounds are reused.

Apply migration 202612080006_unique_note_scenes to extend the database constraint before using new IDs. Keep all older IDs renderable. The generic contact sheet is committed under references/note-illustrations; it contains no message text. verify:unique-note-scenes checks all thirty against the private study, while verify:note-folio exercises the original six and long-message paging. When changing note wording later, review the explicit illustration assignment as well.
