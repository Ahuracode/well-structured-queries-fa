// Patch-build for the Persian (fa) demo of Well-Structured Queries.
// Regenerates the entire patched demo in this directory from pristine inputs.
// Usage: node patch-build.mjs   (run from anywhere; paths resolve from this file)
// Re-runnable: every run restores the pristine snapshot, then re-applies every
// patch. Running it twice yields a byte-identical tree (verify with the
// re-run check at the end of the parent task, or: run, hash the tree, run again).
//
// Layout:
//   .pristine/            pristine snapshot of the downloaded base (created on
//                         first run, verified against a sha256 manifest on
//                         every later run). Never edited by hand.
//   patch-build.mjs       this script (canonical copy; kept out of .pristine).
//   PATCHES.md            file-by-file list of what changed and why (rewritten
//                         by this script on every run, so it never drifts).
//   assets/fa-*.js        generated Persian shell message chunks (5).
//   assets/fa.css         Persian font + RTL overrides for the shell.
//   assets/fonts/vazirmatn-arabic.woff2   Persian font (copied).
//   en/index.html         English SSR snapshot (verbatim pristine copy) for
//                         the /en/ route — Defect R1 fix. Any static host
//                         serves it; the menu click to /en lands here.
//   verify/               verification reports + screenshots. NOT part of the
//                         demo and NOT in the pristine manifest: preserved
//                         across re-runs, never wiped (see restorePristine).
//   wsq-app/assets/fa-de6302b1.js   Persian course chunk (copied, hash-checked).
//   wsq-app/assets/fa.css + wsq-app/assets/fonts/...  same font, course app.
//
// Inputs (read-only, never modified by this script):
//   ../translate/shell-fa.json          shell messages (5 namespaces, 218 leaves)
//   ../translate/fa-chunk/fa-de6302b1.js  course chunk (sha256 de6302b1..., 216739 B)
//   ../extract/raw/shell-en/*.js        English shell chunks (format + key-order reference)
//   ../../protocol-explorer-fa/assets/fonts/vazirmatn-arabic.woff2
//
// Every patch uses an exact-match anchor and aborts unless it matches exactly
// once. No fuzzy patching, no guessing: if an anchor drifts, the script stops
// and says which one.
//
// Patches, in order (see PATCHES.md for the full file-by-file list):
//   A. course app bundle: mapDeps + fa locale entry + RTL set + paywall bypass
//      (demo only) + default language fa + fa language-menu entry + runtime
//      dir sync (C() sets documentElement.dir from the RTL set).
//   B. shell intl registry: fa in locales/names/tags/dir, default locale fa.
//   C. shell message chunks: generate 5 fa chunks, register them in the glob map.
//   D. shell default-locale routing: /fa/ 308s to the unprefixed path (which is
//      now fa); /en/ stays as the explicit English route.
//   E. not-found page (Mu) + "Switch to ..." labels + iframe ?lang= map.
//   F. index.html (shell + course app): lang/dir, Persian title/description,
//      switcher label fa, fa chunk preloads x5, fa.css link at the END of head
//      (a mid-head link breaks React 19 hydration — see patchHtml).
//   G. hydration fix (Defect 1): root + home loader server functions resolve
//      offline (dehydrated values); home route invalidates the router once on
//      mount so the fa loaders re-run and the page renders Persian.
//   H. shell unlock fetch neutralized (Defect 3): resolved locked, no request.
//   I. en/index.html: verbatim pristine English SSR snapshot at /en/ (R1).
//      The single patched index.html carries the Persian SSR snapshot, so
//      hydrating it as /en mismatched (#418) and left <html lang/dir> fa/rtl.
//   J. regeneration preserves demo/verify/ and any other user-added files
//      under demo/ that are neither in the pristine manifest nor generated
//      by this script (see restorePristine).
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, cpSync, readdirSync, statSync, mkdtempSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DEMO = dirname(fileURLToPath(import.meta.url));
const TRANSLATE = resolve(DEMO, '..', 'translate');
const EXTRACT = resolve(DEMO, '..', 'extract');
const FONT_SRC = resolve(DEMO, '..', '..', 'protocol-explorer-fa', 'assets', 'fonts', 'vazirmatn-arabic.woff2');
const PRISTINE = join(DEMO, '.pristine');
const MANIFEST_NAME = 'PRISTINE-MANIFEST.json';

// Pristine base fingerprints (from demo/BASE-INVENTORY.md). The snapshot is only
// taken when the tree still matches these, so a first run on an already-patched
// tree aborts instead of snapshotting patched files as "pristine".
const PRISTINE_COURSE_SHA = 'efd0436602dfd9287903e5a1a8974dd132b2a7b9a530695e8b302e200d8075fa';
const PRISTINE_SHELL_SHA = 'da7561bec93061f71c47eb937d34f820725a6342c6fc99418aa98b96f844ed10';
const FA_COURSE_CHUNK = { name: 'fa-de6302b1.js', sha256: 'de6302b170f129a2cd1f346c93dcaa2aac8669efbada9a715cb688a5ede5f35b', size: 216739 };
const FONT_SHA = '84a382e46c30fb4f73d0e3800c16d0af15888e2731e57fa5f93e2c29a2c6a957';

function sha256(buf) { return createHash('sha256').update(buf).digest('hex'); }
function sha8(buf) { return sha256(buf).slice(0, 8); }
function read(p) { return readFileSync(p, 'utf8'); }
function readBuf(p) { return readFileSync(p); }
function write(p, s) { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, s); }

function count(hay, needle) { return hay.split(needle).length - 1; }
function mustOnce(hay, needle, label) {
  const n = count(hay, needle);
  if (n !== 1) throw new Error(label + ': expected exactly 1 occurrence, found ' + n + ': ' + needle.slice(0, 100));
}
function replaceOnce(hay, needle, replacement, label) {
  mustOnce(hay, needle, label);
  return hay.replace(needle, replacement);
}
function mustAbsent(hay, needle, label) {
  const n = count(hay, needle);
  if (n !== 0) throw new Error(label + ': old anchor still present ' + n + ' time(s): ' + needle.slice(0, 100));
}
function mustPresent(hay, needle, label) {
  const n = count(hay, needle);
  if (n < 1) throw new Error(label + ': new anchor missing: ' + needle.slice(0, 100));
}

// ---------- pristine snapshot + restore ----------
function listFiles(dir, base = dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...listFiles(p, base));
    else if (e.isFile()) out.push(relative(base, p));
  }
  return out.sort();
}

function snapshotPristine() {
  // Prove the current tree is still pristine before snapshotting it.
  const courseSha = sha256(readBuf(join(DEMO, 'wsq-app', 'assets', 'index-CfNQlW8N.js')));
  const shellSha = sha256(readBuf(join(DEMO, 'assets', 'index-CKkThKqQ.js')));
  if (courseSha !== PRISTINE_COURSE_SHA) throw new Error('course bundle is not pristine (sha ' + courseSha + '); refusing to snapshot');
  if (shellSha !== PRISTINE_SHELL_SHA) throw new Error('shell bundle is not pristine (sha ' + shellSha + '); refusing to snapshot');
  mkdirSync(PRISTINE, { recursive: true });
  const manifest = {};
  for (const rel of listFiles(DEMO)) {
    if (rel.startsWith('.pristine' + sep) || rel === 'patch-build.mjs' || rel === 'PATCHES.md') continue;
    // verify/ is the verification workspace and en/ is generated output —
    // neither is part of the downloaded base, so neither is snapshotted.
    if (rel === 'verify' || rel.startsWith('verify' + sep) || rel === 'en' || rel.startsWith('en' + sep)) continue;
    cpSync(join(DEMO, rel), join(PRISTINE, rel));
    manifest[rel] = sha256(readBuf(join(PRISTINE, rel)));
  }
  writeFileSync(join(PRISTINE, MANIFEST_NAME), JSON.stringify(manifest, null, 1) + '\n');
  console.log('snapshot: .pristine/ created (' + Object.keys(manifest).length + ' files, manifest written)');
}

function verifyPristine() {
  const manifest = JSON.parse(readFileSync(join(PRISTINE, MANIFEST_NAME), 'utf8'));
  for (const [rel, sha] of Object.entries(manifest)) {
    const p = join(PRISTINE, rel);
    if (!existsSync(p)) throw new Error('pristine snapshot missing file: ' + rel);
    if (sha256(readBuf(p)) !== sha) throw new Error('pristine snapshot drifted (hash mismatch): ' + rel);
  }
  const extra = listFiles(PRISTINE).filter((r) => r !== MANIFEST_NAME && !(r in manifest));
  if (extra.length) throw new Error('pristine snapshot has unexpected files: ' + extra.join(', '));
  console.log('snapshot: .pristine/ verified against manifest (' + Object.keys(manifest).length + ' files)');
}

// Generated output paths (not in the pristine manifest) that this script
// owns and regenerates on every run. They are NOT preserved across a re-run:
// a stale copy must never survive a regeneration that changes or drops them.
function isGeneratedExtra(rel) {
  if (rel === 'en' + sep + 'index.html') return true;
  if (/^assets[\\/]fa-[0-9a-f]{8}\.js$/.test(rel)) return true; // generated fa shell chunks
  if (rel === 'assets' + sep + 'fa.css' || rel === 'wsq-app' + sep + 'assets' + sep + 'fa.css') return true;
  if (rel === 'wsq-app' + sep + 'assets' + sep + FA_COURSE_CHUNK.name) return true;
  if (rel === 'assets' + sep + 'fonts' + sep + 'vazirmatn-arabic.woff2' || rel === 'wsq-app' + sep + 'assets' + sep + 'fonts' + sep + 'vazirmatn-arabic.woff2') return true;
  return false;
}

function restorePristine() {
  if (!existsSync(PRISTINE)) snapshotPristine();
  else verifyPristine();
  const manifest = JSON.parse(readFileSync(join(PRISTINE, MANIFEST_NAME), 'utf8'));
  // Preserve user-added files: anything under demo/ that is neither in the
  // pristine manifest nor generated by this script (e.g. demo/verify/ with
  // its reports and screenshots, and any other files the user adds) is
  // backed up to a temp dir before the wipe and put back afterwards, so a
  // re-run never deletes user content. Files in the manifest are restored
  // from the snapshot; generated files are rewritten by the patch steps.
  const backupDir = mkdtempSync(join(tmpdir(), 'wsq-demo-preserve-'));
  const preserved = [];
  for (const rel of listFiles(DEMO)) {
    if (rel.startsWith('.pristine' + sep) || rel === 'patch-build.mjs' || rel === 'PATCHES.md') continue;
    if (rel in manifest || isGeneratedExtra(rel)) continue;
    const dst = join(backupDir, rel);
    mkdirSync(dirname(dst), { recursive: true });
    cpSync(join(DEMO, rel), dst);
    preserved.push(rel);
  }
  // Delete everything except the snapshot, this script, and PATCHES.md.
  for (const e of readdirSync(DEMO)) {
    if (e === '.pristine' || e === 'patch-build.mjs' || e === 'PATCHES.md') continue;
    rmSync(join(DEMO, e), { recursive: true, force: true });
  }
  for (const rel of listFiles(PRISTINE)) {
    if (rel === MANIFEST_NAME) continue;
    cpSync(join(PRISTINE, rel), join(DEMO, rel));
  }
  for (const rel of preserved) cpSync(join(backupDir, rel), join(DEMO, rel));
  rmSync(backupDir, { recursive: true, force: true });
  console.log('restore: demo reset to pristine snapshot' + (preserved.length ? ' (preserved ' + preserved.length + ' user file(s): ' + preserved.join(', ') + ')' : ' (no user files to preserve)'));
}

// Parse check: node --check on a temp .mjs copy (parses as ESM, never executes).
function nodeCheck(p, label) {
  const tmp = join(DEMO, '.pristine-check-' + Math.random().toString(36).slice(2) + '.mjs');
  try {
    writeFileSync(tmp, readBuf(p));
    execFileSync('node', ['--check', tmp], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(label + ': node --check failed: ' + (e.stderr?.toString() || e.message));
  } finally {
    rmSync(tmp, { force: true });
  }
}

// ---------- shell fa chunks (generated from ../translate/shell-fa.json) ----------
// Emitted formats mirror the English chunks in ../extract/raw/shell-en/ exactly:
//   home           form B: var e=JSON.parse(`<json>`),t={Home:e};export{e as Home,t as default};
//   auth/common/   form A: object literals with template-literal strings.
//   course-pricing
//   not-found      form C: lazy rolldown-runtime object, export{t as n,r as t}.
// Filename hash = first 8 hex of sha256 of the chunk content (same convention
// as the course chunk). No trailing newline (matches the English chunks).
const SHELL_NS = ['home', 'common', 'course-pricing', 'auth', 'not-found'];
const SHELL_LEAVES = { home: 92, common: 59, 'course-pricing': 37, auth: 26, 'not-found': 4 };
const SHELL_GROUPS = { home: ['Home'], common: ['LocaleSwitcher', 'SiteHeader', 'AccountDeletion'], 'course-pricing': ['CoursePricing'], auth: ['Auth'], 'not-found': ['NotFound'] };

function isIdent(k) { return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k); }
function leafCount(o) {
  if (typeof o === 'string') return 1;
  return Object.values(o).reduce((a, v) => a + leafCount(v), 0);
}
function flatKeys(o, out = []) {
  if (typeof o === 'object' && o !== null) for (const [k, v] of Object.entries(o)) { out.push(k); flatKeys(v, out); }
  return out;
}
function escTpl(s) {
  // Escape for embedding inside a template literal. Current data needs none of
  // this (asserted below), but the escaping keeps the emitter correct in general.
  return s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}
function emitObj(o) {
  const parts = [];
  for (const [k, v] of Object.entries(o)) {
    if (!isIdent(k)) throw new Error('shell chunk: key is not a JS identifier: ' + k);
    if (typeof v === 'string') {
      if (v.includes('`') || v.includes('${') || v.includes('\\')) throw new Error('shell chunk: value needs escaping, refusing to guess: ' + k);
      parts.push(k + ':`' + v + '`');
    } else if (typeof v === 'object' && v !== null) {
      parts.push(k + ':{' + emitObj(v) + '}');
    } else throw new Error('shell chunk: unexpected value type for ' + k);
  }
  return parts.join(',');
}
function emitFormA(ns, data) {
  // Single-letter vars in group order (e, t, n, ...), default object r when >1 group.
  const groups = Object.keys(data);
  const vars = ['e', 't', 'n', 'r', 'i', 'a'];
  const decls = groups.map((g, idx) => vars[idx] + '={' + emitObj(data[g]) + '}');
  if (groups.length === 1) {
    return 'var ' + decls[0] + ',t={' + groups[0] + ':' + vars[0] + '};export{' + vars[0] + ' as ' + groups[0] + ',t as default};';
  }
  const rVar = vars[groups.length];
  const defObj = groups.map((g, idx) => g + ':' + vars[idx]).join(',');
  // Export order matches the English chunk: group names alphabetically, default last.
  const exports = [...groups].sort().map((g) => vars[groups.indexOf(g)] + ' as ' + g).join(',') + ',' + rVar + ' as default';
  return 'var ' + decls.join(',') + ',' + rVar + '={' + defObj + '};export{' + exports + '};';
}
function emitFormB(ns, data) {
  const json = JSON.stringify(data);
  if (json.includes('\u2028') || json.includes('\u2029')) throw new Error('shell chunk: U+2028/2029 in ' + ns);
  return 'var e=JSON.parse(`' + escTpl(json) + '`),t={Home:e};export{e as Home,t as default};';
}
function emitFormC(ns, data) {
  const leaves = data; // flat {title, description, backHome, goBack}
  return 'import{n as e}from"./rolldown-runtime-XKyaHtl9.js";var t=e({NotFound:()=>n,default:()=>r}),n={' + emitObj(leaves) + '},r={NotFound:n};export{t as n,r as t};';
}

async function buildShellChunks() {
  const fa = JSON.parse(readFileSync(join(TRANSLATE, 'shell-fa.json'), 'utf8'));
  const files = {};
  for (const ns of SHELL_NS) {
    if (!(ns in fa)) throw new Error('shell-fa.json missing namespace: ' + ns);
    const n = leafCount(fa[ns]);
    if (n !== SHELL_LEAVES[ns]) throw new Error('shell-fa.json ' + ns + ' has ' + n + ' leaves, expected ' + SHELL_LEAVES[ns]);
    // Key order must match the English chunk (group keys + leaf keys, in order).
    const enSrc = read(join(EXTRACT, 'raw', 'shell-en', ns + '.js'));
    let enKeys;
    if (ns === 'home') {
      const m = enSrc.match(/JSON\.parse\(`([\s\S]*?)`\)/);
      if (!m) throw new Error('cannot parse English home chunk');
      enKeys = flatKeys(JSON.parse(m[1]));
    } else {
      enKeys = [...enSrc.matchAll(/([A-Za-z_$][A-Za-z0-9_$]*):(?:`|\{)/g)].map((m) => m[1]);
    }
    const faKeys = flatKeys(fa[ns]);
    // Home's groups ARE keys in its JSON; not-found is flat (no groups); the
    // other form-A chunks carry their group names only as var/export names,
    // not as object keys, so those names are filtered out before comparing.
    const cmp = (ns === 'home' || ns === 'not-found') ? faKeys : faKeys.filter((k) => !Object.keys(fa[ns]).includes(k));
    if (JSON.stringify(cmp) !== JSON.stringify(enKeys)) throw new Error('shell-fa.json ' + ns + ' key order differs from the English chunk');
    const content = ns === 'home' ? emitFormB(ns, fa[ns]) : ns === 'not-found' ? emitFormC(ns, fa[ns]) : emitFormA(ns, fa[ns]);
    const name = 'fa-' + sha8(Buffer.from(content, 'utf8')) + '.js';
    files[ns] = { name, content };
    write(join(DEMO, 'assets', name), content);
    console.log('chunk: assets/' + name + ' (' + ns + ', ' + content.length + ' bytes, sha256 ' + sha256(Buffer.from(content, 'utf8')) + ')');
  }
  // Parse + round-trip validation: import each chunk in a temp dir and compare
  // the exported data with shell-fa.json. not-found needs the real runtime helper.
  const tmpDir = join(DEMO, '.chunk-validate');
  rmSync(tmpDir, { recursive: true, force: true });
  mkdirSync(tmpDir, { recursive: true });
  cpSync(join(DEMO, 'assets', 'rolldown-runtime-XKyaHtl9.js'), join(tmpDir, 'rolldown-runtime-XKyaHtl9.js'));
  try {
    for (const ns of SHELL_NS) {
      const f = files[ns];
      writeFileSync(join(tmpDir, f.name), f.content);
      const mod = await import(pathToFileURL(join(tmpDir, f.name)).href + '?v=' + sha8(Buffer.from(f.content, 'utf8')));
      let got, want;
      if (ns === 'not-found') { got = mod.n.NotFound; want = fa[ns]; }
      // The default export is the {Group: ...} wrapper the loader merges
      // (n.default ?? n): single-group namespaces wrap once, common's
      // default already IS its three groups.
      else if (ns === 'common') { got = mod.default; want = fa[ns]; }
      // Single-group namespaces wrap once: home's group is 'Home' with the
      // whole namespace object as its value; auth/course-pricing wrap their
      // single group object.
      else { const g = SHELL_GROUPS[ns][0]; got = mod.default; want = { [g]: fa[ns][g] ?? fa[ns] }; }
      if (JSON.stringify(got) !== JSON.stringify(want)) throw new Error('chunk round-trip mismatch: ' + ns);
      // export{t as n, r as t}: mod.n is the lazy object (its .default getter
      // yields {NotFound: ...}); mod.t is the plain {NotFound: ...} object.
      if (ns === 'not-found' && JSON.stringify(mod.n.default) !== JSON.stringify({ NotFound: fa[ns] })) throw new Error('chunk round-trip mismatch (not-found default): ' + ns);
      nodeCheck(join(DEMO, 'assets', f.name), 'shell chunk ' + ns);
    }
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
  console.log('chunks: all 5 fa shell chunks parse and round-trip to shell-fa.json');
  return files;
}

// ---------- fa course chunk (copied, hash-checked — not regenerated) ----------
// The validated chunk is the deliverable of the fa-chunk step (see
// ../translate/fa-chunk/FA-CHUNK-REPORT.md). Regenerating it from
// ../translate/locale-fa.json would need the /tmp builder, which is not a
// deliverable; copying the validated chunk and asserting its sha256 + size
// keeps this script reproducible without re-implementing that builder.
function copyCourseChunk() {
  const src = join(TRANSLATE, 'fa-chunk', FA_COURSE_CHUNK.name);
  const buf = readBuf(src);
  if (buf.length !== FA_COURSE_CHUNK.size) throw new Error('fa course chunk size ' + buf.length + ', expected ' + FA_COURSE_CHUNK.size);
  if (sha256(buf) !== FA_COURSE_CHUNK.sha256) throw new Error('fa course chunk sha256 mismatch');
  cpSync(src, join(DEMO, 'wsq-app', 'assets', FA_COURSE_CHUNK.name));
  console.log('chunk: wsq-app/assets/' + FA_COURSE_CHUNK.name + ' (copied, sha256 verified)');
  // Import check (same shape assertions as FA-CHUNK-REPORT.md): needs the real
  // patterns chunk next to it.
  return (async () => {
    const tmpDir = join(DEMO, '.course-validate');
    rmSync(tmpDir, { recursive: true, force: true });
    mkdirSync(tmpDir, { recursive: true });
    cpSync(join(DEMO, 'wsq-app', 'assets', 'patterns-BWNGy5xS.js'), join(tmpDir, 'patterns-BWNGy5xS.js'));
    writeFileSync(join(tmpDir, FA_COURSE_CHUNK.name), buf);
    try {
      const mod = await import(pathToFileURL(join(tmpDir, FA_COURSE_CHUNK.name)).href + '?v=fa');
      const m = mod.default;
      const keys = Object.keys(m);
      if (JSON.stringify(keys) !== JSON.stringify(['ui', 'chapters', 'phrases', 'patterns', 'lessons'])) throw new Error('fa course chunk top-level keys: ' + keys);
      const lessons = Object.keys(m.lessons).length;
      const steps = Object.values(m.lessons).reduce((a, l) => a + l.steps.length, 0);
      if (Object.keys(m.ui).length !== 92 || Object.keys(m.chapters).length !== 9 || Object.keys(m.phrases).length !== 534 || lessons !== 57 || steps !== 278) {
        throw new Error('fa course chunk counts wrong: ui/chapters/phrases/lessons/steps = ' + [Object.keys(m.ui).length, Object.keys(m.chapters).length, Object.keys(m.phrases).length, lessons, steps]);
      }
      nodeCheck(join(DEMO, 'wsq-app', 'assets', FA_COURSE_CHUNK.name), 'fa course chunk');
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
    console.log('chunk: fa course chunk imports clean (ui 92, chapters 9, phrases 534, lessons 57, steps 278)');
  })();
}

// ---------- course app bundle ----------
function patchCourseBundle() {
  const p = join(DEMO, 'wsq-app', 'assets', 'index-CfNQlW8N.js');
  let b = read(p);
  // 1. __vite__mapDeps: append the fa chunk as index 21 (list has 0-20).
  b = replaceOnce(b, '"assets/he-BHDYBNi6.js"]', '"assets/he-BHDYBNi6.js","assets/fa-de6302b1.js"]', 'course mapDeps');
  // 2. Locale map g: fa entry right after he (index 20), same h wrapper/backticks.
  b = replaceOnce(b, 'he:()=>h(()=>import(`./he-BHDYBNi6.js`),__vite__mapDeps([20,1]))',
    'he:()=>h(()=>import(`./he-BHDYBNi6.js`),__vite__mapDeps([20,1])),fa:()=>h(()=>import(`./fa-de6302b1.js`),__vite__mapDeps([21,1]))', 'course locale map');
  // 3. RTL set: fa joins ar/he, so x() emits dir="rtl" for fa.
  b = replaceOnce(b, 'b=new Set([`ar`,`he`])', 'b=new Set([`ar`,`he`,`fa`])', 'course RTL set');
  // 4. PAYWALL BYPASS (demo only; the original site is untouched). Both halves:
  //    no unlock request is made, and every lesson opens. __wsqFree/__wsqGate
  //    stay in place; the gate now always returns true via IsLocked=false.
  b = replaceOnce(b, 'const __wsqUnlocked=await fetch("/api/unlock/status?product=wsq",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(s=>s?.unlocked===true).catch(()=>false);',
    'const __wsqUnlocked=true;', 'course paywall fetch');
  b = replaceOnce(b, 'function __wsqIsLocked(id){return !window.__WSQ_UNLOCKED__&&!__wsqFree.has(id);}',
    'function __wsqIsLocked(id){return false;}', 'course paywall IsLocked');
  // 5. Default language fa: ?lang= still wins, then the saved vsql:lang
  //    preference, and only a first visit with neither gets fa (was: null -> en).
  b = replaceOnce(b, 'await C(__wsqInitLang&&S(__wsqInitLang)?__wsqInitLang:X.get("lang",null));',
    'await C(__wsqInitLang&&S(__wsqInitLang)?__wsqInitLang:X.get("lang","fa"));', 'course default lang');
  // 6. Language menu list rt: append the fa entry (display name فارسی) after
  //    the he entry. Without this the menu lists 21 languages but no Persian,
  //    so en->fa via the menu is impossible even though the loader map (step 2)
  //    already has fa. Shape matches the other entries exactly (code/lang/name/
  //    english/rtl); S('fa') is already truthy because fa is in the loader map.
  b = replaceOnce(b, '{code:`HE`,lang:`he`,name:`עברית`,english:`Hebrew`,rtl:!0}]',
    '{code:`HE`,lang:`he`,name:`עברית`,english:`Hebrew`,rtl:!0},{code:`FA`,lang:`fa`,name:`فارسی`,english:`Persian`,rtl:!0}]', 'course language menu');
  // 7. Runtime direction: C() only ever set documentElement.lang, never dir,
  //    so the static dir="rtl" in wsq-app/index.html leaked into every other
  //    language (an English app rendered mirrored: logo right, sidebar left,
  //    code right-aligned). C() runs on boot and on every menu switch, so it
  //    is the one place that keeps lang and dir in sync: fa (and ar/he, via
  //    the RTL set b) get rtl, everything else ltr.
  b = replaceOnce(b, 'document.documentElement.lang=y}',
    'document.documentElement.lang=y,document.documentElement.dir=b.has(y)?`rtl`:`ltr`}', 'course dir sync');
  // Verify: old anchors gone, new anchors present, still parses.
  mustAbsent(b, 'fetch("/api/unlock/status?product=wsq"', 'course paywall fetch (residue)');
  mustAbsent(b, 'function __wsqIsLocked(id){return !window.__WSQ_UNLOCKED__&&!__wsqFree.has(id);}', 'course IsLocked (residue)');
  mustAbsent(b, 'b=new Set([`ar`,`he`])', 'course RTL set (residue)');
  mustAbsent(b, 'X.get("lang",null)', 'course default lang (residue)');
  mustAbsent(b, '{code:`HE`,lang:`he`,name:`עברית`,english:`Hebrew`,rtl:!0}]', 'course language menu (residue)');
  mustAbsent(b, 'document.documentElement.lang=y}', 'course dir sync (residue)');
  mustPresent(b, 'fa:()=>h(()=>import(`./fa-de6302b1.js`),__vite__mapDeps([21,1]))', 'course locale map (new)');
  mustPresent(b, '"assets/fa-de6302b1.js"]', 'course mapDeps (new)');
  mustPresent(b, '{code:`FA`,lang:`fa`,name:`فارسی`,english:`Persian`,rtl:!0}', 'course language menu (new)');
  mustPresent(b, 'document.documentElement.dir=b.has(y)?`rtl`:`ltr`', 'course dir sync (new)');
  write(p, b);
  nodeCheck(p, 'course bundle');
  console.log('patched wsq-app/assets/index-CfNQlW8N.js (mapDeps 21, fa locale, RTL, paywall bypass, default fa, menu fa, dir sync)');
}

// ---------- shell ----------
function patchIntl(files) {
  const p = join(DEMO, 'assets', 'intl-C4p5CHJ4.js');
  let s = read(p);
  // Registry: fa joins the locale list (after en), names, Intl tag, RTL dir.
  s = replaceOnce(s, 'var I=[`en`,`fr`,`es`,`pt-BR`,`de`,`ja`,`ko`,`zh-Hant`]', 'var I=[`en`,`fa`,`fr`,`es`,`pt-BR`,`de`,`ja`,`ko`,`zh-Hant`]', 'intl locales list');
  s = replaceOnce(s, 'L={en:`English`,', 'L={en:`English`,fa:`فارسی`,', 'intl display names');
  s = replaceOnce(s, 'R={en:`en-US`,', 'R={en:`en-US`,fa:`fa-IR`,', 'intl Intl tags');
  s = replaceOnce(s, 'z={en:`ltr`,', 'z={en:`ltr`,fa:`rtl`,', 'intl dir map');
  // Default locale becomes fa everywhere the intl chunk defines a fallback.
  // (H/U/W/G/K/q are all derived from I, so they pick fa up automatically.)
  s = replaceOnce(s, 'V={locales:I,defaultLocale:`en`}', 'V={locales:I,defaultLocale:`fa`}', 'intl defaultLocale');
  s = replaceOnce(s, 'function U(e){return H(e)?e:`en`}', 'function U(e){return H(e)?e:`fa`}', 'intl U fallback');
  s = replaceOnce(s, 'return e===`en`?n||`/`:`/${e}${n}`', 'return e===`fa`?n||`/`:`/${e}${n}`', 'intl W default');
  s = replaceOnce(s, '{locale:`en`,appPath:e||`/`,isPrefixed:!1}', '{locale:`fa`,appPath:e||`/`,isPrefixed:!1}', 'intl q fallback');
  s = replaceOnce(s, 'var Q=(0,g.createContext)({locale:`en`,messages:{}})', 'var Q=(0,g.createContext)({locale:`fa`,messages:{}})', 'intl context default');
  s = replaceOnce(s, '({locale:H(e)?e:`en`,messages:r.messages===t?t:{...r.messages,...t}})', '({locale:H(e)?e:`fa`,messages:r.messages===t?t:{...r.messages,...t}})', 'intl provider fallback');
  mustAbsent(s, 'defaultLocale:`en`', 'intl defaultLocale (residue)');
  mustPresent(s, 'fa:`rtl`', 'intl dir map (new)');
  mustPresent(s, 'fa:`فارسی`', 'intl display names (new)');
  write(p, s);
  nodeCheck(p, 'intl chunk');
  console.log('patched assets/intl-C4p5CHJ4.js (fa registered, RTL, default fa)');
}

function patchShellMain(files) {
  const p = join(DEMO, 'assets', 'index-CKkThKqQ.js');
  let s = read(p);
  // 1. mapDeps: append the fa not-found chunk as index 69 (list has 0-68).
  //    Only not-found glob entries carry a mapDeps index; the other four fa
  //    chunks use the plain D(()=>import(...),[]) form and need no index.
  const nf = files['not-found'].name;
  s = replaceOnce(s, '"assets/_-_locale_.admin.users._id-CpJCQDCq.js"]', '"assets/_-_locale_.admin.users._id-CpJCQDCq.js","assets/' + nf + '"]', 'shell mapDeps');
  // 2. Glob map: one fa entry per translated namespace, right after its en entry.
  //    Untranslated namespaces (admin, dashboard, exam, explorer, pricing,
  //    privacy, subscriptions, terms) get NO fa entry: Bu(namespace,'fa') tries
  //    [fa, en], the fa key misses, and it falls back to English per namespace.
  const enFile = { home: 'en-C7SulD8d.js', common: 'en-Cj9Ce3CX.js', 'course-pricing': 'en-CK-poTys.js', auth: 'en-Dqw0EbP6.js' };
  for (const ns of ['home', 'common', 'course-pricing', 'auth']) {
    s = replaceOnce(s, '"../messages/' + ns + '/en.json":()=>D(()=>import(`./' + enFile[ns] + '`),[]),',
      '"../messages/' + ns + '/en.json":()=>D(()=>import(`./' + enFile[ns] + '`),[]),"../messages/' + ns + '/fa.json":()=>D(()=>import(`./' + files[ns].name + '`),[]),', 'shell glob ' + ns);
  }
  s = replaceOnce(s, '"../messages/not-found/en.json":()=>D(()=>import(`./en-BJ6N5XHv.js`).then(e=>e.n),__vite__mapDeps([2,1])),',
    '"../messages/not-found/en.json":()=>D(()=>import(`./en-BJ6N5XHv.js`).then(e=>e.n),__vite__mapDeps([2,1])),"../messages/not-found/fa.json":()=>D(()=>import(`./' + nf + '`).then(e=>e.n),__vite__mapDeps([69,1])),', 'shell glob not-found');
  // 3. Root layout locale fallback: unprefixed pages are fa now (was en).
  s = replaceOnce(s, 'let e=O({strict:!1}).locale,t=me(e)?e:`en`', 'let e=O({strict:!1}).locale,t=me(e)?e:`fa`', 'shell root locale');
  // 4. Route guard: /fa/... 308s to the unprefixed path (the default locale has
  //    no prefix, exactly as /en/ did before). /en/... keeps working as the
  //    explicit English route; fa<->en switching is unchanged apart from the
  //    default. Bu's own [locale, 'en'] message fallback is NOT touched.
  s = replaceOnce(s, 'if(t.locale===`en`)throw s({to:fe(e.pathname),search:!0,statusCode:308});', 'if(t.locale===`fa`)throw s({to:fe(e.pathname),search:!0,statusCode:308});', 'shell route 308');
  // 5. Not-found page Mu(): static import + fa branch. faNf is a fresh name
  //    (zero occurrences in the bundle before this patch).
  s = replaceOnce(s, 'import{t as Qe}from"./en-BJ6N5XHv.js";', 'import{t as Qe}from"./en-BJ6N5XHv.js";import{t as faNf}from"./' + nf + '";', 'shell Mu import');
  s = replaceOnce(s, 'messages:e===`zh-Hant`?it:', 'messages:e===`fa`?faNf:e===`zh-Hant`?it:', 'shell Mu ternary');
  // 6. HYDRATION FIX — server-function neutralization for the offline demo.
  //    Why: the SSR snapshot + dehydrated loader data are English (captured
  //    from the live site). The client, with default locale fa, hydrates
  //    against it; the two mismatches were (a) the language-switcher label
  //    (SSR "English" vs client "فارسی" — React error #418, text) and (b) the
  //    fa.css <link> in the middle of <head> (React 19 ordered claiming).
  //    Hydration alone is NOT enough: after a clean hydration the loaders
  //    never re-run (staleTime Infinity), so the page would stay English and
  //    no fa chunk would load. The home chunk therefore invalidates the
  //    router once on mount (see patchHomeChunk), which re-runs every matched
  //    loader — and every loader that calls a server function (which 404s in
  //    the static demo) must resolve offline instead:
  //      root loader Nu: Ms() (settings) -> the exact dehydrated
  //        publicSettings object from index.html's $R stream; Ns() (color
  //        mode) -> "light". The re-run returns byte-identical data.
  //      home loader Qu: Ms() -> {site:{name:'Well Structured Queries'}}
  //        (only r.site.name is read); qu() (unlock status) -> false, the
  //        dehydrated value, so the unlock ribbon / pricing UI is unchanged.
  //    The layout loader Ku calls only Bu (message chunks, no server
  //    functions) and needs no change. The pricing/bitcoin/exam loaders call
  //    Zu()/Ju()/Yu()/Xu() and are only reached by navigating to those
  //    routes; they are out of scope for the homepage fix.
  s = replaceOnce(s, 'let[e,t]=await Promise.all([Ms(),Ns()]);return{publicSettings:e,colorMode:t}',
    'let[e,t]=await Promise.all([Promise.resolve({site:{name:`Well Structured Queries`,contactEmail:`contact@wellstructuredqueries.fyi`,githubUrl:`https://wellstructuredqueries.fyi`},appearance:{theme:`forest`},features:{billingMode:`both`,payPalEnabled:!1,emailAuthEnabled:!0,requireTurnstile:!0,turnstileSiteKey:``},security:{allowSelfDeletion:!0},plans:{standard:{priceMonthly:19.9,creditsPerMonth:2000},pro:{priceMonthly:59.9,creditsPerMonth:6000}},packs:[{id:`starter`,credits:200,price:1.99,recommended:!1},{id:`standard`,credits:600,price:5.99,recommended:!0},{id:`pro`,credits:1000,price:9.99,recommended:!1}],representativeFeatureCost:100,analytics:{gaMeasurementId:`G-R5NLK2W64F`,adsenseClientId:``},aiModels:[{id:`image-mock`,type:`image`,label:`Mock Image (test)`,cost:1},{id:`image-flux-schnell`,type:`image`,label:`FLUX Schnell (image)`,cost:2},{id:`image-fal-flux-schnell`,type:`image`,label:`FLUX Schnell via fal (image)`,cost:2},{id:`video-mock`,type:`video`,label:`Mock Video (test)`,cost:5},{id:`video-wan-2.1`,type:`video`,label:`WAN 2.1 (video)`,cost:20},{id:`image-wavespeed-z-turbo`,type:`image`,label:`Z-Image Turbo via WaveSpeed`,cost:2},{id:`video-wavespeed-wan-t2v`,type:`video`,label:`WAN 2.2 T2V via WaveSpeed`,cost:20}]}),Promise.resolve(`light`)]);return{publicSettings:e,colorMode:t}', 'shell root loader server fns');
  s = replaceOnce(s, '[n,r,i]=await Promise.all([Wu(t,`Home`),Ms(),qu()])',
    '[n,r,i]=await Promise.all([Wu(t,`Home`),Promise.resolve({site:{name:`Well Structured Queries`}}),Promise.resolve(!1)])', 'shell home loader server fns');
  mustAbsent(s, 'if(t.locale===`en`)throw s({to:fe(e.pathname),search:!0,statusCode:308});', 'shell route 308 (residue)');
  mustAbsent(s, 'let[e,t]=await Promise.all([Ms(),Ns()]);return{publicSettings:e,colorMode:t}', 'shell root loader (residue)');
  mustAbsent(s, '[n,r,i]=await Promise.all([Wu(t,`Home`),Ms(),qu()])', 'shell home loader (residue)');
  mustPresent(s, '"../messages/home/fa.json"', 'shell glob home (new)');
  mustPresent(s, '"../messages/not-found/fa.json"', 'shell glob not-found (new)');
  mustPresent(s, 'e===`fa`?faNf:', 'shell Mu ternary (new)');
  mustPresent(s, 'Promise.resolve(`light`)]);return{publicSettings:e,colorMode:t}', 'shell root loader (new)');
  mustPresent(s, 'Promise.resolve({site:{name:`Well Structured Queries`}}),Promise.resolve(!1)])', 'shell home loader (new)');
  write(p, s);
  nodeCheck(p, 'shell main bundle');
  console.log('patched assets/index-CKkThKqQ.js (glob fa x5, mapDeps 69, root locale fa, /fa/ 308, Mu fa, loader server fns neutralized)');
}

function patchHomeChunk() {
  const p = join(DEMO, 'assets', '_-_locale_.index-BmyKxaas.js');
  let s = read(p);
  // HYDRATION FIX (part 2) + Defect 3. The home route component b():
  // 1. Invalidate-on-mount: after a clean hydration the page still shows the
  //    English SSR content, because the loaders never re-run (staleTime
  //    Infinity) and the dehydrated data is English. On mount, if the locale
  //    is fa, call the router's invalidate() exactly once (module flag
  //    __wsqFaRefreshed — the component can remount on navigation, the flag
  //    must survive it). The loaders then re-run with fa and Bu loads the fa
  //    message chunks — exactly what the live site does on a language switch.
  //    F is the nav helper from the main bundle (rc(): useRouter() +
  //    useSelector(); its .refresh() calls router.invalidate()). It must be
  //    called unconditionally at the top of b() (hooks rule); i is b()'s
  //    normalized locale (i=n(e)). v is the React namespace in this chunk.
  //    (Full string replacement of the ~104 SSR body text nodes + the $R
  //    payload was rejected as fragile: interpolated strings are split across
  //    text nodes with <!-- --> comments and rich text embeds elements.)
  s = replaceOnce(s, 'import{f as m}from"./index-CKkThKqQ.js";',
    'import{f as m,F as W}from"./index-CKkThKqQ.js";let __wsqFaRefreshed=!1;', 'home chunk nav import');
  s = replaceOnce(s, 'return(0,h.jsxs)(`div`,{id:`top`,children:[(0,h.jsx)(`script`,{type:`application/ld+json`,',
    'let __wsqNav=W();(0,v.useEffect)(()=>{if(!__wsqFaRefreshed&&i===`fa`){__wsqFaRefreshed=!0,__wsqNav.refresh()}},[]);return(0,h.jsxs)(`div`,{id:`top`,children:[(0,h.jsx)(`script`,{type:`application/ld+json`,', 'home chunk fa refresh');
  // 2. Defect 3: the hero's unlock-status effect fetched
  //    /api/unlock/status?product=wsq on every homepage load (404 in the
  //    static demo). Resolve to locked (unlocked:false) with no request —
  //    the same pattern as the course-app bypass (resolved constant, no
  //    request), with the value chosen to preserve the shell's appearance:
  //    the unlock ribbon / pricing banner stays visible, per the "commerce
  //    UI untouched" rule. The course-app bypass (unlocked=true) is what
  //    actually opens the lessons; the shell value only controls its own
  //    ribbon. /api/auth/get-session still 404s (pre-existing, same on
  //    pristine) and is left alone.
  s = replaceOnce(s, 'await fetch(`/api/unlock/status?product=wsq`,{cache:`no-store`})',
    '({ok:!0,json:async()=>({unlocked:!1})})', 'home chunk unlock fetch');
  mustAbsent(s, 'import{f as m}from"./index-CKkThKqQ.js";', 'home chunk nav import (residue)');
  mustAbsent(s, 'await fetch(`/api/unlock/status?product=wsq`,{cache:`no-store`})', 'home chunk unlock fetch (residue)');
  mustPresent(s, 'let __wsqFaRefreshed=!1;', 'home chunk refresh flag (new)');
  mustPresent(s, '__wsqNav.refresh()', 'home chunk refresh effect (new)');
  mustPresent(s, '({ok:!0,json:async()=>({unlocked:!1})})', 'home chunk unlock stub (new)');
  write(p, s);
  nodeCheck(p, 'home route chunk');
  console.log('patched assets/_-_locale_.index-BmyKxaas.js (fa invalidate-on-mount, unlock fetch neutralized)');
}

function patchLocaleChunk() {
  const p = join(DEMO, 'assets', '_-_locale_-CHzoYhOX.js');
  let s = read(p);
  // Layout component locale fallback (unprefixed route -> fa, was en).
  s = replaceOnce(s, 'locale:e??`en`', 'locale:e??`fa`', 'locale layout fallback');
  // "Switch to ..." button labels for the suggestion banner.
  s = replaceOnce(s, 'ko:`한국어로 전환`}', 'ko:`한국어로 전환`,fa:`تغییر به فارسی`}', 'locale switch labels');
  mustAbsent(s, 'locale:e??`en`', 'locale layout fallback (residue)');
  write(p, s);
  nodeCheck(p, 'locale route chunk');
  console.log('patched assets/_-_locale_-CHzoYhOX.js (layout default fa, switch label)');
}

function patchSiteHeader() {
  const p = join(DEMO, 'assets', 'site-header-B3C5b0-J.js');
  let s = read(p);
  // ke maps shell locale -> course-app lang for the iframe ?lang=. Without
  // this, a fa shell locale fell through (a['fa'] ?? 'en') and the iframe
  // loaded the English course app. (Te, the other map, belongs to the
  // Arduino course and is left alone; the admin layout's i??`en` is left
  // alone too — the admin namespace is untranslated.)
  s = replaceOnce(s, 'ke={en:`en`,fr:`fr`,es:`es`,"pt-BR":`pt`,de:`de`,ja:`ja`,ko:`ko`,"zh-Hant":`zh-Hant`}',
    'ke={en:`en`,fa:`fa`,fr:`fr`,es:`es`,"pt-BR":`pt`,de:`de`,ja:`ja`,ko:`ko`,"zh-Hant":`zh-Hant`}', 'site-header ke map');
  mustAbsent(s, 'ke={en:`en`,fr:`fr`', 'site-header ke map (residue)');
  write(p, s);
  nodeCheck(p, 'site-header chunk');
  console.log('patched assets/site-header-B3C5b0-J.js (ke: fa -> fa, iframe ?lang= follows the shell locale)');
}

// ---------- index.html (shell + course app) ----------
function patchHtml(files) {
  const fa = JSON.parse(readFileSync(join(TRANSLATE, 'shell-fa.json'), 'utf8'));
  const FA_TITLE = fa.home.Metadata.title; // 'Well Structured Queries — SQL را با تماشای اجرای آن یاد بگیرید'
  const FA_DESC = fa.home.Metadata.description;
  const FA_OG_DESC = fa.home.Metadata.ogDescription;
  // Shell index.html (SSR snapshot of the root page).
  const p = join(DEMO, 'index.html');
  let h = read(p);
  h = replaceOnce(h, '<html lang="en" dir="ltr"', '<html lang="fa" dir="rtl"', 'shell html lang/dir');
  h = replaceOnce(h, '<title>Well Structured Queries - Learn SQL by Watching It Run</title>', '<title>' + FA_TITLE + '</title>', 'shell title');
  h = replaceOnce(h, '<meta name="description" content="Well Structured Queries is an interactive visual SQL course: watch the database, query results, and live application animate side by side across 57 lessons and 278 steps."/>',
    '<meta name="description" content="' + FA_DESC + '"/>', 'shell meta description');
  h = replaceOnce(h, '<meta property="og:title" content="Well Structured Queries - Learn SQL by Watching It Run"/>',
    '<meta property="og:title" content="' + FA_TITLE + '"/>', 'shell og:title');
  h = replaceOnce(h, '<meta property="og:description" content="Watch relational tables, SQL query results, and the app built on top of them animate step by step. Start the first 3 Well Structured Queries lessons free."/>',
    '<meta property="og:description" content="' + FA_OG_DESC + '"/>', 'shell og:description');
  h = replaceOnce(h, '<meta name="twitter:title" content="Well Structured Queries - Learn SQL by Watching It Run"/>',
    '<meta name="twitter:title" content="' + FA_TITLE + '"/>', 'shell twitter:title');
  h = replaceOnce(h, '<meta name="twitter:description" content="Watch relational tables, SQL query results, and the app built on top of them animate step by step. Start the first 3 Well Structured Queries lessons free."/>',
    '<meta name="twitter:description" content="' + FA_OG_DESC + '"/>', 'shell twitter:description');
  h = replaceOnce(h, '<meta property="og:locale" content="en"/>', '<meta property="og:locale" content="fa_IR"/>', 'shell og:locale');
  // SSR switcher label: the client renders the label from the intl map
  // (fa:فارسی) while the SSR snapshot has "English" — a text mismatch that
  // throws React error #418 on every load (see patchShellMain comment).
  h = replaceOnce(h, '<span class="site-control-label">English</span>', '<span class="site-control-label">فارسی</span>', 'shell switcher label');
  // SSR snapshot of the iframe (runtime src comes from the ke map, patched above).
  h = replaceOnce(h, '<iframe src="/wsq-app/?lang=en&amp;theme=light&amp;v=0#/app-db/1"', '<iframe src="/wsq-app/?lang=fa&amp;theme=light&amp;v=0#/app-db/1"', 'shell iframe lang');
  // modulepreload hints for all five fa message chunks (parity with the other
  // 8 locales, whose chunks are all preloaded). A modulepreload link is
  // hydration-safe (verified by bisect: it does not desync React 19's ordered
  // claiming); the chunks are also loaded by the loader re-run, so these hints
  // only make them requested on the first load, like the other locales'.
  h = replaceOnce(h, '<link rel="modulepreload" href="/assets/zh-Hant-D8zqs0N3.js" fetchPriority="low"/>',
    '<link rel="modulepreload" href="/assets/zh-Hant-D8zqs0N3.js" fetchPriority="low"/><link rel="modulepreload" href="/assets/' + files['not-found'].name + '" fetchPriority="low"/><link rel="modulepreload" href="/assets/' + files.home.name + '" fetchPriority="low"/><link rel="modulepreload" href="/assets/' + files.common.name + '" fetchPriority="low"/><link rel="modulepreload" href="/assets/' + files['course-pricing'].name + '" fetchPriority="low"/><link rel="modulepreload" href="/assets/' + files.auth.name + '" fetchPriority="low"/>', 'shell fa preloads');
  // fa.css goes at the END of <head>, not after the main CSS link: a
  // <link rel="stylesheet"> in the middle of <head> desyncs React 19's
  // ordered hydration claiming (the fiber was the inline theme script) and
  // throws error #418 even with the switcher label fixed (verified by
  // bisect: link after main CSS -> 1 exception; link at end of head -> 0).
  h = replaceOnce(h, '</head>', '<link rel="stylesheet" href="/assets/fa.css"/>\n</head>', 'shell fa.css link');
  mustAbsent(h, 'lang="en" dir="ltr"', 'shell html lang/dir (residue)');
  mustAbsent(h, '?lang=en', 'shell iframe lang (residue)');
  mustAbsent(h, '<span class="site-control-label">English</span>', 'shell switcher label (residue)');
  mustAbsent(h, '<link rel="stylesheet" href="/assets/_-_locale_-BIjKK5Go.css" data-precedence="default"/>\n<link rel="stylesheet" href="/assets/fa.css"/>', 'shell fa.css mid-head (residue)');
  mustPresent(h, '<link rel="stylesheet" href="/assets/fa.css"/>\n</head>', 'shell fa.css end of head (new)');
  write(p, h);
  console.log('patched index.html (lang=fa dir=rtl, Persian title/description, switcher label fa, iframe ?lang=fa, fa preloads x5, fa.css at end of head)');
  // Course-app index.html.
  const q = join(DEMO, 'wsq-app', 'index.html');
  let w = read(q);
  w = replaceOnce(w, '<html lang="en">', '<html lang="fa" dir="rtl">', 'wsq html lang/dir');
  w = replaceOnce(w, '<title>Well Structured Queries</title>', '<title>' + FA_TITLE + '</title>', 'wsq title');
  w = replaceOnce(w, '<meta name="theme-color" content="#f4f2ec" />', '<meta name="theme-color" content="#f4f2ec" />\n    <meta name="description" content="' + FA_DESC + '" />', 'wsq meta description');
  w = replaceOnce(w, '<link rel="stylesheet" crossorigin href="/wsq-app/assets/index-BppmqLjf.css" />',
    '<link rel="stylesheet" crossorigin href="/wsq-app/assets/index-BppmqLjf.css" />\n    <link rel="stylesheet" href="/wsq-app/assets/fa.css" />', 'wsq fa.css link');
  mustAbsent(w, '<html lang="en">', 'wsq html lang/dir (residue)');
  write(q, w);
  console.log('patched wsq-app/index.html (lang=fa dir=rtl, Persian title/description, fa.css)');
}

// ---------- English SSR snapshot at /en/ (Defect R1) ----------
// The shell ships a single index.html whose SSR snapshot is Persian (patched
// above); hydrating it as the /en route mismatched (React error #418, same
// Hi <- Cc <- Nc <- Mu path as defect 1) and nothing corrected <html
// lang/dir> afterwards, so the English page rendered with a mirrored RTL
// shell. There is no per-locale SSR on a static host, so serve the PRISTINE
// English snapshot at /en/: the pristine index.html IS the English SSR
// snapshot (lang="en" dir="ltr", English title/nav/switcher label, iframe
// ?lang=en), and every asset reference in it is root-absolute (/assets/...,
// /wsq-app/...), so it loads identically from /en/. The patched shell bundle
// is shared, but the router picks en from the URL (the fa default only
// applies when no locale is in the URL) and the invalidate-on-mount refresh
// is gated on locale === `fa`, so the /en load hydrates cleanly as English
// with no refresh. The course-app iframe follows the ke map (en -> en), so
// it loads in English too. Copy verbatim from .pristine — never the patched
// index.html, whose Persian snapshot is exactly what R1 was. The menu click
// navigates to /en (full page); a plain file server serves demo/en/index.html
// for it (python http.server redirects /en -> /en/).
function patchEnIndex() {
  const src = join(PRISTINE, 'index.html');
  const dst = join(DEMO, 'en', 'index.html');
  const h = read(src);
  // Guards: this must be the untouched English snapshot.
  mustPresent(h, '<html lang="en" dir="ltr"', 'en snapshot html lang/dir');
  mustPresent(h, '<title>Well Structured Queries - Learn SQL by Watching It Run</title>', 'en snapshot title');
  mustPresent(h, '<span class="site-control-label">English</span>', 'en snapshot switcher label');
  mustPresent(h, '<iframe src="/wsq-app/?lang=en', 'en snapshot iframe lang');
  mustAbsent(h, 'lang="fa"', 'en snapshot (Persian leak)');
  mustAbsent(h, '/assets/fa.css', 'en snapshot (fa.css leak)');
  // Every local asset reference must be root-absolute, or it breaks from /en/.
  const rel = h.match(/(?:src|href)="(?!https?:|mailto:|#|\/|data:)([^"]*)"/g);
  if (rel) throw new Error('en snapshot has relative asset references: ' + rel.join(', '));
  write(dst, h);
  if (sha256(readBuf(dst)) !== sha256(readBuf(src))) throw new Error('en/index.html is not a byte-identical copy of the pristine snapshot');
  console.log('patched en/index.html (pristine English SSR snapshot, verbatim copy)');
}

// ---------- fonts + fa.css ----------
const ARABIC_RANGE = 'U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF,\n    U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC';
function fontFace() {
  return "@font-face {\n  font-family: 'Vazirmatn';\n  src: url('./fonts/vazirmatn-arabic.woff2') format('woff2');\n  font-weight: 100 900;\n  font-style: normal;\n  font-display: swap;\n  /* Arabic/Persian blocks only: Latin letters, digits and code keep rendering\n     in the app's own stacks, so technical text stays Latin. */\n  unicode-range: " + ARABIC_RANGE + ";\n}\n";
}
function writeFontsCss() {
  const fontBuf = readBuf(FONT_SRC);
  if (sha256(fontBuf) !== FONT_SHA) throw new Error('Vazirmatn font sha256 mismatch at ' + FONT_SRC);
  for (const dir of [join(DEMO, 'assets', 'fonts'), join(DEMO, 'wsq-app', 'assets', 'fonts')]) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'vazirmatn-arabic.woff2'), fontBuf);
  }
  console.log('fonts: vazirmatn-arabic.woff2 copied to assets/fonts/ and wsq-app/assets/fonts/ (sha256 verified)');
  const shellCss = '/* Persian (fa) overrides for the Well-Structured Queries shell.\n'
    + '   Loaded after the main CSS (see index.html). Only adds the Persian font\n'
    + '   and mixed-direction safeguards; the app\'s own CSS files are untouched. */\n'
    + fontFace()
    + '/* Persian-first font stack when the document language is fa. The system\n'
    + '   stack stays second so Latin/technical text renders as in the original. */\n'
    + 'html[lang="fa"] body {\n'
    + "  font-family: 'Vazirmatn', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif;\n"
    + '  line-height: 1.9;\n'
    + '}\n'
    + '/* Mixed-direction safeguards: code, SQL and preformatted text stay LTR\n'
    + '   and isolated, so they never visually reverse inside Persian sentences. */\n'
    + 'html[lang="fa"] code,\nhtml[lang="fa"] pre,\nhtml[lang="fa"] kbd,\nhtml[lang="fa"] samp,\nhtml[lang="fa"] .mono {\n'
    + '  direction: ltr;\n  unicode-bidi: isolate;\n  text-align: left;\n}\n';
  const courseCss = '/* Persian (fa) overrides for the Well-Structured Queries course app.\n'
    + '   Loaded after the main CSS (see wsq-app/index.html). Only adds the Persian\n'
    + '   font and mixed-direction safeguards; the app\'s own CSS file is untouched. */\n'
    + fontFace()
    + '/* Persian-first font stack when the document language is fa. Inter Variable\n'
    + '   (via --sans) stays second so Latin/technical text renders as before. */\n'
    + 'html[lang="fa"] body {\n'
    + "  font-family: 'Vazirmatn', var(--sans);\n"
    + '  line-height: 1.7;\n'
    + '}\n'
    + '/* Mixed-direction safeguards: code, SQL and preformatted text stay LTR\n'
    + '   and isolated, so they never visually reverse inside Persian sentences. */\n'
    + 'html[lang="fa"] code,\nhtml[lang="fa"] pre,\nhtml[lang="fa"] .code,\nhtml[lang="fa"] .code-in,\nhtml[lang="fa"] .lm-code,\nhtml[lang="fa"] .mono {\n'
    + '  direction: ltr;\n  unicode-bidi: isolate;\n  text-align: left;\n  font-family: var(--mono);\n}\n';
  write(join(DEMO, 'assets', 'fa.css'), shellCss);
  write(join(DEMO, 'wsq-app', 'assets', 'fa.css'), courseCss);
  console.log('css: assets/fa.css + wsq-app/assets/fa.css written');
}

// ---------- PATCHES.md ----------
function writePatchesMd(files) {
  const lines = [
    '# WSQ fa demo — patches',
    '',
    'Persian (fa) demo of Well-Structured Queries, generated by `patch-build.mjs` from the pristine base in `.pristine/`. Re-run `node patch-build.mjs` to regenerate byte-identically.',
    '',
    '## Inputs (read-only, never modified)',
    '',
    '- Pristine base: the downloaded snapshot (see `BASE-INVENTORY.md` in `.pristine/`). Course bundle sha256 `efd04366…075fa`, shell bundle sha256 `da7561be…44ed10`.',
    '- Course fa chunk: `../translate/fa-chunk/fa-de6302b1.js` (sha256 `de6302b1…5f35b`, 216,739 bytes, locale `fa-u-nu-latn`). Copied as-is, hash-checked; not regenerated (its builder lives in /tmp and is not a deliverable).',
    '- Shell fa messages: `../translate/shell-fa.json` (5 namespaces, 218 leaves). Chunks are generated from it by this script.',
    '- Font: `../../protocol-explorer-fa/assets/fonts/vazirmatn-arabic.woff2` (sha256 `84a382e4…a957`).',
    '',
    '## Generated shell chunks (assets/)',
    '',
  ];
  for (const ns of SHELL_NS) {
    lines.push('- `' + files[ns].name + '` — `' + ns + '` (' + SHELL_LEAVES[ns] + ' leaves), sha256 `' + sha256(Buffer.from(files[ns].content, 'utf8')) + '`.');
  }
  lines.push(
    '',
    'Chunk formats mirror the English chunks in `../extract/raw/shell-en/` exactly: home is the `JSON.parse` form, auth/common/course-pricing are object literals with template-literal strings, not-found is the lazy rolldown-runtime form (`export{t as n, r as t}`). Filename hash = first 8 hex of sha256 of the chunk content.',
    '',
    '## Course app — wsq-app/assets/index-CfNQlW8N.js',
    '',
    '- `__vite__mapDeps`: appended `"assets/fa-de6302b1.js"` as index 21 (list had 0–20). Anchor: `"assets/he-BHDYBNi6.js"]`.',
    '- Locale map `g`: added `fa:()=>h(()=>import(`./fa-de6302b1.js`),__vite__mapDeps([21,1]))` right after the `he` entry (index 20).',
    '- RTL set: `b=new Set([`ar`,`he`])` → `b=new Set([`ar`,`he`,`fa`])`, so the app emits `dir="rtl"` for fa.',
    '- PAYWALL BYPASS (demo only; the original site is untouched): `const __wsqUnlocked=await fetch("/api/unlock/status?product=wsq",...)...` → `const __wsqUnlocked=true;` AND `function __wsqIsLocked(id){return !window.__WSQ_UNLOCKED__&&!__wsqFree.has(id);}` → `function __wsqIsLocked(id){return false;}`. No unlock request is made; all 57 lessons open. `__wsqFree` and `__wsqGate` are left in place (the gate now always returns true).',
    '- Default language fa (direct visits): `await C(__wsqInitLang&&S(__wsqInitLang)?__wsqInitLang:X.get("lang",null));` → `X.get("lang","fa")`. `?lang=` still wins, then the saved `vsql:lang` preference; only a first visit with neither gets fa.',
    '- Language menu list `rt`: appended `{code:`FA`,lang:`fa`,name:`فارسی`,english:`Persian`,rtl:!0}` after the `he` entry. Without this the menu listed 21 languages but no Persian, so en→fa via the menu was impossible even though the loader map already had fa. Shape matches the other entries exactly.',
    '- Runtime direction: `document.documentElement.lang=y}` → `document.documentElement.lang=y,document.documentElement.dir=b.has(y)?`rtl`:`ltr`}` in `C()`. `C()` only ever set `lang`, never `dir`, so the static `dir="rtl"` in `wsq-app/index.html` leaked into every other language (an English app rendered mirrored: logo right, sidebar left, code right-aligned). `C()` runs on boot and on every menu switch, so it is the one place that keeps `lang` and `dir` in sync: fa (and ar/he, via the RTL set `b`) get `rtl`, everything else `ltr`.',
    '- Copied `wsq-app/assets/fa-de6302b1.js` (hash-checked) and `wsq-app/assets/fa.css` + `wsq-app/assets/fonts/vazirmatn-arabic.woff2`.',
    '',
    '## Shell — assets/intl-C4p5CHJ4.js',
    '',
    '- `I`: added `fa` after `en` (membership, switcher order, route regex are all derived from `I`).',
    '- `L`: added `fa:`فارسی`` (language-switcher display name).',
    '- `R`: added `fa:`fa-IR`` (Intl tag).',
    '- `z`: added `fa:`rtl`` — the only RTL change the shell needs (`<html dir>` follows from `z` via `B`).',
    '- Default locale fa: `V={locales:I,defaultLocale:`en`}` → `fa`; `U` fallback `H(e)?e:`en`` → `fa`; `W` default check `e===`en`` → `e===`fa`` (so fa links are unprefixed and en links get `/en`); `q` fallback `{locale:`en`,...}` → `fa`; context default `{locale:`en`,...}` → `fa`; provider fallback `H(e)?e:`en`` → `fa`.',
    '',
    '## Shell — assets/index-CKkThKqQ.js',
    '',
    '- `__vite__mapDeps`: appended `"assets/' + files['not-found'].name + '"` as index 69 (list had 0–68). Only the not-found glob entry carries a mapDeps index; the other four fa chunks use the plain `D(()=>import(...),[])` form.',
    '- Message glob map (`Bu`): added `"../messages/<ns>/fa.json"` entries for home, common, course-pricing, auth (plain form) and not-found (`.then(e=>e.n)` form with `__vite__mapDeps([69,1])`), each right after its `en` entry. Namespaces left untranslated (admin, dashboard, exam, explorer, pricing, privacy, subscriptions, terms) get NO fa entry: `Bu` tries `[fa, en]` per namespace, the fa key misses, and it falls back to English for that namespace — verified from the loader code, no crash.',
    '- Root layout locale: `let e=O({strict:!1}).locale,t=me(e)?e:`en`` → `fa` (unprefixed pages).',
    '- Route guard `Ku`: `if(t.locale===`en`)throw s({to:fe(e.pathname),search:!0,statusCode:308});` → `if(t.locale===`fa`)...`. The default locale has no URL prefix, exactly as `en` did before: `/fa/…` 308s to the unprefixed path, `/en/…` stays as the explicit English route, fa ↔ en switching keeps working. `Bu`’s own `[locale, \'en\']` message fallback is NOT touched (English messages remain the fallback).',
    '- Not-found page `Mu()`: static import `import{t as faNf}from"./' + files['not-found'].name + '";` (fresh name, zero prior occurrences) and ternary branch `e===`fa`?faNf:` at the head of the chain (default stays English `Qe`).',
    '- HYDRATION FIX (Defect 1) — loader server functions resolve offline. Root cause (proven by experiment, not guessed): the SSR snapshot + dehydrated loader data are English (captured from the live site) while the client, with default locale fa, renders fa-derived chrome during hydration. Two mismatches: (a) the language-switcher label (SSR "English" vs client "فارسی" — React error #418, `text`, fiber chain `Hi ← Ui ← zc ← Fu ← Mu`); (b) the fa.css `<link>` in the middle of `<head>` desyncing React 19’s ordered claiming (fiber: the inline theme script). Hydration alone is NOT enough: after a clean hydration the loaders never re-run (`staleTime` Infinity), so the page would stay English and no fa chunk would load — the invalidate-on-mount in the home chunk (next section) is what makes the page Persian. The re-run calls server functions, which 404 in the static demo, so they resolve offline: root loader `Nu`: `Ms()` → the exact dehydrated `publicSettings` object from `index.html`’s `$R` stream, `Ns()` → `"light"` (the re-run returns byte-identical data); home loader `Qu`: `Ms()` → `{site:{name:\'Well Structured Queries\'}}` (only `r.site.name` is read), `qu()` → `false` (the dehydrated value, so the unlock ribbon / pricing UI is unchanged). The layout loader `Ku` calls only `Bu` (message chunks, no server functions) and needs no change. The pricing/bitcoin/exam loaders call `Zu()`/`Ju()`/`Yu()`/`Xu()` and are only reached by navigating to those routes; they are out of scope for the homepage fix. Full string replacement of the ~104 SSR body text nodes + the `$R` payload was rejected as fragile (interpolated strings split across text nodes with `<!-- -->` comments, rich text embeds elements).',
    '',
    '## Shell — assets/_-_locale_.index-BmyKxaas.js (home route chunk)',
    '',
    '- Invalidate-on-mount (Defect 1): import `F as W` from the main bundle (`F` = the nav helper `rc()`, whose `.refresh()` calls `router.invalidate()`), module flag `let __wsqFaRefreshed=!1;`, and — inserted before `b()`’s return — `let __wsqNav=W();(0,v.useEffect)(()=>{if(!__wsqFaRefreshed&&i===`fa`){__wsqFaRefreshed=!0,__wsqNav.refresh()}},[]);`. After a clean hydration the page still shows the English SSR content; on mount the effect invalidates the router exactly once, the loaders re-run with fa, `Bu` loads the fa message chunks, and the page renders Persian (hero, nav, footer, Persian `document.title`) — exactly what the live site does on a language switch. `W()` is called unconditionally at the top of `b()` (hooks rule); `i` is `b()`’s normalized locale; `v` is the React namespace in this chunk. (A `createRoot` switch was rejected: `createRoot` is tree-shaken out of the bundle — zero occurrences — and the router depends on the SSR-embedded dehydrated state.)',
    '- Defect 3: `await fetch(`/api/unlock/status?product=wsq`,{cache:`no-store`})` → `({ok:!0,json:async()=>({unlocked:!1})})` (no request is made). Resolves to **locked** (`unlocked:false`) — the same pattern as the course-app bypass (resolved constant, no request), with the value chosen to preserve the shell’s appearance: the unlock ribbon / pricing banner stays visible, per the "commerce UI untouched" rule. The course-app bypass (`unlocked=true`) is what actually opens the lessons; the shell value only controls its own ribbon. `/api/auth/get-session` still 404s (pre-existing, same on pristine) and is left alone.',
    '',
    '## Shell — other chunks',
    '',
    '- `assets/_-_locale_-CHzoYhOX.js`: layout locale fallback `locale:e??`en`` → `e??`fa``; switch-label map `b` gained `fa:`تغییر به فارسی``.',
    '- `assets/site-header-B3C5b0-J.js`: locale map `ke` gained `fa:`fa``. `ke` maps the shell locale to the course-app lang for the iframe `?lang=` — without this, a fa shell locale fell through to `en` and the iframe loaded the English course app. (The `Te` map belongs to the Arduino course and was left alone; the admin layout’s `i??`en`` was left alone — the admin namespace is untranslated.)',
    '',
    '## index.html (shell) and wsq-app/index.html',
    '',
    '- Shell: `<html lang="en" dir="ltr"` → `<html lang="fa" dir="rtl"`; title / meta description / og:title / og:description / twitter:title / twitter:description translated to Persian (strings taken from `shell-fa.json` home.Metadata — product name stays English); `og:locale` `en` → `fa_IR`; SSR switcher label `<span class="site-control-label">English</span>` → `فارسی` (hydration mismatch #418, see above); SSR iframe `?lang=en` → `?lang=fa` (runtime src follows the `ke` map); modulepreload hints added for all five fa message chunks (not-found, home, common, course-pricing, auth) after the zh-Hant hint, parity with the other 8 locales; `<link rel="stylesheet" href="/assets/fa.css">` at the END of `<head>` (just before `</head>`) — a mid-head position desyncs React 19’s ordered hydration claiming and throws #418 even with the label fixed (verified by bisect).',
    '- Course app: `<html lang="en">` → `<html lang="fa" dir="rtl"`; same Persian title; meta description added; `<link rel="stylesheet" href="/wsq-app/assets/fa.css">` after the main CSS.',
    '',
    '## Shell — en/index.html (Defect R1)',
    '',
    '- `en/index.html` is a verbatim copy of the pristine `.pristine/index.html` — the English SSR snapshot (`<html lang="en" dir="ltr"`, English title/nav/switcher label, iframe `?lang=en`). The shell ships a single `index.html` whose SSR snapshot is Persian (patched above); hydrating it as the `/en` route mismatched (React error #418, same `Hi ← Cc ← Nc ← Mu` path as defect 1) and nothing corrected `<html lang/dir>` afterwards, so the English page rendered with a mirrored RTL shell. There is no per-locale SSR on a static host, so the English snapshot is served at `/en/` instead.',
    '- Why it hydrates cleanly: every asset reference in the pristine snapshot is root-absolute (`/assets/…`, `/wsq-app/…`), so it loads identically from `/en/`; the patched shell bundle is shared, but the router picks `en` from the URL (the fa default only applies when no locale is in the URL) and the invalidate-on-mount refresh is gated on locale `===`fa``, so the `/en` load hydrates as English with no refresh. The course-app iframe follows the `ke` map (`en` → `en`), so it loads in English too.',
    '- Plain file servers: the shell menu navigates to `/en` (full page); with `demo/en/index.html` present the server serves it (python `http.server` redirects `/en` → `/en/`). A direct `/en` load 404s only when `en/index.html` is absent — the same on pristine, a server limitation, not a demo defect.',
    '',
    '## Regeneration preserves user files',
    '',
    '- Re-running `patch-build.mjs` restores the pristine snapshot and regenerates every patch, but files under `demo/` that are neither in the pristine manifest nor generated by this script — e.g. `demo/verify/` (verification reports and screenshots) and any other files the user adds — are backed up before the wipe and put back afterwards, so a re-run never deletes user content. Generated files (`en/index.html`, the fa chunks, `fa.css`, the copied font) are always regenerated, never preserved.',
    '',
    '## Fonts + CSS',
    '',
    '- `vazirmatn-arabic.woff2` copied to `assets/fonts/` and `wsq-app/assets/fonts/` (Latin/code stays in the apps’ own Inter/JetBrains Mono and system stacks).',
    '- `assets/fa.css` (shell) and `wsq-app/assets/fa.css` (course app): Vazirmatn `@font-face` with the Arabic/Persian unicode-range only (same ranges as protocol-explorer-fa/assets/fa.css); `html[lang="fa"]` font stack puts Vazirmatn first, keeping each app’s own fonts second; mixed-direction safeguards keep `code`, `pre`, `.mono` (and `.code`, `.code-in`, `.lm-code` in the course app) `direction:ltr; unicode-bidi:isolate; text-align:left`. The apps’ own CSS files are untouched.',
    '',
    '## Deliberately NOT changed',
    '',
    '- Lesson content, SQL, and every translation string.',
    '- Commerce/checkout UI (pricing buttons, checkout flow) — only the course-app gate is bypassed; the shell keeps the original site’s appearance.',
    '- `sitemap.xml`, `robots.txt` (live-site artifacts, out of scope).',
    '- The original site: nothing here touches it; this is a local demo copy only.',
    '',
  );
  write(join(DEMO, 'PATCHES.md'), lines.join('\n'));
  console.log('docs: PATCHES.md written');
}

// ---------- main ----------
restorePristine();
const files = await buildShellChunks();
await copyCourseChunk();
patchCourseBundle();
patchIntl(files);
patchShellMain(files);
patchHomeChunk();
patchLocaleChunk();
patchSiteHeader();
patchHtml(files);
patchEnIndex();
writeFontsCss();
writePatchesMd(files);
console.log('DONE. Serve this directory over HTTP and open / to test the Persian build.');
