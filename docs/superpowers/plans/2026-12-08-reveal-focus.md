# Artwork reveal focal point

Approved next studio task. The owner asked to continue after the review introduction refinement.

**Goal:** Let the artist choose a reveal origin on the painting, preview it and publish the saved position.

**Architecture:** Store an optional normalized revealFocus point on the draft and publication snapshot. Keep existing images and versioned maps unchanged. Four SVG source-map slices move a supported effect's primary origin while pinning the map's outer edges. The painting and permanent deckled mask keep their native proportions. A missing point preserves the current rendering exactly.

**Scope:** Origin-based and interior-seeded effects support the control. Directional washes, edge-led branches and fixed brush sweeps retain their own geometry. The editor explains this distinction. Original rose and melody reveals can use a point; the original traced leaf remains fixed. Hand-drawn contour and direction controls are later tasks.

## Contract and rendering

- [x] Define shared point bounds, curated source anchors and validation helpers with runtime and TypeScript interfaces.
- [x] Add optional nullable revealFocus to the artwork type, Zod input, Prisma model, additive migration and publication snapshot. Preserve omitted-field semantics for older clients.
- [x] Test input validation, identity rendering, supported effects, unknown-version fallback and bounded geometry.
- [x] Add four-piece flow-map remapping without stretching the artwork. Move impact decorations with the chosen point. Complete the full painting at the end and on failure or reduced motion.
- [x] Include focus in preview identity so rapid changes cancel old animations.
- [x] Generate Prisma types, migrate locally and inspect the real schema.

## Artist editor

- [x] Add a Set focal point mode that holds the full painting still while positioning the marker.
- [x] Support tap/click, arrows in physical image directions, larger Shift-arrow steps, percentage inputs and reset to the preset default.
- [x] Use normalized image coordinates in both languages. Ignore taps in the stage's surrounding space.
- [x] Keep focus inputs and stage interactions locked while saving, with existing unsaved-change confirmation.
- [x] Keep draft focus when switching among supported effects and explain fixed-path effects. Preview the resulting animation after leaving positioning mode.

## Verify and deliver

- [x] Check three image ratios, English/Arabic desktop and phone layouts, marker alignment, keyboard control, reduced motion, reset, unsupported effects, rapid edits and complete coverage.
- [x] Check real local draft reload and publication isolation, then anonymous menu playback and reset-to-default persistence. Remove temporary test artwork.
- [x] Run regression checks, lint, type checks, unit tests and API/web production builds.
- [x] Update setup, roadmap and handoff. Commit and push checkpoints, then merge main and leave a running local CMS preview.
