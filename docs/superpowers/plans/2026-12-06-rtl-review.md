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

- [x] Create `scripts/verify-rtl.mjs` (as committed) and add `"verify:rtl": "node scripts/verify-rtl.mjs",` after `"verify:admin-arabic"` in the root `package.json`.
- [x] Run it against a clean build of `main`. Expected: FAIL at the first step, listing the small and letter-spaced Arabic elements.
- [x] Commit: "Check the Arabic pages read right to left".

### Task 2: Arabic type floor

- [x] Create `arabic-direction.css` with the type rules, scoped to visitor screens with `:not(:is(.admin-shell, .admin-auth-page) *)`, listing each element the check reports. Import it after `admin-type.css` in `globals.css`.
- [x] Re-run the check until step 1 passes on phone and desktop. Screenshot the Arabic artwork page and catalog on both.
- [x] Commit: "Give Arabic visitor text a legible size without letter-spacing".

### Task 3: Mirrored arrows

- [x] Add to `arabic-direction.css`:

```css
[dir='rtl'] :is(.lucide-arrow-left, .lucide-arrow-right) {
  transform: scaleX(-1);
}
```

- [x] Check step 2 passes. Commit: "Point the back and next arrows the Arabic way".

### Task 4: Isolated values and one digit style

- [x] `artwork-detail.tsx`: `<span>{art.dimensions}</span>` → `<span><bdi>{art.dimensions}</bdi></span>` in `.art-caption`.
- [x] `artwork-inspection.tsx`: wrap `{art.dimensions}` in `<bdi>`.
- [x] `customer-enquiry.tsx`: `money(selected.price,art.currency)` → `<bdi>{money(selected.price,art.currency,lang)}</bdi>` (take `lang` from `useLanguage()`).
- [x] `inbox.tsx`: `{v.dimensions} · {money(v.price,v.currency)}` → `<bdi>{v.dimensions}</bdi> · <bdi>{money(v.price,v.currency,lang)}</bdi>`.
- [x] Check steps 3 and the inbox step pass. Commit: "Keep sizes and prices readable inside Arabic text".

### Task 5: English fields follow their text

- [x] Add to `arabic-direction.css`:

```css
[dir='rtl'] :is(.admin-shell, .admin-auth-page) :is(input, textarea):not([dir]) {
  unicode-bidi: plaintext;
}
```

- [x] Check the admin field step passes. Screenshot the Arabic editor and settings. Commit: "Let English fields in the Arabic artist space keep their own direction".

### Task 6: Regressions and record

- [x] On the clean build: `verify:rtl`, `verify:arabic`, `verify:admin-arabic`, `verify:locale`, `verify:seo`, `verify:touch`.
- [x] English screenshots of the artwork page and catalog compared with `main` (pixel-identical).
- [x] `docs/SETUP.md`: add `npm run verify:rtl` to the checks. `docs/HANDOFF.md`: mark `i18n-visitor-strings` and `i18n-admin` merged and pushed, add an `i18n-rtl` row, and set the next suggested task.
- [x] Tick this plan, add execution notes, commit.

## Execution notes (6 December 2026)

- Done on `i18n-rtl`, branched from `main` after Phases 3 and 4 were merged and pushed. Lint, typecheck and 78 unit tests pass.
- `verify:rtl` failed on `main` first (Arabic text at 6–11 px), then passed 10/10. A scan of the 3D screens (entrance, menu, inspection) also found no Arabic text under 12 px or letter-spaced.
- Found while checking, and fixed: (1) the Arabic language switch on English pages carries `lang="ar"`, so the first version of the type rule shrank it from 20 px to 13 px; the rule now skips `.language-switch`, and `verify:rtl` checks the switch size on English pages. (2) A `<bdi>` around the 7 px letter-spaced caption changed how the English caption was drawn (same box, different pixels); the caption span uses `dir="auto"` instead. (3) In Arabic, `money()` output "١٤٥ US$" rendered as "$US ١٤٥"; Latin currency symbols are now wrapped in invisible isolation marks so they stay whole.
- English check: full-page screenshots of the catalog, an artwork page and the 404 page at 1440 × 900 and 390 × 844, before and after: 0 pixels differ.
- Also on the final build: `verify:arabic` 6/6, `verify:admin-arabic` 5/5, `verify:locale`, `verify:seo`. `verify:touch` 7/7 on the build before the currency fix (which only changes Arabic prices). It fails at the menu preview step only while the machine is under heavy load, on the old build as well.

