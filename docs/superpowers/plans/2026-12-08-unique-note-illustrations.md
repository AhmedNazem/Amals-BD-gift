# Thirty distinct note illustrations

The owner requested a unique, text-related infographic for every message. The private wording and daily-delivery behavior stay unchanged.

## Design

Use thirty distinct vector subjects and compositions, each assigned explicitly to its private message. Keep the existing arch/paper palette as framing. Give meaningful details short, finite layered motion on hover, touch or keyboard replay, with still reduced motion. Render one scene at a time. Keep the six earlier scene IDs supported for existing records.

The ordered subject study is: sunlit letter, rose tea, conversation book, umbrella bench, quiet lily pond, keepsake locket, drifting kite, fountain letter, opening flower, curtain window, ribbon parcel, songbird, candle and paper, warm doorway, telescope, paper plane, travel case, bottle message, blossom arch, music box, garden bridge, hammock, moon balcony, bouquet, glass prism, wind chimes, facing chairs, velvet heart, reading lamp and letter garland. Each subject follows the corresponding private draft's meaning. Subject names are generic UI labels; personal copy stays private.

- [x] Add a shared thirty-scene registry and bilingual accessible labels, retaining six legacy IDs and validating metadata.
- [x] Draw six focused groups of five scenes, with distinct subjects, silhouettes and motion details. Keep all source files within 150 lines.
- [x] Integrate the new renderer with existing replay, reduced motion and viewport bounds. No new image downloads, canvas or dependencies.
- [x] Add an additive database constraint migration and apply it locally.
- [x] Back up private scene assignments and map all thirty messages explicitly, preserving the text and signatures. Do not load/rewrite live deliveries.
- [x] Verify every composition is structurally distinct, review a contact sheet, test all thirty in English desktop and Arabic phone, and check short-screen/reduced-motion behavior.
- [x] Run regression checks, lint, types, tests and production builds. Update setup/handoff and commit/push to main with a running preview.
