# Reveal motion studies

Design review only. Run `node scripts/serve-reveal-study.mjs` and open http://127.0.0.1:3050. The server binds locally and serves the study, approved public sample assets and three fixed shared module/copy aliases. It has no API or database connection.

All 24 production flow maps are available in six groups, with only four SVG players mounted at a time. A is Ink Drop, B Rose Unfurl, C Tidal Wash and D Portrait Halo; the remaining letters follow the shared registry order. Composition switches cover square, portrait and landscape. Duration, pause/replay, timeline, legacy comparison and browser-local shortlist work across groups. Shortlists from the first four studies migrate to their production IDs.

Candidates use the shared production map resolver and timing curves, an SVG arrival filter and the permanent deckled edge. The legacy comparison retains the existing PaperPreview arrival maps and threshold curve. Decorative impact accents are omitted in this focused mask review. Artwork colours stay unchanged. Painting, deckle and all four maps decode before a replacement group is mounted; obsolete requests cannot replace a newer selection. The previous group remains visible if a replacement fails.

Playback caps updates at 30 per second, skips offscreen players, and stops when finished, paused or hidden. Reduced motion starts at the completed painting and supports manual timeline inspection. The review does not require WebGL. Browser checks are desktop emulation and do not claim physical phone performance.

Verify with `node scripts/verify-reveal-studies.mjs`. Checks cover all 24 IDs, six groups, four mounted SVG players, all compositions, deterministic SVG coverage of A–D in square and portrait, comparison, shortlist reload, keyboard seeking, reduced motion, playback, selection races and failed-map recovery. Set `REVEAL_REVIEW_FULL_COVERAGE=1` to rasterize all 72 map/composition combinations. Layout checks use Chrome at 1440, 768, 390 and 320 pixels. Actual run results are saved under the ignored `.preview-logs/reveal-studies` directory.

Generate the compact A–D portrait animation with `node scripts/capture-reveal-studies.mjs`, then `python scripts/encode-reveal-study.py` (Pillow required). Captures are actual deterministic browser frames stored under `.preview-logs/reveal-studies`. The live preview remains the best way to judge timing. `window.revealReview` retains `ready`, `progress`, `artwork`, `seek`, `changeArtwork` and `stop`, and adds `batch`, `changeBatch`, `studies` and `playing`.

Use the header language link or open /?lang=ar for Arabic. The review translates its labels, status messages, effect names and descriptions, with RTL layout and the gallery's Arabic fonts. Switching language keeps the displayed group, painting, duration, comparison, timeline and local shortlist. Repeat the bilingual checks with npm run verify:review-language.
