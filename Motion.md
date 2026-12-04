# Visitor journey and animation direction

The reference homepage is https://thevertmenthe.dault-lafon.fr/ and the artwork route is https://thevertmenthe.dault-lafon.fr/gallery/doris. The entrance loader was directly observed. The screenshots and visitor walkthrough document the other views. Durations below are suggested starting values. Tune them by playing the complete route.

## First frame and entrance

Present an ink-dark screen, the artist’s own wordmark, a fine progress line and an accessible progress label. Track completed critical assets. Prepare the avatar, room, and first visible paintings, then render one frame behind the cover before easing it away over about 450 ms. On failure offer Retry and Browse collection. Load full-resolution works on demand. Cached room changes should use the short transition below.

## Walkable home

Compose a view down a room with framed paintings on each side, a small original avatar in the foreground and an artist statement on the far wall. Use quiet lighting, readable directional signs and subtle floor marks. Include an editable birthday dedication. Preserve artwork color and aspect ratio. WASD or arrows move the avatar. Touch users tap reachable ground to walk or tap a work directly. Also offer an explicit Gallery button.

Normalize diagonal input. Blend idle and walk cycles from actual velocity. Accelerate gently and brake promptly. Follow the character with a separate damped camera, a steady horizon, and a small dead zone. Update movement in the render loop using delta time. For smoothing use 1 - exp(-lambda * dt). Clamp large time steps after tab suspension. Show View painting on approach and use a slightly larger exit radius to prevent flicker. Enter, click and tap activate it.

## Crossing rooms

Crossing the signed rear exit starts the move to the gallery. Prefetch on approach. Save the return pose, take camera ownership, ease a dark cover in over roughly 250 ms, switch views behind it, then reveal the ready destination over roughly 400 ms. Guard against a held key immediately triggering the reverse doorway. Respond predictably to Back or a second selection mid-transition. Keep the canvas mounted.

## Side-view exhibition and artwork focus

Turn the room into a front-facing exhibition wall. Vary hanging heights and spacing. Track the walking avatar horizontally with a small dead zone. Support lateral keys, horizontal dragging, wheel or trackpad travel and previous/next buttons. Distinguish taps from drags. Pause world input inside sheets and menus.

On inspection, save the room, character pose, camera orientation, offset and initiating control. Ease toward a straight-on view over roughly 650 ms. Calculate framing from image aspect, viewport and the space occupied by the label. Fade in title, medium, dimensions, formatted price, and an enquiry link after settling. Use a side label on desktop and a scrollable sheet beneath the image on phones. Include title and deep link in supported enquiries. Close or Back restores the entry position. A cold artwork URL opens the specified piece and provides a route to its neighbors.

## Searchable ink menu

Show searchable titles, Home, Gallery, Instagram and contact. Hover or keyboard focus previews a work while preserving the current URL. Click or Enter commits and opens its direct link. Give touch users an explicit Open action. Escape closes the menu and restores focus.

Keep the preview image stationary. Grow an irregular alpha mask from a focal point that can be adjusted per painting. Combine radial distance with fixed, low-frequency seeded noise to create broad lobes and fine grain along the advancing edge. Animate one progress uniform from 0 to 1 over roughly 650–850 ms. Detail behind the edge is sharp. A thresholded grayscale ink texture is a simpler implementation of the same effect. Preserve highlights and color. Keep the previous preview until its replacement decodes. Discard stale requests on rapid hover. Clicking during a reveal commits immediately.

## Verification

Walk from home into the gallery, inspect a painting, return, preview several other works, open the last and return again. Test short key taps, fast reversals, repeated exits, keyboard-only browsing, deep-link reloads, browser Back, slow or missing images, portrait/landscape rotation and touch scrolling inside details. Check reduced motion and browse with WebGL unavailable. Use a shorter dissolve for reduced motion. Inspect frame pacing during texture uploads on a real phone when available. Distinguish physical-device results from emulation.
