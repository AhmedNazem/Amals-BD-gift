CREATE TABLE "DailyNote" (
    "position" INTEGER NOT NULL,
    "text" TEXT NOT NULL DEFAULT '',
    "textAr" TEXT NOT NULL DEFAULT '',
    "signature" TEXT NOT NULL DEFAULT '',
    "signatureAr" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "DailyNote_pkey" PRIMARY KEY ("position")
);
CREATE TABLE "NoteDelivery" (
    "position" INTEGER NOT NULL,
    "day" TEXT NOT NULL,
    "openedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "NoteDelivery_pkey" PRIMARY KEY ("position")
);
CREATE UNIQUE INDEX "NoteDelivery_day_key" ON "NoteDelivery"("day");
ALTER TABLE "NoteDelivery" ADD CONSTRAINT "NoteDelivery_position_fkey" FOREIGN KEY ("position") REFERENCES "DailyNote"("position") ON DELETE RESTRICT ON UPDATE CASCADE;
