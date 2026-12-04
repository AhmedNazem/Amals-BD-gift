ALTER TABLE "Artwork" ADD COLUMN "sizeOptions" JSONB NOT NULL DEFAULT '[]';
UPDATE "Artwork" SET "sizeOptions"='[{"dimensions":"50 × 75 cm","price":"245"}]'::jsonb,
"published"=jsonb_set("published",'{sizeOptions}','[{"dimensions":"50 × 75 cm","price":"245"}]'::jsonb)
WHERE "sample"=true AND "slug"='a-rose-in-the-quiet' AND "currency"='USD' AND "dimensions"='40 × 60 cm' AND "price"=180 AND "publishedRevision"="revision" AND "status"='PUBLISHED';
