# Fine controls for painting reveals: plan

Status: softness, spread and direction built 11 December (branch `reveal-fine-controls`), saved per painting as
`revealStyle` (`packages/shared/src/reveal-style.js`). Contour and accent are not built yet.

## How a reveal works today

- Each painting chooses one of 24 effects (`revealPreset`) or a classic motif, a duration (`revealDuration`) and an
  optional focal point (`revealFocus`). All three are saved with the painting and published with it.
- An effect is a prepared greyscale map (`/reveals/presets/v1/…`) plus a timing curve and an impact
  (`reveal-presentation.ts`). The painting appears where the map passes a moving threshold; the curve sets the pace.
- The editor already shows a live preview that replays, with a focal point she can drag.

## What the four controls would mean

| Control | What she sees | How it can be built on the existing maps |
|---|---|---|
| Softness | A crisp edge or a feathered one | Widen the threshold band the map passes through |
| Spread | The reveal starts small and grows, or opens wide at once | Scale the threshold curve's start values |
| Contour | A faint drawn line along the advancing edge, or none | A second, narrower band, tinted |
| Accent | The colour of the impact and contour | One colour from a short palette drawn from the painting |

All four work on top of every existing effect, so none of the 24 maps needs redrawing.

## Why it isn't built yet

- **Saving needs the back end.** Each control is a new field on the painting, its draft and its published snapshot,
  with validation in the API and a migration. That is back-end work, which waits until the front end is done.
- **The visitor side changes too.** The reveal player in the menu and the painting page has to read the new fields,
  and every published painting must look the same as before when they are absent.

## Suggested order, once the back end starts

1. Shared: add the four optional fields with defaults equal to today's look; tests that a painting without them
   renders unchanged.
2. Visitor: teach the reveal player the four controls; a visual comparison of all 24 effects before and after with
   defaults, which must be identical.
3. Editor: four calm controls under the focal point, each with a live replay and a "Reset to the effect's own look".
4. API: fields, validation and migration; drafts and publishing as for the focal point.

A front-end-only version (controls that preview but can't save) is possible earlier, but it would show Amal settings
that vanish on reload, so I don't recommend it.
