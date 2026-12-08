ALTER TABLE "DailyNote" ADD COLUMN "illustration" TEXT;
ALTER TABLE "DailyNote" ADD CONSTRAINT "DailyNote_illustration_check"
  CHECK ("illustration" IS NULL OR "illustration" IN ('dawn','lantern','steps','shelter','tide','constellation'));
