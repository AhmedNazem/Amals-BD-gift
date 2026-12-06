# Right-to-Left Review Implementation Plan (Phase 5)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the five right-to-left problems the Arabic screen audit found (see the audit in [2026-12-06-admin-arabic-fields.md](2026-12-06-admin-arabic-fields.md)), without changing a single English screen.

**Architecture:** One new stylesheet, `arabic-direction.css`, imported last, holds every Arabic-only layout rule, keyed on `:lang(ar)` and `[dir='rtl']` as the existing Arabic rules are. Mixed-direction values are isolated with `<bdi>`, as `artwork-detail.tsx` already does for one of them. Prices pass the page language to the existing `money()` helper everywhere.

**Tech Stack:** CSS, React 19, Playwright.

Parent plan: [2026-12-05-i18n-seo.md](2026-12-05-i18n-seo.md), Phase 5.

---

## Decisions

1. **English stays pixel-identical.** Codex's English type is deliberately tiny and letter-spaced (6–11 px). Arabic gets its own sizes because Arabic letters read smaller at the same pixel size, and letter-spacing breaks the joins between them. Floor: 12 px, letter-spacing 0, for Arabic text only.
2. **Visitor screens only for the type floor.** The artist space already has its own type scale (`admin-type.css`), at 12 px or more; the new rules exclude it so they can never shrink it.
3. **Arrows mirror.** Left and right arrows (back, previous, next, open) flip in right-to-left pages. Diagonal "open" arrows and the 3D wall buttons (↗ ↙ point at places in the room) stay as they are.
4. **Digits follow the existing helper.** `money()` already formats Arabic prices as `ar-IQ` (Arabic-Indic digits, ١٢٠ US$), but the artwork page and the inbox do not pass the language, so they show 120. Pass it everywhere. Switching all Arabic prices to Western digits later is one change in `money()` (`ar-IQ-u-nu-latn`).
5. **Dimensions stay as the artist typed them**, isolated with `<bdi>` so "30 × 40 cm" keeps its order inside Arabic text.
6. **English fields in the Arabic artist space** take their direction from their text (`unicode-bidi: plaintext`), so a full stop stays at the end. Arabic twin fields already set `dir="rtl"`.

## Files

| File | Status | Change |
| --- | --- | --- |
| `scripts/verify-rtl.mjs` | Create | Browser check for all five items, plus "English unchanged" |
| `package.json` | Modify | `verify:rtl` script |
| `apps/web/src/app/styles/globals/arabic-direction.css` | Create | Arabic type floor, mirrored arrows, plaintext fields |
| `apps/web/src/app/globals.css` | Modify | Import it last |
| `apps/web/src/components/artwork-detail.tsx` | Modify | `<bdi>` on the caption dimensions |
| `apps/web/src/components/artwork-inspection.tsx` | Modify | `<bdi>` on the dimensions |
| `apps/web/src/components/customer-enquiry.tsx` | Modify | `money(…, lang)`, `<bdi>` on the price |
| `apps/web/src/components/admin/inbox.tsx` | Modify | `money(…, lang)`, `<bdi>` on size and price |

---

### Task 1: The check (fails first)

- [ ] Create `scripts/verify-rtl.mjs` (as committed) and add `"verify:rtl": "node scripts/verify-rtl.mjs",` after `"verify:admin-arabic"` in the root `package.json`.
- [ ] Run it against a clean build of `main`. Expected: FAIL at the first step, listing the small and letter-spaced Arabic elements.
- [ ] Commit: "Check the Arabic pages read right to left".

### Task 2: Arabic type floor

- [ ] Create `arabic-direction.css` with the type rules, scoped to visitor screens with `:not(:is(.admin-shell, .admin-auth-page) *)`, listing each element the check reports. Import it after `admin-type.css` in `globals.css`.
- [ ] Re-run the check until step 1 passes on phone and desktop. Screenshot the Arabic artwork page and catalog on both.
- [ ] Commit: "Give Arabic visitor text a legible size without letter-spacing".

### Task 3: Mirrored arrows

- [ ] Add to `arabic-direction.css`:

```css
[dir='rtl'] :is(.lucide-arrow-left, .lucide-arrow-right) {
  transform: scaleX(-1);
}
```

- [ ] Check step 2 passes. Commit: "Point the back and next arrows the Arabic way".

### Task 4: Isolated values and one digit style

- [ ] `artwork-detail.tsx`: `<span>{art.dimensions}</span>` → `<span><bdi>{art.dimensions}</bdi></span>` in `.art-caption`.
- [ ] `artwork-inspection.tsx`: wrap `{art.dimensions}` in `<bdi>`.
- [ ] `customer-enquiry.tsx`: `money(selected.price,art.currency)` → `<bdi>{money(selected.price,art.currency,lang)}</bdi>` (take `lang` from `useLanguage()`).
- [ ] `inbox.tsx`: `{v.dimensions} · {money(v.price,v.currency)}` → `<bdi>{v.dimensions}</bdi> · <bdi>{money(v.price,v.currency,lang)}</bdi>`.
- [ ] Check steps 3 and the inbox step pass. Commit: "Keep sizes and prices readable inside Arabic text".

### Task 5: English fields follow their text

- [ ] Add to `arabic-direction.css`:

```css
[dir='rtl'] :is(.admin-shell, .admin-auth-page) :is(input, textarea):not([dir]) {
  unicode-bidi: plaintext;
}
```

- [ ] Check the admin field step passes. Screenshot the Arabic editor and settings. Commit: "Let English fields in the Arabic artist space keep their own direction".

### Task 6: Regressions and record

- [ ] On the clean build: `verify:rtl`, `verify:arabic`, `verify:admin-arabic`, `verify:locale`, `verify:seo`, `verify:touch`.
- [ ] English screenshots of the artwork page and catalog compared with `main` (pixel-identical).
- [ ] `docs/SETUP.md`: add `npm run verify:rtl` to the checks. `docs/HANDOFF.md`: mark `i18n-visitor-strings` and `i18n-admin` merged and pushed, add an `i18n-rtl` row, and set the next suggested task.
- [ ] Tick this plan, add execution notes, commit.
