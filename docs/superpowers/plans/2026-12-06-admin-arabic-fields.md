# Arabic Content Fields Implementation Plan (Phase 4)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the artist write each painting's title, medium, story and image description, and the exhibition title and statement, in Arabic as well as English, so Arabic pages and Arabic search results show her own words. The artist space gets a language switch, and the "Artist login" link reads in Arabic.

**Architecture:** One small `ArabicField` component (right-to-left, `lang="ar"`, optional) is placed next to each English field in the existing two-column `field-pair` rows of the artwork editor and the gallery settings form. The API, database, shared types and drafts already carry every Arabic field and save them; only the inputs are missing. Visitor pages and metadata already prefer the Arabic field and fall back to English (`pick()`).

**Tech Stack:** React 19, Next.js 16.4, i18next (visitor link), Playwright with route fixtures.

Parent plan: [2026-12-05-i18n-seo.md](2026-12-05-i18n-seo.md), Phase 4. Builds on `i18n-visitor-strings` (Phase 3), which must merge first.

---

## Decisions

1. **Arabic fields are optional.** An empty Arabic field means Arabic pages show the English text, as they do today. One line of help text in the editor says so.
2. **Placement follows Codex's layout.** Each English field already sits in a two-column `field-pair` whose Arabic label reads "… · إنجليزي" (… · English). The Arabic twin fills the second column on desktop and stacks under it on phones (the existing phone rule makes `field-pair` one column, except the price and currency row).
3. **Admin interface text stays as inline `t(english, arabic)` pairs.** It is addressed to Amal, so its feminine Arabic is correct. Moving about 130 admin pairs into JSON is deferred to the admin dashboard redesign, which will rewrite those screens anyway. Only two English-only leftovers on the settings form are paired here: the save error fallback and the email placeholder.
4. **Room Studio is not touched** (rework planned).
5. **The admin language switch** sits at the bottom of the sidebar and is hidden while an artwork is open in the editor, so switching cannot discard unsaved changes.
6. **The floating artist link is visitor-facing**, so its words go into `visitor.json` (`nav.artistLogin`, `nav.artistCms`, `nav.artistAccess`) and `artist-entry.tsx` joins the inline-string guard.

## Files

| File | Status | Change |
| --- | --- | --- |
| `apps/web/src/components/admin/arabic-field.tsx` | Create | The Arabic twin input |
| `apps/web/src/components/admin/artwork-editor-fields.tsx` | Modify | Arabic title, medium, story, image description; help line |
| `apps/web/src/components/admin/gallery-settings-form.tsx` | Modify | Arabic exhibition title and statement; two leftovers |
| `apps/web/src/components/admin/dashboard-sidebar.tsx` | Modify | Language switch |
| `apps/web/src/components/artist-entry.tsx` | Modify | Translated link |
| `apps/web/src/i18n/locales/{en,ar}/visitor.json` | Modify | Three `nav` keys |
| `tests/visitor-strings.test.ts` | Modify | Guards `artist-entry.tsx` |
| `scripts/verify-admin-arabic.mjs` | Create | Fixture-backed browser check: Arabic fields save, switch, link |

---

### Task 1: The Arabic field

**Files:** Create `apps/web/src/components/admin/arabic-field.tsx`

- [x] **Step 1: Branch**

```bash
git switch i18n-admin
```

(Created from `i18n-visitor-strings` with this plan as its first commit.)

- [x] **Step 2: Component**

```tsx
'use client';
import type { ChangeEvent } from 'react';

/** Arabic twin of an English field: right-to-left, optional; Arabic pages fall back to English when empty. */
export function ArabicField({ label, value, onChange, maxLength, multiline = false }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  multiline?: boolean;
}) {
  const field = {
    dir: 'rtl' as const,
    lang: 'ar',
    maxLength,
    value,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
  };
  return (
    <label className="arabic-field">
      {label}
      {multiline ? <textarea aria-label={label} {...field} /> : <input {...field} />}
    </label>
  );
}
```

- [x] **Step 3: Checks and commit**

Run: `npm run typecheck && npm run lint`

```bash
git add apps/web/src/components/admin/arabic-field.tsx
git commit -m "Add an Arabic twin field for the artist's editor"
```

---

### Task 2: Arabic fields in the artwork editor

**Files:** Modify `apps/web/src/components/admin/artwork-editor-fields.tsx`

- [x] **Step 1: Edits**

Add `import { ArabicField } from './arabic-field';`.

In the title `field-pair`, after the English `</label>`:

```tsx
        <ArabicField label={t('Title · Arabic', 'العنوان · عربي')} value={draft.titleAr} onChange={(v) => change('titleAr', v)} maxLength={160} />
```

In the medium `field-pair`, after the English `</label>`:

```tsx
        <ArabicField label={t('Medium · Arabic', 'الخامة · عربي')} value={draft.mediumAr} onChange={(v) => change('mediumAr', v)} maxLength={200} />
```

After the English story `</label>` (the one wrapping the `description` textarea):

```tsx
      <ArabicField multiline label={t('The story · Arabic', 'الحكاية · عربي')} value={draft.descriptionAr} onChange={(v) => change('descriptionAr', v)} maxLength={6000} />
```

In the image description `field-pair`, after the English `</label>`:

```tsx
        <ArabicField label={t('Image description · Arabic', 'وصف الصورة · عربي')} value={draft.altAr} onChange={(v) => change('altAr', v)} maxLength={400} />
```

After the existing screen-reader hint paragraph (`'Describe what is visible for visitors using screen readers.'`), add:

```tsx
      <p className="fine-print">
        {t('Arabic fields are optional. Arabic pages show the English text when one is empty.', 'الحقول العربية اختيارية، وتظهر النسخة الإنجليزية في الصفحات العربية عند تركها فارغة.')}
      </p>
```

It goes there, not at the top, so the price and currency row stays `.editor-fields .field-pair:nth-child(2)`, which the phone stylesheet keeps side by side. No CSS changes.

- [x] **Step 2: Checks and commit**

Run: `npm run typecheck && npm run lint` (file stays within 150 lines)

```bash
git add apps/web/src/components/admin/artwork-editor-fields.tsx
git commit -m "Let the artist write each painting's text in Arabic"
```

---

### Task 3: Arabic exhibition text in the settings form

**Files:** Modify `apps/web/src/components/admin/gallery-settings-form.tsx`

- [x] **Step 1: Edits**

Add `import { ArabicField } from './arabic-field';`.

In the exhibition title `field-pair`, after the English `</label>`:

```tsx
              <ArabicField label={t('Exhibition title · Arabic', 'اسم المعرض · عربي')} value={form.titleAr} onChange={(v) => setForm({ ...form, titleAr: v })} maxLength={200} />
```

After the English artist statement `</label>`:

```tsx
            <ArabicField multiline label={t('Artist statement · Arabic', 'نبذة الفنانة · عربي')} value={form.statementAr} onChange={(v) => setForm({ ...form, statementAr: v })} maxLength={3000} />
```

Leftovers:

- `setError(err instanceof Error ? err.message : 'Please try again.');` → `setError(err instanceof Error ? err.message : t('Please try again.', 'حاولي مرة أخرى.'));`
- `placeholder="Your preferred enquiry email"` → `placeholder={t('Your preferred enquiry email', 'بريدكِ المفضّل للاستفسارات')}`

- [x] **Step 2: Checks and commit**

Run: `npm run typecheck && npm run lint`

```bash
git add apps/web/src/components/admin/gallery-settings-form.tsx
git commit -m "Let the artist write the exhibition title and statement in Arabic"
```

---

### Task 4: Switch in the artist space, translated artist link

**Files:** Modify `components/admin/dashboard-sidebar.tsx`, `components/artist-entry.tsx`, `i18n/locales/{en,ar}/visitor.json`, `tests/visitor-strings.test.ts`

- [x] **Step 1: Failing guard**

Add `'components/artist-entry.tsx',` to the `files` list in `tests/visitor-strings.test.ts`. It still passes (the file has no Arabic), so extend the guard: in the same test, add

```ts
  if (file === 'components/artist-entry.tsx') expect(source).not.toMatch(/'Artist (login|CMS|access)'|"Artist access"/);
```

Run: `npx vitest run tests/visitor-strings.test.ts`
Expected: FAIL on `artist-entry.tsx`.

- [x] **Step 2: Keys**

In `en/visitor.json` `nav`, add:

```json
    "artistLogin": "Artist login",
    "artistCms": "Artist CMS",
    "artistAccess": "Artist access"
```

In `ar/visitor.json` `nav`, add:

```json
    "artistLogin": "دخول الفنانة",
    "artistCms": "إدارة المعرض",
    "artistAccess": "مدخل الفنانة"
```

- [x] **Step 3: `artist-entry.tsx`**

Add `import { useTranslation } from 'react-i18next';` and `const { t } = useTranslation('visitor');` after the `useLanguage()` line. Replace `aria-label="Artist access"` with `aria-label={t('nav.artistAccess')}` and `{canManage ? 'Artist CMS' : 'Artist login'}` with `{canManage ? t('nav.artistCms') : t('nav.artistLogin')}`.

- [x] **Step 4: Sidebar switch**

In `dashboard-sidebar.tsx`, add `import { LanguageSwitch } from '../language-switch';` and, as the first child of `<div className="sidebar-bottom">`:

```tsx
          {!editing && <LanguageSwitch />}
```

- [x] **Step 5: Checks and commit**

Run: `npx vitest run tests && npm run typecheck && npm run lint`
Expected: PASS.

```bash
git add apps/web/src/components/admin/dashboard-sidebar.tsx apps/web/src/components/artist-entry.tsx apps/web/src/i18n tests/visitor-strings.test.ts
git commit -m "Add the language switch to the artist space and translate the artist link"
```

---

### Task 5: Verify with fixtures

**Files:** Create `scripts/verify-admin-arabic.mjs`, modify root `package.json`

The check signs in to nothing and changes no data: every `/api/v1/admin/*` request is answered by a fixture, and saves are captured instead of sent.

- [x] **Step 1: Script**

```js
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
// Artist space with fixture data (no sign-in, no writes): Arabic fields save, switch, artist link.
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base + '/api/v1/gallery')).json();
const items = gallery.artworks.map((a, i) => ({ ...a, imageId: 'x' + i, status: 'PUBLISHED', revision: 1, hasUnpublishedChanges: false }));
const fixtures = {
  session: { name: 'Artist', email: 'artist@amal.test', twoFactorEnabled: true, role: 'artist' },
  settings: gallery.settings,
  artworks: { items, total: items.length },
  enquiries: { enquiries: [] },
  letter: { letter: '', letterAr: '', signature: '', revision: 1 },
  room: { roomRevision: 1, roomDraft: null, roomPrevious: null, roomLayout: null },
};
const saved = [];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const pass = (name) => console.log('PASS ' + name);
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  await page.route('**/api/v1/admin/**', (route) => {
    const request = route.request();
    const key = new URL(request.url()).pathname.split('/').pop();
    if (request.method() !== 'GET') {
      saved.push({ path: new URL(request.url()).pathname, body: request.postDataJSON() });
      return route.fulfill({ json: key === 'settings' ? fixtures.settings : items[0] });
    }
    return fixtures[key] ? route.fulfill({ json: fixtures[key] }) : route.fulfill({ status: 404, json: { message: 'fixture missing' } });
  });
  await page.goto(base + '/en/admin', { waitUntil: 'networkidle' });
  await page.waitForSelector('.admin-shell');
  assert.equal(await page.locator('.admin-sidebar a[hreflang="ar"]').getAttribute('href'), '/ar/admin');
  pass('Artist space offers Arabic');

  await page.locator('.admin-thumbnail').first().click();
  assert.equal(await page.locator('.admin-sidebar a[hreflang="ar"]').count(), 0);
  pass('Switch is hidden while a painting is open');
  const title = page.getByLabel('Title · Arabic');
  assert.equal(await title.getAttribute('dir'), 'rtl');
  await title.fill('وردة للاختبار');
  await page.getByLabel('The story · Arabic').fill('حكاية قصيرة.');
  await page.getByRole('button', { name: /Save draft/ }).click();
  await page.waitForTimeout(800);
  const art = saved.find((entry) => entry.path.includes('/artworks/'));
  assert.equal(art?.body.titleAr, 'وردة للاختبار');
  assert.equal(art?.body.descriptionAr, 'حكاية قصيرة.');
  pass('Arabic painting text is saved with the draft');

  await page.goto(base + '/en/admin', { waitUntil: 'networkidle' });
  await page.locator('.admin-sidebar nav button', { hasText: 'Gallery details' }).click();
  await page.getByLabel('Exhibition title · Arabic').fill('غرفة لأمل');
  await page.getByRole('button', { name: /Save gallery details/ }).click();
  await page.waitForTimeout(800);
  assert.equal(saved.find((entry) => entry.path.endsWith('/settings'))?.body.titleAr, 'غرفة لأمل');
  pass('Arabic exhibition title is saved');

  await page.goto(base + '/ar/catalog');
  await page.getByRole('navigation', { name: 'مدخل الفنانة' }).getByRole('link', { name: 'دخول الفنانة' }).waitFor();
  pass('Artist link reads in Arabic');
} finally {
  await browser.close();
}
```

Register `"verify:admin-arabic": "node scripts/verify-admin-arabic.mjs",` after `"verify:arabic"` in the root `package.json`. Commit both.

- [x] **Step 2: Run on a clean build**

As in Phase 3: throwaway worktree, `npm ci`, build, `next start` on 3005. Run `verify:admin-arabic`, `verify:arabic`, `verify:locale` and `verify:touch` against it.

- [x] **Step 3: Screenshots**

The editor and settings form at 1366 × 768 and 390 × 844, in `/en/admin` and `/ar/admin`, using the same fixtures. Check that each Arabic field sits beside its English twin on desktop, under it on phones, that the price and currency row stays side by side on phones, and that typed Arabic runs right to left.

- [x] **Step 4: Clean up** the server and worktree.

---

### Task 6: Record it

- [x] `docs/SETUP.md` "Checks": add `npm run verify:admin-arabic`.
- [x] `docs/HANDOFF.md`: add an `i18n-admin` row (Awaiting review, merges after `i18n-visitor-strings`); set suggested task 1 to Phase 5 (right-to-left review).
- [x] Final `npm run lint && npm run typecheck && npm test`, tick this plan, add execution notes, commit.

---

## Self-review

- **Coverage against Phase 4 in the parent plan:** Arabic title, alt, description and medium inputs (Task 2) and the statement (Task 3) are covered. Admin strings are covered only partly, by design (decision 3). Room Studio and Inbox are excluded by design (decision 4; Inbox has a single string).
- **Names:** `ArabicField` props are `label`, `value`, `onChange`, `maxLength` and `multiline`. Draft keys `titleAr`, `mediumAr`, `descriptionAr`, `altAr` and form keys `titleAr`, `statementAr` already exist and are already sent on save.
- **Risk avoided:** the help paragraph goes after the screen-reader hint so the phone rule `.editor-fields .field-pair:nth-child(2)` still targets price and currency.

## Phase 4 execution notes (6 December 2026)

- All tasks done on `i18n-admin` (branched from `i18n-visitor-strings`), one commit each. Lint, typecheck and 75 unit tests pass.
- Clean build in a throwaway worktree on port 3005: `verify:admin-arabic` (5 checks, fixtures only), `verify:arabic` (6), `verify:locale`, `verify:seo` pass. `verify:touch` passed 7/7; two later runs failed at the menu-preview step on both this build and the owner's unchanged build on port 3000 while the LinkedIn desktop app's web view held the CPU near 93%. At about 40% CPU it passed 7/7 again. Treat that step as timing-sensitive under load.
- Screenshots (fixtures) at 1366 × 768 and 390 × 844 in English and Arabic: Arabic twins sit beside the English fields on desktop and stack on phones; price and currency stay side by side on phones; no horizontal overflow.
- Seen and left for Phase 5: on `/ar/admin`, English text in the English fields inherits right-to-left, so a full stop shows at the wrong end (pre-existing). The sidebar pair for Enquiries has English in both languages (pre-existing Codex string).
- Added after the plan: the Enquiries tab, the inbox (`inbox.tsx`) and the sizes editor (`artwork-size-options.tsx`) had English-only labels; each is now an inline pair like the rest of the artist space.

## Arabic screen audit (input for Phase 5)

Every Arabic screen at 1440 × 900 and 390 × 844 (entrance, gallery, menu, inspection, catalog, artwork, enquiry, not found, and six artist-space screens with fixtures). No horizontal overflow anywhere, and no English interface text left (only names, emails and the artist's own English content). Open items:

1. **Arabic type size.** On the phone artwork page Arabic runs as small as 6–9 px (breadcrumb 6 px, eyebrow 8 px, sample note, previous/next and "view in 3D" links 9 px; catalog "Artist space" 9 px). The same sizes read larger in Latin. Needs an Arabic size step (for example `:lang(ar)` scale) chosen with the owner.
2. **Arrows.** Back links use `lucide-arrow-left` and next links `arrow-right` in Arabic; they should mirror (`[dir=rtl] .lucide-arrow-left, … { transform: scaleX(-1) }` or swap icons). The diagonal `arrow-up-right` "open" icons can stay.
3. **Mixed-direction values.** Dimensions and prices inside Arabic text scramble ("30 × 40 cm · $120" shows as "cm · $120 40 × 30" in the inbox). Wrap such values in `<bdi>` or `dir="ltr"` spans (inbox, artwork detail, catalog cards).
4. **English fields in Arabic pages.** In `/ar/admin`, English inputs and the artist's English text inherit right-to-left, so a final full stop jumps to the start. Give English inputs `dir="ltr"` (or `dir="auto"`).
5. **Numbers and dates.** Prices use Western digits and `money()` is called without the language in the inbox; dates follow the browser. Decide whether Arabic pages use Arabic-Indic digits.

