# Note illustration study

[View the thirty compositions](contact-sheet.png).

These original vector subjects are assigned explicitly to the thirty private message drafts. The contact sheet contains generic subject names and artwork only. Personal message copy stays outside Git.

The live renderer is in `apps/web/src/components/admin/note-study-artwork.tsx`. Each of its six focused modules draws five subjects. Shared IDs live in `packages/shared/src/note-scenes.js`; the six earlier IDs remain supported. Hover, touch or keyboard activation replays finite motion in the signed-in reader, and reduced motion shows a still composition.

With local services and the private draft file available, `npm run verify:unique-note-scenes` exercises every composition and regenerates the contact sheet in `.preview-logs/unique-note-scenes`. Review it before replacing this reference image.
