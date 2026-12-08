# Full reveal library implementation plan

Approved by the owner after reviewing the four motion studies on 8 December 2026.

**Goal:** Add the 24 named effects from the mansion blueprint to the artist editor and public menu.

**Architecture:** Keep the existing SVG ink arrival renderer. Generate deterministic flow maps with distinct trajectories for the 24 effects and portrait, square and landscape ratios. A shared versioned preset registry supplies IDs, families, origins and timing. An optional artwork preset field preserves existing classic snapshots. The publication transaction remains the only path from draft to visitor settings.

**Tech stack:** Next.js, React, SVG masks and SMIL, shared JavaScript with TypeScript declarations, NestJS, Zod, Prisma and PostgreSQL. Execute sequentially using the executing-plans workflow. Keep handwritten files within 150 lines.

## 1. Preset contract and persistence

- [ ] Define 24 stable IDs and six families in packages/shared/src/reveal-presets.js and its declaration.
- [ ] Add timing and variant resolution helpers. Preserve the original rose, leaf and music behavior when no new preset is present.
- [ ] Add optional revealPreset to the shared artwork type, validated API input, Prisma model, additive migration and publication snapshot.
- [ ] Test valid IDs, unknown ID rejection, omitted legacy values, clear-to-classic behavior and published snapshot isolation.
- [ ] Generate Prisma types, apply and inspect the local migration. Commit and push this checkpoint.

## 2. Flow assets and renderer

- [ ] Create pure deterministic field functions in scripts/reveals, split by field family and reusable path/noise math.
- [ ] Generate each of the 24 flow maps at three aspect ratios plus small static picker stencils. Never regenerate existing classic maps.
- [ ] Verify distinct assets, meaningful intermediate coverage and a completed composition with the permanent deckled edge.
- [ ] Resolve the selected preset and timing through PaperPreview, reusing its reduced motion, load failure and unsupported animation fallback.
- [ ] Cancel obsolete reveals on selection changes and include preset settings in preview keys.
- [ ] Keep painting colours unchanged. Animate the mask and optional small impact mark. Stop the filter after settling.
- [ ] Commit and push this checkpoint.

## 3. Artist picker and review page

- [ ] Preserve the accessible select and group classic choices separately from the six new families.
- [ ] Add a collapsible visual picker with static actual-artwork thumbnails, family filtering, selected state and bilingual names/descriptions.
- [ ] Use the existing draft state, save locks, replay and unsaved-change guard. Do not autoplay thumbnail effects.
- [ ] Update the local review page to browse all 24 production flow maps on the sample works.
- [ ] Artist-selected focal points, contour drawing, spread, softness, direction, accent and exhibition defaults remain later studio controls. Each effect uses a curated default origin in this delivery.
- [ ] Commit and push this checkpoint.

## 4. Verify and deliver

- [ ] Check all 24 presets with three artwork proportions and inspect contact sheets of early, middle and completed frames.
- [ ] Check English and Arabic editor layouts at desktop, tablet and phone widths, keyboard selection, replay, reduced motion, asset failure and rapid selection.
- [ ] Verify a new preset survives real local reload, stays private as a draft, and reaches the anonymous menu after publication. Clean up temporary records.
- [ ] Recheck draft/upload recovery and legacy menu behavior.
- [ ] Run lint, types, unit tests, API and web production builds.
- [ ] Record actual browser emulation checks and physical-device limits. Update roadmap, handoff and setup notes.
- [ ] Commit, fast-forward main, push and leave a running local preview.
