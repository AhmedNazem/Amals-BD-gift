# Birthday Art Gallery
## Implementation blueprint for a mobile-first exhibition and artist portfolio

Build an original 3D gallery as a birthday surprise for **[Artist Name]**. After the reveal, the owner can use it as a public portfolio. Visitors browse freely, see each painting’s individual price, and enquire directly by email or WhatsApp. The product scope ends at the enquiry link. Keep the surprise, personal message, draft work, and preview media private until explicitly published.

## Reference audit

| Source | Evidence | Application |
|---|---|---|
| [ThevertMenthe live site](https://thevertmenthe.dault-lafon.fr/) and [gallery route](https://thevertmenthe.dault-lafon.fr/gallery) | The live desktop inspection showed a near-black opening screen, a large right-aligned white wordmark, and small count text. Public markup exposed Home and Gallery breadcrumbs, artwork search, a menu, and a contact area. The 3D scene stayed on the opening screen in the inspection browser. | Give the gift an editorial entrance and an immediately available HTML catalog during loading. |
| [Illustrated WebGL walkthrough](https://webgl.souhonzan.org/entry/?v=3077) | Documents a controllable avatar, wall-mounted works, animated page changes, artwork distortion, line-based transitions, and faint footsteps. The recurring marks echo the artist’s ink drawings. | Choose one motif inspired by the recipient’s work and use it in the space and one short transition. Keep the artwork sharp and still once selected. |
| [Three.js Cases](https://threejs.cc/en/item/x-archive-auth-2086380005806989553-74c50158/) and [Xiry](https://xiry.app/resources/thevertmenthe) | Describe a minimal gallery with frames, generous space, close-up viewing, and avatar-based keyboard controls. | Keep space around each piece. Use an original first-person camera with a guided path and obvious touch controls. |
| [Creator portfolio](https://dault-lafon.fr/) | Lists the project among Étienne Dault–Lafon’s creative development and motion work. | Use it as a benchmark for cohesion between art, motion, and interface. |

Exact fonts, shaders, easing constants, and source architecture remain unverified. The live 3D controls and real-device mobile behavior also remain unverified. The settings below are build proposals and measurable targets for the new site. Use original artwork, room geometry, interface, and motion.

Additional implementation references include [The Long Room](https://github.com/adrianwongstudio/art-museum) for click-to-approach and prices, [Museum of Jaxsen](https://github.com/j-xsen/MuseumOfJaxsen) for persistent R3F scenes and camera transitions, [Showcase Images](https://github.com/cortiz2894/showcase-images) for scroll motion, and [Walt Shaw’s gallery](https://waltshaw.com/gallery) for walk-through and focus interaction.

## Design and visitor experience

- Start with one gallery and six sample paintings. Suggested direction is ivory plaster (#EEE8DF), soft stone, walnut frames (#493630), and ink text (#25211E). Use an editorial serif for the title and a clear sans for labels and prices. Preserve each work’s aspect ratio and color, use soft wall lighting, and leave space to step back. Test contrast over the actual scene.
- Entrance shows an exhibition title, **Enter gallery**, and **Browse artworks**. The protected gift preview opens with an editable birthday greeting and reveals a signed letter at the last stop. Keep gift content out of public pages, metadata, and previews.
- Use a minimal HUD with Previous, Next, progress, a mode toggle, and Catalog. Teach the active input in one line and hide the hint after a successful interaction. Search in the HTML catalog. Give each published painting a stable shareable URL.
- Selecting a painting glides into a full, straight-on view. After settling, show title, description, optional medium and dimensions, formatted price with currency, and **Enquire about this piece**. Show and allow copying the contact detail. Prefill the title and artwork URL in email or WhatsApp where supported. Visitors send messages themselves.
- Desktop uses a side panel. Portrait uses a scrollable bottom sheet with a visible close button and safe-area padding. Short landscape uses a side panel or a full-screen detail view. Fit the artwork into the available area without cropping. Escape or Close restores the previous camera and keyboard focus.
- Offer the same published art, prices, and contacts in a semantic HTML catalog. Keep it available if WebGL fails, loading stalls, context is lost, or someone prefers 2D.

## Frontend implementation

Use **Next.js App Router, TypeScript, Tailwind CSS, Three.js, React Three Fiber, and Drei**. Load WebGL client-side. Use HTML for the HUD, search, prices, contact links, CMS and accessible artwork selection. The 2D artwork detail route should have its own title and metadata.

| Mode | Desktop | Phone and tablet |
|---|---|---|
| Guided, default | Wheel or trackpad, Previous/Next, focused keyboard controls | Vertical gesture on the active tour surface, Previous/Next |
| Free exploration | WASD/arrows, drag to look, click to focus | Swipe to look, tap floor to move, tap artwork to focus |
| Artwork focus | Pointer or keyboard selection, Escape or Close | Tap and Close. Sheet scrolling stays independent. |

Use one camera controller with guided, free, focusing, focused, and returning states. Keep frame-by-frame camera math outside React state. Store pose, mode, stop, scroll progress and focus target before an artwork transition. Cancel stale transitions and clear pressed inputs on blur and cancellation. Keep movement within room bounds and reject invalid tap-to-move targets.

- Model tour stops as position, look target and artwork ID. Interpolate along a path inside the walkable boundary. Debounce trackpad bursts so one flick does not skip several stops. Keep normal browser scrolling and pinch zoom available outside the active interaction surface.
- Apply frame-rate-independent smoothing. Start with 450–850 ms for focus transitions and tune by device. Avoid head bob. In reduced-motion mode use immediate framing or a short opacity change.
- Distinguish taps from drags using movement threshold, pointer capture and cancellation. Raycast only valid scene targets. Make equivalent selection available in HTML.
- Compute focus distance from the artwork width and height and effective horizontal and vertical FOV. Use the larger required distance plus margin. Aim along the frame normal, account for the panel’s actual rectangle, and refit when the viewport rotates. Fall back to a contained HTML image when space is too limited.
- Start with simple geometry, shared materials, limited shadows, responsive textures, and capped DPR. Lazy-load the scene, prioritize the first painting, prefetch adjacent frames, and lower DPR when frame time degrades. Pause or render on demand when idle where practical. [R3F performance guidance](https://r3f.docs.pmnd.rs/advanced/scaling-performance).

## Artwork deep links and loading resilience

The [Starfish artwork URL](https://thevertmenthe.dault-lafon.fr/gallery/starfish) is a direct reference for opening an individual work. In the inspection browser it stayed on the branded opening screen across checks, and the artwork did not appear. The cause and mobile behavior remain unverified.

- Render every published artwork route on the server with title, price, enquiry link and a responsive image. The artwork details and contact action must work while the 3D bundle loads or if it fails.
- Prioritize the selected artwork poster on deep links. Start the 3D bundle after the initial content is usable or when the visitor chooses **View in 3D**. Load only the room and first visible textures initially. Fetch nearby work next and defer close-up variants until needed.
- Keep the HTML view usable throughout. If the scene is still loading after a starting threshold of five seconds, keep the artwork visible and offer a clear status and a way back to the catalog. On failure, show **Retry 3D** without a full page reload. Keep progress tied to actual loading stages and avoid blocking the page with an overlay.
- Test a cold-cache direct artwork visit under a throttled mobile connection, then repeat with a missing texture, a failed scene bundle, and WebGL disabled. In every case, artwork details and enquiries must remain usable. Record time to artwork, time to usable 3D, and bytes transferred before the first useful view.

## Backend and CMS

Use a separate **NestJS API, Prisma, PostgreSQL, and AWS S3**. Next.js handles the gallery and admin UI. NestJS enforces access and owns the write workflow. Prefer a same-origin API route in production.

| Entity | Fields |
|---|---|
| Artwork | UUID, stable unique slug, title, alt text, optional description/medium/dimensions, exact price, ISO currency, order, status, image reference, revision, timestamps |
| ImageAsset | UUID, private original key, derivative keys, detected format, dimensions, processing status |
| GallerySettings | Exhibition title, approved contact channels, private birthday greeting and signed letter |
| Admin and audit event | Allowlisted identity, role and enabled status. Record actor, action, target and timestamp for material changes. |

Use Prisma Decimal or currency-aware minor units. Serialize decimal money as a string and format by locale. Require title, alt text, valid price and currency, and a processed image for publication. Use explicit public response types so draft or gift fields never leak.

- Public endpoints are GET /v1/gallery, GET /v1/artworks, and GET /v1/artworks/:slug. Return published content only, paginate with stable ordering, and return 404 for unpublished slugs. Use the same records in 3D and 2D. Assign gallery slots by order, adding rooms or pages when capacity is exceeded.
- The responsive /admin dashboard lists thumbnail, title, price and status. It supports create, edit, upload or replace, preview, reorder, publish, unpublish, and confirmed deletion. Let the owner manage gallery title and enquiry contacts. Show processing progress and retry. Keep the existing published image available until its replacement is ready and published.
- Group admin endpoints under /v1/admin. Validate DTOs, check revision on edit and reorder, and make upload completion and publication retry-safe. Use transactions for multi-record changes. Handle concurrent edits by returning a conflict the editor can resolve.
- Authorize first, then issue short-lived, scoped presigned uploads into a staging prefix. Set a size limit at the upload boundary where supported and verify on completion. Decode and verify format and pixel limits, normalize orientation, strip EXIF, and generate thumbnail, texture, and detail sizes. Clean abandoned staging uploads. Use supplied or authorized image files. Instagram posts can guide selection and private posts require the image file from the user.

## Security and publishing

- Use one invite-only owner account and optionally one separate account for Ahmed. Use single-use email codes for artist sign-in and maintained authentication. Verify authorization server-side on every CMS request, including draft media. Use secure HTTP-only cookies and CSRF protection for cookie-authenticated writes. Visitors browse anonymously.
- Enable S3 Block Public Access. Keep drafts and originals outside the public delivery prefix. Restrict CloudFront Origin Access Control to published derivatives. Keep protected preview responses and media outside shared caches and use authenticated delivery for the gift.
- On unpublish, withdraw the public record, remove or revoke the published object keys at origin, and invalidate public caches. Track pending cleanup and retry failures. Invalidation by itself leaves allowed origin objects retrievable. Confirm that the old CDN URL eventually stops serving and document the revocation window.
- Put CloudFront and AWS WAF in front of the public deployment. Restrict direct origin access so traffic cannot bypass edge protections. Cache published gallery reads and versioned derivatives. Keep normal browsing free of tight global throttles. Use targeted WAF rate rules for abusive volumes and stricter controls for login attempts, upload authorization and mutations. Monitor and tune against legitimate usage, including shared networks.
- Keep PostgreSQL private, apply least-privilege IAM, keep secrets out of client code and logs, and test backups and restoration. Alert on origin errors, traffic spikes and upload anomalies.

Reference docs: [NestJS guards](https://docs.nestjs.com/guards), [NestJS rate limiting](https://docs.nestjs.com/security/rate-limiting), [Prisma transactions](https://www.prisma.io/docs/orm/prisma-client/queries/transactions), [AWS CloudFront OAC](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html), [AWS WAF rate rules](https://docs.aws.amazon.com/whitepapers/latest/aws-best-practices-ddos-resiliency/aws-waf-rate-based-rules.html).

## Delivery and acceptance

1. Build the entrance, catalog and artwork details using sample data. Prototype the room and smooth focus with two paintings. Test touch on an actual phone before adding visual effects or the remaining frames.
2. Add Prisma migrations, NestJS endpoints, owner authentication, upload processing, CMS editing and protected previews. Connect the gallery to published content.
3. Run lint, type checks, and production builds. Deliver runnable frontend and API, migrations, sample content, an environment template without secrets, and setup and deployment instructions. Keep the gift protected until review.

| Verify | Pass criteria |
|---|---|
| Responsive layout | Check 360, 390, 768, 1024 and 1440 px, including short landscape. The artwork, Close and Enquire stay reachable. Use roughly 44 px touch targets. |
| Real devices | Test iPhone Safari and mid-range Android Chrome, plus desktop Chrome and Safari or Firefox. Report device, network, viewport and which checks used simulation. |
| Motion and performance | Measure frame timing across a 30-second tour with repeated selections. Aim for near 60 fps on capable hardware and stable 30 fps or better on the agreed mid-range phone. Verify the adaptive quality or 2D fallback. |
| Touch and accessibility | Test swipe vs tap, gesture cancellation, orientation changes while focused, sheet scroll, reduced motion, keyboard-only navigation and focus restoration. Confirm a failed scene leaves the full catalog usable. |
| CMS and public flow | Sign in, upload, price, preview, publish to both views, verify enquiry, replace the image without changing URL, and unpublish. Test concurrent edits, forbidden admin operations, draft asset access, origin restriction and anonymous browsing during throttling. |

The release is complete when a visitor can open a painting and enquire from a phone, and the artist can maintain prices, images and publication entirely through the CMS.

## Future visitor analytics

Visitor analytics are a later delivery phase. Google Analytics is the proposed service for visitor reports, subject to confirming the owner's account and reporting needs when implementation starts.

Measure visits, painting views, collection browsing and enquiry intent across phone, tablet and desktop. Plan a compact artist dashboard view showing trends, popular paintings and traffic sources with a date filter. Keep analytics loading independent of the 3D experience.

Exclude artist login, CMS pages, draft previews, private letters, daily notes, email codes, contact form contents and customer email addresses from collection. Review consent and regional requirements before enabling collection. Keep all analytics code and tracking disabled until this phase is explicitly started.
