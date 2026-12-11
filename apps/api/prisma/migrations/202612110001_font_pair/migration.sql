-- The lettering the artist chooses in Settings; the original faces by default.
ALTER TABLE "GallerySettings" ADD COLUMN "fontPair" TEXT NOT NULL DEFAULT 'atelier';
