# Artwork reveal preview

Approved by the owner on 8 December 2026 as the next dashboard task.

The artwork editor previews the selected image using the public menu's PaperPreview component. Keep the image's original aspect ratio and the existing torn paper edge. Offer the existing rose, leaf and melody presets, a duration slider and a replay button. Stack the preview and fields on phones and keep them beside each other on desktop.

Store motif and revealDuration on the artwork draft. Include both in the published snapshot only when the owner publishes. Existing snapshots without a duration retain 3.4 seconds. Use 2 to 8 seconds in 0.2 second slider steps. These limits are implementation choices within the approved duration control.

Reduced motion shows the completed painting. Empty previews explain that an image is needed. Controls remain keyboard accessible, lock during saving and participate in the existing unsaved draft protection.

Verify API validation, migration, draft reload, publication isolation and public snapshot delivery. Check all three presets, original image proportions, replay, reduced motion, keyboard operation and phone layouts in English and Arabic. Run lint, types, tests and production builds before committing and pushing main.
