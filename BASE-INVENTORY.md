# BASE INVENTORY — wellstructuredqueries.fyi (pristine base copy)

Downloaded: 2026-12-08 16:25 UTC (2026-12-08, Tehran evening)
Source: https://wellstructuredqueries.fyi/ — public static files only, via curl. No login, no payment, no /api/ calls.
Status: PRISTINE — no file modified, patched, or renamed after download.

**Total files: 178 — total bytes: 6,698,625 (6.39 MiB)**

## Key files

- (a) Shell main bundle: `assets/index-CKkThKqQ.js` — 307,490 bytes — sha256 `da7561bec93061f71c47eb937d34f820725a6342c6fc99418aa98b96f844ed10`
- (b) Course-app main bundle: `wsq-app/assets/index-CfNQlW8N.js` — 404,156 bytes — sha256 `efd0436602dfd9287903e5a1a8974dd132b2a7b9a530695e8b302e200d8075fa`
- (c) Patterns chunk: `wsq-app/assets/patterns-BWNGy5xS.js` — 3,378 bytes — sha256 `520ae9bbf14f3982aa1f8ab927bffaec87a565f69eaef1093191a06100aa6880`
- (d) Shell `index.html` asset list (all `src`/`href` refs, 46,624 bytes):
  - CSS: `/assets/site-header-BGupbVDC.css`, `/assets/index-CKgAZpVU.css`, `/assets/_-_locale_-BIjKK5Go.css`
  - JS: `/assets/index-CKkThKqQ.js` (main), `/assets/site-header-B3C5b0-J.js`, `/assets/AuthContext-Colf3MSk.js`, `/assets/auth-client-D5yldvLZ.js`, `/assets/useSelector-ClkdxwWW.js`, `/assets/useParams-Cz7MkEVA.js`, `/assets/use-course-checkout-B5_ALf9M.js`, `/assets/language-preference-DSgI0SIR.js`, `/assets/preload-helper-CMHF54qH.js`, `/assets/rolldown-runtime-XKyaHtl9.js`, `/assets/intl-C4p5CHJ4.js`, `/assets/x-8YIbMOun.js`, locale stubs `/assets/{de,en,es,fr,ja,ko,pt-BR,zh-Hant}-*.js`, route chunks `/assets/_-_locale_.*.js`
  - Images/icons: `/favicon.ico`, `/favicon.svg`, `/logo.png`, `/og-image.png`
  - Other: `/sitemap.xml`, `/robots.txt`
  - External (NOT downloaded, third-party): `https://www.googletagmanager.com/gtag/js?id=G-R5NLK2W64F` (Google Analytics)

## Verification — NO DRIFT vs. earlier extraction

Course-app main bundle `demo/wsq-app/assets/index-CfNQlW8N.js` vs `extract/raw/wsq-app.js`: **IDENTICAL** — 404,156 bytes, sha256 `efd0436602dfd9287903e5a1a8974dd132b2a7b9a530695e8b302e200d8075fa`.
Shell main bundle `demo/assets/index-CKkThKqQ.js` vs `extract/raw/index.js`: **IDENTICAL** — 307,490 bytes, sha256 `da7561bec93061f71c47eb937d34f820725a6342c6fc99418aa98b96f844ed10`.
Patterns chunk `demo/wsq-app/assets/patterns-BWNGy5xS.js` vs `extract/raw/patterns.js`: **IDENTICAL** — 3,378 bytes, sha256 `520ae9bbf14f3982aa1f8ab927bffaec87a565f69eaef1093191a06100aa6880`.
Locale chunks also byte-identical to extract: ar (`55065546…`), de (`dd6f70ec…`), he (`6e752474…`).
**Conclusion: the live site has NOT changed since the extraction. No drift.**

## Failed downloads (genuinely absent on the live site — all HTTP 404)

- `/favicon-32.png` — 404 (site only ships favicon.ico + favicon.svg)
- `/apple-touch-icon.png` — 404 (not shipped)
- `/site.webmanifest` — 404 (not shipped)
- NOTE: 21 chunk names were first tried at the wrong base path `/assets/<name>.js` (Vite `__vite__mapDeps` lists them as bare `assets/...` relative to the importing module). They 404 there, but all 21 exist at `/wsq-app/assets/<name>.js` (20 locale chunks + patterns) and were downloaded successfully. The bogus 14 KB 404-HTML bodies initially saved under those wrong paths were deleted; no error-page content remains in the tree (verified by content scan).
- No transient failures; no retries needed beyond the single planned retry path (unused).

## Notes / caveats

- The shell's `index.html` embeds a TanStack Start SSR page; its `../messages/<section>/<locale>.json` strings are virtual keys in a lazy-import map, not real URLs — the real payloads are the hashed `./<locale>-<hash>.js` chunks in `/assets/`, all 103 downloaded (incl. `stage-DVlJlZQJ.js` from the exam chunk).
- Locale routes (`/de`, `/es`, `/fr`, `/ja`, `/ko`, `/pt-BR`, `/zh-Hant` in sitemap.xml) are server-rendered variants of the same shell; only the root shell `index.html` was snapshotted, per task scope.
- `download-log.json` in this directory records the HTTP status/size of the first download pass (103 URLs; the 21 mis-pathed 404s in that log are the wrong-base attempts documented above, superseded by the successful `/wsq-app/assets/` downloads).
- Course-app locale chunks downloaded (21): ar, de, el, es, fr, he, hi, id, it, ja, ko, nl, pl, pt, ru, tr, uk, vi, zh-Hans, zh-Hant + patterns.
- Course-app fonts downloaded (4 woff2, referenced by `wsq-app/assets/index-BppmqLjf.css`): Inter latin + latin-ext, JetBrains Mono latin + latin-ext.

## Per-directory listing

### ./ — 8 files, 169,933 bytes

- `download-log.json` — 8,144 bytes
- `favicon.ico` — 14,510 bytes
- `favicon.svg` — 361 bytes
- `index.html` — 46,624 bytes
- `logo.png` — 1,944 bytes
- `og-image.png` — 75,291 bytes
- `robots.txt` — 116 bytes
- `sitemap.xml` — 22,943 bytes

### ./assets/ — 142 files, 2,423,051 bytes

- `AuthContext-Colf3MSk.js` — 907 bytes
- `_-_locale_-BCBIEHOg.css` — 23,918 bytes
- `_-_locale_-BIjKK5Go.css` — 2,049 bytes
- `_-_locale_-CHzoYhOX.js` — 3,646 bytes
- `_-_locale_-DtoMekGy.css` — 4,893 bytes
- `_-_locale_-sT9eF66a.js` — 162 bytes
- `_-_locale_._-DgmR5sOv.js` — 154 bytes
- `_-_locale_.admin-CEfh0PVR.js` — 368 bytes
- `_-_locale_.admin.audit-CxCjRehh.js` — 8,533 bytes
- `_-_locale_.admin.email-B2SJQwPL.js` — 9,064 bytes
- `_-_locale_.admin.index-3-oUSmwk.js` — 6,690 bytes
- `_-_locale_.admin.payments-B9Tq7pBm.js` — 6,036 bytes
- `_-_locale_.admin.settings-BtkSEFBj.js` — 28,570 bytes
- `_-_locale_.admin.subscriptions-Che0Q-Ws.js` — 6,236 bytes
- `_-_locale_.admin.users-BZLZYbu7.js` — 7,954 bytes
- `_-_locale_.admin.users._id-CpJCQDCq.js` — 19,274 bytes
- `_-_locale_.dashboard-CAqAoYeR.js` — 141 bytes
- `_-_locale_.dashboard.index-D0PZSAdA.js` — 11,112 bytes
- `_-_locale_.exam-Cd-vHAMR.js` — 94,667 bytes
- `_-_locale_.index-BmyKxaas.js` — 12,199 bytes
- `_-_locale_.learn-arduino-Ic8HhZMF.js` — 18,311 bytes
- `_-_locale_.learn-bitcoin-DX-lnpge.js` — 200,270 bytes
- `_-_locale_.not-found--b-oIzE9.js` — 154 bytes
- `_-_locale_.pricing-BXvmhfRF.js` — 7,697 bytes
- `_-_locale_.privacy-VLK9cxgu.js` — 1,118 bytes
- `_-_locale_.subscriptions-CAqAoYeR.js` — 141 bytes
- `_-_locale_.subscriptions.index-COi-ufbC.js` — 8,736 bytes
- `_-_locale_.terms-CwaPv7Ea.js` — 2,251 bytes
- `admin-shell-Cw0kM7rq.js` — 4,213 bytes
- `arrow-down-TViZUdeY.js` — 167 bytes
- `arrow-left-BCPkw2X8.js` — 167 bytes
- `arrow-right-C24-inHA.js` — 167 bytes
- `arrow-up-right-j-KVSgQl.js` — 168 bytes
- `auth-client-D5yldvLZ.js` — 31,360 bytes
- `badge-BlBNsvNZ.js` — 810 bytes
- `billing-BRhBs3T7.js` — 67 bytes
- `calendar-BtBONsAu.js` — 260 bytes
- `checkbox-DmxgN9jC.js` — 4,437 bytes
- `chevron-left-CiT4783B.js` — 132 bytes
- `circle-x-oYPlvAQC.js` — 333 bytes
- `clock-dwKZO235.js` — 186 bytes
- `credit-card-2nXH5X7e.js` — 209 bytes
- `de-9vlRr-o5.js` — 2,446 bytes
- `de-BEzU0Ff_.js` — 4,287 bytes
- `de-C4c5PuWf.js` — 1,683 bytes
- `de-CYcM-mm6.js` — 3,876 bytes
- `de-CqKhRRja.js` — 4,398 bytes
- `de-DYGy42jc.js` — 300 bytes
- `de-Djs2Gfyk.js` — 2,855 bytes
- `de-DyVbKjTS.js` — 11,547 bytes
- `en-B1KKYukE.js` — 1,470 bytes
- `en-BJ6N5XHv.js` — 279 bytes
- `en-C7SulD8d.js` — 12,235 bytes
- `en-CK-poTys.js` — 2,587 bytes
- `en-CeO-2R0Q.js` — 2,866 bytes
- `en-Cj9Ce3CX.js` — 2,635 bytes
- `en-DIYXiw9d.js` — 1,667 bytes
- `en-De3Q8WQs.js` — 3,559 bytes
- `en-Dqw0EbP6.js` — 994 bytes
- `en-DuHZYKAb.js` — 13,496 bytes
- `en-kBisICEx.js` — 1,527 bytes
- `en-zTssLARm.js` — 4,225 bytes
- `en-z_Uqo8Xl.js` — 3,307 bytes
- `es-5pbm9Nby.js` — 2,389 bytes
- `es-BFkYUYqD.js` — 3,893 bytes
- `es-BPjuA-Cw.js` — 3,837 bytes
- `es-BShKZyCA.js` — 1,700 bytes
- `es-BTPIGw1Q.js` — 2,847 bytes
- `es-CLtN7iMf.js` — 11,792 bytes
- `es-DHKPVXtN.js` — 290 bytes
- `es-DTdY6Yy2.js` — 4,365 bytes
- `fr-BezHM0lB.js` — 12,140 bytes
- `fr-Bn_maHxg.js` — 4,255 bytes
- `fr-C9fyEvZu.js` — 4,526 bytes
- `fr-DEJqrjau.js` — 303 bytes
- `fr-YuG-sRIi.js` — 2,846 bytes
- `fr-o2u4ISbg.js` — 2,476 bytes
- `fr-pZf4s2gD.js` — 1,712 bytes
- `fr-xTXtwkvy.js` — 4,240 bytes
- `index-CKgAZpVU.css` — 118,197 bytes
- `index-CKkThKqQ.js` — 307,490 bytes
- `intl-C4p5CHJ4.js` — 6,331 bytes
- `ja-B-4Z2KJ1.js` — 5,091 bytes
- `ja-B0Pglq3Z.js` — 3,301 bytes
- `ja-BDGNBx-X.js` — 349 bytes
- `ja-CST4emaK.js` — 4,758 bytes
- `ja-Ciemw1TX.js` — 1,992 bytes
- `ja-CkoOljkS.js` — 12,111 bytes
- `ja-Z7e3tYbG.js` — 4,162 bytes
- `ja-yIn3WSJ9.js` — 2,777 bytes
- `ko--TJtCNP0.js` — 4,792 bytes
- `ko-B-iTeAaB.js` — 3,573 bytes
- `ko-B0woqxOA.js` — 3,035 bytes
- `ko-B5P9Euvz.js` — 1,789 bytes
- `ko-B9fpPxvH.js` — 12,025 bytes
- `ko-BjJ7zX_a.js` — 4,328 bytes
- `ko-CDKQtYFJ.js` — 2,696 bytes
- `ko-CpIi3aPp.js` — 338 bytes
- `language-preference-DSgI0SIR.js` — 40,409 bytes
- `preload-helper-CMHF54qH.js` — 5,147 bytes
- `pt-BR-BSj2cYo8.js` — 3,841 bytes
- `pt-BR-C1oTGaXu.js` — 300 bytes
- `pt-BR-C4aXzljZ.js` — 11,559 bytes
- `pt-BR-CiPmBXIW.js` — 3,919 bytes
- `pt-BR-CyqW6J6N.js` — 2,424 bytes
- `pt-BR-DCPVd8V_.js` — 2,787 bytes
- `pt-BR-DoM7Fn9W.js` — 4,312 bytes
- `pt-BR-nzjKQ1jF.js` — 1,679 bytes
- `rolldown-runtime-XKyaHtl9.js` — 726 bytes
- `rotate-ccw-VqEISeWg.js` — 202 bytes
- `search-CHXQIC4C.js` — 175 bytes
- `select-pXsv8zpB.js` — 22,209 bytes
- `site-header-B3C5b0-J.js` — 139,490 bytes
- `site-header-BGupbVDC.css` — 6,151 bytes
- `stage-DVlJlZQJ.js` — 860,311 bytes
- `table-dD35snSJ.js` — 1,618 bytes
- `textarea-oJeZ66MZ.js` — 596 bytes
- `themes-o9j0T8Bz.js` — 661 bytes
- `use-admin-Ley4LBCa.js` — 678 bytes
- `use-course-checkout-B5_ALf9M.js` — 2,363 bytes
- `use-require-auth-9NzMDj8Y.js` — 518 bytes
- `useParams-Cz7MkEVA.js` — 254 bytes
- `useSelector-ClkdxwWW.js` — 69,233 bytes
- `wallet-RNVn76-u.js` — 584 bytes
- `x-8YIbMOun.js` — 157 bytes
- `zh-0KX5lD1S.js` — 1,557 bytes
- `zh-9tP0vp6_.js` — 2,705 bytes
- `zh-BvlZLJtc.js` — 13,354 bytes
- `zh-DDW4fivk.js` — 1,379 bytes
- `zh-Hant-BGv3CL4b.js` — 2,886 bytes
- `zh-Hant-BI8cQfhy.js` — 1,379 bytes
- `zh-Hant-BsrmHW8D.js` — 2,705 bytes
- `zh-Hant-C42dde4N.js` — 2,384 bytes
- `zh-Hant-CGLtW3yX.js` — 2,590 bytes
- `zh-Hant-CX_E7V1_.js` — 1,560 bytes
- `zh-Hant-D8zqs0N3.js` — 275 bytes
- `zh-Hant-DOwUgksk.js` — 13,465 bytes
- `zh-Hant-DtNCU_Qv.js` — 948 bytes
- `zh-Hant-euEhG45Z.js` — 3,025 bytes
- `zh-Hant-i0xCPJuo.js` — 1,485 bytes
- `zh-Hant-kUMs4Phb.js` — 12,061 bytes
- `zh-Hant-kdW2rPjB.js` — 4,078 bytes

### ./wsq-app/ — 1 files, 1,086 bytes

- `index.html` — 1,086 bytes

### ./wsq-app/assets/ — 27 files, 4,104,555 bytes

- `ar-D9FYKtDz.js` — 183,516 bytes
- `de-CRrJNPXz.js` — 151,544 bytes
- `el-BDgBcXe9.js` — 244,008 bytes
- `es-DKP6rFmN.js` — 153,240 bytes
- `fr-BY0Df2m9.js` — 157,820 bytes
- `he-BHDYBNi6.js` — 179,811 bytes
- `hi-BwJ-oCVI.js` — 276,771 bytes
- `id-mHqTb1xA.js` — 147,267 bytes
- `index-BppmqLjf.css` — 62,907 bytes
- `index-CfNQlW8N.js` — 404,156 bytes
- `inter-latin-ext-wght-normal-DO1Apj_S.woff2` — 85,068 bytes
- `inter-latin-wght-normal-Dx4kXJAl.woff2` — 48,256 bytes
- `it-DZ1Rb6lq.js` — 148,443 bytes
- `ja-Cv5KZZb5.js` — 175,338 bytes
- `jetbrains-mono-latin-ext-wght-normal-DBQx-q_a.woff2` — 15,196 bytes
- `jetbrains-mono-latin-wght-normal-B9CIFXIH.woff2` — 40,404 bytes
- `ko-CyNxcr31.js` — 164,144 bytes
- `nl-CuAoUQ0_.js` — 146,506 bytes
- `patterns-BWNGy5xS.js` — 3,378 bytes
- `pl-Cp3TUgah.js` — 146,152 bytes
- `pt-BA2Whu4H.js` — 147,366 bytes
- `ru-BCw1VZzZ.js` — 222,219 bytes
- `tr-Sm34Eo17.js` — 150,350 bytes
- `uk-P-XpSJl4.js` — 216,776 bytes
- `vi-CFJVgUXb.js` — 163,125 bytes
- `zh-Hans-CzWIL8FJ.js` — 135,256 bytes
- `zh-Hant-DOE9j2s1.js` — 135,538 bytes
