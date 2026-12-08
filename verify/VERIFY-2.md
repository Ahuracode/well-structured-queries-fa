# WSQ fa demo — verification round 2 (VERIFY-2)

Independent re-verification of the regenerated patched demo, from scratch, with fresh
browser profiles. This round re-checks the three defects from round 1 against the claimed
fixes in `../PATCHES.md`, plus the full round-1 regression set.

## Method

- Server: `python3 -m http.server 8931 --bind 127.0.0.1`, root `demo/`
  (the mandated plain file server; killed at the end of the run).
  A second diagnostic server on port 8932 served the same files with an SPA fallback
  (`/en*` and extensionless misses → `index.html`), used ONLY to isolate whether the
  shell fa→en switch fails in the demo's client code or merely in the plain server.
  The 8932 server is a test harness, not part of the demo.
- Browser: headless Chromium `~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`
  (Google Chrome for Testing 159.0.8154.6), `--headless=new`, 1440×900, fresh profile
  `/tmp/wsq-profile-v2` (deleted and recreated for this run; no state from round 1).
- Console/exceptions/network captured via CDP (`Runtime`, `Log`, `Network` domains);
  driver `/tmp/wsq-cdp.mjs` (reused from round 1, unmodified), raw results in
  `cdp-results.json` in this directory.
- Note: the previous report `demo/verify/VERIFY.md` named in the task **does not exist**
  (no `demo/verify/` directory and no `VERIFY*.md` anywhere under `~/workspace/wsq-fa-demo`
  at the start of this run). Defect descriptions were taken from the task text and
  `../PATCHES.md` instead. This file is new (`VERIFY-2.md`); nothing was overwritten.

## Verdicts

| Check | Result |
|---|---|
| Defect 1 — shell homepage renders Persian (hydration fix) | **FIXED** |
| Defect 2 — course-app language menu has فارسی + dir sync | **FIXED** |
| Defect 3 — shell `/api/unlock/status` fetch removed | **FIXED** |
| Regression — homepage / lesson 1 / SELECT table / inner-join / no English UI prose / fa chunk loads | **PASS** |
| Regression — shell fa→en via menu | **PARTIAL / FAIL** — English content renders, but see R1 below |
| Regression — course-app fa↔en switching | **PASS** |

## Defect 1 — FIXED

- `GET /` → `document.title` = `Well Structured Queries — SQL را با تماشای اجرای آن یاد بگیرید`,
  `document.documentElement.lang = fa`, `dir = rtl`.
- Hero H1 (Persian): `Well Structured Queries: یادگیری SQL با تماشای اجرای آن`;
  nav `یادگیری / قیمت‌گذاری / فارسی / ورود`; body text Persian throughout
  (`57 درس تعاملی SQL · 9 فصل · 278 قدم متحرک`, …). Screenshot `home-fa-v2.png`.
- Zero console errors, zero exceptions, zero failed requests on `/`
  (only `Log.entryAdded` noise: Google Tag Manager `ERR_TUNNEL_CONNECTION_FAILED` —
  external analytics blocked by the sandbox egress proxy — and the pre-existing
  `/api/auth/get-session` 404, both unrelated to the demo).
- All 5 shell fa chunks requested and 200, in the port-8931 access log and in CDP
  responses: `fa-f83331fc.js`, `fa-156bfde9.js`, `fa-f9990ba0.js`, `fa-e1f5abee.js`,
  `fa-3741ef0e.js`. Course chunk `fa-de6302b1.js` also 200 (loaded by the hero iframe).
- Shell language menu opens and lists `فارسی` **checked** (✓), plus English,
  Français, Español, Português (Brasil), Deutsch, 日本語, 한국어, 繁體中文.
  Screenshot `shell-menu-v2.png`.
- Vazirmatn: `document.fonts.check('16px Vazirmatn')` → `true`, font status `loaded`;
  no tofu in any screenshot (Persian renders in Vazirmatn throughout).
- A browser-language toast appears bottom-right (`زبان شناسایی شد — به نظر می‌رسد زبان
  مرورگر شما English است…`, buttons `Switch to English` / `همین زبان بماند`).
  Expected behaviour (Chrome's language is en-US); not a defect.

## Defect 2 — FIXED

- Course-app language menu (button `FA`) opens a 22-language grid; `فارسی` entry is
  present (bottom-left, code `FA`, checked ✓, highlighted). Screenshot `app-menu-fa-v2.png`.
- Select English → app fully English, `lang = en`, `dir = ltr`, button label `EN`,
  logo at x=14 (left, not mirrored), sidebar/nav/code LTR. Zero console errors or
  exceptions on the switch. Screenshot `app-en-view-v2.png`.
  (First mouse-coordinate click missed the row and left the menu open; a second attempt
  clicking the actual row button worked, and a further real-mouse round trip also
  worked — see below. The missed click was a harness targeting issue, not an app defect.)
- Select فارسی (real mouse click on the row) → back to Persian, `lang = fa`,
  `dir = rtl`, button `FA`. Zero errors. Screenshot `app-back-fa-v2.png`.
- English persists across reload (saved `vsql:lang` preference): fresh tab loads the app
  in English (`lang = en`, `dir = ltr`, `EN`).

## Defect 3 — FIXED

- Port-8931 access log over the whole run: **0** requests to `/api/unlock/status`,
  **0** requests to `/_serverFn/` (same on the 8932 diagnostic server).
- The only 404s on 8931 were `/api/auth/get-session` (3×, pre-existing, same on
  pristine per PATCHES.md) and `/en` (1×, the menu click — plain-server limitation,
  see R1 note).

## Regression — PASS

- Homepage in Persian: `home-fa-v2.png` (nav/hero/ribbon Persian; hero iframe shows
  the course app in Persian).
- Lesson 1 (`/wsq-app/#/app-db/1`) step 1 in Persian; clicking `بعدی: صفحه یک کوئری
  می‌فرستد` advances to step 2/5 (`صفحه یک کوئری می‌فرستد`, SQL card
  `SELECT * FROM products;`, LTR). Screenshot `app-lesson1-v2.png`
  (taken after the step-through; shows step 2).
- SELECT lesson (`#/select/1`): data table `cart_items` + result set + SQL card
  `SELECT * / FROM cart_items;` in Persian; `code`/`pre` computed
  `direction: ltr; text-align: left`. Screenshot `app-select-table-v2.png`.
- Formerly-locked lesson 10 (`#/inner-join/1`): opens in Persian with full content
  (customers/orders tables, join arrows, `CREATE TABLE customers/orders` SQL card),
  no lock text (`lockText` regex `/قفل|Unlock|locked|قفل شده/i` → false).
  Screenshot `app-inner-join-v2.png`.
- No missing-string fallbacks: full rendered text of the SELECT lesson (5,000 chars)
  and the INNER JOIN lesson (2,500 chars) reviewed. Every English token is an allowed
  one: SQL keywords (`SELECT`, `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`,
  `DISTINCT`, `ORDER BY`, `LIMIT`), code/identifiers (`cart_items`, `products`,
  `postgres`, `shop.app/checkout`), table data (product/city/person names such as
  `Lamp`, `Desk`, `Paris`, `Ava`), brand (`Well-Structured Queries`), prices
  (`$351`, `$40`), or UI chrome (`Ctrl K`, `FA`). No English UI prose found.
- `fa-de6302b1.js` 200 (7 requests on 8931); Persian lesson titles render
  (`اپ‌ها چطور با دیتابیس حرف می‌زنند`, `INNER JOIN`, `SELECT`, …).

## Remaining defect

### R1 — Shell `/en` route: uncaught React #418 + stale `lang=fa dir=rtl` (mirrored chrome)

- **What:** switching the shell fa→en via its menu navigates to `/en?lesson=app-db`.
  The page content renders fully in English (title
  `Well Structured Queries - Learn SQL by Watching It Run`, nav `Learning / Pricing /
  English / Sign in`, H1 `Well Structured Queries: Learn SQL by Watching It Run`,
  embedded course app in English, LTR) — but two things are wrong:
  1. An **uncaught exception** is thrown on the `/en` load:
     `Error: Minified React error #418; visit https://react.dev/errors/418?args[]=HTML&args[]=`
     in `assets/index-CKkThKqQ.js` (stack `Hi ← Cc ← Nc ← Mu ← ju ← Au ← gu ← cd` —
     the same hydration path as defect 1). Reproduced twice: once via the menu click,
     once via a direct `/en` load.
  2. `document.documentElement.lang` stays `fa` and `dir` stays `rtl`, so the shell
     chrome is **mirrored for an English page**: logo top-right, `Sign in` button
     top-left (screenshot `shell-en-fallback-v2.png`; compare `shell-en-direct-v2.png`).
     The course-app iframe inside is correctly LTR — only the shell chrome is wrong.
- **Likely cause (inferred, not proven):** the demo ships a single `index.html` whose
  SSR snapshot is Persian; hydrating it as the `/en` route mismatches (same class as
  defect 1, which was fixed only for the fa route), and nothing updates `<html
  lang/dir>` after the failed hydration / client render.
- **Scope note:** on the mandated plain `python3 -m http.server` (port 8931) the menu
  click to `/en` **404s** (`/en` has no `index.html`), so fa→en cannot be exercised
  there at all. That 404 is the same on pristine (no `/en/index.html` in the snapshot)
  and is a server limitation, not a demo defect. R1 above was verified on the
  SPA-fallback server (port 8932); the #418 and the stale `dir=rtl` are in the demo's
  client code, not in the fallback harness.
- **Reverse direction works:** from `/en`, menu → `فارسی` navigates to
  `/?lesson=app-db` and renders fully correct Persian (`lang = fa`, `dir = rtl`,
  Persian title/H1/nav). The one exception recorded in that step's capture belongs to
  the initial `/en` load that opened the step, not to the switch back.

## URLs tested

- `http://127.0.0.1:8931/` (home, shell menu, shell fa→en click → 404 `/en`)
- `http://127.0.0.1:8931/wsq-app/` (app root)
- `http://127.0.0.1:8931/wsq-app/#/app-db/1` (lesson 1, step-through, app menu, en/fa switches)
- `http://127.0.0.1:8931/wsq-app/#/select/1` (SELECT table + SQL)
- `http://127.0.0.1:8931/wsq-app/#/inner-join/1` (lesson 10, formerly locked)
- `http://127.0.0.1:8932/` → menu fa→en → `http://127.0.0.1:8932/en?lesson=app-db`
  (diagnostic SPA-fallback server only)
- `http://127.0.0.1:8932/en` (direct load; same R1 symptoms) and back to `/`
- Live site not contacted at any point.

## Screenshots (all in `demo/verify/`, 1440×900)

| File | Shows |
|---|---|
| `home-fa-v2.png` | Shell homepage, Persian |
| `shell-menu-v2.png` | Shell language menu, فارسی checked |
| `shell-en-fallback-v2.png` | `/en` via menu on fallback server — English content, RTL-mirrored shell chrome (R1) |
| `shell-en-direct-v2.png` | Direct `/en` load (same R1 symptoms) |
| `app-root-v2.png` | Course app root, Persian |
| `app-lesson1-v2.png` | Lesson 1 after stepping to 2/5 |
| `app-select-table-v2.png` | SELECT lesson, data table + LTR SQL card |
| `app-inner-join-v2.png` | Lesson 10 INNER JOIN, unlocked, Persian |
| `app-menu-fa-v2.png` | Course-app language menu, فارسی checked |
| `app-en-view-v2.png` | Course app in English, LTR, logo left |
| `app-back-fa-v2.png` | Course app back in Persian after real-mouse round trip |

## Console summary

- Persian shell home + all course-app pages/switches: **zero** console errors,
  **zero** exceptions, **zero** failed requests.
- `/en` loads (menu click and direct, fallback server): **one uncaught React #418**
  each (see R1). No other console errors.
- Every run: `googletagmanager.com/gtag/js` `ERR_TUNNEL_CONNECTION_FAILED`
  (external analytics unreachable from the sandbox) and `/api/auth/get-session` 404
  (pre-existing, same on pristine) — neither is a demo defect.

## Access-log evidence (port 8931, whole run)

- `fa-f83331fc.js`, `fa-156bfde9.js`, `fa-f9990ba0.js`, `fa-e1f5abee.js`,
  `fa-3741ef0e.js`: 200, 2 requests each.
- `wsq-app/assets/fa-de6302b1.js`: 200, 7 requests.
- `/api/unlock/status`: 0 requests. `/_serverFn/`: 0 requests.
- 404s: `/api/auth/get-session` (3), `/en` (1, menu click on plain server).
