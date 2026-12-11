# Dashboard motion with Motion

Status: approved 11 December 2026; branch 1 (`motion-foundation`) merged; branch 2 (`motion-leaving`) merged; branch 3 (`motion-flight`) built with view transitions, awaiting review.

## Why Motion, and where

The site already moves a great deal with CSS keyframes and view transitions (about 116 animations): page fades, the
sliding menu marker, rising dialogs, the drawn check, the painting that travels into its editor, the gallery's reveals,
catalog entrances and the 3D room. Motion (formerly Framer Motion) is added only where CSS falls short: things that
leave (React removes them at once, so CSS cannot animate them out), heights that open and fold, and one element
travelling to another place.

- Artist dashboard only. Visitor pages keep their CSS and WebGL motion, so their first load and search ranking are
  untouched.
- Loaded lazily through `LazyMotion` with the `m` components (strict), from one provider in the dashboard frame.
- `MotionConfig reducedMotion="user"`: with reduced motion, movement and scale stop and only fades remain.
- One easing curve shared with the CSS (`--ease`, `cubic-bezier(0.16, 1, 0.3, 1)`), in `lib/motion.ts`.
- When Motion replaces a CSS animation, the CSS rule goes, so nothing animates twice.

## Branches

1. **Foundation and the picture sheet.** The provider and shared timing. The Room Studio picture sheet unfolds and folds
   away, its thumbnails arrive one after another, and a wall row's picture crossfades when it changes.
2. **Leaving.** Confirmation dialogs (publish, leave, delete) and notices animate out instead of vanishing.
3. **The signature moment.** A chosen thumbnail flies from the sheet into its wall row and onto the drawing.
4. **The collection.** Reorder, filter and delete with Motion's layout animations, only if clearly better than the
   existing hand-built glide.

Afterwards, a look at the visitor pages at 1366 × 607; changes there only where something visibly jumps.
