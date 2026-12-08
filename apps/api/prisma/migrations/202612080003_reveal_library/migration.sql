ALTER TABLE "Artwork"
  ADD COLUMN "revealPreset" TEXT,
  ADD COLUMN "revealVersion" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "Artwork" ADD CONSTRAINT "Artwork_revealPreset_check" CHECK (
  "revealPreset" IS NULL OR "revealPreset" IN (
    'ink-drop','rose-unfurl','leaf-veins','pollen-drift','twin-blossoms','petal-fall',
    'tidal-wash','rain-rings','river-delta','mist-lifting','waterline','capillary-ink',
    'portrait-halo','silhouette-trace','window-light','charcoal-sweep','dry-brush',
    'palette-knife','violin-resonance','ribbon-phrase','crescent-light','constellation',
    'lantern-glow','paper-develop'
  )
);
ALTER TABLE "Artwork" ADD CONSTRAINT "Artwork_revealVersion_check" CHECK ("revealVersion" = 1);
