# Daily Notes, Part 1: Storage, Delivery and API

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thirty notes for Amal, delivered one per day she opens her artist space, in order, in English and Arabic. Part 2 adds the envelope that presents them.

**Architecture:** Two tables: `DailyNote` (position 1–30, English and Arabic text and signature) and `NoteDelivery` (which position was delivered on which calendar day, and when it was opened). A pure module decides the calendar day and the next position, so the rules are unit-tested without a database. A small service delivers today's note inside the request that asks for it; a unique day keeps two tabs from taking two notes. Notes are loaded from a private file by a command, never typed into her dashboard (which would show her all thirty).

**Tech Stack:** Prisma 7 / Postgres, NestJS, zod, Vitest.

## Decisions (owner, 6 December 2026)

- Notes belong to Amal's account; no separate writer account.
- Claude drafts the thirty notes; the owner approves them before they are loaded.
- Each note has English and Arabic text; she sees the one matching her dashboard language (the other one if hers is empty).

## Rules

1. A note is delivered the first time on a calendar day that she asks for today's note. Days without a visit deliver nothing.
2. The next note is the first non-empty position after the last delivered one. Empty slots are skipped.
3. The same day always returns the same note, however many times she asks.
4. After the last note, today's note is empty.
5. The calendar day is Amal's local day, `NOTES_TIME_ZONE` (default `Asia/Baghdad`).
6. Received notes can be re-read; undelivered notes are never sent to the browser.
7. Only the artist role may read notes (as for the private letter).

## Files

| File | Change |
| --- | --- |
| `apps/api/prisma/notes.prisma` | Create: `DailyNote`, `NoteDelivery` |
| `apps/api/prisma/migrations/202612060001_daily_notes/migration.sql` | Create |
| `apps/api/src/note-sequence.ts` | Create: `noteDay`, `nextPosition`, `parseNoteFile` (pure) |
| `tests/note-sequence.test.ts` | Create |
| `apps/api/src/notes.ts` | Create: `todaysNote`, `markOpened`, `receivedNotes` |
| `apps/api/src/notes.controller.ts` | Create: `GET admin/notes/today`, `POST admin/notes/today/opened`, `GET admin/notes` |
| `apps/api/src/main.ts` | Register the controller |
| `apps/api/src/notes-load.ts` + `notes:load` scripts | Create: load `.data/daily-notes.json` (or `NOTES_FILE`) |
| `.env.example`, `docs/SETUP.md`, `docs/HANDOFF.md` | Document |

### Task 1: Pure rules (test first)

- [x] Write `tests/note-sequence.test.ts`: `noteDay` uses the given time zone (23:30 UTC on 5 December is 6 December in Baghdad); `nextPosition` starts at 1, continues after the last delivered, skips empty slots, returns null after the last; `parseNoteFile` accepts up to thirty notes, rejects more, rejects a note with neither language, trims text.
- [x] Run it; expected FAIL (module missing).
- [x] Write `apps/api/src/note-sequence.ts`; run; expected PASS. Commit.

### Task 2: Tables

- [x] `notes.prisma` and the migration SQL. Generate the client. Commit.

### Task 3: Service and endpoints

- [x] `notes.ts`: `todaysNote(now)` finds today's delivery or creates the next one (retrying once on the unique day), returns `{ position, total, day, text, textAr, signature, signatureAr, openedAt }` or `null`; `markOpened(day)` sets `openedAt` once; `receivedNotes()` lists delivered notes in order.
- [x] `notes.controller.ts` with the artist-only guard; register in `main.ts`. Typecheck, lint. Commit.

### Task 4: Load command

- [x] `notes-load.ts`: read the file, validate with `parseNoteFile`, upsert positions 1–n in one transaction, refuse to remove a delivered note, print counts only (never note text). Scripts `notes:load` in the API and root `package.json`. Commit.

### Task 5: Verify on a scratch database

- [x] Create a scratch database in the local Postgres container (never the owner's `amal` database), migrate it, load a test file, and drive `todaysNote` across simulated days: same day twice, a skipped day, empty slot, last note, two concurrent requests. Start the API against it and confirm the endpoints exist and refuse requests without a session. Drop the scratch database.

### Task 6: Record

- [x] `.env.example` (`NOTES_TIME_ZONE`), `docs/SETUP.md` (loading notes), `docs/HANDOFF.md` (branch row; next: drafts for approval, then Part 2 envelope). Tick this plan. Commit.

## Execution notes (6 December 2026)

- Done on `daily-notes-api`. Lint, typecheck and 86 unit tests pass (8 new).
- Scratch database `amal_notes_check` in the local Postgres container (the owner's `amal` database untouched): every migration applies and `prisma migrate diff` finds no difference from the schema. Loaded a four-note test file and drove delivery with simulated clocks: same day returns the same note; opening is recorded once; a new note at 00:30 Baghdad; skipped days use no note; two simultaneous requests share one delivery; nothing after the last note; received notes in order. The loader refused a two-note file after notes 3 and 4 were delivered.
- The API against the scratch database: the new endpoints answer 401 without a session and 403 from another origin, like the private letter. Scratch database dropped afterwards.
- The owner's local database needs `npm run db:migrate` before the notes work there.

