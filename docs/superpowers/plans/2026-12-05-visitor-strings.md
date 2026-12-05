# Visitor Strings and Language Switch Implementation Plan (Phase 3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every screen a visitor sees reads fully in Arabic on `/ar` and unchanged in English on `/en`, with a visible language switch, a remembered choice, and a first visit that follows the browser's language.

**Architecture:** Visitor words move out of the components into `i18n/locales/{en,ar}/visitor.json`, read with react-i18next's `useTranslation('visitor')` on the client and a typed `getTranslation(locale, 'visitor')` on the server. A module augmentation makes every key a compile-time check. The proxy remembers the language from the URL in the `NEXT_LOCALE` cookie and, on a first visit, picks the language from `Accept-Language`. The switch is a plain link to the same page in the other language.

**Tech Stack:** i18next 27, react-i18next 18, Next.js 16.4 proxy, Vitest, Playwright.

Parent plan: [2026-12-05-i18n-seo.md](2026-12-05-i18n-seo.md), Phase 3.

---

## Decisions

1. **English stays byte-identical.** Every English string keeps its exact current wording, so the existing browser checks, which find controls by English name (`Close painting`, `Menu`, `View painting`), keep working. The only English changes are labels that were hard-coded in both languages at once: `Collection / الأعمال` becomes `Collection`, `Try again / حاولي مجدداً` becomes `Try again`, `AMAL / أمل` becomes `AMAL`.
2. **Neutral Arabic.** Visitors are addressed with verbal nouns ("البحث عن لوحة…", "الاستفسار عن هذا العمل") or the polite passive ("يُرجى…"), never a feminine or masculine imperative. A unit test bans the old feminine forms from `visitor.json`. The owner reviews the wording.
3. **Typed keys.** `i18n/i18next.d.ts` declares the resources to i18next, so a missing or misspelled key fails `npm run typecheck`. The parity test already requires the same keys in both languages.
4. **The switch is a link,** labelled in its own language ("العربية" on English pages, "English" on Arabic pages), with `hrefLang` and `lang`. It points at the same page and query in the other language and does a full page load, because `<html lang dir>` changes. It appears in the catalog header, the artwork page header (where `<LanguageSwitch />` already renders nothing) and the 3D menu footer.
5. **Remembering needs no JavaScript.** When a page under `/en` or `/ar` is requested and the `NEXT_LOCALE` cookie differs, the proxy sets it (one year, `SameSite=Lax`, path `/`). It holds only the language.
6. **First visit follows the browser.** An unprefixed URL redirects by cookie first, then the best `Accept-Language` match by q-value, then English. The redirect carries `Vary: Cookie, Accept-Language`. Crawlers usually send no Arabic preference and land on English, which is also `x-default`.
7. **Arabic content fallbacks.** Wherever a visitor sees an exhibition or artwork field, Arabic pages use the Arabic field and fall back to English when it is empty (`pick()`, moved from `lib/seo.ts` to `lib/locale.ts`). Today the catalog heading, the 3D accessible list and the artwork dialog label show blank text when the Arabic field is empty.
8. **Out of scope.**
   - **Phase 4:** the artist space and `artist-entry.tsx`.
   - **Phase 5:**
     - the wall plaque drawn on a canvas in the entrance room, which needs right-to-left canvas layout
     - number and price formatting
     - arrow direction
     - general right-to-left layout
   - **Not translated here:** error messages that come from the API, which stay in English; this is listed in the report.

## Files

| File | Status | Change |
| --- | --- | --- |
| `apps/web/src/lib/locale.ts` | Modify | `negotiateLocale`, `preferredLocale(remembered, acceptLanguage?)`, `pick` |
| `apps/web/src/lib/seo.ts` | Modify | Re-exports `pick` from `./locale` |
| `apps/web/src/proxy.ts` | Modify | Detects from `Accept-Language`, remembers in the cookie |
| `apps/web/src/i18n/locales/{en,ar}/visitor.json` | Create | All visitor words |
| `apps/web/src/i18n/resources.ts`, `server.ts` | Modify | `visitor` namespace; typed `getTranslation` |
| `apps/web/src/i18n/i18next.d.ts` | Create | Typed keys |
| `apps/web/src/components/language-switch.tsx` | Replace | The switch |
| `components/catalog.tsx`, `catalog-heading.tsx`, `catalog-footer.tsx` | Modify | Keys, switch, fallbacks |
| `components/artwork-detail.tsx`, `artwork-enquiry.tsx`, `artwork-inspection.tsx`, `customer-enquiry.tsx` | Modify | Keys, localized share link, inspection content in Arabic |
| `components/gallery/experience.tsx`, `gallery-fallback.tsx`, `gallery-entrance-cover.tsx`, `ink-menu.tsx`, `ink-preview.tsx`, `painting-prompt.tsx`, `scene.tsx`, `world-display.tsx`, `gallery-overlays.tsx` | Modify | Keys, switch in the menu, fallbacks |
| `app/[lang]/page.tsx`, `catalog/page.tsx`, `gallery/[slug]/page.tsx`, `error.tsx`, `not-found.tsx` | Modify | Keys |
| `tests/locale.test.ts`, `tests/i18n-resources.test.ts` | Modify | Negotiation, `pick`, banned forms |
| `tests/visitor-strings.test.ts` | Create | No Arabic or inline pairs left in visitor source |
| `scripts/verify-locale.mjs` | Modify | Detection, cookie, `Vary` |
| `scripts/verify-arabic.mjs` | Create | Browser check of the Arabic screens and the switch |

Every component that needs keys adds `import { useTranslation } from 'react-i18next';` and `const { t } = useTranslation('visitor');`. Where a component also used the legacy `t` from `useLanguage()`, that `t` is dropped from the destructuring.

---

### Task 1: Language negotiation and `pick`

**Files:** Modify `apps/web/src/lib/locale.ts`, `apps/web/src/lib/seo.ts`, `tests/locale.test.ts`

- [x] **Step 1: Branch**

```bash
git switch i18n-visitor-strings
```

(Created from `main` with this plan as its first commit.)

- [x] **Step 2: Write the failing tests**

In `tests/locale.test.ts`, add `negotiateLocale` and `pick` to the import list, then replace the `preferredLocale` block at the end with:

```ts
describe('negotiateLocale', () => {
  it('picks the supported language with the highest weight', () => {
    expect(negotiateLocale('ar-IQ,ar;q=0.9,en-US;q=0.8,en;q=0.7')).toBe('ar');
    expect(negotiateLocale('en-US,en;q=0.9,ar;q=0.8')).toBe('en');
    expect(negotiateLocale('fr-FR,fr;q=0.9,ar;q=0.5')).toBe('ar');
    expect(negotiateLocale('EN-gb')).toBe('en');
  });
  it('keeps the first of equal weights', () => {
    expect(negotiateLocale('en,ar')).toBe('en');
    expect(negotiateLocale('ar,en')).toBe('ar');
  });
  it('returns null when nothing supported is wanted', () => {
    expect(negotiateLocale('fr-FR,de')).toBeNull();
    expect(negotiateLocale('*')).toBeNull();
    expect(negotiateLocale('ar;q=0')).toBeNull();
    expect(negotiateLocale('')).toBeNull();
    expect(negotiateLocale(null)).toBeNull();
  });
});

describe('preferredLocale', () => {
  it('uses a valid remembered locale first', () => {
    expect(preferredLocale('ar')).toBe('ar');
    expect(preferredLocale('en', 'ar')).toBe('en');
  });
  it('then the browser language, then English', () => {
    expect(preferredLocale(undefined, 'ar-EG,ar;q=0.9')).toBe('ar');
    expect(preferredLocale('fr', 'de')).toBe('en');
    expect(preferredLocale(undefined)).toBe('en');
  });
});

describe('pick', () => {
  it('uses Arabic text when present, English otherwise', () => {
    expect(pick('ar', 'Rose', 'وردة')).toBe('وردة');
    expect(pick('ar', 'Rose', '  ')).toBe('Rose');
    expect(pick('ar', 'Rose', undefined)).toBe('Rose');
    expect(pick('en', 'Rose', 'وردة')).toBe('Rose');
  });
});
```

- [x] **Step 3: Run and watch it fail**

Run: `npx vitest run tests/locale.test.ts`
Expected: FAIL, `negotiateLocale` and `pick` are not exported.

- [x] **Step 4: Implement**

In `apps/web/src/lib/locale.ts`, replace `preferredLocale` with:

```ts
/** Best supported language in an Accept-Language header, or null when none is wanted. */
export function negotiateLocale(header: string | null | undefined): Locale | null {
  let best: { locale: Locale; weight: number } | null = null;
  for (const part of (header ?? '').split(',')) {
    const [tag = '', ...params] = part.split(';').map((piece) => piece.trim());
    const base = tag.toLowerCase().split('-')[0];
    if (!isLocale(base)) continue;
    const q = params.find((param) => param.startsWith('q='));
    const weight = q ? Number(q.slice(2)) : 1;
    if (weight > 0 && (!best || weight > best.weight)) best = { locale: base, weight };
  }
  return best?.locale ?? null;
}

/** Remembered choice first, then the browser's language, then English. */
export function preferredLocale(remembered: string | null | undefined, acceptLanguage?: string | null): Locale {
  if (isLocale(remembered)) return remembered;
  return negotiateLocale(acceptLanguage) ?? defaultLocale;
}

/** Arabic text when this is the Arabic page and a translation exists; English otherwise. */
export function pick(locale: Locale, english: string, arabic: string | null | undefined): string {
  return locale === 'ar' && arabic?.trim() ? arabic : english;
}
```

In `apps/web/src/lib/seo.ts`, delete the `pick` function and its comment, change the locale import to `import { localePath, locales, pick, type Locale } from './locale';`, and add after the imports:

```ts
export { pick };
```

- [x] **Step 5: Run and watch it pass**

Run: `npx vitest run tests/locale.test.ts tests/seo.test.ts tests/structured-data.test.ts && npm run typecheck`
Expected: PASS, no type errors.

- [x] **Step 6: Commit**

```bash
git add apps/web/src/lib/locale.ts apps/web/src/lib/seo.ts tests/locale.test.ts
git commit -m "Negotiate the visitor's language from the browser"
```

---

### Task 2: The proxy remembers and detects

**Files:** Modify `apps/web/src/proxy.ts`, `scripts/verify-locale.mjs`

- [x] **Step 1: Proxy**

Replace the body of `proxy()` after the origin guard with:

```ts
  const { pathname } = request.nextUrl;
  const remembered = request.cookies.get(localeCookie)?.value;
  let response = NextResponse.next();
  if (needsLocale(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = localePath(preferredLocale(remembered, request.headers.get('accept-language')), pathname);
    response = NextResponse.redirect(url, 307);
    response.headers.set('Vary', 'Cookie, Accept-Language');
  } else {
    const { locale } = splitLocale(pathname);
    if (locale && locale !== remembered)
      response.cookies.set(localeCookie, locale, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
  }
  const robots = robotsHeader(pathname);
  if (robots) response.headers.set('X-Robots-Tag', robots);
  return response;
```

Add `splitLocale` to the `@/lib/locale` import.

- [x] **Step 2: Extend the routing check**

In `scripts/verify-locale.mjs`, after `await expectRedirect('/fr/catalog', '/en/fr/catalog');` add:

```js
await expectRedirect('/', '/ar', { 'accept-language': 'ar-IQ,ar;q=0.9,en;q=0.8' });
await expectRedirect('/catalog', '/en/catalog', { 'accept-language': 'fr-FR,fr;q=0.9' });
await expectRedirect('/', '/en', { 'accept-language': 'ar', cookie: 'NEXT_LOCALE=en' });
const detected = await get('/', { 'accept-language': 'ar' });
assert.match(detected.headers.get('vary') ?? '', /Accept-Language/i, 'redirect varies by language');
const remembered = await get('/ar/catalog');
assert.match(remembered.headers.get('set-cookie') ?? '', /NEXT_LOCALE=ar/, 'Arabic page remembers Arabic');
const unchanged = await get('/en/catalog', { cookie: 'NEXT_LOCALE=en' });
assert.equal(unchanged.headers.get('set-cookie'), null, 'no cookie when the language is already remembered');
```

- [x] **Step 3: Checks and commit**

Run: `npm run typecheck && npm run lint`
Expected: pass. (The routing script runs against a build in Task 9.)

```bash
git add apps/web/src/proxy.ts scripts/verify-locale.mjs
git commit -m "Remember the visitor's language and follow the browser on first visit"
```

---

### Task 3: Visitor translations and typed keys

**Files:** Create `apps/web/src/i18n/locales/en/visitor.json`, `apps/web/src/i18n/locales/ar/visitor.json`, `apps/web/src/i18n/i18next.d.ts`. Modify `apps/web/src/i18n/resources.ts`, `apps/web/src/i18n/server.ts`, `tests/i18n-resources.test.ts`

- [x] **Step 1: Failing test for neutral Arabic**

Append to `tests/i18n-resources.test.ts`:

```ts
it('addresses visitors without feminine-only forms', () => {
  const feminine = ['ابحثي', 'استفسري', 'شاهدي', 'حاولي', 'اختاري', 'افتحي', 'انسخي', 'أرسلي', 'قولي', 'اكتشفي', 'تصفّحي', 'تصفحي', 'استخدمي', 'انتقلي', 'معكِ'];
  const text = JSON.stringify(resources.ar.visitor);
  for (const word of feminine) expect(text, word).not.toContain(word);
});
```

Run: `npx vitest run tests/i18n-resources.test.ts`
Expected: FAIL (type error / `resources.ar.visitor` is undefined).

- [x] **Step 2: `en/visitor.json`**

```json
{
  "nav": {
    "atelier": "The atelier",
    "backToRoom": "Back to the room",
    "collection": "Collection",
    "returnToAtelier": "Return to atelier",
    "theGallery": "The gallery",
    "allWorks": "All works",
    "close": "Close",
    "skipToCollection": "Skip to accessible collection",
    "artistSpace": "Artist space"
  },
  "catalog": {
    "worksOnDisplay": "{{total}} works on display",
    "searchPlaceholder": "Find a painting…",
    "searchLabel": "Search the collection",
    "gridLabel": "Artworks",
    "openWork": "Open {{title}}",
    "sampleNote": "Generated study / sample price",
    "empty": "No works found.",
    "showAll": "See the whole collection",
    "loading": "Loading…",
    "more": "More works",
    "loadError": "Could not load more works. Try again.",
    "headingLead": "Things that",
    "headingEmphasis": "stay with you.",
    "tagline": "A quiet place for things that bloom."
  },
  "artwork": {
    "close": "Close painting",
    "caption": "AMAL / SELECTED WORK",
    "closerLook": "A CLOSER LOOK",
    "sampleNote": "Generated study · sample artwork and price",
    "sampleNoteShort": "Generated study · sample price",
    "findIn3d": "Find this work in the 3D gallery",
    "neighbors": "Adjacent artworks",
    "previous": "Previous work",
    "next": "Next work",
    "imageUnavailable": "Image unavailable for {{title}}."
  },
  "enquiry": {
    "email": "Enquire about this piece",
    "whatsapp": "Enquire on WhatsApp",
    "soon": "Enquiries opening soon",
    "soonNote": "Artist contact details will be added when the collection is ready.",
    "whatsappAlternative": "Or send a WhatsApp message",
    "copied": "Copied",
    "copyLink": "Copy artwork link",
    "subject": "Artwork enquiry: {{title}}",
    "message": "Hello Amal, I would like to enquire about “{{title}}”.\n{{url}}"
  },
  "collector": {
    "size": "Available size",
    "originalSize": "Original size",
    "received": "Your enquiry is in Amal’s inbox. She can reply to {{email}}.",
    "ask": "Ask about this work",
    "signedInAs": "Signed in as {{email}}",
    "message": "Your message",
    "codeSent": "Enter the code sent to {{email}}.",
    "code": "Verification code",
    "email": "Your email",
    "wait": "Please wait…",
    "send": "Send enquiry",
    "verify": "Verify email",
    "requestCode": "Email me a code",
    "restart": "Change email or request another code",
    "signOut": "Sign out",
    "signOutFailed": "Could not sign out. Please retry.",
    "failed": "Please try again."
  },
  "gallery": {
    "choosePainting": "Choose a painting",
    "galleryButton": "Gallery",
    "menu": "Menu",
    "musicOn": "Music on",
    "musicOff": "Music off",
    "movementArea": "Gallery movement area. Arrow keys or WASD to walk, Enter to view a nearby painting.",
    "sceneLabel": "Interactive three dimensional art gallery",
    "viewPainting": "View painting",
    "preparing": "Preparing the atelier",
    "atelierTag": "Atelier",
    "browse": "Browse collection",
    "stalled": "The room is taking a little longer. Browse the collection while it prepares.",
    "unavailable": "The 3D room is unavailable. The full collection is here.",
    "retry3d": "Retry 3D",
    "dismiss": "Dismiss status"
  },
  "menu": {
    "label": "Explore Amal’s collection",
    "searchLabel": "Search artwork titles",
    "searchPlaceholder": "Search the works",
    "empty": "No paintings found.",
    "soon": "soon",
    "sayHello": "Say hello",
    "contactSoon": "Contact · soon",
    "openWork": "Open this work",
    "previewFailed": "Preview unavailable. You can still open the work."
  },
  "recovery": {
    "eyebrow": "AMAL",
    "tryAgain": "Try again",
    "browse": "Browse collection",
    "errorTitle": "A moment of stillness.",
    "errorBody": "We couldn’t open this view. Your collection is still here.",
    "notFoundTitle": "This wall is empty.",
    "notFoundBody": "The work may be private or no longer on display.",
    "backToCollection": "Back to the collection",
    "atelierNotReady": "The atelier is getting ready.",
    "startApi": "Start the local gallery API, then refresh this page.",
    "collectionNotReady": "The collection is getting ready."
  }
}
```

- [x] **Step 3: `ar/visitor.json`** (neutral forms, for the owner to review)

```json
{
  "nav": {
    "atelier": "المرسم",
    "backToRoom": "العودة إلى الغرفة",
    "collection": "المجموعة",
    "returnToAtelier": "العودة إلى المرسم",
    "theGallery": "المعرض",
    "allWorks": "جميع الأعمال",
    "close": "إغلاق",
    "skipToCollection": "الانتقال إلى المجموعة",
    "artistSpace": "مساحة الفنانة"
  },
  "catalog": {
    "worksOnDisplay": "الأعمال المعروضة: {{total}}",
    "searchPlaceholder": "البحث عن لوحة…",
    "searchLabel": "البحث في المجموعة",
    "gridLabel": "الأعمال الفنية",
    "openWork": "فتح {{title}}",
    "sampleNote": "دراسة مولّدة / سعر تجريبي",
    "empty": "لا توجد أعمال مطابقة.",
    "showAll": "عرض المجموعة كاملة",
    "loading": "جارٍ التحميل…",
    "more": "المزيد من الأعمال",
    "loadError": "تعذّر تحميل المزيد من الأعمال. يُرجى المحاولة مجدداً.",
    "headingLead": "أشياء",
    "headingEmphasis": "تبقى معك.",
    "tagline": "مساحة هادئة للأشياء التي تُزهر."
  },
  "artwork": {
    "close": "إغلاق اللوحة",
    "caption": "أمل / عمل مختار",
    "closerLook": "نظرة أقرب",
    "sampleNote": "دراسة مولّدة · عمل وسعر تجريبيان",
    "sampleNoteShort": "دراسة مولّدة · سعر تجريبي",
    "findIn3d": "مشاهدة العمل في المعرض ثلاثي الأبعاد",
    "neighbors": "الأعمال المجاورة",
    "previous": "العمل السابق",
    "next": "العمل التالي",
    "imageUnavailable": "صورة «{{title}}» غير متاحة."
  },
  "enquiry": {
    "email": "الاستفسار عن هذا العمل",
    "whatsapp": "الاستفسار عبر واتساب",
    "soon": "الاستفسارات متاحة قريباً",
    "soonNote": "ستُضاف وسائل التواصل مع الفنانة عند اكتمال المجموعة.",
    "whatsappAlternative": "أو عبر رسالة واتساب",
    "copied": "تم النسخ",
    "copyLink": "نسخ رابط العمل",
    "subject": "استفسار عن عمل فني: {{title}}",
    "message": "مرحباً أمل، أودّ الاستفسار عن «{{title}}».\n{{url}}"
  },
  "collector": {
    "size": "المقاس المتاح",
    "originalSize": "المقاس الأصلي",
    "received": "وصل الاستفسار إلى أمل، ويمكنها الرد على {{email}}.",
    "ask": "السؤال عن هذا العمل",
    "signedInAs": "تم تسجيل الدخول بـ {{email}}",
    "message": "الرسالة",
    "codeSent": "يُرجى إدخال الرمز المرسَل إلى {{email}}.",
    "code": "رمز التحقق",
    "email": "البريد الإلكتروني",
    "wait": "يُرجى الانتظار…",
    "send": "إرسال الاستفسار",
    "verify": "تأكيد البريد الإلكتروني",
    "requestCode": "إرسال رمز إلى البريد",
    "restart": "تغيير البريد أو طلب رمز جديد",
    "signOut": "تسجيل الخروج",
    "signOutFailed": "تعذّر تسجيل الخروج. يُرجى المحاولة مجدداً.",
    "failed": "يُرجى المحاولة مجدداً."
  },
  "gallery": {
    "choosePainting": "اختيار لوحة",
    "galleryButton": "المعرض",
    "menu": "القائمة",
    "musicOn": "الموسيقى مفعّلة",
    "musicOff": "الموسيقى متوقفة",
    "movementArea": "منطقة الحركة في المعرض. للمشي: مفاتيح الأسهم أو WASD، ولعرض لوحة قريبة: Enter.",
    "sceneLabel": "معرض فني تفاعلي ثلاثي الأبعاد",
    "viewPainting": "عرض اللوحة",
    "preparing": "تجهيز المرسم",
    "atelierTag": "المرسم",
    "browse": "تصفّح المجموعة",
    "stalled": "تجهيز الغرفة يستغرق وقتاً أطول قليلاً. المجموعة متاحة للتصفّح في هذه الأثناء.",
    "unavailable": "الغرفة ثلاثية الأبعاد غير متاحة. المجموعة كاملة متاحة هنا.",
    "retry3d": "إعادة تحميل الغرفة",
    "dismiss": "إخفاء الرسالة"
  },
  "menu": {
    "label": "استكشاف مجموعة أمل",
    "searchLabel": "البحث في عناوين الأعمال",
    "searchPlaceholder": "البحث في الأعمال…",
    "empty": "لا توجد لوحات مطابقة.",
    "soon": "قريباً",
    "sayHello": "للتواصل",
    "contactSoon": "التواصل · قريباً",
    "openWork": "فتح هذا العمل",
    "previewFailed": "المعاينة غير متاحة، لكن يمكن فتح العمل."
  },
  "recovery": {
    "eyebrow": "أمل",
    "tryAgain": "إعادة المحاولة",
    "browse": "تصفّح المجموعة",
    "errorTitle": "لحظة سكون.",
    "errorBody": "تعذّر فتح هذه الصفحة. المجموعة ما زالت هنا.",
    "notFoundTitle": "هذا الجدار فارغ.",
    "notFoundBody": "ربما يكون العمل خاصاً أو لم يعد معروضاً.",
    "backToCollection": "العودة إلى المجموعة",
    "atelierNotReady": "المرسم قيد التجهيز.",
    "startApi": "يلزم تشغيل واجهة المعرض المحلية، ثم تحديث هذه الصفحة.",
    "collectionNotReady": "المجموعة قيد التجهيز."
  }
}
```

- [x] **Step 4: Register the namespace**

`apps/web/src/i18n/resources.ts`:

```ts
import type { Locale } from '@/lib/locale';
import enCommon from './locales/en/common.json';
import arCommon from './locales/ar/common.json';
import enVisitor from './locales/en/visitor.json';
import arVisitor from './locales/ar/visitor.json';

export const namespaces = ['common', 'visitor'] as const;
export type Namespace = (typeof namespaces)[number];

export const resources = {
  en: { common: enCommon, visitor: enVisitor },
  ar: { common: arCommon, visitor: arVisitor },
} satisfies Record<Locale, Record<Namespace, object>>;
```

`apps/web/src/i18n/i18next.d.ts`:

```ts
import type { resources } from './resources';

/** Makes every translation key a compile-time check. English is the source of truth. */
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common';
    resources: (typeof resources)['en'];
  }
}
```

`apps/web/src/i18n/server.ts`:

```ts
import { createInstance } from 'i18next';
import type { Locale } from '@/lib/locale';
import { resources, type Namespace } from './resources';

/** A translator for one request and namespace. Use in server components and generateMetadata. */
export async function getTranslation<N extends Namespace = 'common'>(locale: Locale, namespace: N = 'common' as N) {
  const i18n = createInstance();
  await i18n.init({
    lng: locale,
    fallbackLng: 'en',
    resources,
    ns: [namespace],
    defaultNS: namespace,
    interpolation: { escapeValue: false },
  });
  return i18n.getFixedT<N>(locale, namespace);
}
```

(Verified while planning: with the augmentation, a key from the wrong namespace is a type error and the existing `getTranslation(lang)` calls compile unchanged. An explicit `Promise<TFunction<N>>` return type does not compile; let it be inferred.)

- [x] **Step 5: Run and commit**

Run: `npx vitest run tests/i18n-resources.test.ts && npm run typecheck && npm run lint`
Expected: PASS (3 tests), no type errors.

```bash
git add apps/web/src/i18n tests/i18n-resources.test.ts
git commit -m "Add visitor translations with neutral Arabic and typed keys"
```

---

### Task 4: The language switch

**Files:** Replace `apps/web/src/components/language-switch.tsx`. Modify `components/catalog.tsx`, `components/gallery/ink-menu.tsx`

- [x] **Step 1: Component**

```tsx
'use client';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import { localePath, splitLocale, type Locale } from '@/lib/locale';

const names: Record<Locale, string> = { en: 'English', ar: 'العربية' };

/** This page in the other language. A full page load, because <html lang dir> changes. */
export function LanguageSwitch() {
  const { lang } = useLanguage();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const other: Locale = lang === 'ar' ? 'en' : 'ar';
  const target = localePath(other, splitLocale(pathname).rest) + (query ? `?${query}` : '');
  return (
    <a className="text-link language-switch" href={target} hrefLang={other} lang={other}>
      {names[other]}
    </a>
  );
}
```

The artwork page already renders `<LanguageSwitch />` in its header.

- [x] **Step 2: Catalog header**

In `components/catalog.tsx`, add `import { LanguageSwitch } from './language-switch';` and insert `<LanguageSwitch />` as the first child of `<div className="header-actions">`.

- [x] **Step 3: 3D menu footer**

In `components/gallery/ink-menu.tsx`, add `import { LanguageSwitch } from '../language-switch';` and insert `<LanguageSwitch />` inside the footer `<div>` directly after the music `</button>`.

- [x] **Step 4: Checks and commit**

Run: `npm run typecheck && npm run lint`
Expected: pass.

```bash
git add apps/web/src/components/language-switch.tsx apps/web/src/components/catalog.tsx apps/web/src/components/gallery/ink-menu.tsx
git commit -m "Add a language switch to the catalog, artwork page and 3D menu"
```

---

### Task 5: Catalog strings

**Files:** Modify `components/catalog.tsx`, `catalog-heading.tsx`, `catalog-footer.tsx`, `app/[lang]/catalog/page.tsx`

- [x] **Step 1: `catalog.tsx`**

Hook: `const { lang, t, href } = useLanguage();` → `const { lang, href } = useLanguage();` and add `const { t } = useTranslation('visitor');` below it.

Replacements:

- `t('Could not load more works. Try again.', 'تعذّر تحميل المزيد. حاولي مجدداً.')` → `t('catalog.loadError')`
- `t('Back to the room', 'العودة للغرفة')` → `t('nav.backToRoom')`
- `t('The atelier', 'المرسم')` → `t('nav.atelier')`
- `{data.total.toString().padStart(2, '0')} {t('works on display', 'أعمال معروضة')}` → `{t('catalog.worksOnDisplay', { total: data.total.toString().padStart(2, '0') })}`
- `t('Find a painting…', 'ابحثي عن لوحة…')` → `t('catalog.searchPlaceholder')`
- `t('Search the collection', 'البحث في الأعمال')` → `t('catalog.searchLabel')`
- `t('Artworks', 'الأعمال الفنية')` → `t('catalog.gridLabel')`
- ``t(`Open ${a.title}`, `افتحي ${a.titleAr || a.title}`)`` → `t('catalog.openWork', { title: pick(lang, a.title, a.titleAr) })`
- `t('Generated study / sample price', 'دراسة مولّدة / سعر تجريبي')` → `t('catalog.sampleNote')`
- `t('No works found.', 'لا توجد أعمال مطابقة.')` → `t('catalog.empty')`
- `t('See the whole collection', 'شاهدي المجموعة كاملة')` → `t('catalog.showAll')`
- `t('Loading…', 'جارٍ التحميل…')` → `t('catalog.loading')`
- `t('More works', 'المزيد من الأعمال')` → `t('catalog.more')`

Add `import { pick } from '@/lib/locale';`.

- [x] **Step 2: `catalog-heading.tsx`**

```tsx
'use client';
import type { GallerySettings } from '@amal/shared';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
import { pick } from '@/lib/locale';

export function CatalogHeading({settings}: {settings: GallerySettings}) {
  const { lang } = useLanguage();
  const { t } = useTranslation('visitor');
  return (
      <section className="catalog-heading">
        <div>
          <p className="catalog-exhibition-name">{pick(lang, settings.title, settings.titleAr)}</p>
          <h1>
            {t('catalog.headingLead')}
            <br />
            <em>{t('catalog.headingEmphasis')}</em>
          </h1>
        </div>
        <p className="catalog-statement" data-entrance="statement">{pick(lang, settings.statement, settings.statementAr)}</p>
      </section>
  );
}
```

- [x] **Step 3: `catalog-footer.tsx`**

Hook: `const { t, href } = useLanguage();` → `const { href } = useLanguage();` plus `const { t } = useTranslation('visitor');`.
Replacements: `t('A quiet place for things that bloom.', 'مساحة هادئة للأشياء التي تُزهر.')` → `t('catalog.tagline')`; `t('Artist space', 'مساحة الفنانة')` → `t('nav.artistSpace')`.

- [x] **Step 4: `app/[lang]/catalog/page.tsx` recovery**

Replace the `if (!data) return (...)` block with:

```tsx
  if (!data) {
    const tv = await getTranslation(lang, 'visitor');
    return (
      <main className="recovery-page">
        <h1>{tv('recovery.collectionNotReady')}</h1>
        <a href={localePath(lang, '/catalog')}>{tv('recovery.tryAgain')}</a>
      </main>
    );
  }
```

- [x] **Step 5: Checks and commit**

Run: `npm run typecheck && npm run lint && npm test`
Expected: pass.

```bash
git add apps/web/src/components/catalog.tsx apps/web/src/components/catalog-heading.tsx apps/web/src/components/catalog-footer.tsx "apps/web/src/app/[lang]/catalog/page.tsx"
git commit -m "Move catalog words into the visitor translations"
```

---

### Task 6: Artwork, enquiry and inspection strings

**Files:** Modify `components/artwork-detail.tsx`, `artwork-enquiry.tsx`, `artwork-inspection.tsx`, `customer-enquiry.tsx`, `app/[lang]/gallery/[slug]/page.tsx`

- [x] **Step 1: `artwork-detail.tsx`**

Hook: `const { lang, t, href } = useLanguage();` → `const { lang, href } = useLanguage();` plus `const { t } = useTranslation('visitor');`.
Replacements:

- `t('Close painting', 'إغلاق اللوحة')` → `t('artwork.close')`
- `t('Collection', 'الأعمال')` → `t('nav.collection')`
- `t('AMAL / SELECTED WORK', 'أمل / أعمال مختارة')` → `t('artwork.caption')`
- `t('A CLOSER LOOK', 'نظرة أقرب')` → `t('artwork.closerLook')`
- `t('Generated study · sample artwork and price', 'دراسة مولّدة · عمل وسعر تجريبيان')` → `t('artwork.sampleNote')`
- `t('Find this work in the 3D gallery', 'شاهدي العمل في المعرض ثلاثي الأبعاد')` → `t('artwork.findIn3d')`
- `t('Adjacent artworks', 'الأعمال المجاورة')` → `t('artwork.neighbors')`
- both `t('Previous work', 'العمل السابق')` → `t('artwork.previous')`
- both `t('Next work', 'العمل التالي')` → `t('artwork.next')`

- [x] **Step 2: `artwork-enquiry.tsx`**

Hook: `const { t, lang } = useLanguage();` → `const { lang, href } = useLanguage();` plus `const { t } = useTranslation('visitor');`.
Replace the `url`, `title` and `message` constants with:

```tsx
  const url = `${settings.siteUrl || 'http://127.0.0.1:3000'}${href(`/gallery/${art.slug}`)}`;
  const title = pick(lang, art.title, art.titleAr);
  const message = t('enquiry.message', { title, url });
```

Replacements:

- ``encodeURIComponent(`Artwork enquiry: ${title}`)`` → `encodeURIComponent(t('enquiry.subject', { title }))`
- `t('Enquire about this piece', 'استفسري عن هذا العمل')` → `t('enquiry.email')`
- `t('Enquire on WhatsApp', 'استفسري عبر واتساب')` → `t('enquiry.whatsapp')`
- `t('Enquiries opening soon', 'الاستفسارات قريباً')` → `t('enquiry.soon')`
- the two-line `t('Artist contact details will be added when the collection is ready.', 'ستُضاف وسائل التواصل عند اكتمال المجموعة.')` → `t('enquiry.soonNote')`
- `t('Or send a WhatsApp message', 'أو أرسلي رسالة واتساب')` → `t('enquiry.whatsappAlternative')`
- `t('Copied', 'تم النسخ')` → `t('enquiry.copied')`
- `t('Copy artwork link', 'انسخي رابط العمل')` → `t('enquiry.copyLink')`

Add `import { pick } from '@/lib/locale';`. The shared link now keeps the reader's language (`/ar/gallery/...`) instead of relying on a redirect.

- [x] **Step 3: `artwork-inspection.tsx`**

Add imports `useTranslation`, `useLanguage`, `pick`. At the top of the component, after `useInspectionArtwork`:

```tsx
  const { lang } = useLanguage();
  const { t } = useTranslation('visitor');
  const title = pick(lang, art.title, art.titleAr);
```

Replacements:

- `aria-label="Close painting"` → `aria-label={t('artwork.close')}`; the button text `Close` → `{t('nav.close')}`
- `<p role="status">Image unavailable for {art.title}.</p>` → `<p role="status">{t('artwork.imageUnavailable', { title })}</p>`
- `alt={art.alt}` → `alt={pick(lang, art.alt, art.altAr)}`
- `<h1 id="artwork-title">{art.title}</h1>` → `<h1 id="artwork-title">{title}</h1>`
- `{art.medium}` → `{pick(lang, art.medium, art.mediumAr)}`
- `<small>Generated study · sample price</small>` → `<small>{t('artwork.sampleNoteShort')}</small>`
- `<p className="label-story">{art.description}</p>` → `<p className="label-story">{pick(lang, art.description, art.descriptionAr)}</p>`
- `aria-label="Adjacent artworks"` → `aria-label={t('artwork.neighbors')}`
- `>Previous work</button>` → `>{t('artwork.previous')}</button>`; `>Next work</button>` → `>{t('artwork.next')}</button>`

- [x] **Step 4: `customer-enquiry.tsx`**

Add `import { useTranslation } from 'react-i18next';` and, as the component's first line, ` const {t}=useTranslation('visitor');`.
In `call()`, `throw new Error(data.message||'Please try again.')` → `throw new Error(data.message||'')`.
Replacements:

- `setError(e instanceof Error?e.message:'Please try again.')` → `setError((e instanceof Error&&e.message)||t('collector.failed'))`
- `>Available size<select` → `>{t('collector.size')}<select`
- `v.dimensions||'Original size'` → `v.dimensions||t('collector.originalSize')`
- `Your enquiry is in Amal’s inbox. She can reply to {verified}.` → `{t('collector.received',{email:verified})}`
- `>Ask about this work<` → `>{t('collector.ask')}<`
- `<p>Signed in as {verified}</p>` → `<p>{t('collector.signedInAs',{email:verified})}</p>`
- `<label>Your message<textarea` → `<label>{t('collector.message')}<textarea`
- `<p>Enter the code sent to {email}.</p>` → `<p>{t('collector.codeSent',{email})}</p>`
- `<label>Verification code<input` → `<label>{t('collector.code')}<input`
- `<label>Your email<input` → `<label>{t('collector.email')}<input`
- `{busy?'Please wait…':verified?'Send enquiry':sent?'Verify email':'Email me a code'}` → `{busy?t('collector.wait'):verified?t('collector.send'):sent?t('collector.verify'):t('collector.requestCode')}`
- `>Change email or request another code<` → `>{t('collector.restart')}<`
- `setError('Could not sign out. Please retry.')` → `setError(t('collector.signOutFailed'))`
- `>Sign out<` → `>{t('collector.signOut')}<`

- [x] **Step 5: `gallery/[slug]/page.tsx` header**

`const [art, data, t] = await Promise.all([getArtwork(slug), getGallery(), getTranslation(lang)]);` → add a fourth entry `getTranslation(lang, 'visitor')` bound to `tv`, and replace `Collection / الأعمال` with `{tv('nav.collection')}`.

- [x] **Step 6: Checks and commit**

Run: `npm run typecheck && npm run lint && npm test`
Expected: pass.

```bash
git add apps/web/src/components/artwork-detail.tsx apps/web/src/components/artwork-enquiry.tsx apps/web/src/components/artwork-inspection.tsx apps/web/src/components/customer-enquiry.tsx "apps/web/src/app/[lang]/gallery/[slug]/page.tsx"
git commit -m "Translate the artwork page, enquiry form and 3D inspection"
```

---

### Task 7: 3D gallery strings

**Files:** Modify `components/gallery/experience.tsx`, `gallery-fallback.tsx`, `gallery-entrance-cover.tsx`, `ink-menu.tsx`, `ink-preview.tsx`, `painting-prompt.tsx`, `scene.tsx`, `world-display.tsx`, `gallery-overlays.tsx`

`experience.tsx` is at the 150-line limit. The edits below net to zero lines: two imports and one hook line are added, and the four-line `aria-label={t(...)}` becomes one line.

- [x] **Step 1: `experience.tsx`**

Imports: add `import { useTranslation } from 'react-i18next';` and `import { pick } from '@/lib/locale';`.
Hook: `const { lang, t, href } = useLanguage();` → `const { lang, href } = useLanguage();` plus `const { t } = useTranslation('visitor');`.
Replacements:

- `t('Skip to accessible collection', 'انتقلي إلى الأعمال')` → `t('nav.skipToCollection')`
- `<h1>{data.settings.title}</h1><p>{data.settings.statement}</p>` → `<h1>{pick(lang, data.settings.title, data.settings.titleAr)}</h1><p>{pick(lang, data.settings.statement, data.settings.statementAr)}</p>`
- `>Gallery</button>` → `>{t('gallery.galleryButton')}</button>`
- `{music.enabled?'Music on':'Music off'}` → `{music.enabled?t('gallery.musicOn'):t('gallery.musicOff')}`
- the line `          Menu` inside `#open-menu` → `          {t('gallery.menu')}`
- the four lines `aria-label={t(` … `)}` of `.scene-surface` → `aria-label={t('gallery.movementArea')}`
- `t('Choose a painting', 'اختاري لوحة')` → `t('gallery.choosePainting')`
- `{lang === 'ar' ? a.titleAr : a.title}` → `{pick(lang, a.title, a.titleAr)}`

Check: `wc -l` reports at most 150.

- [x] **Step 2: `gallery-fallback.tsx`**

Hook: `const { t } = useLanguage();` → `const { t } = useTranslation('visitor');` (replace the `useLanguage` import with `useTranslation`).
Replace the two multi-line `t(...)` calls with `t('gallery.stalled')` and `t('gallery.unavailable')`; `t('Retry 3D', 'إعادة المحاولة')` → `t('gallery.retry3d')`; `t('Dismiss status', 'إخفاء الحالة')` → `t('gallery.dismiss')`.

- [x] **Step 3: `gallery-entrance-cover.tsx`**

Add `import { useTranslation } from 'react-i18next';` and `const { t } = useTranslation('visitor');` as the first line of the component.
Replacements: `aria-label="Preparing the atelier"` → `aria-label={t('gallery.preparing')}`; `<span>Atelier</span>` → `<span>{t('gallery.atelierTag')}</span>`; the line `            Browse collection` → `            {t('gallery.browse')}`.

- [x] **Step 4: `ink-menu.tsx`**

Hook: `const { lang, t } = useLanguage();` → `const { lang } = useLanguage();` plus `const { t } = useTranslation('visitor');`, and add the import.
Replacements:

- `t('Explore Amal’s collection', 'اكتشفي أعمال أمل')` → `t('menu.label')`
- `t('Close', 'إغلاق')` → `t('nav.close')`
- `t('All works', 'جميع الأعمال')` → `t('nav.allWorks')`
- `t('Return to atelier', 'العودة إلى المرسم')` → `t('nav.returnToAtelier')`; `t('The atelier', 'المرسم')` → `t('nav.atelier')`
- `t('The gallery', 'المعرض')` → `t('nav.theGallery')`
- `t('Search artwork titles', 'البحث بعناوين الأعمال')` → `t('menu.searchLabel')`
- `t('Search the works', 'ابحثي عن شيء جميل…')` → `t('menu.searchPlaceholder')`
- `t('No paintings found.', 'لا توجد لوحات مطابقة.')` → `t('menu.empty')`
- `t('Music on', 'الموسيقى مفعّلة')` → `t('gallery.musicOn')`; `t('Music off', 'الموسيقى متوقفة')` → `t('gallery.musicOff')`
- `t('soon', 'قريباً')` → `t('menu.soon')`
- `t('Say hello', 'قولي مرحباً')` → `t('menu.sayHello')`
- `t('Contact · soon', 'التواصل · قريباً')` → `t('menu.contactSoon')`

- [x] **Step 5: `ink-preview.tsx`**

Hook: `const { lang, t } = useLanguage();` → `const { lang } = useLanguage();` plus `const { t } = useTranslation('visitor');`.
Replace `t('Open this work', 'افتحي هذا العمل')` with `t('menu.openWork')` and the multi-line preview message with `t('menu.previewFailed')`.

- [x] **Step 6: `painting-prompt.tsx`**

`function makeLabel(focused: boolean)` → `function makeLabel(focused: boolean, label: string)`; `ctx.fillText('View painting', width / 2, height / 2);` → `ctx.fillText(label, width / 2, height / 2);`.
In `PaintingPrompt`, add `const { t } = useTranslation('visitor');` and `const label = t('gallery.viewPainting');`, change `useMemo(() => makeLabel(focused), [focused])` to `useMemo(() => makeLabel(focused, label), [focused, label])`, `aria-label="View painting"` → `aria-label={label}`, and `>View painting</button>` → `>{label}</button>`.
React Three Fiber 9 bridges React context into the canvas, so the hook works inside the scene.

- [x] **Step 7: `scene.tsx`, `world-display.tsx`, `gallery-overlays.tsx`**

- `scene.tsx`: add the import and `const { t } = useTranslation('visitor');` at the top of `GalleryScene`; `aria-label="Interactive three dimensional art gallery"` → `aria-label={t('gallery.sceneLabel')}`.
- `world-display.tsx`: add `import { pick } from '@/lib/locale';`; `<h1>{props.settings.title}</h1>` → `<h1>{pick(props.lang, props.settings.title, props.settings.titleAr)}</h1>`; `<p>{props.settings.statement}</p>` → `<p>{pick(props.lang, props.settings.statement, props.settings.statementAr)}</p>`.
- `gallery-overlays.tsx`: add `import { pick } from '@/lib/locale';`; `aria-label={lang === 'ar' ? selected.titleAr : selected.title}` → `aria-label={pick(lang, selected.title, selected.titleAr)}`.

- [x] **Step 8: Checks and commit**

Run: `npm run typecheck && npm run lint && npm test`
Expected: pass; every file within 150 lines.

```bash
git add apps/web/src/components/gallery
git commit -m "Translate the 3D gallery, its menu and its loading states"
```

---

### Task 8: Error, 404 and recovery pages, and a guard against regressions

**Files:** Modify `app/[lang]/error.tsx`, `app/[lang]/not-found.tsx`, `app/[lang]/page.tsx`. Create `tests/visitor-strings.test.ts`

- [x] **Step 1: Failing guard test**

`tests/visitor-strings.test.ts`:

```ts
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** Visitor screens keep their words in i18n/locales/*\/visitor.json, never inline. */
const files = [
  'app/[lang]/page.tsx',
  'app/[lang]/catalog/page.tsx',
  'app/[lang]/gallery/[slug]/page.tsx',
  'app/[lang]/error.tsx',
  'app/[lang]/not-found.tsx',
  'components/artwork-detail.tsx',
  'components/artwork-enquiry.tsx',
  'components/artwork-inspection.tsx',
  'components/customer-enquiry.tsx',
  'components/catalog.tsx',
  'components/catalog-heading.tsx',
  'components/catalog-footer.tsx',
  'components/gallery/experience.tsx',
  'components/gallery/gallery-fallback.tsx',
  'components/gallery/gallery-entrance-cover.tsx',
  'components/gallery/ink-menu.tsx',
  'components/gallery/ink-preview.tsx',
  'components/gallery/painting-prompt.tsx',
  'components/gallery/scene.tsx',
];

it.each(files)('%s has no inline Arabic or two-language pairs', (file) => {
  const source = readFileSync(new URL(`../apps/web/src/${file}`, import.meta.url), 'utf8');
  expect(source).not.toMatch(/[؀-ۿ]/);
  expect(source).not.toMatch(/\bt\(\s*['`][^'`]*['`]\s*,\s*['`]/);
});
```

Run: `npx vitest run tests/visitor-strings.test.ts`
Expected: FAIL for `error.tsx` and `not-found.tsx` only (they still hold inline Arabic; Tasks 5–7 cleared the rest). The home recovery text in `page.tsx` is English-only, so it passes the guard but is still translated in Step 4.

- [x] **Step 2: `error.tsx`**

```tsx
'use client';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
export default function ErrorPage({ reset }: { reset: () => void }) {
  const { href } = useLanguage();
  const { t } = useTranslation('visitor');
  return (
    <main className="recovery-page">
      <p className="eyebrow">{t('recovery.eyebrow')}</p>
      <h1>{t('recovery.errorTitle')}</h1>
      <p>{t('recovery.errorBody')}</p>
      <button className="button dark" onClick={reset}>
        {t('recovery.tryAgain')}
      </button>
      <a href={href('/catalog')}>{t('recovery.browse')}</a>
    </main>
  );
}
```

- [x] **Step 3: `not-found.tsx`**

```tsx
'use client';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/lib/i18n';
export default function NotFound() {
  const { href } = useLanguage();
  const { t } = useTranslation('visitor');
  return (
    <main className="recovery-page">
      <p className="eyebrow">{t('recovery.eyebrow')}</p>
      <h1>{t('recovery.notFoundTitle')}</h1>
      <p>{t('recovery.notFoundBody')}</p>
      <Link href={href('/catalog')} className="button dark">
        {t('recovery.backToCollection')}
      </Link>
    </main>
  );
}
```

- [x] **Step 4: Home recovery (`app/[lang]/page.tsx`)**

`const t = await getTranslation(lang);` → `const [t, tv] = await Promise.all([getTranslation(lang), getTranslation(lang, 'visitor')]);`, then in the recovery `<main>`: `The atelier is getting ready.` → `{tv('recovery.atelierNotReady')}`, `Start the local gallery API, then refresh this page.` → `{tv('recovery.startApi')}`, `Try again` → `{tv('recovery.tryAgain')}`.

- [x] **Step 5: Run and commit**

Run: `npx vitest run tests/visitor-strings.test.ts && npm run typecheck && npm run lint && npm test`
Expected: PASS.

```bash
git add "apps/web/src/app/[lang]" tests/visitor-strings.test.ts
git commit -m "Translate error, 404 and recovery pages and guard against inline strings"
```

---

### Task 9: Verify in a real browser

**Files:** Create `scripts/verify-arabic.mjs`. Modify root `package.json`

- [x] **Step 1: The check**

`scripts/verify-arabic.mjs`:

```js
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
// Checks the Arabic screens and the language switch. GALLERY_VERIFY_URL: the server to check.
const base = process.env.GALLERY_VERIFY_URL || 'http://127.0.0.1:3000';
const gallery = await (await fetch(base + '/api/v1/gallery')).json();
const slug = gallery.artworks[0].slug;
const feminine = /ابحثي|استفسري|شاهدي|حاولي|اختاري|افتحي|انسخي|أرسلي|قولي|اكتشفي|تصفّحي|استخدمي|انتقلي/;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const pass = (name) => console.log('PASS ' + name);
try {
  const page = await (await browser.newContext({ locale: 'ar' })).newPage();
  const visibleText = () => page.locator('body').innerText();

  await page.goto(base + '/catalog');
  assert.equal(new URL(page.url()).pathname, '/ar/catalog');
  pass('An Arabic browser lands on the Arabic catalog');
  await page.getByPlaceholder('البحث عن لوحة…').waitFor();
  assert.equal(await page.locator('a[hreflang="en"]').getAttribute('href'), '/en/catalog');
  assert.doesNotMatch(await visibleText(), feminine);
  pass('Catalog reads in neutral Arabic with a switch to English');

  await page.goto(`${base}/ar/gallery/${slug}`);
  await page.getByRole('button', { name: 'السؤال عن هذا العمل' }).click();
  await page.getByLabel('البريد الإلكتروني').waitFor();
  assert.doesNotMatch(await visibleText(), feminine);
  pass('Artwork page and enquiry form are in Arabic');

  await page.goto(base + '/ar?room=gallery');
  await page.locator('.entrance-cover').waitFor({ state: 'detached', timeout: 90000 });
  await page.getByRole('button', { name: 'القائمة', exact: true }).click();
  const menu = page.getByRole('dialog', { name: 'استكشاف مجموعة أمل' });
  await menu.waitFor();
  assert.equal(await menu.locator('a[hreflang="en"]').getAttribute('href'), '/en?room=gallery');
  pass('3D menu is in Arabic and switches to the same room in English');

  const missing = await page.goto(base + '/ar/no-such-wall');
  assert.equal(missing.status(), 404);
  await page.getByRole('heading', { name: 'هذا الجدار فارغ.' }).waitFor();
  pass('404 page is in Arabic');

  await page.goto(base + '/en/catalog');
  await page.getByPlaceholder('Find a painting…').waitFor();
  assert.equal(await page.locator('a[hreflang="ar"]').getAttribute('href'), '/ar/catalog');
  await page.goto(base + '/');
  assert.equal(new URL(page.url()).pathname, '/en');
  pass('Choosing English is remembered over the Arabic browser');
} finally {
  await browser.close();
}
```

Register it in the root `package.json` after `"verify:seo"`:

```json
"verify:arabic": "node scripts/verify-arabic.mjs",
```

Commit:

```bash
git add scripts/verify-arabic.mjs package.json
git commit -m "Verify the Arabic screens and language switch in a browser"
```

- [x] **Step 2: Build and run in a throwaway worktree**

Leave the owner's servers on 3000 and 3004 alone. Build the branch in `<scratchpad>/wt-visitor` as in Phase 2 (`git worktree add --detach`, `npm ci`, `npm run build -w @amal/web`), start `npx next start --hostname 127.0.0.1 --port 3005` there, then from the main checkout:

```bash
GALLERY_VERIFY_URL=http://127.0.0.1:3005 npm run verify:locale
GALLERY_VERIFY_URL=http://127.0.0.1:3005 EXPECT_SITE_URL=http://127.0.0.1:3000 npm run verify:seo
GALLERY_VERIFY_URL=http://127.0.0.1:3005 npm run verify:arabic
GALLERY_VERIFY_URL=http://127.0.0.1:3005 npm run verify:touch
```

Expected: all pass. `verify:touch` proves the English screens still respond to their English names.

- [x] **Step 3: Screenshots for the owner**

With Playwright, save to the scratchpad: `/ar/catalog` and `/en/catalog` at 1440 × 900 and 390 × 844, `/ar/gallery/<slug>` at 1440 × 900, and the open 3D menu on `/ar?room=gallery` at 1440 × 900. Look at each one: the switch must sit cleanly in the header and menu footer in both directions. Right-to-left layout faults beyond the switch go to Phase 5, not this branch.

- [x] **Step 4: Clean up**

Stop the 3005 server after confirming its command line points into the worktree, then `git worktree remove --force` and `git worktree prune`.

---

### Task 10: Record it

**Files:** Modify `docs/HANDOFF.md`, `docs/SETUP.md`, this plan

- [x] **Step 1: Docs**

- `docs/SETUP.md` "Checks": add `npm run verify:arabic`.
- `docs/HANDOFF.md`: add an `i18n-visitor-strings` row (Awaiting review). Set suggested task 1 to "Phase 4 of docs/superpowers/plans/2026-12-05-i18n-seo.md: Arabic fields in the artwork editor, artist-space strings. Write its detailed plan first."

- [x] **Step 2: Final checks, tick boxes, commit**

Run: `npm run lint && npm run typecheck && npm test`
Expected: all pass.

Tick this plan's boxes, add execution notes, then:

```bash
git add docs
git commit -m "Record Phase 3 and how to check the Arabic screens"
```

Report to the owner: what changed, checks and results, screenshots, the Arabic strings to review (`apps/web/src/i18n/locales/ar/visitor.json`, read next to the English file), and what was left for Phases 4 and 5.

---

## Self-review

- **Coverage of Phase 3 in the parent plan:**
  - visitor strings into JSON: Tasks 3, 5–8
  - the hard-coded English screens:
    - inspection: Task 6
    - enquiry form: Task 6
    - painting prompt: Task 7
    - entrance cover: Task 7
    - error and 404: Task 8
  - browser detection: Tasks 1–2
  - language switch: Task 4
  - neutral Arabic and owner review: Tasks 3, 10
- **Names:**
  - `negotiateLocale`, `preferredLocale(remembered, acceptLanguage?)`, `pick` in `lib/locale.ts`, with `pick` re-exported by `lib/seo.ts`
  - `getTranslation<N>(locale, namespace)`
  - the namespace is `visitor`
  - keys used in Tasks 5–8 all exist in Task 3's JSON
- **Line budget:**
  - `experience.tsx` nets to 150
  - `ink-menu.tsx` rises from 144 to 148
  - `catalog.tsx` rises from 138 to 143
- **Known limits:**
  - API error messages stay in English.
  - The canvas wall plaque, number formats and arrow direction wait for Phase 5.
  - The artist space waits for Phase 4.

## Phase 3 execution notes (6 December 2026)

- All tasks done on `i18n-visitor-strings`, one commit each. Lint, typecheck and 74 unit tests pass.
- Clean build in a throwaway worktree on port 3005, owner's servers untouched: `verify:arabic` (6 checks), `verify:locale` (with detection and cookie checks), `verify:seo` and `verify:touch` (7 checks) pass.
- `verify:visitor` and `verify:journey` stop at the same step on this build and on the owner's unchanged build on port 3000 (pre-existing: they wait for `a-rose-in-the-quiet` placements that the current data does not produce).
- **Beyond the plan:** `verify:arabic` found that on `/ar` the floating "Artist login" link covered the 3D Menu button. The gallery header mirrors in right-to-left, but the link was pinned to the physical left. `styles/exhibition/artist-entry-5.css` now uses logical insets (`inset-block`, `inset-inline`), so English is pixel-identical and Arabic puts the link on the right. This existed since Phase 1; the switch made it reachable.
- Seen in screenshots and left for Phase 5: back and next arrows point the English way in Arabic; Arabic interface text renders small; the 3D menu footer is 4 px taller because Arabic glyphs are taller ("Music off" already sat lower than the other footer links before this phase). Left for Phase 4: "Artist login" and the artist space.
- Follow-up (6 December): an audit of every Arabic screen found two strings this plan missed: the 3D wall buttons ("Menu ↗", "Atelier ↙" in `world-display.tsx`) and the logo's screen-reader label ("Amal, home" in `brand.tsx`). Both now come from `visitor.json`. The guard test now also covers `world-display.tsx`, `gallery-overlays.tsx` and `brand.tsx`, and fails on capitalized English text inside JSX or English `aria-label`/`placeholder`/`title`/`alt` values (brand names Amal and Instagram allowed).
