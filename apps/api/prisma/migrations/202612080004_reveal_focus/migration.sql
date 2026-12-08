ALTER TABLE "Artwork" ADD COLUMN "revealFocus" JSONB;
ALTER TABLE "Artwork" ADD CONSTRAINT "Artwork_revealFocus_check" CHECK (
  "revealFocus" IS NULL OR (
    jsonb_typeof("revealFocus") = 'object'
    AND "revealFocus" ?& ARRAY['x','y']
    AND ("revealFocus" - 'x' - 'y') = '{}'::jsonb
    AND jsonb_typeof("revealFocus"->'x') = 'number'
    AND jsonb_typeof("revealFocus"->'y') = 'number'
    AND ("revealFocus"->>'x')::DOUBLE PRECISION BETWEEN 0.05 AND 0.95
    AND ("revealFocus"->>'y')::DOUBLE PRECISION BETWEEN 0.05 AND 0.95
  )
);
