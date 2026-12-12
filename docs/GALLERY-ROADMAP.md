# Gallery delivery checklist

Working plan for review, 4 December 2026. See the [product blueprint and 24 reveal presets](superpowers/specs/2026-12-04-gallery-mansion.md). Each round ends with a local review using real interaction. The order below reflects urgency, dependencies and the cost of changing a decision later.

## Existing local foundation

- [x] Walkable Crescent entrance, side-view gallery, HTML catalog and artwork detail routes.
- [x] Local PostgreSQL, private media pipeline, owner authentication, draft artwork, publication, room preview and enquiry workflow.
- [x] Existing size/price options, three generated studies, basic ink preview, ambient music and wall-mounted entrance plaque.
- [x] Local backup restoration and browser emulation documented. See [verification notes](VERIFICATION.md).

## Engineering checkpoint · Before feature work

- [x] Centralize side-gallery frame spacing and separate backend reading, publication, settings, media setup and enquiry validation.
- [x] Separate artwork inspection, menu preview and Crescent movement, frame and doorway components. Preserve the stylesheet cascade during extraction.
- [x] Complete the file-length cleanup and enforce the limit during lint. Run `npm run check:file-length` to list violations directly. The check covers hand-written application and tooling source. Generated files, dependencies, build output and historical SQL migrations are outside the check.
- [x] Verify the visitor and artist workflows in local Chrome against isolated QA data. See [verification notes](VERIFICATION.md).

## Round 1 · A continuous visit

- [x] Replace the corridor image with a real connecting bay and an actual view into the adjacent gallery. Test sideways movement and parallax, a slow crossing, reversing and tapping the far floor. The bay was modelled on 5 December; on 12 December its far end became the gallery itself (`passage-view.tsx`): the court's niche wall centred on the first painting hung there, its stone floor, and its stone stage with the new edge, with the plain bay standing in until the stone loads. Checked in Chrome at 1366 × 607 and 390 × 664: a slow approach, stepping left and right (the view shifts behind the arch with no gaps), reversing out, and `verify:journey` (keyboard, and phone taps on the far floor).
- [x] Move the Gallery shortcut to the header. Keyboard and touch checked in Chrome on 10 December; doorway labels through walls were not re-tested.
- [x] Clarify the stage edge and floor junction. Review from entry, side view and phone height. 12 December: a dark recessed toe, a tight contact shadow and the cap's shadow on the riser (`stage-edge.tsx`); reviewed from the entry and the stage's end at 1366 × 607 and phone height.
- [x] Preserve menu search, selection, scroll and focus when returning from a painting. Restore the room or catalog when those were the origins. Checked 11 December: `npm run verify:journey` (menu in the room, desktop keyboard and phone touch, the room not rebuilt) and `npm run verify:catalog-return` (the catalog page and the menu's All works, browser Back and Close, both languages, 1366 × 607 and phone: 54/54).
- [x] (Looping checked on the buttons on 10 December; swipe, keyboard and the cases below were not re-tested.) Wrap detail navigation in both directions, including swipe, buttons, keyboard and deep links. Cover empty, one-work, two-work, filtered and removed-work cases. Proposed menu behavior follows its filtered results while the unfiltered catalog cycles all published works.
- [x] Keep the current inspection visible until the next painting decodes. Chrome checks covered overlapping selections, failed images and Back during a pending decode at desktop and phone viewport sizes, including reduced motion.
- [x] Verify the combined walk → inspect → menu → search → inspect three works → Back journey restores the original menu state. Run `npm run verify:journey` against the local preview.

## Round 2 · Readability and composition

- [x] Prototype the ginkgo study's menu reveal. Trace the painted stem and veins, spread into the paper, and settle on the complete image. Chrome checks cover desktop hover, phone-sized touch, reduced motion and opening the work mid-reveal.
- [x] Move the title list left, enlarge the preview and contain the painting at its native aspect ratio. Seen on screen on 10 December. The optional 80% minimum coverage is not built.
- [x] Slow the impact and spread, keep the visible painting steady during quick hover/focus changes and give touch users an immediate Open action. 11 December: the menu now waits for a title to be rested on (180 ms) before its painting comes up, so sweeping or tabbing past titles leaves the painting in place; a tap is at once and the Open button was already there. Speed is now the artist's per painting (2–8 s in the editor; the impact scales with it), so no global slowing.
- [x] Remove the catalog header glyph, enlarge the exhibition name and body copy, and give the statement its own row beneath the headline.
- [x] Add one-time scroll entrances to the statement and artwork rows. Verified reduced motion, tablet portrait and landscape, short landscape, 2× CSS zoom, Back and server-rendered artwork links with JavaScript disabled in Chrome.
- [ ] Review one real painting across entrance, menu, details, mobile zoom and enquiry when the artist supplies it.

## Round 3 · Artist controls and backend

- [x] Room Studio supports choosing, swapping and clearing three entrance paintings, saving a private arrangement and publishing it independently of the collection order. Legacy featured layouts retain their arrangement.

- [ ] Add versioned exhibition and artwork presentation settings, inherited defaults and migration coverage for existing works. Preserve private drafts and publishing revisions.
- [ ] Check entrance editing on a physical phone. The local walkthrough uses Chrome touch emulation.
- [x] Extend the phone editor with lore, structured physical dimensions and approved commission sizes. Validate pricing and show a preview of each size and price. 11 December: the story (lore) and extra sizes were already there and the API already refused bad prices. Sizes are now width × height (optional depth) in cm or in, written as "60 × 40 cm" (sizes written freely before stay as written); prices are checked as she types with the API's own rule (now shared); a preview shows every size and price as visitors read them, drawn to scale. Paintings also give search engines their width and height.
- [ ] Build the wall preview, size comparison and live reveal player. Support replay, focal point, spread, direction, softness, duration, accent and final coverage. Wall preview and size comparison done 11 December ("See it on a wall" on every painting); the reveal player has replay, focal point and duration (Dashboard phase 4); spread, direction and softness added the same day ("Edge and flow" in the editor, saved and published per painting), accent on 12 December; final coverage remains, with the contour paths below.
- [x] Review four representative reveals and deliver the approved 24-preset library. Preserve the original three as classic options for old works.
- [ ] Verify size and price consistency after reload, publish, replacement and unpublish. Test email, WhatsApp and Instagram individually with test contacts.
- [ ] Add the private first-visit birthday letter and daily welcome notes. Verify unopened, opened and revisit behavior, next-day rotation with an existing session, consistent notes across devices, dismissal, opt-out and denial to visitors and customer accounts. Confirm the letter can always be reopened by the verified artist. (Daily notes are built; the birthday letter reveal is not. The owner has since decided the letter opens once only: see HANDOFF.md.)
- [ ] Confirm Gmail-address verification versus Google sign-in before changing owner authentication. Verify real OTP delivery, expiry, retry limits and owner-only birthday-letter access in staging.

## Round 4 · Movement and atmosphere

- [ ] Refine and cache one character gait. Compare foot sliding, turning, stopping, hand movement and dress overlap on desktop and a physical phone.
- [ ] Prototype Moonlight and three opt-in sound choices. Compare artwork color, label contrast, frame timing and audio behavior after navigation. Approve before expanding.
- [ ] Add optional close-look points and artist notes. Test whether visitors discover and revisit a detail without instruction.

## Round 5 · Collection scale and launch

- [ ] Seed staging with 100 and 250 sample works. Test indexing, pagination, search, gallery sections, stable ordering, thumbnails, nearby texture loading and memory after repeated room changes. 12 December, local: 100 works measured (see HANDOFF `release-far-textures`), which found and fixed GPU textures never being released; the 250-work run was stopped twice more on 12 December by the machine running low on memory (about 1.2 GB free with other apps open; the test browser was 8 seconds in), so it still needs a run with more memory free (`npm run scale:seed -w @amal/api -- 250`, then `SCALE_VERBOSE=1 npm run verify:scale`, then `-- --remove`).
- [x] Test concurrent visits, uploads and publication. Record workload, latency, error rate, transferred bytes and memory. Tune from measurements. 12 December, local (`npm run verify:concurrency`, see HANDOFF `concurrency-check`): found and fixed connection resets between the website and the API; image delivery is the API's ceiling and is fronted by the edge cache in production.
- [ ] Run the device matrix and motion budgets from the blueprint on physical iPhone, Android and tablet as available. Record untested combinations explicitly.
- [ ] Configure live mail, private database/media, HTTPS, backups, monitoring and recovery. Verify privacy and publication revocation at the deployed origin and edge.
- [ ] Replace studies with approved works, real prices and owner-approved contacts. Have Amal complete upload → price → private preview → publish → enquiry on her phone. Reveal the portfolio only after approval.

**First review milestone:** a visitor can walk into Stone Court, inspect past the final work, and return to the exact menu title they selected. This can be approved with the three existing paintings before investing in more content or visual presets.

## Identity and owner requests · 6 December

The December feedback rounds are done and recorded in [HANDOFF.md](HANDOFF.md): opening camera move, direct opening from the rooms, artist card, live shadow, Recently added, language switch everywhere, readable Arabic type, sign-in and scrolling. Next, handed to Codex with details in [CODEX-BRIEF.md](CODEX-BRIEF.md):

- [x] Animated logo: the ML monogram (confirmed by the owner, 10 December).
- [x] Loading screen sharing the logo's animation (accepted by the owner as it is, 10 December).
- [x] Curated font pairs the artist chooses in Settings, applied through the font variables. 11 December: four open-licence pairs (Atelier, the original and default; Manuscript; Garden; Studio), a live two-language preview, saved on `GallerySettings.fontPair` (migration 202612110001_font_pair).

## Post-launch study · Themed halls

- [ ] Compare Gothic and cyberpunk treatments on the same entrance and side-gallery route. Preview independent room palettes in Room Studio. Review art color, readability and phone performance before deciding whether to build section themes or a site-wide theme.

## Dashboard phase 1 · Reliable email-code access

- [x] Replace authenticator enrollment with invited email-code sign-in. Verify code delivery locally, invalid-code rejection, single use, CMS authorization and sign-out.
- [x] First task · Make session loading and recovery consistent. Distinguish an expired or forbidden session from an unavailable API. Clear private account data after confirmed loss of access. Offer a clear retry after a connection failure.
- [x] Prevent an earlier request from restoring private state after sign-out or overwriting a newer session result.
- [x] Make failed sign-out visible and provide a retry.
- [x] Verify initial loading, successful sign-in, reload, expired session, API outage and sign-out at phone and desktop sizes in both languages. Run npm run verify:artist-access against the local CMS build.
- [x] Complete this checkpoint before extending dashboard navigation or editors. Keep handwritten source files within 150 lines.

## Future phase · Visitor analytics

- [ ] Confirm Google Analytics as the visitor reporting service and provision the owner's analytics property when this phase starts.
- [ ] Define visits, painting views, collection browsing and enquiry-intent events.
- [ ] Exclude admin, authentication, private previews, notes and personal data from events and page tracking.
- [ ] Review consent requirements before enabling tracking.
- [ ] Add a mobile-friendly overview of visitor trends, popular paintings and traffic sources with date filters.
- [ ] Verify analytics loading and event delivery preserve gallery performance.

## Dashboard phase 2 · Navigation and collection

- [x] Define section identities and labels in one navigation registry. Mark the active section and preserve the selected tab on reload and language change.
- [x] Improve the phone tab bar, visible account controls and artwork action touch targets.
- [x] Search loaded paintings by English or Arabic title and medium, with clear loaded counts, status filters and an empty-results reset.
- [x] Preserve search and filters when opening and closing the artwork editor.
- [x] Use actual collection positions for ordering filtered rows, including correct first/last button states.
- [x] Show collection loading and pagination progress, and block conflicting row actions during publication or reordering.
- [x] Verify controlled-response browsing in both languages at desktop, 390px and 320px widths.
- [x] Extend search and status counts across the complete server-side collection when adding large-collection filtering. 11 December: the API returns counts per status for the whole collection, and a search or filter over a partly loaded collection loads the remaining pages first ("Searching all N works…").
- [x] Next editor checkpoint · Warn before abandoning unsaved changes and harden image replacement and upload recovery.

## Dashboard phase 3 · Draft and upload recovery

- [x] Confirm discard on editor close, Cancel, section changes, sign-out and gallery links. Support Keep editing and Escape.
- [x] Register the native browser warning for reload or document exit while changes or an upload are pending.
- [x] Preserve draft fields and the current image after transfer or processing failure. Retry a selected file without asking for it again.
- [x] Retry processing using the same uploaded asset when the transfer already completed.
- [x] Abort browser upload requests when confirmed navigation unmounts the editor.
- [x] Lock editor fields during saving and preserve them when a save fails.
- [x] Verify desktop and phone behavior in both languages with controlled failures.
- [x] Protect browser Back and Forward transitions inside the client router, keeping edited fields and selected upload files until discard is confirmed. Native document-exit prompts cover reload and leaving the document.

## Dashboard phase 4 · Painting menu reveals

- [x] Preview the uploaded painting with the public menu renderer and its original aspect ratio.
- [x] Offer rose, leaf and melody presets, replay and a 2 to 8 second duration control.
- [x] Persist settings in drafts and published snapshots. Preserve default timing for older snapshots.
- [x] Respect reduced motion, keyboard access, saving locks and unsaved-change confirmation.
- [x] Verify desktop, 390px and 320px layouts in both languages and real local publication isolation.
- [x] Deliver 24 distinct effects after owner approval, with three aspect variants, bilingual names and descriptions, static visual swatches and family filtering.
- [x] Persist the preset and version with private drafts and published snapshots. Cache versioned flow assets and load only the selected effect.
- [x] Verify all effects, original image proportions, saving, publication, classic reset, reduced motion, failed assets and rapid selection.
- [x] Add a visible Arabic/English switch to the standalone review and retain the CMS switch during editing, with draft protection.
- [x] Replace the covering native dropdown with small families of themed radio swatches. Keep preview and controls alongside on desktop and stacked on phones.
- [x] Let the artist choose the reveal's focal point by tapping the painting, with arrow-key and percentage alternatives, reset, draft saving and private preview before publication. Fourteen origin-based effects and two classics support positioning; fixed paths retain their composition.
- [ ] Add hand-placed contour paths, then spread, direction, edge softness and accent controls. Add exhibition defaults with per-artwork overrides. Spread, direction and edge softness done 11 December (per painting, over every effect); an exhibition-wide default with per-painting overrides added 12 December (Gallery details, section 04), and an accent colour the same day; hand-placed contour paths remain.

## Illustrated daily notes

- [x] Add thirty distinct message-specific vector scenes matched by explicit private note metadata, with finite layered motion and hover/touch/keyboard replay. Retain the six earlier scene IDs for existing records.
- [x] Add an adaptive reading folio, internal language switch, reduced motion, long-copy wrapping and focus restoration.
- [x] Prepare 30 private English/Iraqi-Arabic drafts and a local authenticated collection study without changing delivered notes.
- [ ] Owner reviews the wording and chooses whether to load the revised collection. Keep its private source backed up outside Git.
- [x] Replace repeated salutations/captions and stock sign-offs with a quieter reader and 30 brief original romantic bilingual drafts. Preserve the earlier wording privately.
- [x] Keep the reader in the viewport with measured page turns for long copy, adaptive artwork and no inner scrolling.
- [x] Refresh daily notes on dashboard visits, focus/resume and the server day boundary without requiring a new sign-in. Queue an arrival behind an open note or painting edit, and target the correct delivery day when marking an older envelope opened.
