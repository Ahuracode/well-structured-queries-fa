# fa chunk — report

## Deliverables

| File | Notes |
|---|---|
| `fa-de6302b1.js` | The chunk (216,739 bytes, UTF-8, no BOM) |
| `locale-fa.json` | Byte-identical copy of `~/workspace/wsq-fa-demo/translate/locale-fa.json` |
| `FA-CHUNK-REPORT.md` | This file |

- **Chunk filename:** `fa-de6302b1.js`
- **SHA-256:** `de6302b170f129a2cd1f346c93dcaa2aac8669efbada9a715cb688a5ede5f35b`
  (hash = first 8 hex chars of the sha256 of the chunk content)
- **Replaces:** `fa-8e0d7869.js` (sha `8e0d7869…`, locale `fa`) — superseded and
  **deleted** on 2026-12-08; the new chunk is byte-identical to it except for the
  locale string (`fa` → `fa-u-nu-latn`, +10 bytes). Only one fa chunk remains.
- **Import line:** `import{t as e}from"./patterns-BWNGy5xS.js";` — verified against the
  bundle: `__vite__mapDeps` lists index 1 as `assets/patterns-BWNGy5xS.js`, so the
  hash in the task (`BWNGy5xS`) is correct and was used unchanged.

## Structure (mirrors `de-app.js` exactly)

```
import{t as e}from"./patterns-BWNGy5xS.js";
var t={...ui...},n={...chapters...},r={...phrases...},i=e({...patterns...}),
    a={...ch01...},o={...ch02...},s={...ch03...},c={...ch04...},l={...ch05...},
    u={...ch06...},d={...ch07...},f={...ch08...},p={...ch09...},
    m={ui:t,chapters:n,phrases:r,patterns:i,
       lessons:{...a,...o,...s,...c,...l,...u,...d,...f,...p}};
export{m as default};
```

- `t` = ui (92 keys), `n` = chapters (9), `r` = phrases (534), `i` = patterns,
  `a/o/s/c/l/u/d/f/p` = chapters 1–9 (8/8/8/7/6/5/5/5/5 lessons).
  Chapter membership taken from `extract/lessons.json` (`lesson_ids` per chapter)
  and cross-checked against the first slug of each variable in `de-app.js` — identical.
- Key order in ui/chapters/phrases/lessons is identical to `locale-de.json`
  (asserted programmatically during the build).
- Lesson values are `{title, steps:[[title, bodyHtml], …]}` with the body HTML
  copied verbatim from `locale-fa.json` (no re-translation, no edits).
- Values are emitted as template literals; the fa data contains no backticks,
  `${`, or backslashes, so no escaping was needed (the builder escapes them anyway).
- No `plural_helper` is needed: Persian `Intl.PluralRules` has only `one`/`other`,
  so `{one, other}` objects work directly (same as German, `plural_helper: null`).

## Patterns config choices

Built by mirroring the German `patterns_config_src` key-for-key (same keys, same
template structure, same function forms), with Persian strings.

- **locale:** `fa-u-nu-latn` (changed 2026-12-08 from `fa`; see the digit note
  below — the extension only changes the numbering system to Latin digits).
- **months:** `ژانویه، فوریه، مارس، آوریل، مه، ژوئن، ژوئیه، اوت، سپتامبر، اکتبر، نوامبر، دسامبر`
- **day:** `(e,t)=>`${e} ${t}`` (day then month, like Arabic) → `Jan 15` → `15 ژانویه`.
  Note: the captured day comes from the English source regex, so it stays in Latin
  digits (`15 ژانویه`, not `۱۵ ژانویه`).

### Nouns

Plain strings where German uses plain strings; `{one, other}` objects where German
does (both forms are the same Persian word — Persian has no singular/plural noun
inflection for these; the object form is kept so the helper's `PluralRules` lookup
works exactly as in German).

| key | fa | form (as in de) |
|---|---|---|
| row | `{n} سطر` | {one, other} |
| card | `{n} کارت` | {one, other} |
| bar | `{n} میله` | plain |
| chip | `{n} برچسب` | {one, other} |
| tile | `{n} کاشی` | {one, other} |
| line | `{n} سطر` | {one, other} |
| recipient | `{n} گیرنده` | plain |
| point | `{n} امتیاز` | {one, other} |
| player | `{n} بازیکن` | plain |
| order | `{n} سفارش` | {one, other} |
| product | `{n} محصول` | {one, other} |
| customer | `{n} مشتری` | {one, other} |
| person | `{n} نفر` | {one, other} |
| item | `{n} قلم` | plain |
| group | `{n} گروه` | {one, other} |
| query | `{n} کوئری` | {one, other} |
| hop | `{n} پرش` | {one, other} |
| node | `{n} گره` | plain |
| key | `{n} کلید` | plain |
| combination | `{n} ترکیب` | {one, other} |
| found | `{n} یافت شد` | plain |
| sold | `{n} فروخته شد` | plain |
| pts | `{n} امتیاز` | plain |

Every noun value keeps the `{n}` placeholder. Word choices: `chip` → `برچسب`
(UI filter chip), `item` → `قلم` (invoice/shop sense, as in German `Artikel`),
`bar` → `میله` (chart bar), `pts` → `امتیاز` (same as `point`, the abbreviated form).

### `make` templates (judgment calls)

All 57 keys from the German `make` object are present, in the same order, with the
same `$1`/`$2`/`$3` positions and the same three function forms
(`of2M`, `vsMonth`, `ordersSpent`).

- `ofProducts`: `$1 از $2 محصول` — German `von $2 Produkten`.
- `of2M`: `(t,n)=>`${e(n)} از 2 میلیون`` — literal `2` kept Latin (as in de `2 Mio.`).
- `orderRange`: `شماره‌های $1 – $2` — mirrors German `Nr. $1 – $2` (not a literal
  "orders" translation).
- `rankIn`: `رتبهٔ $1 در $2` / `rankMonth`: `رتبهٔ $1 این ماه` — "rank" → `رتبهٔ`
  (German uses the neutral `Nr.`; Persian `رتبهٔ` is the natural rank word).
- `vsMonth`: `(e,n,r)=>`${n} در برابر ${t(r)}`` — mirrors German `${n}, vs. ${t(r)}`,
  with `t(r)` = the Persian month name.
- `ordersSpent`: `(e,t,n,r)=>`${t} · ${n} ${n===`1`?`سفارش`:`سفارش`}, ${r}`` —
  the German ternary is kept verbatim (both branches are `سفارش`; the comparison
  `n===`1`` still works because `n` is the raw Latin-digit regex capture).
- `ofSpent` / `ofTotal`: German makes them identical (`$1 · von $2 gesamt`).
  I followed the Arabic distinction instead: `ofSpent` → `$1 · از $2 خرج‌شده`,
  `ofTotal` → `$1 · از $2 در مجموع`.
- `reportsTo`: `مدیر: $1` (as in Arabic; German is the verb phrase `berichtet an $1`).
- `roleTop`: `$1 · رأس سازمان`; `place`: `جایگاه $1` (distinct from `رتبهٔ` used for rank).
- `finished`: `در $1 تمام شد`; `placed`: `$1 ثبت شد`; `owes`: `$1 بدهکار است`;
  `missing`: `$1 کم است`; `thingsWant`: `$1 خواسته`; `itemsBought`: `$1 کالا خریده شد`.
- `at1M`: `≈ $1 در 1 میلیون` — literal `1` kept Latin (scale label, as in de `1 Mio.`).
- `customerFound`: `1 مشتری یافت شد` — literal `1` kept Latin (as in de `1 Kunde gefunden`).
- `showing`: `نمایش $1 از $2` (as in Arabic `عرض $1 من $2`; German drops the verb).

Digit rule used throughout: **literals stay Latin** (exactly as in de/en);
only values produced by the helper's `num()` formatter follow the locale
(see the digit note below).

## T()/E() — plain-string ui values render correctly: confirmed

From `extract/raw/wsq-app.js`:

```js
var w=(e,t)=>t?e.replace(/\{(\w+)\}/g,(e,n)=>n in t?t[n]:e):e;
function T(e,t){let n=_?.ui[e]??e;return w(typeof n==`object`?n.other:n,t)}
function E(e,t,n,r){let i=_?.ui[n];return i&&typeof i==`object`?w(i[v(e)]??i.other,{n:e,...r}):T(e===1?t:n,{n:e,...r})}
```

- `T(key, params)` takes `ui[key]`; if it is an object it uses `.other`, otherwise
  it uses the plain string as-is, then `w()` substitutes `{name}` placeholders.
  **All 92 fa ui values are plain strings, so they render correctly.**
- `E()` (the plural path) only treats the value as an object when it *is* one;
  with plain strings it falls back to `T()` with the singular key for `n===1` and
  the plural key otherwise — and the fa locale supplies both keys
  (`"{n} lesson"` / `"{n} lessons"` → `"{n} درس"` / `"{n} درس"`), so that path
  works too. Verified in simulation: `T("{n} lessons",{n:57})` → `"57 درس"`.
- Plural selection uses `v=e=>t.select(e)` with `t=new Intl.PluralRules(locale)`;
  for `fa-u-nu-latn`: `select(0)` → `one`, `select(1)` → `one`, `select(2)` → `other`
  (same categories as `fa` and `de`; verified live, see the digit note above).

## ✅ Digit note — locale is now `fa-u-nu-latn` (fixed 2026-12-08)

The original chunk used `locale: "fa"`, under which the patterns helper's `num()`
formatted counts in **Persian digits** (e.g. `5 rows` → `۵ سطر`) while `T()`-rendered
`{n}` counts stay Latin (`57 درس`), because `T()` substitutes the raw number.
That was inconsistent: the fa locale strings themselves are overwhelmingly
Latin-digit (1,139 Latin vs 16 Persian digits in `locale-fa.json`).

Fix: `locale: "fa-u-nu-latn"` — the same one-line fix Arabic uses
(`ar-u-nu-latn`). The `u-nu-latn` extension changes **only the numbering system**;
plural rules are untouched, and the app's own plural function (which keys on the
locale `"fa"`) is unaffected.

Measured in Node (ICU/CLDR behaviour, same in browsers):

```
new Intl.NumberFormat("fa").format(1234567)          → ۱٬۲۳۴٬۵۶۷
new Intl.NumberFormat("fa-u-nu-latn").format(1234567) → 1,234,567
new Intl.PluralRules("fa-u-nu-latn").select(0) → one
new Intl.PluralRules("fa-u-nu-latn").select(1) → one
new Intl.PluralRules("fa-u-nu-latn").select(2) → other
new Intl.PluralRules("fa-u-nu-latn").select(57) → other
```

Identical to plain `fa` plural categories (`one` for 0/1, `other` otherwise).
Regeneration changed nothing else: `diff` of the new chunk against the old one
(with the locale string normalised) is empty, and the size delta is exactly
+10 bytes (the locale string itself). The old chunk `fa-8e0d7869.js` was deleted;
only `fa-de6302b1.js` remains.

## ⚠️ RTL note — app follow-up, out of scope for this chunk

The bundle's RTL set is `b=new Set([`ar`,`he`]),x=()=>b.has(y)?` dir="rtl"`:```,
so loading locale `fa` sets `lang="fa"` but does **not** set `dir="rtl"`.
The fa chunk itself is correct, but the app (or demo harness) needs `fa` added to
that set for proper RTL rendering. I did not modify `wsq-app.js`.

## Validation (all run, all passed)

Method: `node --check` on the chunk as ESM, then a real Node import of the chunk
in a temp dir (`/tmp/fa-validate-latn/` for the 2026-12-08 re-validation;
`/tmp/fa-validate/` for the original build) with the real `patterns.js` copied next to it
as `patterns-BWNGy5xS.js`, importing the fa chunk **and** `de-app.js` side by side
and asserting the fa shape against de.

- `node --check` (ESM): parses clean.
- Top-level keys: exactly `ui/chapters/phrases/patterns/lessons`, same as de.
- Counts: ui **92**, chapters **9**, phrases **534**, lessons **57**, steps **278** —
  and per-lesson step counts match de lesson-by-lesson; slug order identical to de;
  ui/chapters/phrases key order identical to de.
- No empty ui/chapter/phrase values (0 found); every lesson step is a
  `[title, bodyHtml]` pair of non-empty strings (0 bad).
- `patterns` is an array of length **60**, same as de; replacement-kind mix matches
  de exactly (54 string templates + 6 functions); the pattern regex sequence is
  identical to de.
- Pattern smoke tests (English input → fa output, via the real helper):
  `5 rows` → `5 سطر` · `1 row` → `1 سطر` · `Jan 15` → `15 ژانویه` ·
  `1,234 of 2M` → `1,234 از 2 میلیون` · `Order 501` → `سفارش 501` ·
  `Order 501 · Desk lamp` → `سفارش 501 · Desk lamp` ·
  `Welcome, Ava!` → `خوش آمدید، Ava!` · `#3 in Math` → `رتبهٔ 3 در Math` ·
  `$100 vs the month before` → `$100 نسبت به ماه قبل` ·
  `7 customers` → `7 مشتری`.
  (All digits now Latin — the `fa-u-nu-latn` fix, verified 2026-12-08.
  Previously, with locale `fa`, the same tests rendered Persian digits:
  `۵ سطر`, `۱ سطر`, `۱٬۲۳۴ از 2 میلیون`, `۷ مشتری`.)
  (`3 orders, $120` stays untranslated — the German chunk leaves it untranslated
  too; no pattern covers that shape.)
- `T()` simulation: `T("{n} lessons",{n:57})` → `"57 درس"`;
  `T("Learn")` → `"یادگیری"`.

## Files touched

Only `~/workspace/wsq-fa-demo/translate/fa-chunk/` (the chunk, the locale copy, this
report). Nothing outside it was modified; `demo/` was not touched. Build/validation
scripts live only in `/tmp` (`/tmp/build-fa-chunk-latn.mjs`,
`/tmp/fa-validate-latn/`). The 2026-12-08 regeneration replaced
`fa-8e0d7869.js` with `fa-de6302b1.js` (locale `fa` → `fa-u-nu-latn` only) and
deleted the old chunk; `locale-fa.json` was re-copied byte-identical.
