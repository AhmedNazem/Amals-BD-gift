# Overnight report: 11 December 2026

All three branches below are merged into main and pushed (not deployed). Each was stacked on the one before:

| # | Branch | What it is | Code? |
|---|---|---|---|
| 1 | `studio-plans` | Plans for the Room Studio rework and the reveal fine controls | No, documents only |
| 2 | `dashboard-sections-polish` | Enquiries, Gallery details and A note for you, polished | Yes |
| 3 | `dashboard-quality-pass` | Accessibility, keyboard, reduced motion and load speed | Yes |

Because they are stacked, `dashboard-quality-pass` contains all three. You can test everything from that one branch.
When you are happy, merge them in order (1, then 2, then 3).

## How the five tasks went

1. **Room Studio rework: planned, not built.** It is the big one you asked to decide on first. I reviewed it at your
   window size and on a phone, in both languages, and wrote down what gets in Amal's way and a plan in four small
   branches. Two questions in it need your answer.
   Read: `docs/superpowers/specs/2026-12-11-room-studio-rework.md`
2. **Enquiries, Gallery details and A note for you: done.** Details below.
3. **Reveal fine controls (softness, spread, contour, accent): planned, not built.** They need new saved fields, which
   is back-end work, and showing Amal controls that forget her choice on reload would be worse than waiting.
   Read: `docs/superpowers/specs/2026-12-11-reveal-fine-controls.md`
4. **Font pairs: not started.** `docs/HANDOFF.md` already hands artist-chosen fonts to Codex, and they also need a
   saved field. I left them alone rather than step on that.
5. **Quality pass: done**, except the real phone and a real screen reader, which need you. Details below.

## What changed, in plain words

### Enquiries

- A small count beside **Enquiries** in the menu shows how many letters are unread. It is hidden when there are none,
  uses Arabic digits on the Arabic pages, shows 99+ past 99, and sits on the icon in the phone tab bar.
  A screen reader says "Enquiries, 1 unread".
- **Mark as read** changes at once instead of waiting for the studio. If the studio refuses, the letter turns back
  to unread and a message says so. The menu count follows.
- **Reply by email** also marks the letter as read.
- **Refresh** spins while it works and can't be pressed twice.
- **Older enquiries** and **Newer enquiries** return to the top of the page.

### Gallery details

- If she changes something and tries to leave without saving (menu link, Back, closing the tab), she is asked first:
  "Leave without saving?" with **Keep editing** or **Discard and leave**. If nothing changed, nothing asks.

### A note for you

- The note now has its **Arabic letter** field. Before, the Arabic page showed the Arabic letter but nothing could
  edit it. If it's left empty, the Arabic page shows the English letter.
- **Cancel editing** now brings back the saved words. Before, it kept showing the unsaved words as if they were saved.
- Saving shows the turning ring like the other save buttons.
- Leaving with unsaved changes asks first, as in Gallery details.

### Quality pass

- An automated accessibility check (axe) ran on all seven dashboard pages, in English and Arabic, at desk and phone
  sizes: 28 screens. It now finds nothing. Three small texts were too faint and were darkened:
  "· unpublished edits" in the collection, the chosen reveal shape's name in the editor, and the upload hint.
- **Skip to your work**: the first press of Tab shows a dark link at the top (left in English, right in Arabic).
  Pressing Enter skips the menu. It doesn't trigger the "leave without saving" question.
- Keyboard: every control on every page shows a focus ring when reached with Tab.
- Reduced motion: with motion turned off, no page plays a long animation.
- Load: every dashboard page except one painting's own address is built ahead of time. Each page loads about 230 KB
  of compressed script, the 3D engine stays out of the shared part, and pages show content in 0.2 to 0.35 seconds
  on this machine.

## How to test

### Before you start

```powershell
git checkout main
npm run infra:up
npm run dev
```

- Open http://127.0.0.1:3000/en/admin (Arabic: `/ar/admin`). Sign in with `artist@amal.test`. Codes arrive at
  http://127.0.0.1:8025.
- Phone sizes: F12, then Ctrl+Shift+M, then 390 × 664.
- Motion off: in DevTools press Ctrl+Shift+P, type "Rendering", and set "prefers-reduced-motion" to "reduce".
- Do each part in English and in Arabic.

### To get an unread letter

1. Open the visitor site at http://127.0.0.1:3000/en, open any painting, and use its enquiry form.
2. Confirm with the code that arrives at http://127.0.0.1:8025, then send.

### Enquiries

1. Go back to the artist space. A small dark-rose **1** sits beside **Enquiries**. On the phone size, it sits on the
   envelope icon in the bottom bar. In Arabic it reads **١**.
2. Open Enquiries and press **Mark as read**. The card and the menu count change at once, and the count disappears.
3. Press **Mark as unread**. The count comes back.
4. Press **Reply by email**. Your mail app opens, and the letter is marked as read.
5. Press **Refresh**. The arrow turns briefly.

### Gallery details

1. Open Gallery details and click **Enquiries** without changing anything. You leave straight away.
2. Come back, change the exhibition title, then click **Enquiries**. "Leave without saving?" appears.
3. **Keep editing** keeps your words. Try again and press **Discard and leave**: you leave and nothing is saved.
4. Change something and press the browser's Back button. You are asked too.
5. Change something and press **Save gallery details**. After it saves, leaving doesn't ask.

### A note for you

1. Open A note for you and press **Edit private note**. There is now a **Letter · Arabic** box, written right to left.
2. Change the English letter, then press **Cancel editing**. The old words are back.
3. Edit again, change something, and click a menu link. "Leave without saving?" appears.
4. Change the Arabic letter and save. On `/ar/admin/letter` the new Arabic words show.

Note: this edits your local database only. Put the real letter back afterwards if it matters to you.

### Quality pass

1. Reload any dashboard page and press **Tab** once. "Skip to your work" appears at the top. Press Enter, then Tab
   again: you land in the page, not in the menu. In Arabic the link is on the right.
2. Keep pressing Tab through a page. Every button, link and field shows a ring.
3. Turn motion off (see "Before you start") and click through the pages: things appear without sliding or drawing.
4. Look at "· unpublished edits" on a published painting you've edited but not republished, and the reveal shape's
   name in the editor. Both are a deeper rose than before, on purpose, so they are easier to read.

### What I could not check

- **A real phone.** Please open the artist space on your phone once.
- **A real screen reader.** The automated check passed, but listening with Windows Narrator (Ctrl+Win+Enter) for
  a minute on Enquiries would confirm "Enquiries, 1 unread" sounds right.

## Questions waiting for you

1. Room Studio: should the walkthrough stay full screen, or would a small live preview beside the plan be better?
2. Room Studio: keep the Wide and Intimate ateliers, or will Amal only use the Crescent Gallery?
3. Font pairs: still with Codex, or should I take them when the back end starts?

## Second round, after your go-ahead to merge

The three branches above are merged into main and pushed. Not deployed.

Then I started the Room Studio rework with the two steps that don't depend on your questions. Two new branches,
stacked. **Both are now merged into main and pushed (not deployed)**, after 54 + 22 browser checks once the dev server was back:

| # | Branch | What it adds |
|---|---|---|
| 4 | `room-studio-stations` | The crescent drawing shows the three wall positions, numbered, each with its painting's thumbnail or an empty dashed frame. Tapping one brings its choice into view and opens it; choosing in the list rings its station. |
| 5 | `room-studio-states` | A line under the heading: "Unsaved changes", "Draft saved · visitors don’t see it yet" or "Visitors see this room". Leaving with unsaved changes asks first. Save draft and Publish room show the turning ring and the drawn check. |

**Important: I couldn't see these two in the running app.** The computer ran low on memory overnight and the cleanup
broke the local dev server: it stays up but answers every page with an error. Restarting it needed your OK, so I
didn't. Both branches pass all 236 unit tests, lint, typecheck and the file-length rule, and I drew the station
positions against the real drawing in a headless browser. Still, please look before merging.

Steps 2 (a picture picker in place of the drop-down menus) and 4 (publish with a summary of changes) are not started.
I stopped there rather than pile more unchecked screens on top.

### How to test the Room Studio branches

```powershell
# Stop the broken dev server first: close its terminal, or end the Node processes for Birthday-Gallery.
git checkout room-studio-states
npm run dev
```

Open http://127.0.0.1:3000/en/admin/studio, with Floor plan set to **Crescent Gallery**:

1. The drawing shows three small framed squares on the curved band, numbered 1 to 3 from the entrance side. Positions
   with a painting show its thumbnail; an empty one shows a dashed frame.
2. Tap square 3. The page brings "Wall position 3" into view, the menu is focused, and square 3 gets a dark ring.
3. Choose a different painting for Wall position 1. Its thumbnail settles onto square 1. If that painting was already
   on another wall, the two trade places on the drawing too.
4. Under the heading, the line reads **Unsaved changes** with a rose dot.
5. Click **Your collection** in the menu. "Leave without saving?" appears. Press **Keep editing**.
6. Press **Save draft**. The ring turns, a check draws itself, and the line reads **Draft saved · visitors don’t see
   it yet**.
7. Press **Publish room**. The line reads **Visitors see this room**.
8. Repeat in Arabic at `/ar/admin/studio` and at phone size (390 × 664). The numbers are Arabic digits, and the
   squares stay on the band.

Note: Save and Publish here change your local database only.
