# Testing the dashboard

Batches 2, 3 and 4 and the separate pages are merged into main. The branch `dashboard-editor-pages` gives the
painting editor its own address; test it with "Painting addresses" below.

| Branch | What it adds | State |
|---|---|---|
| `dashboard-motion` | Batch 2: motion across the dashboard | Merged |
| `dashboard-editor-flow` | Batch 3: adding a painting, with the picture first | Merged |
| `dashboard-delights` | Batch 4: greeting, first-visit welcome, sign-in code | Merged |
| `dashboard-pages` | Each section is its own page | Merged |
| `dashboard-editor-pages` | Each painting, and a new one, has its own address | Awaiting review |

## Before you start

```powershell
git checkout dashboard-editor-pages
npm run infra:up
npm run dev
```

- Open the artist space at http://127.0.0.1:3000/en/admin (Arabic: `/ar/admin`).
- Sign in with `artist@amal.test` (also in ignored `.data/owner-access.txt`). Codes arrive in the test inbox at http://127.0.0.1:8025.
- This uses your local database only. Nothing reaches the live site. Signing in locally also marks today's note as delivered in that local database.
- To try the phone sizes: in Chrome press F12, then Ctrl+Shift+M, and set the size to 390 × 664, then 320 × 568.
- To try the version with motion turned off: in DevTools press Ctrl+Shift+P, type "Rendering", and set "Emulate CSS media feature prefers-reduced-motion" to "reduce".
- Do each part once in English and once in Arabic.

## Separate pages

Each section now has its own address. The menu, greeting and notices stay put while the page inside changes.

| Section | Address |
|---|---|
| Your collection | `/en/admin` |
| Enquiries | `/en/admin/inbox` |
| Gallery details | `/en/admin/settings` |
| Room Studio | `/en/admin/studio` |
| A note for you | `/en/admin/letter` |

1. Click each menu item. The address changes to the page's own, the highlight slides, and the page fades in.
   - The menu does not flash or reload, and you stay signed in.
   - The browser tab shows the page's name, such as "Enquiries".
2. Press the browser's **Back** and **Forward** buttons. They step between the pages you visited.
3. Reload any page, such as `/en/admin/settings`. It opens on that same page.
4. Type an old address, such as `http://127.0.0.1:3000/en/admin?tab=inbox`. It forwards to `/en/admin/inbox`.
5. On Enquiries, switch language. You land on the same page in the other language.
6. Open a painting, change its title, then click **Enquiries** in the menu.
   - You are asked before leaving. **Keep editing** keeps your change; **Discard and leave** opens Enquiries.
7. With a painting open and nothing changed, click **Your collection** in the menu. You return to the list.
8. On a phone size, the bottom tab bar works and looks the same as before.

## Painting addresses

| What is open | Address |
|---|---|
| A painting | `/en/admin/works/<its id>` |
| A new painting | `/en/admin/works/new` |
| The list, narrowed | `/en/admin?filter=DRAFT&q=rose` |

1. Open a painting. The address changes to its own, the picture still grows from its row, and the browser tab shows its title.
2. Press **Close editor**. You are back at the list, in the same place you left it.
   - Press the browser's **Forward**: the painting opens again. **Back** closes it.
3. Choose **Drafts** and type in the search box. The address shows both.
   - Open a painting and close it: the list is still narrowed.
   - Reload: still narrowed.
4. Copy a painting's address, open it in a new tab. That painting's editor opens directly.
5. Press **Add a work**. The address is `/admin/works/new`; reloading keeps you on a new painting.
6. Change a painting's title, then press the browser's **Back**. You are asked before losing the change.
   - **Keep editing** stays. **Close editor** and **Discard and leave** closes it, asking only once.
7. Save a painting. You return to the list and "Draft saved" stays on screen.
8. Visit `/en/admin/works/not-a-painting`. A calm "This painting could not be found" offers the way back.

## Batch 4: the greeting, the welcome and the sign-in code

Test this batch first, because the welcome and the sign-in code only show up on a first visit.

### Sign-in code
1. Sign out if you are signed in. Enter the email and press **Send sign-in code**.
   - The code field gets the focus by itself. The text says your space opens as soon as all six digits are in.
2. Type a wrong code, such as `000000`. Do not press the button.
   - It is checked by itself. A gentle error appears, and the wrong code is selected.
3. Type the real code from the test inbox. Do not press anything.
   - Your space opens by itself.
4. Optional: sign out, request a new code, and paste it with a space in the middle, such as `123 456`.
   - It still opens, because spaces are ignored.

### First-visit welcome
5. Right after your first sign-in in this browser, the studio settles for half a second, then a welcome card rises over a blurred page.
   - It has three short pages: **This is your studio**, **Add a painting**, **Make the room yours**.
   - The little bar under the text grows to show which page you are on. **Back** appears from page two.
   - The last button reads **Begin**. **Skip** and the Escape key close it at any time.
6. If today's note has not been opened yet, it waits until the welcome closes, then opens.
7. Reload the page. The welcome does not come back.
   - To see it again, add `?welcome` to the address: `http://127.0.0.1:3000/en/admin?welcome`.
   - Or, in the DevTools console, run `localStorage.removeItem('studio-welcome-seen')` and reload.
8. On a phone size, the card fits the screen in both languages.

### Greeting by the hour
9. The line at the top of the dashboard changes with the time of day:

| Hours | English | Arabic |
|---|---|---|
| 5:00 to 11:59 | Good morning, Amal. A fresh page is waiting. | صباح الخير يا أمل. صفحة جديدة بانتظاركِ. |
| 12:00 to 16:59 | Good afternoon, Amal. Make something lovely. | طاب نهاركِ يا أمل. أبدعي شيئاً جميلاً. |
| 17:00 to 21:59 | Good evening, Amal. A quiet hour to paint. | مساء الخير يا أمل. ساعة هادئة للرسم. |
| 22:00 to 4:59 | Still up, Amal? Be gentle with yourself tonight. | ما زلتِ مستيقظة يا أمل؟ ترفّقي بنفسكِ الليلة. |

   - You will see the line for your current hour. To check another one, change your computer's clock and reload.

## Batch 2: motion

### Moving between sections
1. Click each item in the side menu.
   - One highlight slides from item to item instead of jumping.
   - Each section fades up softly as it arrives.
2. On a phone size, the highlight on the bottom tab bar slides the same way.

### Reordering
3. In **Your collection**, use the up and down arrows on a painting.
   - The two paintings that trade places glide past each other. The others stay still.

### Opening and closing a painting
4. Press **Edit** on a painting.
   - Its small picture grows from the list into the editor's large frame.
5. Press **Close editor**. The picture shrinks back toward the list.

### Saving
6. In the editor, change a word and press **Save draft**.
   - The button shows a small turning ring, then a check that draws itself with "Saved". After a moment you are back in the list, and a notice appears.
7. In **Gallery details**, press **Save gallery details**.
   - The same ring, then the check. It returns to normal after about two seconds.

### Removing a painting
8. Press the bin icon on a painting.
   - The page behind blurs softly and the dialog rises into place.
9. Confirm.
   - The painting fades out before the list closes the gap. You get a notice saying it was removed.
   - Only remove a test painting, or add one first in batch 3.

### Bonus fix
10. Sign out. The sign-in card now has its frosted-glass blur in Chrome. Before, Chrome never blurred it.

### Motion turned off
11. Turn on "reduce" (see "Before you start") and repeat a few of the steps above.
    - Everything still works, but nothing slides, fades or grows.

## Batch 3: adding a painting

1. In **Your collection**, press **Add a work**.
   - The picture frame comes first, at the top beside the title and price.
   - The reveal settings ("The painting menu") come further down.
   - A save bar is visible at the bottom of the screen. Its note reads "Add the painting's image first, then you can save", and **Save draft** is greyed out.
2. Drag an image file from File Explorer onto the browser window. Do not let go yet.
   - A soft veil covers the editor, reading "Drop your painting to upload it". The frame lights up.
3. Let go anywhere on the page.
   - Your picture appears at once, faded, while it uploads.
   - The save bar's note reads "Your image is still uploading…".
   - The Save button does not say "Saving…" during the upload.
4. When the upload finishes, the picture becomes full strength.
   - The note now lists what is still needed: "Still needed: a title, a price, and an image description."
5. Fill them in one at a time. The list shrinks as you go.
   - At the end the note reads "Saves as a private draft. Visitors see it only after you publish."
6. Scroll all the way down. The save bar stays in view the whole time.
7. Press **Save draft**.
   - You see the check, then the list. The new painting fades in, and the notice sits above the bar instead of on top of it.
8. Try dropping something that isn't an image, such as a `.txt` file.
   - A kind error appears and nothing uploads. The browser does not leave the page to open the file.
9. Press **Edit** on an existing painting.
   - Here the reveal settings still come first, as before. The save bar is still in view at the bottom.
10. On a phone size, the save bar is one compact row just above the tab bar.
    - It holds the note and **Save draft**; **Close editor** at the top replaces Cancel.
    - The frame's text says "Choose a JPEG, PNG or WebP" and doesn't mention dropping, because phones can't drag files.

## What I checked myself

All of this was tested in Chrome at 1366 × 607, 390 × 664 and 320 × 568, in English and Arabic, with stand-in data. I never signed in to the real account and never loaded the private notes.

- Painting addresses: 168 of 168 checks pass, on the development server and on the production build.
- Separate pages: 120 of 120 checks pass (English and Arabic at 1366 × 607, 390 × 664 and 320 × 568).
- Batch 2: 22 of 22 checks pass.
- Batch 3: 42 of 42 checks pass.
- Batch 4: 46 of 46 checks pass.
- The earlier dashboard checks still pass (28 of 28, and 19 of 19).
- A final sweep of every section at 1366 and 320 wide, in both languages, found no sideways scrolling and nothing cut off.
- Lint, type checks, all 214 tests and the production build pass on every branch.

## Still to come

- The larger Room Studio rework is still parked until you decide on it.
- The back end starts only after you say the front end is done.
- Before Amal uses the site: approve the 30 notes, replace the placeholder for note 30, clear the note-delivery records, and set up her account.
