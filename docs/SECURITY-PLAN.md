# Security plan, phase 1

Written 11 December 2026.

## The decision this rests on

Only Amal signs in. The email code is her key to the dashboard: whoever wants in must hold her inbox. Visitors
never sign in or create accounts. The storefront is for looking, and people contact her outside the site through
WhatsApp, Instagram or email links. Every change to the gallery comes from the dashboard.

Having no visitor accounts makes the site safer: there are no visitor passwords to leak, no visitor data to protect and
nothing for a visitor to take over.

## What a visitor can do without signing in

| Action | Status |
|---|---|
| See published paintings, their images and the gallery details | Public by design |
| Ask the server to email a sign-in code to any address (the old visitor form) | Closed in step 1 |
| Add, edit, delete, publish, upload, edit Room Studio, read the letter or notes, see drafts | Blocked: every dashboard route checks Amal's session |

## How the artist sign-in is protected

- **Two checks on the email.** A code is sent only when the address matches `OWNER_EMAIL` on the server *and* the
  database account is enabled. Signing in with any other address fails, even if the database somehow held another
  account.
- **The same answer either way.** Every address gets "If this address is registered, a code is on its way". Nobody can
  guess addresses to learn which one is hers.
- **Codes are short-lived.** Six digits, five minutes, three tries, used once, stored scrambled rather than in plain
  text.
- **No new accounts, no passwords.** Sign-up and password sign-in are switched off.
- **Sessions end when unused.** A session lasts thirty days from the last visit, renewed at most once a day, and
  dashboard actions need a session proved by an email code. Signing out ends it at once.
- **Changes must come from the gallery's own site.** Another website cannot send a request using her signed-in
  browser.
- **Keep the sign-in email private.** Use a different public contact email from the one in `OWNER_EMAIL`, so nobody
  knows which inbox to target.

## Risks and fixes

| # | Risk | Fix | Step |
|---|---|---|---|
| 1 | The visitor code form let anyone make the server email a code to any address, which could get the sending address marked as spam and stop Amal's own codes arriving | Remove the form and the visitor routes. Add the `OWNER_EMAIL` check to the artist sign-in. | 1, done |
| 2 | The limit on changes counts by network address, which may lump every visitor together behind the host's proxy, and it resets on restart. Someone who knows her email can ask for codes from many addresses. | The website adds a shared secret (`API_PROXY_SECRET`) and the visitor's address to every request it passes on; the API refuses anything without the secret, so it cannot be reached around the site, and counts limits by the visitor's real address. Codes to her address, whoever asks: one a minute, five an hour, answered before a new code replaces her current one, and emailed in the background so the reply takes as long as for any other address. | 2, done |
| 3 | Images can be downloaded | Originals stay private; camera and location data is removed from every stored copy (checked with a tagged test image). The largest public copy is now 1800 px instead of 2400, at slightly lower quality: sharp on screen and in the zoom, too small for a full-size print. Applies to new uploads. A faint signature watermark on that copy waits on Amal's choice. | 3, done (watermark open) |
| 4 | Spam to her public contacts | Use a WhatsApp Business number. Her email leaves the API scrambled (in the page and in the public gallery data alike) and is put together only when a visitor hovers, focuses or taps a link to write to her; the copy button shows a label, not the address. | 4, done (WhatsApp Business is her choice) |
| 5 | Fake copies of her gallery | One official website, linked from her Instagram bio, with the site linking back. Link previews that show her real name and picture. | Outside the app |
| 6 | Bots overloading the site | Published images may now be kept by Vercel for a day and by browsers for an hour, so views stop reaching storage each time; the studio's own images are never kept. Bot protection is a switch in Vercel's Firewall (see DEPLOY-RENDER.md). Caching whole pages is left for later: they are small, and Amal's changes should show at once. | 4, done (bot switch on deploy) |

More, once the steps above are done:

- A "sign out everywhere" button, for a lost phone.
- Security headers on the web pages, setting rules for which scripts a page may run.
- Remove the visitor tables from the database in a later migration. The inbox page that read them was retired on 11 December 2026.

## Before the API goes live

The API runs on Render ([DEPLOY-RENDER.md](DEPLOY-RENDER.md)).

- Set `OWNER_EMAIL` to Amal's private sign-in address. The API refuses to start without it.
- Set the same `API_PROXY_SECRET` on Render and Vercel. The deployed API refuses to start without it, and the site
  loads nothing if the two differ.
- The reply for her address still takes slightly longer than for others (the code is stored first). Keeping the
  sign-in address private makes this minor.
