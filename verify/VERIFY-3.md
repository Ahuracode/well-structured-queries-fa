# WSQ fa demo — verification round 3 (VERIFY-3)

Re-verification of the R1 fix (shell `/en` route) and the patch-script
`verify/`-preservation fix, from scratch, with fresh browser profiles.
Round 2 is `VERIFY-2.md` in this directory. **Verdict: R1 is NOT fixed.**
The specified fix is implemented exactly as specified and is a real
improvement, but it does not reach zero errors: the `/en` hydration error
is a race, not a deterministic mismatch, and the pristine snapshot cannot
match both possible first renders. Full diagnosis below; do not mark R1
fixed on this evidence.

## Method

- Server: `python3 -m http.server 8931 --bind 127.0.0.1`, root `demo/`
  (the mandated plain file server; killed at the end of the run).
  `/en` → 301 → `/en/` → 200, serving `demo/en/index.html`.
- Browser: headless Chromium
  `~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`,
  `--headless=new`, 1440×900, fresh profiles (deleted and recreated per
  run; `/tmp/wsq-profile-v3`).
- Console/exceptions/network captured via CDP (`Runtime`, `Log`,
  `Network` domains); driver `/tmp/wsq-cdp.mjs` (reused from rounds 1–2,
  unmodified). Raw round-3 results in `cdp-results-v3.json` in this
  directory.
- Note: the round-2 raw file `cdp-results.json` was overwritten by this
  run (the driver writes that fixed filename; this run's results are now
  in both `cdp-results.json` and the copy `cdp-results-v3.json`). The
  round-2 raw JSON is lost; `VERIFY-2.md`'s summary of it remains.
  Future runs should point the driver at a fresh OUT dir.
- Live site not contacted at any point.

## What was changed (patch-build.mjs)

1. **R1 fix, as specified:** `patchEnIndex()` copies the pristine
   `demo/.pristine/index.html` verbatim to `demo/en/index.html`, with
   guards (must contain `<html lang="en" dir="ltr"`, the English title,
   switcher label `English`, iframe `?lang=en`; must NOT contain
   `lang="fa"` or `/assets/fa.css`; no relative `src`/`href`; final
   byte-identical check vs the pristine copy). The plain file server
   serves it for the menu click to `/en` (301 → `/en/`).
2. **Preservation fix:** `restorePristine()` now backs up every file
   under `demo/` that is neither in the pristine manifest nor generated
   by the script (e.g. all of `demo/verify/`) to a temp dir before the
   wipe and restores it afterwards. Generated files (`en/index.html`,
   the fa chunks, `fa.css`, the copied font) are always regenerated,
   never preserved. `snapshotPristine()` excludes `verify/` and `en/`.
   `PATCHES.md` documents both changes (new sections “Shell —
   `en/index.html` (Defect R1)” and “Regeneration preserves user
   files”).

## Script verification (all pass)

- Marker `verify/.preserve-marker.txt` created before the first run
  survived 4+ re-runs; all 13 round-2 files in `verify/` survived too
  (restore log: “preserved 19 user file(s)” on the final run, including
  the new `-v3` screenshots).
- IDENTICAL-TREE: hash the tree (excluding `.pristine/` and `verify/`),
  re-run, hash again → identical. Repeated after the final restore.
- `en/index.html` byte-identical to `.pristine/index.html` (`cmp`).
- `node --check` passes on all 12 patched/generated JS files: the 5 fa
  shell chunks, `wsq-app/assets/fa-de6302b1.js`, `assets/index-CKkThKqQ.js`,
  `assets/intl-C4p5CHJ4.js`, `assets/_-_locale_.index-BmyKxaas.js`,
  `assets/_-_locale_-CHzoYhOX.js`, `assets/site-header-B3C5b0-J.js`,
  `wsq-app/assets/index-CfNQlW8N.js`.

## Checks (a)–(d) from the task — all confirmed as premises

- (a) Pristine `index.html` is the English SSR snapshot:
  `<html lang="en" dir="ltr"`, English title, switcher label `English`,
  iframe `?lang=en`, zero Persian chars, zero relative `src`/`href`
  (all root-absolute `/assets/…`, `/wsq-app/…`, or absolute
  https/mailto). Verified by grep/python before applying the fix.
- (b) The patched bundle's fa-default does not override the explicit
  `/en` route: every `/en` load rendered fully English
  (`lang=en dir=ltr`, English title/H1/nav, iframe `en/ltr`) — 0
  failures of content/locale in 31 `/en` loads across all runs.
- (c) The invalidate-on-mount refresh is fa-only (`i===\`fa\``): no
  refresh fires on `/en` (no extra loader traffic observed).
- (d) The wsq-app iframe on `/en/` loads in English (`lang=en` via the
  `ke` map) in every `/en` load.

## Verdicts

| Check | Result |
|---|---|
| `/` Persian home, 0 errors | **PASS** (`home-fa-v3.png`) |
| Shell fa→en via menu: English, `lang=en dir=ltr`, logo left | **PARTIAL / FAIL** — content + chrome correct in every run, but the #418 (see R1) fired in that run |
| Shell `/en/` direct load | **PARTIAL / FAIL** — same race as the menu path |
| Shell en→fa via menu: Persian, `dir=rtl`, 0 errors | **PASS** (`shell-back-fa-v3.png`) |
| Gate bypass (lesson 10 INNER JOIN opens in Persian) | **PASS** (`app-inner-join-v3.png`, no lock text) |
| `node --check` on patched/generated JS | **PASS** (12/12) |
| Patch-script re-run preserves `verify/` + identical tree | **PASS** |

## R1 — NOT FIXED: the #418 is a race, and the snapshot cannot match both first renders

### Observed failure rate (verbatim pristine copy at /en/)

14 `/en` loads with the shipped verbatim copy, fresh profiles, plain
server: **6 threw one uncaught React error #418 each (43%)** — same
error, same fiber path as round 2 (`Hi ← Cc ← Nc ← Mu ← ju ← Au ← gu ←
cd`, `assets/index-CKkThKqQ.js`). The other 8 loads were clean. The
failing loads still rendered fully correct English with `lang=en
dir=ltr`, logo left, Sign in right (React recovers with a client
re-render); the mirrored-chrome half of R1 is fixed deterministically.
What is NOT fixed is the zero-errors bar.

Failing loads (verbatim): v3 menu-click, iso-A (direct
`/en/?lesson=app-db`), iso-C (fa→`/en/?lesson=app-db`, same tab),
dom-clean (direct `/en/`), rep-en-0 (direct `/en/`, first of 6),
link-probe (direct `/en/`). Clean loads: v3 direct, iso-B (fa→`/en/`,
same tab), dom-query, rep-en-1–5, and every en→fa switch.

### `?lesson=app-db` is NOT the trigger (isolation, 3 fresh tabs)

- A: fresh tab → `/en/?lesson=app-db` direct: **1× #418**.
- B: fresh tab → `/`, same tab `location.href='/en/'`: **0**.
- C: fresh tab → `/`, same tab `location.href='/en/?lesson=app-db'`:
  **1× #418**.
- But rep-en-0 and dom-clean failed with NO query string, so the query
  is neither necessary nor sufficient. Same-tab carryover is also
  ruled out (B clean, C fails with the same history).

### Root cause (proven, not guessed)

The pristine snapshot is the **root-route** SSR, captured at `/` on the
live site (canonical `https://wellstructuredqueries.fyi`, alternate
`en` → root URL). Its dehydrated router state carries **no locale
param**: matches are `__root__#`, `#{-$locale}#`,
`#{-$locale}##`, each `{i, u, s, l, ssr}` only — verified by evaluating
the `$R` stream in node. There is no locale param to patch. All
locale-derived hrefs in the snapshot are **unprefixed** (brand `/`,
`/pricing`, `/learn-bitcoin`, `/terms`, `/privacy`, `/?lesson=*`) —
the live site's default-locale format (en was the default there).

The patched bundle's `/en` client render derives **`/en`-prefixed**
links from the URL locale (`W` in `assets/intl-C4p5CHJ4.js`). The two
possible first client renders disagree with each other, and the single
static snapshot can match at most one:

- **Dehydrated-state first render** (locale falls back to the patched
  default `fa` → unprefixed links): matches the verbatim SSR →
  hydration succeeds → **clean, but the page keeps the SSR's
  unprefixed links** — Pricing goes to `/pricing`, i.e. the FA page.
  Silent wrong-locale navigation. (Proven: in the 6-load repeat run,
  the 5 clean loads all showed `pricingHref=/pricing`,
  `brandHref=/`, SSR radix ids `radix-_R_1oklt6_`.)
- **URL-match first render** (`en` from `/en/` → `/en`-prefixed
  links): mismatches the verbatim SSR → **#418** → React recovers
  with a client re-render (fresh radix ids `radix-_r_4_`, merged text
  nodes, CSSOM style serialization) and correct `/en` links.
  (Proven: every failing load's final DOM has exactly the
  client-rendered form; every passing load's final DOM has exactly the
  SSR-preserved form. 9/9 correlated in the repeat + cold runs.)

Which first render happens is timing-dependent (router URL resolution
vs React's first hydration render), hence the race. Cold vs warm cache
does not decide it deterministically (a fresh-profile cold load passed
once, warm loads failed once).

### Ruled out

- **Head canonical/alternate links:** the client appends its own set
  (canonical `/en`, 9 alternates incl. `fa`) in EVERY run, clean or
  failing, alongside the SSR set — a post-hydration effect, not part
  of the hydration comparison. `og:url` stays the SSR value.
- **The `?lesson=` query** (isolation above).
- **Same-tab / stored-preference carryover** (iso-B clean).
- **The fa page:** `/` hydrates deterministically clean because BOTH
  possible first renders agree with its SSR (unprefixed links either
  way: the dehydrated fallback `fa` and the `/` URL default are both
  unprefixed). Defect 1's fix is unaffected.

### Diagnostic experiment (NOT shipped): rewriting the en copy's body hrefs

As a mechanism test only (hand-edited `en/index.html`, reverted
afterwards; the script still generates the verbatim copy), the 20
locale-derived body hrefs were rewritten to `/en`-prefixed
(`href="/"→"/en"`, `/pricing`→`/en/pricing` ×4,
`/learn-bitcoin`→`/en/learn-bitcoin` ×2, `/terms`, `/privacy`,
`/?lesson=*`→`/en?lesson=*` ×11). Result over 17 `/en` loads:
**4 threw #418 (24%)** vs 6/14 (43%) verbatim — and, importantly,
**final links were `/en`-prefixed in ALL 17 outcomes** (the
wrong-locale-links issue is gone). But the race persists: 3/3 cold
fresh-profile loads threw even with the rewrite. Rewriting the hrefs
only swaps which first render mismatches; it cannot make one static
file match both. The rewrite is therefore NOT a fix either, only a
strict improvement — recorded here as the most promising lead, not
applied.

### Blocker (exact)

- **File:** `demo/en/index.html` — the SSR snapshot it serves is the
  root-route render; no per-locale SSR exists on a static host.
- **Anchor:** the `$R` stream's dehydrated matches
  (`__root__#`, `#{-$locale}#`, `#{-$locale}##`) carry loader data
  only — no locale param, no location — so the first client render's
  locale (and hence every locale-derived href) is resolved from the
  router at runtime, timing-dependently.
- **Error:** uncaught `Minified React error #418`
  (`args[]=HTML`), `Hi ← Cc ← Nc ← Mu ← ju ← Au ← gu ← cd` in
  `assets/index-CKkThKqQ.js`, on ~43% of `/en` loads (verbatim copy).
- A deterministic fix needs the first render's locale resolution to be
  deterministic — i.e. bootstrap/router ordering work in the minified
  TanStack Start entry (`hydrateRoot` + the `bo` router promise in
  `assets/index-CKkThKqQ.js`), or a dehydrated-state locale — both
  out of scope for a minimal static patch and risky for the fa page
  (defect 1), which relies on the current hydration succeeding.

## Screenshots (all in `demo/verify/`, 1440×900)

| File | Shows |
|---|---|
| `home-fa-v3.png` | Shell homepage, Persian, RTL, 0 errors |
| `shell-en-v3.png` | `/en` via menu — English, LTR, logo left, Sign in right (this run threw #418 once) |
| `shell-en-direct-v3.png` | Direct `/en/` load — same correct English chrome (this run clean) |
| `shell-back-fa-v3.png` | Back to Persian via menu — Persian, RTL, 0 errors |
| `app-inner-join-v3.png` | Lesson 10 INNER JOIN, unlocked, Persian |
| `cdp-results-v3.json` | Raw CDP results for the 5 round-3 steps above |

## Console summary

- Persian shell home, en→fa switch, gate-bypass lesson: **zero**
  console errors, **zero** exceptions, **zero** failed requests.
- `/en` loads (verbatim copy): **6 of 14 threw one uncaught React
  #418 each**. No other console errors in any run.
- Every run: `googletagmanager.com/gtag/js`
  `ERR_TUNNEL_CONNECTION_FAILED` (external analytics blocked by the
  sandbox egress proxy) and `/api/auth/get-session` 404 (pre-existing,
  same on pristine) — neither is a demo defect.

## Access-log evidence (port 8931, round-3 run)

- `GET /en` → 301 → `GET /en/` → 200 (`en/index.html` served).
- `GET /en/?lesson=app-db` → 200 (query ignored for file resolution).
- `/api/unlock/status`: 0 requests. `/_serverFn/`: 0 requests.
- 404s: `/api/auth/get-session` only (pre-existing).
