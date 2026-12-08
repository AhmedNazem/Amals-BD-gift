# Visitor revision, December 1, 2026

The English exhibition was checked against the live reference home, gallery, menu and artwork detail. Playwright exercised the rebuilt local production site in desktop Chrome and a touch-enabled Chrome context. The visitor run covered widths of 360, 390, 768, 844, 1024 and 1440 pixels, walking through the doorway, opening a work, restoring keyboard focus, changing outfits, reduced motion and the HTML fallback. The touch run covered dragging, rotation, scrolling the label and WebGL recovery.

The local 30-second desktop tour recorded 1,796 animation frames with a 16.9 ms p95 interval. The production build including TypeScript validation, lint and eight unit tests passed. The recorded walkthrough is `.preview-logs/Amal-exhibition-round.webm`. A repeat Firefox run and standalone workspace typecheck were not executed because the automatic approval reviewer reached its usage limit. No physical phone was tested.

## Earlier build, November 30, 2026

The delivered application is a private local preview with generated sample artwork and unset real contact channels. No website or AWS resources were published.

## Commands actually run

| Check | Result |
| --- | --- |
| `npm run lint` | Pass, zero errors and warnings |
| `npm run typecheck` | Pass for web and API |
| `npm test` | Eight passing policy, exact-money, journey and movement-boundary tests |
| `npm run build` | NestJS API and optimized Next.js build passed |
| `npm run db:migrate` | Three migrations applied; subsequent deploy reported no pending migrations |
| `npm audit` | Zero reported vulnerabilities after compatible dependency patches |
| Desktop CMS browser suite | Passed |
| Phone-size CMS browser suite | Passed at 390 × 844 with touch enabled |
| Visitor browser suite | Passed |
| Touch and recovery suite | Passed |
| Firefox desktop suite | Passed with WebGL enabled |
| Transient texture retry | Recovered through Retry 3D without page reload |
| Private-origin header guard | Missing/incorrect header denied; configured header accepted on isolated local port |

## Actual browser coverage

Google Chrome **158.0.8127.37** on the Windows host, automated headless. Visitor layouts were checked at 360 × 800, 390 × 844, 768 × 1024, 1024 × 768, 1440 × 900, and 844 × 390. All checks kept the whole artwork, Close and enquiry action reachable and found no horizontal overflow.

The separate touch run used Chrome, 390 × 844, DPR 2, with mobile and touch emulation enabled. It verified held controls, release, preview-only title taps followed by an explicit Open action, sheet scrolling, rotation while focused, closing a cold 3D artwork query, direct-link Arabic switching, five second stalls, context loss and retry.

Firefox **159.0**, automated headless on Windows, rendered the WebGL room. It passed organic preview, artwork selection, Escape/return, HTML catalog, direct artwork and Arabic RTL checks, with no uncaught page errors.

These are actual desktop browser runs and simulations. **No physical iPhone Safari, Android Chrome, tablet, or Safari desktop test was performed.** No claim is made about measured phone FPS. Physical device checks remain the next hardware validation step.

## Visitor and owner behavior

The visitor test walked through the signed exit with a held key and confirmed that the canvas remained mounted. Keyboard selection and Escape restored the initiating artwork control. Menu preview left the URL unchanged; committed selection and browser Back restored the room. Character hair, silhouette, outfit and accessory choices survived reload. Arabic and English controls switched direction and labels. Reduced motion removed the organic animation and camera easing.

The owner sequence passed on desktop and at phone size: unverified email refusal, local inbox verification, authenticator enrollment, actual TOTP, upload processing, private preview, save and reload, publication, private edits, conflict rejection, republishing, reordering, unpublishing, confirmed deletion, private-note editing and two consecutive settings saves. Edited exhibition title and statement appeared in the room and catalog. Temporary test works and enquiry addresses were removed. The test authenticator enrollment was disabled at completion, allowing personal enrollment.

Anonymous CMS, private-note and draft-image requests were rejected. Public snapshots omitted draft and letter fields. Unpublished slugs and their old public image URL returned 404. An older password-only session could neither access artist content nor retrieve or disable MFA. Cross-origin writes and SVG uploads were rejected. The S3 compatible origin denied anonymous object reads.

## Recorded measurements

Machine-readable timing values are in `.preview-logs/visitor-verification.json`. These are local desktop measurements with the three sample works, not production CDN or real-phone measurements.

The recorded 30 second tour includes repeated movement, inspection and return. A simulated cold mobile artwork visit used 1.6 Mbps download throughput and 150 ms latency; the useful artwork view did not create a WebGL canvas. The report records time to artwork, bytes before that view, time to initial usable 3D, frame median and p95. Exact measured values are reproduced in the final measurement note below.

| Final recorded measurement | Value |
| --- | --- |
| Initial usable 3D, local cold browser context | 3.758 seconds |
| Bytes transferred before that 3D view | 973,954 bytes |
| Cold artwork under the simulated mobile connection | 5.482 seconds |
| Bytes before the useful artwork view | 786,134 bytes |
| WebGL canvases required by the cold detail route | 0 |
| Timed tour | 30.003 seconds, 1,785 frames, about 59.5 FPS |
| Median / p95 frame interval | 16.7 / 17.9 ms |
| Frame intervals above 50 ms | 3 |

The network-retry test separately verified that clearing failed loader entries restores the 3D room without reloading the page. Motion tests cover invalid floor targets, a short last room, and zero walk speed when the character is blocked. Phone owner verification also checks that a pure reorder does not create a false unpublished-content indicator.

## Backup and recovery

Created a PostgreSQL custom-format dump, restored it into a separate `amal_restore_check` database, and queried **3 artworks, 1 gallery settings record, and 1 invited owner**. Removed only the temporary restore database afterwards. The private backup is `.data/backups/amal-local-backup.dump`. Docker volumes preserve the working database and media across service restarts.

Both code reviews were read only. Their material findings were corrected and verified: per-session MFA plus stale-session revocation, settings revision refresh, editable room text, persistent return-focus IDs, stalled-loading status, deep-link language controls and retry cache eviction. Negative tests were observed failing before the corresponding corrections.

## Delivery boundaries

Real paintings, real prices/currency, final dedication/signature and Amal's actual owner email/contact information remain personal assets to supply. The three included works are original ChatGPT generated studies; their labels and prices explicitly identify them as samples. Exact prompts and source PNGs are under `assets/studies/`.

The AWS bucket and edge templates and Dockerfile were written but not deployed or exercised against an AWS account. CloudFront/WAF behavior, real SMTP delivery, private VPC/IAM restrictions, production alarms and production disaster recovery require deployment configuration and validation. The local application-origin guard and local database restore were tested; they are not evidence of those external controls.

Detailed reports and screenshots are in `.preview-logs/`. Setup and provisioning steps are in [SETUP.md](SETUP.md).

## Rose Atelier and Stone Court, December 2

Local production walkthroughs entered the atelier, used its doorway and walked in Stone Court. A short 90-frame requestAnimationFrame sample during movement on the Windows host gave the following timings. These measure browser frame intervals, not GPU execution time or sustained device performance.

| Engine and viewport | Median frame interval | 95th percentile |
| --- | ---: | ---: |
| Chrome, 1280 × 800 | 17 ms | 17 ms |
| Chrome, 390 × 844 touch emulation | 17 ms | 17 ms |
| Firefox, 1100 × 760 | 17 ms | 27 ms |
| Playwright WebKit, 390 × 844 | 16 ms | 31 ms |

The seven compressed room material files total 357,956 bytes across both rooms. This excludes the app, character and paintings. Cross-browser captures are under .preview-logs/atelier-* and .preview-logs/court-*. Real iPhone and Android performance remains unmeasured.

Collision tests cover tapped destinations inside and behind the cabinet, both cabinet orientations and narrow and wide room widths. Room Studio persistence checks exercised the actual service in a rolled-back PostgreSQL transaction: a private save, conflicting revision, publication and restoration. The phone editor and its private walkthrough were exercised using fixture owner responses. The real anonymous room endpoint rejected access. The local artist identity and public content were preserved during these checks.

## Crescent Gallery, December 3

Local production walkthroughs followed the curve into Stone Court in Chrome at 1280 × 800 and 390 × 844, Firefox on desktop, and Playwright WebKit at phone size. Chrome touch emulation also exercised tapping the floor, opening the first work, closing its detail and continuing to the exit. Room Studio's phone preview reached Stone Court and returned to editing with a fixture owner session. The real room administration endpoint rejected an anonymous request.

The five compressed material maps total 59,858 bytes, excluding the artwork, character and application. WebKit showed longer frame intervals during the walkthrough than Chrome. Physical iPhone and Android performance remains unmeasured.

## Engineering checkpoint, December 5

Lint now enforces 150 lines per hand-written source file. Lint, both workspace type checks, all 14 unit tests and the production build passed. Prisma generated successfully from the split schema, validated the existing database, and applied all six unchanged migrations to a fresh local QA database.

The authenticated Chrome suite ran at 390 × 844 with touch emulation, using a separate local PostgreSQL database, MinIO bucket, Mailpit mailbox and test artist. It verified email delivery and MFA enrollment, private letter editing, real upload processing, draft persistence, publication and revision conflicts, reorder and unpublish, and consecutive gallery settings saves. All five artist tabs fit on the test viewport after the mobile navigation fix. The workspace’s original gallery data and artist identity were outside this run.

The visitor suite verified the continuous room crossing, keyboard focus restoration, menu preview and Back behavior, music toggle, six viewport sizes, reduced motion, the catalog fallback after a texture failure, and the standalone artwork view under simulated mobile throttling. It also completed a 30-second walkthrough with repeated painting selections and no uncaught browser errors during the normal visit. These checks used Chrome on Windows. Physical device behavior remains unverified.

## Walkable passage and painting navigation, December 5

The production preview was exercised in Windows Chrome using the three sample paintings. Holding the forward key followed the Crescent into its modeled passage and crossed into Stone Court on the same canvas. The header Gallery shortcut also reached Stone Court. The gallery stage has a raised lip and a contact shadow.

Opening the final work from the ink menu, moving forward to the first and backward to the last, then using browser Back restored the original menu title. Closing a painting opened from a filtered menu retained the search. The direct catalog retained its search text, scroll offset and focused title after visiting a neighbor. A 390 × 844 touch session rotated to 844 × 390 during inspection and restored focus to the selected menu title. These mobile checks used emulation. Physical phone testing remains outstanding.

## Uninterrupted visitor journey

The local production preview passed a single visit from the Crescent entrance into Stone Court in installed Chrome at 1366 × 768 with a keyboard, and at 390 × 844 with emulated touch. Both opened the rose at its approach prompt, closed it, walked the length of the gallery and reached the automatic menu. The phone run used floor taps in the entrance and horizontal swipes along the wall.

With the search field containing “e”, each run opened the nocturne, advanced through the rose to the leaves, then used browser Back. The menu URL, query, scroll offsets, preview title and focused title were restored. The original canvas remained mounted and neither visit raised an uncaught page error. This check uses the three sample works. Long-list scrolling and physical phones require separate checks.

Run `npm run verify:journey` with the local gallery running. Set `GALLERY_VERIFY_URL` when the preview uses a port other than 3000.

### Entrance curation

Chrome at 390 × 844 with touch emulation exercised the three-position editor against a dedicated local PostgreSQL database and private media bucket. A fixture supplied the owner session for this focused walkthrough. The private draft survived reload, rendered in the walkthrough and left the live room unchanged. Publication rejected an assigned draft painting. After artwork publication, the room published with the second position empty and catalog order intact. Withdrawing the first painting cleared its public position, and restoring the previous room succeeded. A physical phone check remains open.

### Public artist card

Chrome on Windows opened the hall card in English at 1280 × 800 and in Arabic at 390 × 844 with touch emulation and reduced motion. The generated image decoded, keyboard activation opened the native dialog, Escape returned focus to its opener, and the card reopened. With an artificially lengthened statement, the content scrolled inside the paper and Close remained reachable. These checks used the keyboard gallery entry point.

### Artist identity and signed plaque

Chrome checked the English hall at 1280 × 800 and the Arabic hall at 390 × 844 with touch emulation and reduced motion. Keyboard open, Escape, focus restoration, reopening, a long scrollable statement and the catalog footer passed. At phone width the test also measured clearance between the gallery monogram and the artist login.

### Candle sizing and petal motion

Chrome measured the candle SVG at 65% of the progress bar width and centered within 1.1 CSS pixels in English at 1280 × 800 and Arabic at 390 × 844. Both viewport checks opened the card, observed petals during the reveal, counted 38 petals, moved the pointer over a settled petal and observed displacement. Reopening with reduced motion produced the still arrangement.

### Sakura plaque and loading cover

Chrome observed the WebGL canvas at fade start, intermediate cover opacity, and completion of the fade during the gallery refresh. The Arabic card was exercised at 1366 × 608 and 390 × 844, and English at 1280 × 800. Browser checks covered the centered 65% loader, 108 miniature petals, pointer displacement, and reopening the card with reduced motion.

### Gallery motion and gathered hem

Local headless Chrome at 1366 × 608 sampled requestAnimationFrame intervals during the fade and the first four seconds of the Arabic plaque. Baseline p95 was 18 ms during the fade and 150 ms for the plaque. The final sample recorded 17 ms for each, with an 83 ms worst plaque frame. These are local samples. Physical mobile frame pacing remains unverified. Chrome also exercised English desktop and Arabic 390 × 844 touch emulation, header order, sound toggle, keyboard walking with Shift, the touch gait toggle, blossom expansion, rendered particles, lower rose bounds and Escape dismissal.

## Bilingual artist access checkpoint

The production web build passed controlled-response Chrome checks in English and Arabic at 1366 × 900, 390 × 844 and 320 × 568. Run npm run verify:artist-access with GALLERY_VERIFY_URL pointing to a local CMS build. These checks emulate touch at phone sizes and use reduced motion.

Covered email and code entry, automatic code focus, resend cooldown, invalid codes, rate-limit feedback, change-email focus, successful sign-in, reload, session expiry, API outage and recovery, failed sign-out and successful sign-out. Private dashboard content is removed after confirmed expiry. Checked horizontal overflow and page errors.

The fixture controls API responses and sends no mail. Real local code delivery and single-use verification were checked in the preceding email-OTP integration task. Physical-phone and production mail delivery remain separate deployment checks. Lint, type checks, 96 unit tests and the production web build passed.

## Dashboard navigation and collection checkpoint

Run npm run verify:dashboard-collection against the local CMS build. Chrome checks passed in English and Arabic at 1366 × 900, 390 × 844 and 320 × 844 with controlled API responses. This suite verifies filtered reorder payloads and real positions, search and filter reset, search preservation across editor visits, pagination progress, tab restoration on reload, current navigation state, touch-target sizes and horizontal overflow. The checks emulate phones and use fixture writes. Production data is untouched.

Search currently covers loaded rows, and the interface reports loaded rows against the full collection total. The roadmap tracks full server-side search separately. Desktop and phone screenshots were reviewed locally. Lint, type checks, the production build and 96 unit tests passed.

## Artwork draft and upload recovery

Run npm run verify:artwork-recovery against a local CMS build. Controlled-response Chrome checks passed in English and Arabic at 1366 × 900 and 390 × 844. They cover unchanged editor exit, discard confirmation, Escape and Keep editing, section and gallery-link navigation, cancelled native reload, failed transfer, failed processing, retry using the selected file, preservation of the original image, cancelled active transfer, failed save and confirmed sign-out.

The fixture verifies that processing retry makes no second upload and that a discarded in-flight transfer cannot start processing. Draft fields are disabled while saving, and discarding is blocked until the save resolves. Files are retained in editor memory for retry. Leaving after confirmation discards that in-memory state. Native exit prompts depend on browser support. Client-router Back and Forward confirmation now uses the application history tracker described below.

The local integration run verified real presigned image transfer, private preview, draft persistence, republished prices, reorder, unpublish and revocation of public media. The publication check's fixed delays were replaced with response waits after an eventual-read timing failure. Temporary test artwork and QA contact/title settings were restored.

## Browser history and unsaved drafts

Run npm run verify:editor-history against a local CMS build. Controlled-response Chrome checks passed in English and Arabic at 1366 × 900 and 390 × 844. Clean navigation proceeds normally. Dirty Back and Forward traversal restores the active address before displaying the existing discard dialog. Keep editing preserves the draft and selected upload file. Discard goes to the requested entry. Repeated Back presses show one dialog and keep history length unchanged.

The history tracker preserves Next.js state and annotates real entries without adding duplicate entries. It is installed before the router's popstate listener. Native reload and cross-document exit still use browser confirmation. Browser checks emulate phones and do not represent physical-device testing.

## Artwork reveal editor

Run npm run verify:artwork-reveal against the local CMS build. Controlled-response Chrome checks passed in English and Arabic at 1366 × 900, 390 × 844 and 320 × 844. Coverage includes three presets, original aspect ratios, replay without dirtying the draft, keyboard timing and replay, draft confirmation, saved values after reload, reduced motion, empty image state and horizontal overflow. Completed painting screenshots are saved in .preview-logs/reveal-{language}-{width}.png. These are browser emulations, not physical phone tests.

Run npm run verify:reveal-persistence against the local API, PostgreSQL and Mailpit. The real check signs in by email code, creates one temporary work, rejects invalid durations, publishes its initial settings, edits through the UI and reloads, confirms that visitors retain the earlier snapshot, publishes edits and checks the anonymous menu's actual SVG duration. It deletes the temporary work in cleanup and signs out. Existing artworks and contact settings are unchanged. Database introspection confirmed the non-null double precision column, default and bounds constraint. Lint, types, 107 unit tests and both production builds passed.

## Full 24-effect library

The generator verifies 72 deterministic flow maps, distinct named motions, finite values, increasing coverage and complete final coverage. Assets include three aspect variants per preset and 24 static stencils. Only the chosen flow is loaded for the large preview. The generated files total roughly 5.6 MiB across the whole library, not per visit. Versioned assets use immutable caching. The renderer clears its animated filter after the reveal and retains the deckled edge.

Run npm run verify:reveal-library. Chrome checks passed in both languages at 1366, 768, 390 and 320 pixels. English desktop exercised every preset against square, portrait and landscape works. Both 390px language cases exercised every preset; other widths used representative effects. Checks cover the 27 select options, visual picker filtering, selected state, image ratios, full completion, save/reload, classic reset, reduced motion, discard confirmation and horizontal overflow. Actual application captures are in .preview-logs/reveal-library. This is desktop browser emulation, not physical device verification.

Run npm run verify:reveal-failures for missing flow assets, unsupported SMIL and delayed obsolete selections. All recover without a page error. Existing upload and draft recovery checks passed. The real persistence suite now verifies preset/version validation and published settings with the anonymous menu, and cleans up the temporary artwork.

The standalone review checks passed for six groups, all 24 effects and three artwork proportions, with raster coverage for the original four studies, keyboard controls, reduced motion, decode races and failed replacement recovery. A full 72-combination raster sweep also passed at 1440px. Two independent code reviews found no functional issues. Final lint, type checks, 134 unit tests and both production builds passed. Physical Safari/Android checks remain for the owner to perform.

## Arabic review access

Run npm run verify:review-language. Chrome checks passed at 1440, 768, 390 and 320 pixels for the visible header switch, translated effect names and controls, RTL direction, Arabic layout, and English/Arabic round trips preserving group, artwork, duration, comparison, timeline position and shortlist. Arabic screenshots are in .preview-logs/review-language. Existing review playback, map recovery and SVG coverage checks passed after localisation. SVG raster verification now uses a UTF-8 Blob so Arabic accessible labels are supported.

Run npm run verify:editor-language for the CMS switch while an artwork editor is open. Checks cover both directions at desktop and phone sizes, Keep editing retaining the draft, and Discard changing language without a duplicate native unload prompt. The original native reload and other draft navigation protections remain in place. These are browser emulation checks.

## Framed review introduction

Run npm run verify:review-intro. Chrome checks passed in English and Arabic at 1440, 768, 390 and 320 pixels. The miniature follows three artwork proportions, matches the group's reveal progress and keeps SVG mask IDs unique. Phase buttons, keyboard disclosures, reduced motion, pointer tilt/reset and horizontal overflow passed. Arabic desktop placement confirms the frame sits to the left of the heading. Longer descriptions and footer notes start collapsed. The language/state preservation checks also passed after the refinement. Screenshots are in .preview-logs/review-intro. Lint, file length and syntax checks passed. This change is confined to the standalone review page.

## Artwork reveal focal point · 8 December 2026

Run npm run verify:reveal-focus against the local CMS build. Chrome checked English and Arabic at 1366, 768, 390 and 320 pixels, touch emulation, three painting proportions, physical-direction keyboard steps, still positioning, numeric entry, reset and fixed-path messaging. Geometry checks cover 5/95% corners. Native SVG animation is sampled and rasterized with its current animated filter value: the chosen point appears before the opposite corner, and the near-complete reveal covers the painting within its deckled border. Reduced-motion checks cover precise defaults, pending invalid edits, native reload protection and independent numeric fields. Screenshots are in .preview-logs/reveal-focus. Physical-device testing remains outstanding.

The real local verify:reveal-persistence check passed email-code sign-in, API validation, focus input committed by Enter and by the Save button's blur, reload persistence, draft/public isolation, publication, anonymous menu playback, older-client field omission and explicit null reset. It deleted its temporary work and signed out. PostgreSQL inspection confirmed the nullable JSONB column and its coordinate/type constraint.

Regression checks passed the complete 24-effect picker matrix, classic reset, reduced motion, draft/upload recovery, and map failure, unsupported animation and stale-request recovery both with and without a focal override. Lint (including the 150-line limit), type checks, 167 unit tests and API/web production builds passed.


## Reveal tray checkpoint

verify:reveal-picker passed English/Arabic at 1366, 768, 390 and 320 pixels in Chrome. The new native radio tray has warm selection/focus states, a small family at a time and no OS dropdown over the image. Checks cover physical keyboard changes, desktop side placement and horizontal overflow. The complete focal-point suite also passed after the workbench moved to the full editor width. Web production build and lint passed. Screenshots are in .preview-logs/reveal-picker.

## Illustrated private notes checkpoint

verify:note-folio passed in Chrome for English/Arabic at 1440, 768, 390 and 320 pixels. Checks cover seal activation, reading-heading focus, touch/click replay, all six scenes, language choice retained across note navigation, long-message wrapping/scrolling, no horizontal overflow, keyboard focus trapping, Escape, reopening and focus restored to the study opener. The 320px cases use reduced motion. The fixture confirms browsing makes no note mutation requests. Screenshots are in .preview-logs/note-folio; these checks emulate devices, not physical phones.

verify:note-review-private passed with real local email-code sign-in and the ignored 30-note file. It checked anonymous rejection, authenticated bilingual content, six valid scene IDs, private no-store responses and unchanged received-note history, then signed out. A separate API process check with remote SITE_URL confirmed reviewNotes returns 404 before reading the file. PostgreSQL inspection confirmed the additive scene column and constraint. The existing note source and live notes were not replaced or loaded.

The code review found a long-tail wrapping issue and focus restoration across keyed preview envelopes; both were corrected and included in browser assertions. The complete 24-effect picker matrix, focal point suite, upload recovery and focused/unfocused missing-map/stale-animation recovery passed. Lint, the 150-line limit, type checks, 170 unit tests and API/web production builds passed.

## Quiet daily reading revision

The updated verify:note-folio passed in English and Arabic at 1440×900, 768×900, 390×844, 320×568, 320×400, 844×390 and 640×360 in Chrome. The 320px cases use reduced motion. The suite turns every page of long English/Arabic text, reconstructs the complete message and custom signature, and checks text fits its measured space, the paper has no horizontal/vertical scrolling, and return controls remain in the viewport. It also checks illustration bounds, language retention, replay, focus trap, Escape, reopening and no mutation during collection preview. Layout snapshots are in .preview-logs/note-folio. Actual private draft screenshots were inspected separately at English desktop and Arabic phone sizes. These are emulated-device checks; physical phones remain untested.

verify:daily-note-visits passed initial dashboard arrival, same-day popup suppression, a server day rollover while yesterday's envelope remains open, correct opened-day payloads, queued arrival after close, refresh on focus, deferral during painting editing without losing text, and removal of private note/dashboard state after confirmed expiry. The browser test uses controlled responses and does not change the database. Unit checks cover timezone/DST boundaries, stale replies after disposal, retries, hidden tabs, in-flight deduplication, grapheme preservation, word boundaries and oversized words.

The real local private-review check passed 30 unique bilingual drafts, six assigned scene IDs, empty stock signatures, anonymous rejection, authenticated no-store access and unchanged received-note history. The earlier private study was backed up and the revised copy was not loaded into live/delivered positions. Code review findings about queued arrivals and too-large tokens were corrected. Layout investigation also fixed older grid specificity, SVG overflow and short-sidebar access. Lint, the 150-line limit, type checks, 181 unit tests and API/web production builds passed.

## Thirty distinct illustrations checkpoint

verify:unique-note-scenes passed all thirty current private assignments in English desktop Chrome (1440×900, motion enabled) and Arabic phone emulation (390×844, reduced motion). It checked the rendered ID, localized accessible name, illustration bounds, no letter scrolling, no bitmap image nodes, fewer than 130 SVG nodes per scene, finite animation iterations, still reduced motion, focus restoration and no note mutation. Hashes of geometric primitives (ignoring color, labels and IDs) confirmed thirty different compositions; animation signatures were distinct across at least twenty-five scenes. The generic contact sheet was generated from the rendered SVGs and visually reviewed, then copied to references/note-illustrations/contact-sheet.png.

The real private-review check passed artist email-code sign-in, thirty unique explicit scene assignments, unchanged bilingual wording/signatures, anonymous rejection, no-store delivery and unchanged received history. The initial concurrent run raced the API restart and failed before code entry; after startup completed, the real flow passed. The earlier six-scene paging regression passed at 320×400, and verify:daily-note-visits passed rollover, editor deferral and expiry recovery. Physical-device checks remain outstanding.

The independent code review found no actionable issues and checked registry/renderer/SQL/translation coverage, private backup equality and legacy compatibility. Migration 202612080006_unique_note_scenes was applied, and PostgreSQL inspection confirmed the extended constraint and retained legacy support. Lint, the 150-line limit, type checks, 183 unit tests and API/web production builds passed. No live notes were loaded or overwritten.
