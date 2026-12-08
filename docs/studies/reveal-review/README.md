# Reveal motion studies

Design review only. These files do not change gallery routes, CMS settings or published artwork. The approved application checkpoint is a695ae9.

Run `node scripts/serve-reveal-study.mjs` and open http://127.0.0.1:3050. The server binds locally and serves only the study and approved public sample assets. It has no API or database connection.

Four candidates follow the first review batch in the mansion blueprint. A is Ink Drop, B is Rose Unfurl, C is Tidal Wash and D is Portrait Halo. Compare them using square, portrait and landscape compositions, the shared duration selector, the timeline and the existing reveal. Shortlisting stores candidate IDs locally in the review browser.

The current comparison uses the existing arrival maps, threshold values and deckled edge from PaperPreview. It omits the small decorative impact ellipse. The candidates use one experimental WebGL shader with four distinct fields, a constant seed, restrained edge motion and unchanged artwork colours. The completed state clears the reveal field and retains the deckled edge.

Automatic playback stops when finished, paused or hidden. It caps updates at 30 per second, skips canvases outside the viewport and limits pixel density. Reduced motion starts with the finished painting and allows manual timeline inspection. WebGL absence shows the still painting.

This is a visual approval artifact. Production adoption, artist focal point controls, schema versions, broader device testing and the remaining presets follow review. Browser timings from this study are not a promise of physical phone performance.

Verify with `node scripts/verify-reveal-studies.mjs`. Chrome checks cover 1440px, 768px, 390px and 320px layouts, all three aspect ratios, final image coverage, comparison, shortlist persistence, keyboard seek, reduced motion, pause, finish and static fallback. This is desktop browser emulation. The gallery application is not rebuilt or modified for this review.

Generate the compact animation with `node scripts/capture-reveal-studies.mjs`, then `python scripts/encode-reveal-study.py` (Pillow required). Captures are actual deterministic browser frames and are stored in the ignored .preview-logs/reveal-studies directory. The live preview remains the best way to judge timing.
