ALTER TABLE "Artwork" ADD COLUMN "revealDuration" DOUBLE PRECISION NOT NULL DEFAULT 3.4;
ALTER TABLE "Artwork" ADD CONSTRAINT "Artwork_revealDuration_check"
  CHECK ("revealDuration" >= 2 AND "revealDuration" <= 8);
