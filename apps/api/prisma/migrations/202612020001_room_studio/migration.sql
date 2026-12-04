ALTER TABLE "GallerySettings" ADD COLUMN "roomLayout" JSONB, ADD COLUMN "roomDraft" JSONB, ADD COLUMN "roomPrevious" JSONB, ADD COLUMN "roomRevision" INTEGER NOT NULL DEFAULT 1;
