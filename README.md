# Well-Structured Queries — Persian (فارسی) Translation Demo

> **A Persian translation demo, built for the author's review, so Persian can be added to the official site.**

- **Original course:** [Well-Structured Queries](https://wellstructuredqueries.fyi) — an interactive SQL course by **Dilum Sanjaya**. All content, design, code, and the course itself are his work.
- **This repo:** a complete Persian translation of the course, packaged as a working static demo. It is a **review demo, not a redistribution**: the unlock gate is bypassed here so the author can review all 57 lessons, and nothing is sold or published as a competing product. If Persian is accepted, the translation belongs in the official site.
- **Status:** translation complete and verified (see `verify/VERIFY-3.md`).

## What is translated

| Part | Coverage |
|---|---|
| Course lessons | **57 lessons, 278 steps, 9 chapters** — every title and step body |
| Course UI strings | 92 keys |
| Demo-shop phrases | 534 keys |
| Marketing shell | home, common, course-pricing, not-found, auth — 218 strings |
| Shell namespaces left in English (fallback) | admin, dashboard, exam, explorer, pricing, privacy, subscriptions, terms |

**Kept in English by design:** SQL code and DDL, table/column identifiers, database seed data, SQL keywords and clauses (SELECT, WHERE, GROUP BY, JOIN, …), technical terms (subquery, window function, index, B-tree, transaction, …), Postgres error messages, product/data names, prices ($5 / $10), and Latin digits throughout (the locale uses `fa-u-nu-latn` so counts render as `57 درس`, not `۵۷ درس`).

## How to run the demo

Serve this directory over HTTP (it is a static site; opening `index.html` via `file://` will not work because the app loads ES modules):

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

- `/` opens in **Persian** by default (RTL, Vazirmatn font).
- `/en/` opens the English version. The language switcher in both the shell and the course app switches between فارسی and English.
- All 57 lessons open in this demo (the paywall gate is bypassed here only).

## How it was built

The demo is produced by patching the site's own static build (downloaded 2026-12-08, byte-identical to the live site at the time):

- `patch-build.mjs` — the re-runnable build script. It restores the pristine base from `.pristine/`, generates the Persian locale chunks, applies every patch (exact-match anchors, aborts unless each matches exactly once), and verifies the result. Run `node patch-build.mjs` to regenerate. Running it twice produces a byte-identical tree.
- `fa-chunk/fa-de6302b1.js` — the Persian course-app locale chunk (`fa-u-nu-latn`), generated from `fa-chunk/locale-fa.json` in the app's own chunk format. See `fa-chunk/FA-CHUNK-REPORT.md`.
- `PATCHES.md` — file-by-file list of every patch and why it exists.
- `.pristine/` — the untouched original static files (with a sha256 manifest), so the demo can always be regenerated.
- `verify/` — verification reports and screenshots (`VERIFY-3.md` is the latest: homepage, lessons, gate bypass, language switching, console checks).

## Known limitations (static demo only)

- **English view hydration race:** on the static host, `/en/` throws one React hydration error (#418) on roughly 40% of loads. It self-recovers to a correct English render; the Persian side is unaffected (0 errors, deterministic). This is an artifact of serving a root-route SSR snapshot at `/en/` — the live site renders each locale server-side and does not have this issue.
- **Offline API calls:** `/api/unlock/status` and `/api/auth/get-session` return 404 in this static demo (expected — there is no backend here). The course-app unlock call is bypassed; the shell's is answered locally.
- **Google Analytics** fails offline (sandbox blocks it); irrelevant to the demo.

## Layout

```
index.html            Persian shell homepage (lang=fa, dir=rtl)
en/index.html         English SSR snapshot for /en/
wsq-app/              the course app (Persian locale chunk: assets/fa-de6302b1.js)
assets/               shell assets + generated fa shell chunks (fa-*.js)
fa-chunk/             standalone Persian course locale chunk + source JSON + report
.pristine/            untouched original build (regeneration source)
patch-build.mjs       re-runnable build script
PATCHES.md            every patch, file by file
verify/               verification reports + screenshots
```

---

# نسخهٔ نمایشی ترجمهٔ فارسی Well-Structured Queries

> **دموی ترجمهٔ فارسی، ساخته‌شده برای بررسی نویسنده، تا زبان فارسی به سایت رسمی اضافه شود.**

- **دورهٔ اصلی:** [Well-Structured Queries](https://wellstructuredqueries.fyi) — دورهٔ تعاملی SQL اثر **دیلوم سانجایا**. همهٔ محتوا، طراحی، کد و خود دوره متعلق به اوست.
- **این مخزن:** ترجمهٔ کامل فارسی دوره، به‌صورت یک دموی استاتیکِ کارا. این یک **دموی بررسی است، نه بازنشر**: قفل پرداخت در این دمو برداشته شده تا نویسنده بتواند هر ۵۷ درس را بررسی کند؛ چیزی فروخته یا به‌عنوان محصول رقیب منتشر نمی‌شود. در صورت پذیرش فارسی، ترجمه باید در سایت رسمی قرار گیرد.
- **وضعیت:** ترجمه کامل و بررسی‌شده است (نگاه کنید به `verify/VERIFY-3.md`).

## چه چیزی ترجمه شده

| بخش | پوشش |
|---|---|
| درس‌های دوره | **۵۷ درس، ۲۷۸ قدم، ۹ فصل** — همهٔ عنوان‌ها و متن قدم‌ها |
| رشته‌های رابط کاربری دوره | ۹۲ کلید |
| عبارت‌های فروشگاه نمایشی | ۵۳۴ کلید |
| پوستهٔ بازاریابی | home ،common ،course-pricing ،not-found ،auth — ‏۲۱۸ رشته |
| فضای نام‌های پوسته که انگلیسی مانده‌اند (fallback) | admin ،dashboard ،exam ،explorer ،pricing ،privacy ،subscriptions ،terms |

**به‌عمد انگلیسی مانده‌اند:** کد و DDL اس‌کیوال، نام جدول‌ها و ستون‌ها، داده‌های دیتابیس، کلیدواژه‌ها و بندهای SQL (SELECT ،WHERE ،GROUP BY ،JOIN و...)، اصطلاحات تخصصی (subquery ،window function ،index ،B-tree ،transaction و...)، پیام‌های خطای Postgres، نام محصولات و داده‌ها، قیمت‌ها (۵ و ۱۰ دلار) و ارقام لاتین در همه‌جا (لوکال `fa-u-nu-latn` است تا شمارش‌ها به‌صورت `57 درس` نمایش داده شوند، نه `۵۷ درس`).

## اجرای دمو

این پوشه را با یک سرور HTTP ساده سرو کنید (باز کردن `index.html` با `file://` کار نمی‌کند چون اپ ماژول‌های ES را لود می‌کند):

```bash
python3 -m http.server 8000
# باز کنید http://localhost:8000/
```

- مسیر `/` به‌صورت پیش‌فرض **فارسی** باز می‌شود (راست‌چین، فونت وزیرمتن).
- مسیر `/en/` نسخهٔ انگلیسی را باز می‌کند. تغییر زبان در پوسته و در اپ دوره، بین فارسی و English جابه‌جا می‌شود.
- در این دمو هر ۵۷ درس باز می‌شوند (قفل پرداخت فقط در این دمو برداشته شده است).

## چطور ساخته شد

دمو با پچ کردن بیلد استاتیک خود سایت ساخته شده است (دانلود شده در ۸ دسامبر ۲۰۲۶، بایت‌به‌بایت برابر سایت زنده در آن زمان):

- `patch-build.mjs` — اسکریپت ساخت که دوباره قابل اجراست. از `.pristine/` نسخهٔ دست‌نخورده را برمی‌گرداند، چانک‌های لوکال فارسی را می‌سازد، همهٔ پچ‌ها را اعمال می‌کند (با لنگر دقیق؛ اگر هر لنگر دقیقاً یک بار تطابق نداشته باشد متوقف می‌شود) و نتیجه را بررسی می‌کند. با `node patch-build.mjs` دوباره ساخته می‌شود؛ دو بار اجرا درخت بایت‌به‌بایت یکسان می‌دهد.
- `fa-chunk/fa-de6302b1.js` — چانک لوکال فارسی اپ دوره (`fa-u-nu-latn`)، ساخته‌شده از `fa-chunk/locale-fa.json` با همان فرمت چانک خود اپ. نگاه کنید به `fa-chunk/FA-CHUNK-REPORT.md`.
- `PATCHES.md` — فهرست فایل‌به‌فایل همهٔ پچ‌ها و دلیل هر کدام.
- `.pristine/` — فایل‌های دست‌نخوردهٔ اصلی (با مانیفست sha256) تا دمو همیشه قابل بازسازی باشد.
- `verify/` — گزارش‌ها و اسکرین‌شات‌های بررسی (`VERIFY-3.md` جدیدترین است: صفحهٔ اصلی، درس‌ها، برداشتن قفل، تغییر زبان، بررسی کنسول).

## محدودیت‌های شناخته‌شده (فقط در دموی استاتیک)

- **مسابقهٔ hydration در نمای انگلیسی:** در هاست استاتیک، مسیر `/en/` در حدود ۴۰٪ بارگذاری‌ها یک خطای hydration ری‌اکت (#418) می‌دهد. خودش را بازیابی می‌کند و رندر انگلیسی درست می‌شود؛ سمت فارسی بی‌تأثیر است (۰ خطا، قطعی). این مصنوع سرو کردن اسنپ‌شات SSR مسیر ریشه در `/en/` است — سایت زنده هر لوکال را سمت سرور رندر می‌کند و این مشکل را ندارد.
- **فراخوانی‌های آفلاین API:** در این دموی استاتیک `/api/unlock/status` و `/api/auth/get-session` ‏404 می‌دهند (طبیعی است — بک‌اندی اینجا نیست). فراخوانی اپ دوره برداشته شده؛ فراخوانی پوسته به‌صورت محلی جواب داده می‌شود.
- **گوگل آنالیتیکس** به‌صورت آفلاین خطا می‌دهد (سندباکس جلویش را می‌گیرد)؛ ربطی به دمو ندارد.
