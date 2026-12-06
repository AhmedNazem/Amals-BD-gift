# Amal’s gallery mansion
## Product blueprint for review · 4 December 2026

A visitor rounds a corner, sees a painting that catches their eye, takes a closer look and can find their way back to exactly where they were. Amal decides which works hang together, which detail appears first, and what story to tell. The mansion should still feel like her exhibition when it grows from three paintings to 250.

This is a proposed extension to Blueprint.md and Motion.md. Existing privacy, accessible catalog and private birthday-letter requirements carry forward. The ordered delivery checklist is in [Gallery roadmap](../../GALLERY-ROADMAP.md).

### The visit

**Entrance and threshold.** Build a short, walkable connecting bay between the Crescent and Stone Court. Remove the distant corridor photograph on the back plane. Carry floor joints, skirting, wall thickness and light across the threshold. Let the visitor see the side of the first gallery frame and then its face as the camera turns. That change in perspective sells depth. Keep movement continuous through the threshold, preload the first bay on approach and blend to the side camera after crossing. Put the accessible Gallery shortcut in the header beside Music and Menu. Remove the world-space Gallery text that currently projects through walls. The walking route stays available.

**Exhibition.** Give the raised display stage a distinct front face, a narrow bevel catching the wall light and a contact shadow at the floor. Keep the walking surface visibly continuous past it. At the far end, the camera settles while the character walks to the collection menu. Inspection has its own behavior. Next from the last painting wraps to the first, and Previous from the first wraps to the last. Apply this to buttons, keyboard and horizontal swipes. A one-work exhibition has no neighbor controls. A work removed during a visit falls back to its originating list with a short status message.

**Return journey.** Record what opened the first detail. For menu entry, preserve the search, active title, list scroll and keyboard focus. For room entry, preserve camera and character pose. For catalog entry, preserve filters and page position. Neighbor navigation keeps that original return destination. Define Close as a return to origin. Use a single detail history entry for a run of neighbor selections so browser Back also returns to origin. A cold share link offers a clear All Works link. Never require walking to reach a known work.

**Ink menu.** The current preview clips the spread to a motif and crops the image to a square. Enlarging that square alone would still cut off portraits and landscapes. Fit the complete image into a dedicated viewing area, move the list closer to the leading edge, and let the motif shape the early spread. After impact, the ink reaches the edges and the final mask clears. Default to 100% of the source composition. If Amal chooses a feathered ending, require at least 80% of the painting’s pixel area visible. Exclude surrounding empty space from that calculation. Desktop starting layout is roughly one-third titles and two-thirds preview. On portrait phones keep a large preview visible above a scrollable title list. In short landscape use two columns. Allow immediate Open during animation.

**All Works.** Remove the flower glyph next to the catalog introduction that reads as a React icon. Enlarge “A room for Amal.” Put the editable “A quiet place for things that bloom…” statement on its own full-width row below “Things that stay with you.” Use readable line lengths within that row, body text around 16–18 px as a starting point, and fluid headings. Reveal the statement line by line once, then introduce artwork rows as they enter view. Keep native scrolling, search, focus and direct links usable throughout. CSS opacity and translation suit simple entrances. Reserve GSAP ScrollTrigger for coordinated sequences that need it. [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) · [Browser animation costs](https://web.dev/articles/animations-overview)

### A reveal studio Amal can use

Yes, these effects can be generated programmatically. Store the preset identifier and a small set of parameters per work. One preview player can use radial, directional, branching and multi-origin masks. Use a stable seed so Amal sees the same result after publishing. Start with SVG/CSS masks already supported by the project. Compare a small shader against the same example on physical phones before choosing it for the heavier effects. [MDN masking guide](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Masking/Introduction)

Give Amal a contact sheet of presets applied to her own painting. A tap plays one sample. She can place the origin by tapping the image, change duration, spread, edge softness, direction, accent color and final coverage, then replay on phone, tablet or desktop. Offer an exhibition default and per-work overrides with a reset. A blue accent colors only the incoming drop or edge. Keep the revealed pigments faithful. Suggested starting timing is a 300 ms fall, 1.6 second spread and 250 ms settle. Keep the previous image until its replacement decodes, stop stale reveals on rapid selection, and immediately show the full painting in reduced-motion mode.

| Preset | How it opens | A work it could suit |
| --- | --- | --- |
| Ink drop | A falling bead lands and pools outward | Ink study |
| Rose unfurl | Overlapping rounded petals open from the center | Floral portrait |
| Leaf veins | A central stem branches before the gaps fill | Botanical study |
| Pollen drift | Sparse grains arrive and merge into a wash | Meadow |
| Twin blossoms | Two chosen centers grow toward one another | Paired figures |
| Petal fall | Three descending lobes land in sequence | Garden still life |
| Tidal wash | A low curling edge travels across the frame | Blue seascape |
| Rain rings | Offset ripples overlap until they fill the surface | Rainy street |
| River delta | A widening channel splits into tributaries | Aerial landscape |
| Mist lifting | A broad soft band clears upward | Distant hills |
| Waterline | A fine horizontal edge rises with small wavelets | Coastal horizon |
| Capillary ink | Dark threads travel along an irregular damp edge | Watercolor |
| Portrait halo | A soft oval opens around an artist-picked face | Figure study |
| Silhouette trace | A hand-placed contour opens before its surroundings | Profile |
| Window light | Tall bands open across a chosen subject | Interior |
| Charcoal sweep | Broad diagonal strokes merge | Charcoal drawing |
| Dry brush | Parallel bristle marks thicken and join | Textured canvas |
| Palette knife | Offset angular bands overlap | Architectural abstract |
| Violin resonance | Gentle concentric lobes expand from a contact point | Musician |
| Ribbon phrase | One winding stroke widens behind its tip | Dance |
| Crescent light | A curved sliver opens into a disk | Nocturne |
| Constellation | A handful of fixed points bloom and meet | Star study |
| Lantern glow | A warm-edged pool grows from one small light | Night interior |
| Paper develop | The focal detail resolves first, followed by a fine grain | Graphite sketch |

Prototype Ink drop, Rose unfurl, Tidal wash and Portrait halo first. Compare the same portrait, wide landscape and square study across all four. Expand to 24 after the artist can choose a meaningful difference and all four reach their intended coverage. Silhouette trace can take a few artist-placed points. A portrait preset needs only a focal point. Initial delivery requires no face recognition or per-painting video production.

### Owner dashboard and publishing

**Curate the entrance walk.** Room Studio currently lets Amal feature one painting, then fills the remaining two positions in collection order. Give her a thumbnail plan of the three actual wall positions, labeled in the order a visitor encounters them. She can choose, swap or clear each painting on her phone, then walk the draft from the entrance before publishing. A deliberately empty position stays empty. Until she customizes the lineup, preserve the existing featured-work arrangement. Saving the entrance order leaves the side gallery and All Works ordering independent. If a displayed painting is unpublished, clear its public position immediately and flag the vacancy privately in the studio.

Keep the existing Next.js storefront, NestJS API, Prisma/PostgreSQL and private media workflow. Upload one master per painting and generate the existing thumbnail, room texture and high-resolution detail variants. Extend the current artwork editor with physical width, height and unit, original size, optional commission sizes, title, alt text, description, optional lore, medium, currency and price. Show an outline at the chosen proportions so Amal can judge what she is offering to draw. Treat digital image dimensions and commissioned canvas dimensions separately. A different aspect ratio requires an artist-approved composition or enquiry.

**Pricing recommendation.** Use artist-approved size tiers first. The current contract already accepts dimensions and prices per option. Add numeric dimensions and currency-aware validation. For example, an illustrative 20 × 30 cm work could be 100 units and 40 × 60 cm could be 260 units. Amal controls the actual schedule. Optionally suggest a price from base price plus added area times an artist-defined rate, with a preview and manual override. Reject a lower published price for a larger same-ratio commission unless the artist explicitly revises the schedule. Snapshot the published size, amount and currency when the enquiry is sent.

**Visual controls.** Give the phone dashboard three useful previews: a wall arrangement that can be reordered by buttons or drag, a reveal player with a focal-point picker, and a size/price comparison showing scaled canvas outlines. Preview Day or Moonlight and each viewport before publishing. Make draft changes reversible, show the difference from the live version and preserve the last published arrangement. Keep an inbox with artwork thumbnails and the exact requested size. A dashboard metric worth considering later is which works prompt close looks or enquiries, aggregated without identifying the visitor.

**Authentication and contact.** Browsing is anonymous. Keep the private letter tied to the verified, allowlisted owner. Existing owner verification and authenticator MFA, customer email codes, and the enquiry inbox are distinct workflows. For planning, assume “Gmail login” means Amal wants to use her Gmail address and receive a real verification code. If she specifically wants the Google sign-in button, add Google identity separately and retain server-side owner authorization. Verify production email delivery to a real mailbox. Let Amal enable email, WhatsApp and Instagram independently and preview the visitor-facing actions. WhatsApp can include the work and size. Instagram can open her profile with a separate copy-enquiry action. Keep unconfigured contacts private until she supplies them.

### A private welcome for Amal

On Amal’s first verified owner visit, offer the birthday letter with an “Open your letter” action. Record when she opens it, and leave it available under “Your birthday letter.” If she closes the welcome before opening it, keep the invitation for her next visit. Give the letter its own day. Begin daily notes on the following calendar day.

On later days, show one short note at the top of her dashboard. Opening the dashboard, including with an existing session, is enough. A second login or a visit from another device that day shows the same note. Dismissing it keeps it tucked away for the rest of that day. Let Amal hide daily notes whenever she likes and keep the birthday letter accessible independently.

Start with a small collection of personally written, approved notes. Rotate through the collection before repeating. Mix encouragement, appreciation and simple wishes. Keep each to one or two sentences and give them the same quiet typography as the letter. For example, “I hope something catches your eye today in a way only you would notice.”

Keep the letter, notes and read state behind the verified owner API. Persist the letter-opened timestamp, owner time zone, daily-note preference and a single note assignment per owner and local date. Use her chosen time zone for the day boundary. Keep note text out of public gallery responses, shared caches and notifications. If a note fails to load, the studio still opens.

### Identity and typography (added 6 December)

Amal means hope, and the identity should say so in both languages. An animated logo reads "Amal" in English and "أمل" in Arabic, each drawn in its own script, and moves in a way that suggests hope: something opening, rising or catching light. The loading screen shares that animation and becomes colourful instead of neutral. Both stay still with reduced motion and light enough for phones.

Arabic headings keep the Aref Ruqaa calligraphy. All other Arabic text uses Noto Sans Arabic, never slanted or letter-spaced. Later Amal can choose among a few curated, licensed font pairs in her Settings, previewed in both languages, with today's faces as the default.

### Atmosphere and movement

**Moonlight is a study for a later round.** Try a single moon visible through a high opening, a restrained star field above the cornice, and one broad pool of moonlight that follows the architecture. Keep artwork lamps neutral and labels readable. Compare a baked sky and light map with a dynamic shadow on one phone before deciding. For sound, audition three licensed or original loops: quiet room tone, a sparse piano piece and a night ambience. Give visitors mute, track and volume controls, remember their choice and begin audio on explicit interaction. Let the owner select tracks per exhibition.

**Character.** Record a slow-motion side and rear walk before adding frames. Mark heel contact, weight transfer, passing foot and toe-off. Match distance per stride to the speed on the floor, keep the planted boot steady, layer restrained hand counter-swing and dress follow-through, and blend idle, start, walk, turn and stop. Reuse the approved character and boots. Compare one improved cached sprite cycle to the current one at identical travel speed. Cache versioned public atlases, load only required views, and budget decoded GPU memory. An eventual rigged model could blend animation clips if sprites limit turning quality. [Three.js animation system](https://threejs.org/manual/pages/animation-system.html)

### Scaling and quality gates

**After launch — themed halls for study.** Try two art directions on the same short walk: a heavy-metal Gothic room with charcoal stone, aged metal and narrow pools of light, and a cyberpunk room with saturated color at the edges and neutral light on the paintings. Let the artist preview a theme and palette on the main hall or the side-view gallery independently. Start with materials, lighting and architectural trim on the existing floor plans. Explore individually themed sections and an optional site-wide palette after reviewing the two-room prototype. Load assets for the active room on demand. Check artwork color, label contrast, movement boundaries, transition smoothness and physical-phone frame times before considering release. Exhibition placement remains an editorial choice made by the artist.

- **Paintings.** Curate named exhibitions of roughly 8–15 works as an editorial starting point. A searchable All Works catalog reaches everything. Add exhibition membership, stable ordering and indexed paginated reads. The scene loads the current bay and neighbors, releases distant textures, and loads detail resolution on inspection. One mobile visit must never download 250 detail images.
- **Visitors.** Measure a representative tour before adding infrastructure. Load-test catalog reads, versioned published media and enquiries independently on staging. Cache eligible published assets only after testing revocation on replace/unpublish. Owner sessions, drafts, original files and the birthday letter stay outside shared caches. Test artist edits during a visitor session.
- **Customization model.** Site defaults → exhibition overrides → artwork overrides. Persist validated values and preset IDs with schema versions. Migrate existing works to inherited defaults. Publish coherent snapshots so the menu, room, detail view and enquiry agree. Preserve preview isolation and revision conflict handling.
- **Acceptance.** Test three works, then fixtures of 100 and 250 with mixed aspect ratios and long titles. Exercise desktop keyboard/mouse, tablet rotation, phone touch, reduced motion and WebGL failure. Target a 95th-percentile frame interval near 20 ms on an agreed desktop and 33 ms on a representative mid-range phone during a 30-second walk. Record actual hardware, cold-load bytes, time to first usable painting and peak texture memory where measurable. These are proposed targets. Physical device performance remains to be measured.
- **Reasons to linger.** Give each painting an optional “Look closer” point that zooms to a brushstroke and an optional sentence from Amal about it. Offer a short curated walk ending at a related work. Evaluate voluntary second inspections, related-work opens and successful enquiries alongside feedback. Long sessions can also mean someone got lost.
