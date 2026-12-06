# Session handoff

Read this first when resuming work (Claude Code, Codex or any other agent). Update it at the end of every task.

## Working agreement

- One small task per branch. Commit when the task is done, then stop for the owner's review. Only the owner merges to `main`.
- Do not restyle or refactor existing work outside the task.
- New images and visual assets are produced by Codex. Code-drawn placeholders are marked as such below.

## Decisions, 5 December 2026

These override the older roadmap where they differ.

- **Daily notes.** A set of 30 notes. Each day the artist opens her dashboard she receives the next note in sequence; a day without a visit does not use up a note. Presented as an animated envelope that opens to a signed letter. It should feel like a gift, never like an advertisement.
- **Birthday letter.** Appears only on 30 November 2027, once, as a spectacular reveal. It cannot be reopened afterwards. Needs a private preview path so the creator can review it before then.
- **Painting reveals.** 20–30 reveal animations at the quality of the existing rose, ginkgo and nocturne reveals.
- **Languages.** Prepare Arabic and English with i18next, with SEO as the priority (locale URLs, hreflang, translated metadata). The old `t(english, arabic)` strings are still in the code; `lib/i18n.tsx` currently forces English.
- **Dark mode.** Deferred. Later it should add 3D objects such as candles and reflective lights.
- **Room Studio.** Leave unchanged for now; a larger rework comes later.
- **Design references.** `wow-frontend` skill, MengTo/Skills, INSANE0777/awwwards-website-skill, freshtechbro/claudedesignskills, lottiefiles/motion-design-skill, frankxai/awesome-motion-design-agent-skills.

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

The 30 drafts in `.data/daily-notes.json` (git-ignored) await the owner's approval before `npm run notes:load` on the real database. Note 30's second paragraph is a placeholder invitation for the owner to replace. Testing on that database records real deliveries: empty the `NoteDelivery` table before Amal uses it.

## Suggested next tasks

1. Owner-chosen additions still open: paper sound on the seal, guestbook, evening mode, share cards.
2. Bilingual launch step: set `SITE_URL` and `SITE_INDEXABLE=true` on the real domain (docs/SETUP.md, "Search engines").
3. Birthday letter reveal with a private preview.
4. Reveal preset library.
5. Admin dashboard structure and motion.
