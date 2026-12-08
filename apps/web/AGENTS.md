<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

The paper reveal uses explicit SVG filter bounds in user space (0 to 100). The focused map contains nested SVG source crops whose unclipped bounding boxes extend beyond the visible painting. Keep `filterUnits="userSpaceOnUse"` when editing this renderer. Position against the displayed image bounds, and keep the painting pixels and permanent deckle outside map remapping.

The private note reader measures layout with unscaled `scrollHeight`, not transformed bounding rectangles. Keep its grid rows bounded, reading items stretched, and SVGs constrained to the reserved illustration row. Font loading and resizing must remeasure the same paragraph styles used for visible text. Do not restore inner scrolling or hide overflowing letter copy.
