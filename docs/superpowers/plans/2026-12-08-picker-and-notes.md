# Reveal tray and illustrated daily notes

The owner requested these changes while reviewing the local dashboard.

## Checkpoint 1: painting beside the reveal controls

Replace the long operating-system dropdown with native radio swatches grouped into six families and classics. Show one small family at a time, selected from the saved effect. Keep visible warm selection and keyboard focus. Put the full-width reveal workbench before the upload and metadata fields, with a large painting beside the controls on desktop and above them on phones. Existing point, duration, privacy and saving semantics stay intact.

- [x] Add browser acceptance checks for no covering dropdown, family browsing, radio keyboard changes, side-by-side placement, touch, Arabic, save locks and overflow.
- [x] Implement the tray, swatches and responsive workbench as focused modules under 150 lines.
- [x] Update reveal verification helpers to operate the visible radio choices. Run regression checks, lint, type checks and build.
- [x] Record verification and commit/push this checkpoint.

## Checkpoint 2: illustrated private notes

Keep the sealed envelope and private daily delivery. Add a quiet layered SVG illustration matched by explicit server-side note metadata, with hover, focus or tap replay. Start with six reusable scenes (dawn, lantern, steps, shelter, tide, constellation). Each has separate foreground, middle and light layers. Use CSS transforms and opacity, no canvas, no additional runtime dependency, and a still reduced-motion version. Expand the paper into an illustrated reading folio on wide screens, stack on phones, and preserve selectable text, scrolling, focus trap, Escape and history.

Prepare 30 new English/Iraqi-Arabic pairs in an ignored private draft file, with the matching scene field. Use kind, respectful language and small everyday encouragement; no pressure, promises or invented personal facts. Do not overwrite the existing private file or delivered notes. Let the owner review drafts locally before choosing to load them. Generic visual labels can be committed as localized UI copy, but personal letters must stay out of public bundles and Git.

- [x] Extend the optional illustration contract, private file parser, additive database migration and artist-only response; verify legacy compatibility and validation.
- [x] Add six layered illustration scenes, keyboard/touch replay and adaptive paper composition with Arabic UI strings.
- [x] Prepare and validate 30 private bilingual drafts with theme assignments and a private review path inside the signed-in dashboard.
- [x] Verify modal accessibility, long copy, mobile/RTL/reduced motion, illustration switching and private-route denial. Run lint, type checks, tests and builds.
- [x] Update setup and handoff, commit/push, merge main and leave the local preview running.
