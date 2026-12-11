ALTER TABLE "Artwork" DROP CONSTRAINT "Artwork_revealStyle_check";
ALTER TABLE "Artwork" ADD CONSTRAINT "Artwork_revealStyle_check" CHECK (
  "revealStyle" IS NULL OR (
    jsonb_typeof("revealStyle") = 'object'
    AND ("revealStyle" - 'softness' - 'spread' - 'direction' - 'accent') = '{}'::jsonb
    AND (NOT "revealStyle" ? 'softness' OR (jsonb_typeof("revealStyle"->'softness') = 'number'
      AND ("revealStyle"->>'softness')::DOUBLE PRECISION BETWEEN 0 AND 1))
    AND (NOT "revealStyle" ? 'spread' OR (jsonb_typeof("revealStyle"->'spread') = 'number'
      AND ("revealStyle"->>'spread')::DOUBLE PRECISION BETWEEN 0 AND 1))
    AND (NOT "revealStyle" ? 'direction' OR "revealStyle"->>'direction' IN ('out', 'in'))
    AND (NOT "revealStyle" ? 'accent' OR "revealStyle"->>'accent' IN ('own', 'rose', 'ink', 'gold', 'sage', 'sky'))
  )
);
ALTER TABLE "GallerySettings" DROP CONSTRAINT "GallerySettings_revealStyle_check";
ALTER TABLE "GallerySettings" ADD CONSTRAINT "GallerySettings_revealStyle_check" CHECK (
  "revealStyle" IS NULL OR (
    jsonb_typeof("revealStyle") = 'object'
    AND ("revealStyle" - 'softness' - 'spread' - 'direction' - 'accent') = '{}'::jsonb
    AND (NOT "revealStyle" ? 'softness' OR (jsonb_typeof("revealStyle"->'softness') = 'number'
      AND ("revealStyle"->>'softness')::DOUBLE PRECISION BETWEEN 0 AND 1))
    AND (NOT "revealStyle" ? 'spread' OR (jsonb_typeof("revealStyle"->'spread') = 'number'
      AND ("revealStyle"->>'spread')::DOUBLE PRECISION BETWEEN 0 AND 1))
    AND (NOT "revealStyle" ? 'direction' OR "revealStyle"->>'direction' IN ('out', 'in'))
    AND (NOT "revealStyle" ? 'accent' OR "revealStyle"->>'accent' IN ('own', 'rose', 'ink', 'gold', 'sage', 'sky'))
  )
);
