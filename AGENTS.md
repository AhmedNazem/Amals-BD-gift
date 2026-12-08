# Implementation assignment

> **Resuming work?** Start with [docs/CODEX-BRIEF.md](docs/CODEX-BRIEF.md) (where things stand and your next tasks), then [docs/HANDOFF.md](docs/HANDOFF.md). The assignment below is the original brief.

Build an original artist portfolio given as a private birthday surprise. Visitors move a character through a three-dimensional exhibition, inspect individual paintings, see prices, and contact the artist. The owner manages the exhibition from her phone.

Read Blueprint.md in full for architecture, CMS, privacy, and delivery. Read Motion.md for the final visitor experience. Where earlier navigation proposals differ, prioritize the character-led home room and side-view gallery described in Motion.md. Include a direct, accessible catalog path. Use the reference screenshots as interaction studies and design an original character, identity, floor plan, and interface.

1. Set up a locally runnable Next.js and TypeScript application. Keep interface elements in HTML, and use React Three Fiber, Three.js and Drei for the scene. Use three original sample works with different aspect ratios to exercise the full visitor path.
2. Implement the continuous journey described in Motion.md. Test restoring position and focus before adding more paintings.
3. Connect persistent artwork records, owner authentication, image uploads, draft previews, editing, reordering, publishing, and contact settings. Verify changes survive a reload and appear consistently in the room, index and detail route. Keep media and draft routes private before the reveal. Sales end with an enquiry to the artist.
4. Complete mobile controls, reduced motion, the 2D fallback and error recovery. Run lint, type checks and a production build. Record actual device/browser checks, missing personal assets, and setup steps including migrations and owner provisioning. Deliver a working local preview.

Runtime settings shared by the Node API and web can use the JavaScript entry at `@amal/shared/reveal`, with its TypeScript declaration. The package root exports TypeScript types directly, so keep API runtime imports on the JavaScript entry unless a shared compilation step is introduced.

The reveal registry and timing helpers use `@amal/shared/reveal-presets` and `@amal/shared/reveal-curves`. Published snapshots store a preset ID and version. Treat assets under `public/reveals/presets/v1` as immutable after release. A later visual revision needs a new asset version while retaining support for existing published versions.

Reveal point validation and map geometry use `@amal/shared/reveal-focus`. Coordinates are normalized from the image's left and top, including in Arabic. An omitted `revealFocus` preserves the saved point; explicit null restores the preset default. Repeat `npm run verify:reveal-focus` and `npm run verify:reveal-persistence` when changing this contract.

Private note illustration IDs use `@amal/shared/note-scenes`. Keep personal note copy out of client modules and Git. The full draft collection study is local and artist authenticated; never expose it as the deployed daily-note history or load revised copy into delivered positions during testing. See SETUP.md for the private review file.

When adding note illustration IDs, update the shared registry, exhaustive renderer map, bilingual labels and database constraint together. Keep prior IDs renderable. Artwork is assigned explicitly with the private text; do not derive it from a note's position.

The private reader uses measured pages instead of scrolling or clipped text. Keep paragraph/signature content and Arabic graphemes intact. The server owns daily boundaries; clients refresh existing sessions on return and defer new envelopes while a painting edit is active. Repeat `verify:note-folio` and `verify:daily-note-visits` when changing this flow.
