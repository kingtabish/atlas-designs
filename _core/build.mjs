#!/usr/bin/env node
// ==========================================================================
// Atlas Design build. One small script, no dependencies (Node 22 LTS or later).
//
//   node _core/build.mjs           rebuild every generated part, then check the whole system
//   node _core/build.mjs --check   change nothing; exit 1 if a generated part is stale or a check fails
//
// Sources you edit (one place for each fact):
//   _core/primitives.json, _core/semantics.json   every token (W3C DTCG format)
//   _custom/brands.json                            brands
//   _core/atlas.data.js                            component specs, examples and guides (everything except "tokens", "brands" and "registry.counts")
//   _core/atlas.css                               styles (except the parts below)
//   _core/src/*.js                                the script, one file per section,
//                                               assembled in filename order
//                                               (000-header.js first, then 001-... in section order)
//   const version in _core/src/086-entry.js       the version
//
// Written by this script (do not edit by hand):
//   _core/atlas.css    section 3 (Tokens), the version line and the contents list
//   _core/atlas.js     the whole file: _core/src/*.js assembled, with the version line and the contents list stamped
//   _core/atlas.data.js  "tokens", "scaleDesc", "brands" and "registry.counts"
//   _custom/custom.css   the block between the atlas:brands markers
//   _core/atlas-<version>.md   the full reference for AI tools and design tools
//   _core/docs/*.md      the same reference split for people
// ==========================================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CORE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(CORE);
const CHECK = process.argv.includes('--check');
const errors = [];
const warnings = [];
const written = [];
const pending = [];
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const fail = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);
function write(p, text) {
  const full = path.join(ROOT, p);
  const old = fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
  if (old === text) return;
  if (CHECK) { fail(`${p} is out of date. Run: node _core/build.mjs`); return; }
  pending.push([full, text, p]); // written only if every check passes
}
// JSON objects put integer-like keys ("0", "50") before the others, which would reorder scales such as
// space (px, 0, 0-5, 1...). Token files are read with every key prefixed by "~" to keep file order.
const K = (k) => k.slice(1);
function parseJson(p) {
  try { return JSON.parse(read(p).replace(/"(?:[^"\\]|\\.)*"|[^"]+/g, (tok, at, all) => (tok[0] === '"' && /^\s*:/.test(all.slice(at + tok.length, at + tok.length + 20)) ? `"~${tok.slice(1)}` : tok))); } catch (e) { console.error(`${p}: invalid JSON. ${e.message}`); process.exit(1); }
}

// ---------------------------------------------------------------- 1. inputs
let css = read('_core/atlas.css');
// atlas.js is assembled from _core/src/*.js, in filename order: 000-header.js (the file header, which carries the
// contents list) then one file per numbered section in section order. Nothing under _core/src is generated; the
// version line and the contents list are stamped onto the assembled text below and the result is written as
// _core/atlas.js, which stays the only script anyone ships.
const SRC = '_core/src';
const srcFiles = fs.existsSync(path.join(ROOT, SRC))
  ? fs.readdirSync(path.join(ROOT, SRC)).filter((f) => f.endsWith('.js')).sort()
  : [];
if (!srcFiles.length) { console.error(`${SRC}: no .js modules found. _core/atlas.js is assembled from them.`); process.exit(1); }
let js = srcFiles.map((f) => read(`${SRC}/${f}`)).join('');
// One section title per module. A duplicate almost always means a renamed module was left behind as
// well as its replacement, which would assemble two copies into atlas.js and break the script.
{
  const seenSection = new Map();
  for (const f of srcFiles) {
    const m = read(`${SRC}/${f}`).match(/^\/\/ =+\n\/\/ ([^\n]+)\n\/\/ =+\n/m);
    if (!m) continue;
    if (seenSection.has(m[1])) fail(`${SRC}: the section "${m[1]}" is in both ${seenSection.get(m[1])} and ${f}. A renamed module and its old file are both here; delete the old one.`);
    else seenSection.set(m[1], f);
  }
}
const DATA_HEAD = 'window.ATLAS_DATA = ';
const dataText = read('_core/atlas.data.js');
const dataAt = dataText.indexOf(DATA_HEAD);
if (dataAt < 0) { console.error('_core/atlas.data.js: "window.ATLAS_DATA = " not found.'); process.exit(1); }
const dataPreamble = dataText.slice(0, dataAt);
let D;
try { D = JSON.parse(dataText.slice(dataAt + DATA_HEAD.length).trim().replace(/;\s*$/, '')); } catch (e) { console.error(`_core/atlas.data.js: the value after "window.ATLAS_DATA = " is not valid JSON. ${e.message}`); process.exit(1); }
const PRIM = parseJson('_core/primitives.json');
const SEM = parseJson('_core/semantics.json');
const BRANDS = parseJson('_custom/brands.json');
const customCss = read('_custom/custom.css');

const version = (js.match(/^const version = '([^']+)';$/m) || [])[1];
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) { console.error("_core/src/086-entry.js: const version = 'X.Y.Z'; not found."); process.exit(1); }

// ---------------------------------------------------------------- 2. tokens
const TYPES = new Set(['color', 'dimension', 'fontFamily', 'fontWeight', 'number', 'duration', 'cubicBezier', 'shadow', 'string']);
const MODES = { dark: 'theme', compact: 'density', spacious: 'density', reduced: 'motion' };
const REF = /\{([^{}]+)\}/g;
const tokens = []; // in file order: primitives first
const byPath = new Map();
const groupDesc = new Map();
function collect(node, trail, layer, file) {
  for (const [key, v] of Object.entries(node)) {
    const k = K(key);
    if (k.startsWith('$') || !v || typeof v !== 'object') continue;
    const p = [...trail, k];
    if (!('~$value' in v)) { if (v['~$description']) groupDesc.set(p.join('.'), v['~$description']); collect(v, p, layer, file); continue; }
    const id = p.join('.');
    const ext = (v['~$extensions'] && v['~$extensions']['~atlas']) || {};
    const modes = Object.fromEntries(Object.entries(ext['~modes'] || {}).map(([m, x]) => [K(m), x]));
    const t = { id, layer, file, type: v['~$type'], value: v['~$value'], description: v['~$description'] || '', cssVar: ext['~cssVar'], modes, status: ext['~status'] || '' };
    const where = `${file} ${id}`;
    if (!TYPES.has(t.type)) fail(`${where}: unknown $type "${t.type}".`);
    if (t.status && t.status !== 'beta') fail(`${where}: unknown $extensions.atlas.status "${t.status}". Use "beta" or omit it.`);
    if (!String(t.description).trim()) fail(`${where}: $description is required; say when a designer should use this token, not only its value.`);
    if (typeof t.value !== 'string') fail(`${where}: $value must be a string.`);
    const expectVar = `--atlas-${p.join('-')}`;
    if (t.cssVar !== expectVar) fail(`${where}: $extensions.atlas.cssVar must be ${expectVar}.`);
    for (const m of Object.keys(t.modes)) if (!MODES[m]) fail(`${where}: unknown mode "${m}". Use ${Object.keys(MODES).join(', ')}.`);
    const sets = new Set(Object.keys(t.modes).map((m) => MODES[m]));
    if (sets.size > 1) fail(`${where}: modes mix ${[...sets].join(' and ')}; one token belongs to one mode set.`);
    if (layer === 'primitive' && Object.keys(t.modes).length) fail(`${where}: primitives have no modes; put the switch in a semantic token.`);
    t.set = [...sets][0] || (/\{density\.scale\}/.test(t.value) ? 'densitySpace' : 'base');
    if (byPath.has(id)) fail(`${where}: defined twice.`);
    byPath.set(id, t);
    tokens.push(t);
  }
}
collect(PRIM, [], 'primitive', '_core/primitives.json');
collect(SEM, [], 'semantic', '_core/semantics.json');
const byVar = new Map(tokens.map((t) => [t.cssVar, t]));

// references: they resolve, primitives never point at semantics, and nothing loops
const refsOf = (v) => [...String(v).matchAll(REF)].map((m) => m[1]);
for (const t of tokens) {
  for (const v of [t.value, ...Object.values(t.modes)]) {
    for (const r of refsOf(v)) {
      const target = byPath.get(r);
      if (!target) fail(`${t.file} ${t.id}: {${r}} does not exist.`);
      else if (t.layer === 'primitive' && target.layer === 'semantic') fail(`${t.file} ${t.id}: a primitive may not point at the semantic token {${r}}.`);
    }
  }
}
// valueIn(token, mode) gives the raw value of a token in a mode ("light", "dark", "compact", ...)
const modeKey = (t, mode) => (t.modes[mode] !== undefined ? mode : null);
const rawIn = (t, mode) => { const k = modeKey(t, mode); return k ? t.modes[k] : t.value; };
function resolve(t, mode, seen = []) {
  if (seen.includes(t.id)) { fail(`Reference loop: ${[...seen, t.id].join(' -> ')}.`); return ''; }
  return String(rawIn(t, mode)).replace(REF, (_, r) => { const u = byPath.get(r); return u ? resolve(u, mode, [...seen, t.id]) : ''; });
}

// ---------------------------------------------------------------- 3. CSS section 3 (tokens)
const toCss = (v) => {
  let out = String(v).replace(REF, (_, r) => `var(${(byPath.get(r) || {}).cssVar || '--atlas-missing'})`);
  const skeleton = String(v).replace(REF, 'R');
  if (/R/.test(skeleton) && /^[R\d.\s*+/()-]+$/.test(skeleton) && /[*+/]|\s-\s/.test(skeleton)) out = `calc(${out})`;
  return out;
};
const decls = (list, mode, pad) => list.map((t) => `${pad}${t.cssVar}: ${toCss(rawIn(t, mode))};`).join('\n');
const inSet = (s, layer) => tokens.filter((t) => t.set === s && (!layer || t.layer === layer));
function tokenSection() {
  const prim = tokens.filter((t) => t.layer === 'primitive');
  const base = inSet('base', 'semantic');
  const theme = inSet('theme');
  const dens = inSet('density');
  const dspace = inSet('densitySpace');
  const motion = inSet('motion');
  const P2 = '    ', P3 = '      ';
  return `/* Generated from _core/primitives.json and _core/semantics.json by node _core/build.mjs. Edit those files, not this section. */
/* Primitives (raw values), semantics (meaning, switched by data-theme), density (data-density) and motion (OS setting). */
@layer atlas.tokens {
  /* Primitives */
  :root {
${decls(prim, null, P2)}
  }

  /* Mode-independent semantic tokens (focus) */
  :root {
${decls(base, null, P2)}
  }

  /* Theme: light (default) */
  :root,
  [data-theme="light"] {
${decls(theme, null, P2)}
  }

  /* Theme: dark */
  [data-theme="dark"] {
${decls(theme, 'dark', P2)}
  }

  /* Theme: auto follows the OS */
  @media (prefers-color-scheme: dark) {
    [data-theme="auto"] {
${decls(theme, 'dark', P3)}
    }
  }

  /* Density: comfortable (default) */
  :root,
  [data-density="comfortable"] {
${decls(dens, null, P2)}
  }

  /* Density: compact */
  [data-density="compact"] {
${decls(dens, 'compact', P2)}
  }

  /* Density: spacious */
  [data-density="spacious"] {
${decls(dens, 'spacious', P2)}
  }

  /* Density spacing: every component padding, margin and gap uses these, so density changes the whole UI.
     Recomputed on any element that sets data-density, so a subtree can use its own density. */
  :root,
  [data-density] {
${decls(dspace, null, P2)}
  }

  /* Motion: full by default; the operating system's reduced-motion setting switches it off (no attribute needed) */
  :root {
${decls(motion, null, P2)}
  }

  /* Motion: reduced, from the operating system setting */
  @media (prefers-reduced-motion: reduce) {
    :root {
${decls(motion, 'reduced', P3)}
    }
  }
}
`;
}
const BANNER = /\/\* =+\n {3}(\d+)\. ([^\n]+)\n {3}=+ \*\//g;
function cssBanners(text) { return [...text.matchAll(BANNER)].map((m) => ({ n: +m[1], title: m[2], at: m.index, end: m.index + m[0].length })); }
{
  const b = cssBanners(css);
  const i = b.findIndex((x) => x.title === 'Tokens');
  if (i < 0 || !b[i + 1]) fail('_core/atlas.css: section "3. Tokens" or the section after it was not found.');
  else css = css.slice(0, b[i].end) + '\n\n' + tokenSection() + '\n' + css.slice(b[i + 1].at);
}
// component section titles carry their group label from atlas.data.js
{
  const label = Object.fromEntries((D.groups || []).map(([g, l]) => [g, l]));
  const groupOf = Object.fromEntries((D.specs || []).filter((s) => s.cssSection).map((s) => [s.cssSection, s.group]));
  css = css.replace(BANNER, (m0, num, t) => { const m = t.match(/^Component: ([\w-]+) \(([^)]*)\)$/); return m && label[groupOf[m[1]]] ? m0.replace(t, `Component: ${m[1]} (${label[groupOf[m[1]]]})`) : m0; });
}
// renumber the sections and rewrite the contents list
{
  let n = 0;
  css = css.replace(BANNER, (m0, num, title) => m0.replace(/ {3}\d+\. /, `   ${++n}. `));
  const list = cssBanners(css).map((x) => `   ${String(x.n).padStart(3)}. ${x.title}`).join('\n');
  css = css.replace(/( {3}Contents\n)(?: +\d+\. [^\n]*\n)+/, (m0, a) => `${a}${list}\n`);
  css = css.replace(/Atlas Design \d+\.\d+\.\d+: the complete stylesheet/, `Atlas Design ${version}: the complete stylesheet`);
}

// atlas.js: version line and contents list
{
  const heads = [...js.matchAll(/\/\/ =+\n\/\/ ([^\n]+)\n\/\/ =+\n/g)].map((m) => m[1]).filter((x) => !/^Atlas Design /.test(x));
  const list = heads.map((h, i) => `//   ${String(i + 1).padStart(3)}. ${h}`).join('\n');
  js = js.replace(/(\/\/ Contents\n)(\/\/ +\d+\.[^\n]*\n)+/, `$1${list}\n`);
  js = js.replace(/Atlas Design \d+\.\d+\.\d+: all component scripting/, `Atlas Design ${version}: all component scripting`);
}

// ---------------------------------------------------------------- 3b. regions
// Every country-specific fact lives in _core/regions/<code>.json. Those files are the only copy:
// this step parses them, checks them against Atlas.format, and writes them into the atlas:regions
// block of the assembled script, so _core/atlas.js ships the data and a page opened from file://
// needs no fetch. A missing key, an unknown currency, a check digit the format layer does not
// implement, or an example that does not validate fails the build with the region and the key named.
const REGION_DIR = '_core/regions';
const REGION_SHAPE = 'atlas-region/2';
const REGION_KEYS = ['$shape', 'code', 'name', 'dial', 'locale', 'currency', 'dates', 'mobile', 'identity', 'iban', 'account', 'card', 'rails', 'address', 'segments', 'notes'];
const REGION_NESTED = {
  locale: ['default', 'languages', 'arabicPrimary', 'note'],
  currency: ['code', 'decimals', 'grouping', 'symbol', 'symbolPosition', 'note', 'symbolNote'],
  dates: ['calendar', 'timezone', 'weekend', 'firstDayOfWeek', 'note'],
  mobile: ['pattern', 'nationalLength', 'mask', 'e164Pattern', 'example', 'note'],
  iban: ['length', 'example', 'note'],
  account: ['pattern', 'note'],
  card: ['lengths', 'note'],
  address: ['order', 'note'],
};
const REGION_DOC_KEYS = ['key', 'name', 'formatFn', 'checksum', 'length', 'pattern', 'mask', 'example', 'note', 'identifies'];
const REGION_RAIL_KEYS = ['code', 'name', 'kind', 'note', 'limits'];
const REGION_LIMIT_KEYS = ['perTransaction', 'perDay', 'quickTransferLimit', 'currency', 'note'];
// The checksum kinds the format layer really implements, and the function that proves it.
const REGION_CHECKSUMS = { none: null, luhn: 'fmtCheckSum', verhoeff: 'fmtVerhoeff', mod97: 'fmtMod97' };
const KNOWN_CURRENCIES = new Set(['AED', 'SAR', 'QAR', 'KWD', 'BHD', 'OMR', 'JOD', 'EGP', 'INR', 'USD', 'EUR', 'GBP']);
const CALENDARS = new Set(['gregory', 'gregory+hijri', 'hijri']);
const GROUPINGS = new Set(['western', 'indian']);
// Where a market prints its currency mark: before the amount (₹1,234.00) or after it (1,234.500 د.ك).
const SYMBOL_POSITIONS = new Set(['prefix', 'suffix']);
const RAIL_KINDS = new Set(['instant', 'rtgs', 'batch', 'card']);
const DAY_NAMES = new Set(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
const SEGMENTS = new Set(['retail', 'sme', 'corporate', 'private', 'islamic', 'government', 'nri']);
const REGION_MARKERS = /\/\* atlas:regions:start \*\/[\s\S]*?\/\* atlas:regions:end \*\//;
const regions = {};
{
  const dir = path.join(ROOT, REGION_DIR);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^[a-z]{2}\.json$/.test(f)).sort() : [];
  if (!files.length) fail(`${REGION_DIR}: no region files found (one <code>.json per market).`);

  // Atlas.format, taken out of the assembled script, so the profiles are checked against the code that ships.
  let F = null;
  const marks = [...js.matchAll(/\/\/ =+\n\/\/ ([^\n]+)\n\/\/ =+\n/g)];
  const fmtAt = marks.findIndex((m) => /^Format: /.test(m[1]));
  if (fmtAt < 0 || !marks[fmtAt + 1]) fail('_core/src: the Format section was not found, so the region profiles cannot be checked against Atlas.format.');
  const fmtSource = fmtAt < 0 ? '' : js.slice(marks[fmtAt].index, marks[fmtAt + 1].index);
  if (fmtAt >= 0 && marks[fmtAt + 1]) {
    try {
      F = new Function(`${fmtSource}\nreturn format;`)();
    } catch (e) {
      fail(`_core/src: the Format section could not be evaluated for the region checks. ${e.message}`);
    }
  }

  // The same little helpers the region layer uses, so a mask or a pattern means the same thing here.
  const idOf = (v) => String(v === null || v === undefined ? '' : v).replace(/[\s\u00a0\u202f-]/g, '').toUpperCase();
  const fillMask = (mask, value) => {
    const raw = idOf(value);
    if (typeof mask !== 'string' || !mask || !raw) return '';
    let out = '';
    let at = 0;
    for (const ch of mask) {
      if (ch === '#' || ch === '9') {
        if (at >= raw.length || !/\d/.test(raw.charAt(at))) return '';
        out += raw.charAt(at);
        at += 1;
      } else if (ch === 'A') {
        if (at >= raw.length || !/[A-Z]/.test(raw.charAt(at))) return '';
        out += raw.charAt(at);
        at += 1;
      } else if (ch === 'X') {
        if (at >= raw.length || !/[A-Z0-9]/.test(raw.charAt(at))) return '';
        out += raw.charAt(at);
        at += 1;
      } else out += ch;
    }
    return at === raw.length ? out : '';
  };
  const slots = (mask) => [...String(mask || '')].filter((ch) => ch === '#' || ch === '9' || ch === 'A' || ch === 'X').length;
  const hasNote = (obj, key) => obj && typeof obj[key] === 'string' && obj[key].trim().length > 0;
  // IBAN check digits recomputed: proves a wrong-length IBAN is refused by the country rule, not by mod-97.
  const numeric = (s) => s.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  const modulo = (s) => { let r = 0; for (const ch of s) r = (r * 10 + Number(ch)) % 97; return r; };
  const withCheck = (country, bban) => `${country}${String(98 - modulo(numeric(`${bban}${country}00`))).padStart(2, '0')}${bban}`;

  for (const file of files) {
    const where = `${REGION_DIR}/${file}`;
    const wanted = file.slice(0, 2).toUpperCase();
    let p;
    try {
      p = JSON.parse(read(`${REGION_DIR}/${file}`));
    } catch (e) {
      fail(`${where}: invalid JSON. ${e.message}`);
      continue;
    }
    if (!p || typeof p !== 'object' || Array.isArray(p)) { fail(`${where}: the file must hold one JSON object.`); continue; }

    for (const k of REGION_KEYS) if (!(k in p) && k !== 'notes') fail(`${where} "${k}": missing.`);
    for (const k of Object.keys(p)) if (!REGION_KEYS.includes(k)) fail(`${where} "${k}": unknown key. The shape is fixed in ${REGION_DIR}/README.md.`);
    if (p.$shape !== REGION_SHAPE) fail(`${where} "$shape": must be "${REGION_SHAPE}".`);
    if (p.code !== wanted) fail(`${where} "code": must be ${wanted} to match the file name, not ${JSON.stringify(p.code)}.`);
    if (typeof p.name !== 'string' || !p.name.trim()) fail(`${where} "name": missing.`);
    if (!/^\+\d{1,4}$/.test(String(p.dial))) fail(`${where} "dial": must be a plus sign and 1 to 4 digits.`);
    if (regions[p.code]) fail(`${where} "code": ${p.code} is used twice.`);

    for (const [group, keys] of Object.entries(REGION_NESTED)) {
      const o = p[group];
      if (!o || typeof o !== 'object' || Array.isArray(o)) { fail(`${where} "${group}": must be an object.`); continue; }
      for (const k of keys) if (k !== 'note' && k !== 'symbolNote' && !(k in o)) fail(`${where} "${group}.${k}": missing.`);
      for (const k of Object.keys(o)) if (!keys.includes(k)) fail(`${where} "${group}.${k}": unknown key.`);
    }

    // locale
    const loc = p.locale || {};
    if (typeof loc.default !== 'string' || !/^[A-Za-z]{2,3}(-[A-Za-z0-9]+)*$/.test(loc.default)) fail(`${where} "locale.default": must be a locale tag such as en-AE.`);
    if (!Array.isArray(loc.languages) || !loc.languages.length) fail(`${where} "locale.languages": must be a non-empty array.`);
    if (typeof loc.arabicPrimary !== 'boolean') fail(`${where} "locale.arabicPrimary": must be true or false.`);

    // currency, checked against Atlas.format.money
    const cur = p.currency || {};
    if (!KNOWN_CURRENCIES.has(cur.code)) fail(`${where} "currency.code": ${JSON.stringify(cur.code)} is not a currency Atlas.format knows.`);
    if (!Number.isInteger(cur.decimals) || cur.decimals < 0 || cur.decimals > 3) fail(`${where} "currency.decimals": must be 0, 1, 2 or 3.`);
    if (!GROUPINGS.has(cur.grouping)) fail(`${where} "currency.grouping": must be western or indian.`);
    if (cur.grouping === 'indian' && !/-IN$/.test(loc.default || '')) fail(`${where} "currency.grouping": indian grouping needs an Indian locale, and locale.default is ${JSON.stringify(loc.default)}.`);
    // The mark a template prints, and where: both are data, both are sourced, and the helper reads them.
    // A market may have no shippable mark yet: the UAE's is a graphic and Saudi's needs a font that
    // carries U+20C1, so those two print their ISO code and say why. A mark is never invented.
    if (cur.symbol === null) {
      if (!hasNote(cur, 'symbolNote')) fail(`${where} "currency.symbolNote": required when symbol is null, naming why the code is printed instead.`);
    } else if (typeof cur.symbol !== 'string' || !cur.symbol.trim()) fail(`${where} "currency.symbol": missing. The mark the market prints, such as ₹ or د.إ.`);
    else {
      if (cur.symbol.length > 4) fail(`${where} "currency.symbol": ${JSON.stringify(cur.symbol)} is longer than four characters. A word or a name is not a symbol.`);
      if (/\d/.test(cur.symbol)) fail(`${where} "currency.symbol": ${JSON.stringify(cur.symbol)} carries a digit. A code belongs in "currency.code", not in the symbol.`);
      if (cur.symbol === cur.code) fail(`${where} "currency.symbol": ${JSON.stringify(cur.symbol)} is the ISO code. The symbol is the market's own mark, or the profile says in its note that the market prints the code.`);
    }
    if (!SYMBOL_POSITIONS.has(cur.symbolPosition)) fail(`${where} "currency.symbolPosition": must be prefix (before the amount) or suffix (after it), not ${JSON.stringify(cur.symbolPosition)}.`);
    if (!hasNote(cur, 'note')) fail(`${where} "currency.note": required, naming where the symbol and its placement were read.`);
    if (F && KNOWN_CURRENCIES.has(cur.code)) {
      const one = F.money(1, { currency: cur.code });
      const shown = one.indexOf('.') >= 0 ? one.split('.')[1].length : 0;
      if (shown !== cur.decimals) fail(`${where} "currency.decimals": the profile says ${cur.decimals}, but Atlas.format.money renders ${JSON.stringify(one)} for ${cur.code}.`);
      const grouped = F.money(1234567, { currency: cur.code, locale: loc.default });
      const want = cur.grouping === 'indian' ? '12,34,567' : '1,234,567';
      if (grouped.indexOf(want) !== 0) fail(`${where} "currency.grouping": ${cur.grouping} grouping should start ${JSON.stringify(want)}, but Atlas.format.money gives ${JSON.stringify(grouped)} in ${loc.default}.`);
    }

    // dates
    const dat = p.dates || {};
    if (!CALENDARS.has(dat.calendar)) fail(`${where} "dates.calendar": must be gregory, gregory+hijri or hijri.`);
    if (!Array.isArray(dat.weekend) || !dat.weekend.length || dat.weekend.some((d) => !DAY_NAMES.has(d))) fail(`${where} "dates.weekend": use day names such as sat and sun.`);
    if (!Number.isInteger(dat.firstDayOfWeek) || dat.firstDayOfWeek < 1 || dat.firstDayOfWeek > 7) fail(`${where} "dates.firstDayOfWeek": must be 1 (Monday) to 7 (Sunday).`);
    try {
      new Intl.DateTimeFormat('en', { timeZone: dat.timezone });
    } catch (e) {
      fail(`${where} "dates.timezone": ${JSON.stringify(dat.timezone)} is not an IANA time zone.`);
    }

    // mobile
    const mob = p.mobile || {};
    let mobileRe = null;
    try {
      mobileRe = new RegExp(mob.pattern);
    } catch (e) {
      fail(`${where} "mobile.pattern": is not a regular expression. ${e.message}`);
    }
    if (!Number.isInteger(mob.nationalLength) || mob.nationalLength < 4) fail(`${where} "mobile.nationalLength": must be a whole number.`);
    if (mob.example !== undefined && String(mob.example).length !== mob.nationalLength) fail(`${where} "mobile.example": ${JSON.stringify(mob.example)} is ${String(mob.example).length} digits, the profile says ${mob.nationalLength}.`);
    if (mobileRe && !mobileRe.test(String(mob.example))) fail(`${where} "mobile.pattern": does not match its own example ${JSON.stringify(mob.example)}.`);
    if (slots(mob.mask) !== mob.nationalLength) fail(`${where} "mobile.mask": has ${slots(mob.mask)} slots for ${mob.nationalLength} digits.`);
    try {
      if (!new RegExp(mob.e164Pattern).test(p.dial + mob.example)) fail(`${where} "mobile.e164Pattern": does not match ${p.dial}${mob.example}.`);
    } catch (e) {
      fail(`${where} "mobile.e164Pattern": is not a regular expression. ${e.message}`);
    }

    // identity documents, checked against Atlas.format
    if (!Array.isArray(p.identity) || !p.identity.length) fail(`${where} "identity": must list at least one document.`);
    const docKeys = new Set();
    for (const [i, doc] of (p.identity || []).entries()) {
      const w = `${where} "identity[${i}]"`;
      for (const k of REGION_DOC_KEYS) if (k !== 'identifies' && !(k in doc)) fail(`${w} "${k}": missing.`);
      if ('identifies' in doc && typeof doc.identifies !== 'boolean') fail(`${w} identifies: must be true or false.`);
      for (const k of Object.keys(doc)) if (!REGION_DOC_KEYS.includes(k)) fail(`${w} "${k}": unknown key.`);
      if (docKeys.has(doc.key)) fail(`${w} "key": ${JSON.stringify(doc.key)} is used twice.`);
      docKeys.add(doc.key);
      let re = null;
      try {
        re = new RegExp(doc.pattern);
      } catch (e) {
        fail(`${w} "pattern": is not a regular expression. ${e.message}`);
      }
      const raw = idOf(doc.example);
      if (raw.length !== doc.length) fail(`${w} "length": the profile says ${doc.length}, the example ${JSON.stringify(doc.example)} has ${raw.length} characters.`);
      if (re && !re.test(raw)) fail(`${w} "pattern": does not match its own example ${JSON.stringify(doc.example)}.`);
      if (slots(doc.mask) !== doc.length) fail(`${w} "mask": has ${slots(doc.mask)} slots for ${doc.length} characters.`);
      if (!(doc.checksum in REGION_CHECKSUMS)) fail(`${w} "checksum": ${JSON.stringify(doc.checksum)} is not one Atlas.format implements (none, luhn, verhoeff, mod97).`);
      if (doc.checksum === 'none' && !hasNote(doc, 'note')) fail(`${w} "note": required when the checksum is none, to say why the shape is the whole check.`);
      const fnName = doc.formatFn;
      const fn = fnName ? F && F[fnName] : null;
      if (fnName && !fn) fail(`${w} "formatFn": Atlas.format has no ${JSON.stringify(fnName)}.`);
      if (REGION_CHECKSUMS[doc.checksum]) {
        if (!fnName) {
          fail(`${w} "formatFn": a ${doc.checksum} check needs the Atlas.format function that runs it.`);
        } else {
          const impl = REGION_CHECKSUMS[doc.checksum];
          const internal = `fmt${fnName.charAt(0).toUpperCase()}${fnName.slice(1)}`;
          if (fmtSource.indexOf(`${impl}(`) < 0) fail(`${w} "checksum": ${doc.checksum} needs ${impl}, which the Format section does not contain.`);
          if (fmtSource.indexOf(`${internal}.valid = function`) < 0) fail(`${w} "formatFn": ${internal}.valid is not defined in the Format section, so ${doc.checksum} cannot be verified by name.`);
        }
      }
      if (fn) {
        const shown = fn(doc.example);
        const filled = fillMask(doc.mask, raw);
        if (!shown) fail(`${w} "example": Atlas.format.${fnName} does not accept it.`);
        else if (filled !== shown) fail(`${w} "mask": gives ${JSON.stringify(filled)}, but Atlas.format.${fnName} gives ${JSON.stringify(shown)}.`);
        if (REGION_CHECKSUMS[doc.checksum] && typeof fn.valid === 'function') {
          if (!fn.valid(doc.example)) fail(`${w} "example": fails its own ${doc.checksum} check.`);
          const last = raw.charAt(raw.length - 1);
          const bent = raw.slice(0, -1) + String((Number(last) + 1) % 10);
          if (fn.valid(bent)) fail(`${w} "example": a one-digit change (${bent}) still passes, so the ${doc.checksum} check is not running.`);
        }
      }
    }

    // IBAN
    const ib = p.iban || {};
    if (ib.length !== null && (!Number.isInteger(ib.length) || ib.length < 15 || ib.length > 34)) fail(`${where} "iban.length": must be null or the ISO 13616 length.`);
    if ((ib.length === null) !== (ib.example === null)) fail(`${where} "iban": length and example must both be null or both be given.`);
    if (ib.length === null && !hasNote(ib, 'note')) fail(`${where} "iban.note": required when the market has no IBAN, saying what it uses instead.`);
    if (ib.length !== null) {
      const ex = String(ib.example).replace(/\s/g, '').toUpperCase();
      if (ex.length !== ib.length) fail(`${where} "iban.example": is ${ex.length} characters, the profile says ${ib.length}.`);
      if (ex.slice(0, 2) !== p.code) fail(`${where} "iban.example": must start with ${p.code}.`);
      if (F) {
        if (!F.iban.valid(ex)) fail(`${where} "iban.example": ${JSON.stringify(ib.example)} fails Atlas.format.iban.valid.`);
        const bban = ex.slice(4);
        const short = withCheck(p.code, bban.slice(0, -1));
        if (F.iban.valid(short)) fail(`${where} "iban.length": Atlas.format accepts a ${short.length}-character ${p.code} IBAN whose mod-97 is right, so the country length rule is missing.`);
      }
    }

    // account and card
    if (!p.account || p.account.pattern === undefined) fail(`${where} "account.pattern": missing.`);
    else if (p.account.pattern !== null) {
      try {
        new RegExp(p.account.pattern);
      } catch (e) {
        fail(`${where} "account.pattern": is not a regular expression. ${e.message}`);
      }
    } else if (!hasNote(p.account, 'note')) fail(`${where} "account.note": required when there is no account pattern.`);
    if (!p.card || !Array.isArray(p.card.lengths) || !p.card.lengths.length || p.card.lengths.some((n) => !Number.isInteger(n) || n < 12 || n > 19)) fail(`${where} "card.lengths": must list whole lengths between 12 and 19.`);

    // rails
    if (!Array.isArray(p.rails)) fail(`${where} "rails": must be an array (empty when nothing is confirmed).`);
    if (Array.isArray(p.rails) && !p.rails.length && !hasNote(p.notes || {}, 'rails')) fail(`${where} "notes.rails": required when rails is empty, saying what needs confirming.`);
    for (const [i, rail] of (p.rails || []).entries()) {
      const w = `${where} "rails[${i}]"`;
      for (const k of ['code', 'name', 'kind']) if (!rail[k]) fail(`${w} "${k}": missing.`);
      for (const k of Object.keys(rail)) if (!REGION_RAIL_KEYS.includes(k)) fail(`${w} "${k}": unknown key.`);
      if (!RAIL_KINDS.has(rail.kind)) fail(`${w} "kind": must be instant, rtgs, batch or card.`);
      if (rail.limits) {
        for (const k of Object.keys(rail.limits)) if (!REGION_LIMIT_KEYS.includes(k)) fail(`${w} "limits.${k}": unknown key.`);
        if (rail.limits.currency && !KNOWN_CURRENCIES.has(rail.limits.currency)) fail(`${w} "limits.currency": ${JSON.stringify(rail.limits.currency)} is not a known currency.`);
      }
    }

    // address and segments
    if (!p.address || !Array.isArray(p.address.order) || !p.address.order.length) fail(`${where} "address.order": must list the fields in print order.`);
    if (!Array.isArray(p.segments) || !p.segments.length) fail(`${where} "segments": must list the segments served.`);
    for (const s of p.segments || []) if (!SEGMENTS.has(s)) fail(`${where} "segments": ${JSON.stringify(s)} is not a segment (retail, sme, corporate, private, islamic, government, nri).`);
    if (p.notes !== undefined && (typeof p.notes !== 'object' || Array.isArray(p.notes))) fail(`${where} "notes": must be an object of strings.`);

    if (!regions[p.code]) regions[p.code] = p;
  }

  if (fmtSource) {
    try {
      const F2 = new Function('REGION_DATA', `${fmtSource}
return format;`)(regions);
      for (const p of Object.values(regions)) {
        const cur = p.currency;
        const sym = F2.moneySymbol(1234.5, { currency: cur.code });
        const mark = cur.symbol || cur.code;
        if (cur.symbolPosition === 'suffix' && !sym.endsWith(mark)) fail(`${REGION_DIR}/${p.code}.json "currency.symbolPosition": suffix, but Atlas.format.moneySymbol gives ${JSON.stringify(sym)} for ${cur.code}.`);
        if (cur.symbolPosition === 'prefix' && !sym.startsWith(mark)) fail(`${REGION_DIR}/${p.code}.json "currency.symbolPosition": prefix, but Atlas.format.moneySymbol gives ${JSON.stringify(sym)} for ${cur.code}.`);
      }
    } catch (e) { fail(`_core/src: Atlas.format.moneySymbol could not be checked against the region profiles. ${e.message}`); }
  }
  if (!REGION_MARKERS.test(js)) fail('_core/src/081-region.js: the atlas:regions:start and atlas:regions:end markers are missing; the build writes the profiles between them.');
  else js = js.replace(REGION_MARKERS, `/* atlas:regions:start */${JSON.stringify(regions)}/* atlas:regions:end */`);
  warnings.push(`regions checked: ${Object.keys(regions).length} profiles, ${Object.values(regions).reduce((n, p) => n + p.identity.length, 0)} identity documents`);
}

// ---------------------------------------------------------------- 3c. countries
// Every country ISO 3166-1 defines, as data: _core/regions/countries.json holds the alpha-2, alpha-3,
// numeric, English name, country calling code and trunk prefix of each, with the source and the day it
// was read recorded in the file and in _core/regions/README.md. This step checks it and writes it into
// the atlas:countries block of the Region section, so the picker needs no fetch and no 249 <option>s.
// A country whose calling code could not be confirmed is null with a note and named in "unconfirmed":
// flagged, never invented.
const COUNTRIES_FILE = `${REGION_DIR}/countries.json`;
const COUNTRIES_SHAPE = 'atlas-countries/1';
// ISO 3166-1's own count of assigned alpha-2 codes. If the source it was read from states another
// number, take that number, say why here, and change this constant with it.
const COUNTRIES_EXPECTED = 249;
const COUNTRY_KEYS = ['code', 'alpha3', 'numeric', 'name', 'dial', 'trunk', 'profile', 'note'];
const COUNTRY_SOURCE_KEYS = ['iso', 'dial', 'dialCrossCheck', 'trunk'];
const COUNTRY_MARKERS = /\/\* atlas:countries:start \*\/[\s\S]*?\/\* atlas:countries:end \*\//;
const countryList = [];
{
  const where = COUNTRIES_FILE;
  let file = null;
  try {
    file = JSON.parse(read(COUNTRIES_FILE));
  } catch (e) {
    fail(`${where}: invalid JSON. ${e.message}`);
  }
  if (file) {
    if (file.$shape !== COUNTRIES_SHAPE) fail(`${where} "$shape": must be "${COUNTRIES_SHAPE}".`);
    for (const k of COUNTRY_SOURCE_KEYS) {
      const s = file.source && file.source[k];
      if (!s || !s.name || !s.url || !s.retrieved) fail(`${where} "source.${k}": needs a name, the url it was read from and the day it was retrieved.`);
    }
    const list = file.countries;
    if (!Array.isArray(list)) fail(`${where} "countries": must be an array.`);

    // The count: the source states it, and the file's own list has to match both it and ISO's count.
    const stated = file.source && file.source.iso ? file.source.iso.count : null;
    if (stated !== null && stated !== (list || []).length) {
      fail(`${where}: source.iso.count says ${stated}, the file lists ${(list || []).length}. Update the source record or the list; the build will not guess which is right.`);
    }
    if ((list || []).length !== COUNTRIES_EXPECTED) {
      fail(`${where}: ${(list || []).length} countries, but ISO 3166-1 assigns ${COUNTRIES_EXPECTED}. If the source states a different number, change COUNTRIES_EXPECTED in _core/build.mjs and say why in ${REGION_DIR}/README.md.`);
    }

    const unconfirmed = new Set(Array.isArray(file.unconfirmed) ? file.unconfirmed : []);
    const seenCode = new Map();
    const seenAlpha3 = new Map();
    const seenNumeric = new Map();
    for (const [i, c] of (list || []).entries()) {
      const w = `${where} "countries[${i}]"`;
      if (!c || typeof c !== 'object') { fail(`${w}: must be an object.`); continue; }
      for (const k of COUNTRY_KEYS) if (!(k in c) && k !== 'profile' && k !== 'note') fail(`${w} "${k}": missing.`);
      for (const k of Object.keys(c)) if (!COUNTRY_KEYS.includes(k)) fail(`${w} "${k}": unknown key. The shape is described in ${REGION_DIR}/README.md.`);
      if (!/^[A-Z]{2}$/.test(String(c.code))) fail(`${w} "code": must be two upper-case letters, not ${JSON.stringify(c.code)}.`);
      if (!/^[A-Z]{3}$/.test(String(c.alpha3))) fail(`${w} "alpha3": must be three upper-case letters, not ${JSON.stringify(c.alpha3)}.`);
      if (!/^\d{3}$/.test(String(c.numeric))) fail(`${w} "numeric": must be three digits with its leading zeros, not ${JSON.stringify(c.numeric)}.`);
      if (typeof c.name !== 'string' || !c.name.trim()) fail(`${w} "name": missing.`);
      if (seenCode.has(c.code)) fail(`${w} "code": ${c.code} is used twice (also ${seenCode.get(c.code)}).`);
      seenCode.set(c.code, `countries[${i}]`);
      if (seenAlpha3.has(c.alpha3)) fail(`${w} "alpha3": ${c.alpha3} is used twice.`);
      seenAlpha3.set(c.alpha3, true);
      if (seenNumeric.has(c.numeric)) fail(`${w} "numeric": ${c.numeric} is used twice.`);
      seenNumeric.set(c.numeric, true);

      // A dialling code is a plus and one to three digits; nothing is made up to fill a gap.
      if (c.dial !== null && !/^\+\d{1,3}$/.test(String(c.dial))) fail(`${w} "dial": must be null or a plus and one to three digits, not ${JSON.stringify(c.dial)}.`);
      if (c.trunk !== null && !/^\d{1,3}$/.test(String(c.trunk))) fail(`${w} "trunk": must be null or the national prefix digits, not ${JSON.stringify(c.trunk)}.`);
      // The flag: a country the source could not confirm says so twice, and carries the note that says why.
      if (c.dial === null) {
        if (!unconfirmed.has(c.code)) fail(`${w} ${c.code}: has no dialling code but is not named in "unconfirmed". A gap is flagged, not silently left.`);
        if (typeof c.note !== 'string' || !c.note.trim()) fail(`${w} ${c.code}: has no dialling code, so it needs a note saying what the source states and why it is null.`);
      } else if (unconfirmed.has(c.code)) {
        fail(`${w} ${c.code}: is listed in "unconfirmed" but carries a dialling code. Remove it from that list.`);
      }

      // A profile field names a region file that exists, and the two agree on the code and the dialling code.
      if ('profile' in c) {
        if (!/^[a-z]{2}\.json$/.test(String(c.profile))) fail(`${w} "profile": must name a file such as in.json, not ${JSON.stringify(c.profile)}.`);
        else if (c.profile.slice(0, 2).toUpperCase() !== c.code) fail(`${w} "profile": ${c.profile} is not ${c.code}'s profile file.`);
        if (!exists(`${REGION_DIR}/${c.profile}`)) fail(`${w} "profile": ${REGION_DIR}/${c.profile} does not exist.`);
        const profile = regions[c.code];
        if (profile && profile.dial !== c.dial) fail(`${w} "dial": ${c.dial} here, but ${REGION_DIR}/${c.profile} says ${profile.dial}. One of the two is wrong.`);
      }
      countryList.push(c);
    }

    // The nine markets each have a profile, so each has a profile field and a country entry.
    for (const code of Object.keys(regions)) {
      const c = countryList.find((x) => x.code === code);
      if (!c) fail(`${where}: ${REGION_DIR}/${code.toLowerCase()}.json is a market profile, but the country list has no ${code} entry.`);
      else if (!('profile' in c)) fail(`${where} ${code}: has a market profile, so it needs a "profile" field naming it.`);
    }

    // Shared dialling codes are a fact of the list, not an error: +1 covers the United States, Canada
    // and the Caribbean, +7 Russia and Kazakhstan, +44 the United Kingdom and three crown dependencies.
    const shared = new Map();
    for (const c of countryList) if (c.dial) shared.set(c.dial, (shared.get(c.dial) || 0) + 1);
    const many = [...shared].filter(([, n]) => n > 1).map(([d, n]) => `${d} (${n})`);

    if (!COUNTRY_MARKERS.test(js)) fail('_core/src/081-region.js: the atlas:countries:start and atlas:countries:end markers are missing; the build writes the country list between them.');
    else js = js.replace(COUNTRY_MARKERS, `/* atlas:countries:start */${JSON.stringify(countryList)}/* atlas:countries:end */`);

    warnings.push(`countries checked: ${countryList.length} (ISO 3166-1), ${countryList.filter((c) => c.dial).length} with a dialling code, ${countryList.filter((c) => 'profile' in c).length} linked to a market profile, ${unconfirmed.size} flagged unconfirmed`);
    if (many.length) warnings.push(`dialling codes shared by more than one country: ${many.join(', ')}`);
    if (unconfirmed.size) warnings.push(`no dialling code confirmed (null with a note): ${[...unconfirmed].join(', ')}`);
  }
}

// ---------------------------------------------------------------- 3d. states
// The first-level subdivisions of each market, as data: _core/regions/states/<code>.json, one file
// per market profile, holding the subdivisions ISO 3166-2 defines for it. This step parses them,
// checks the count against the number the source states (and against the constant below), the
// uniqueness of every code, and that each entry's parent is its own market, then writes them into
// the atlas:states block of the Region section, so an address form reads them without a fetch.
// Second-level districts are out of scope, and each file says so in its own "districts" note.
const STATES_DIR = `${REGION_DIR}/states`;
const STATES_SHAPE = 'atlas-region-states/1';
// The number of first-level subdivisions each market has, as its source states it: India's 28 states
// and 8 union territories, the UAE's 7 emirates, Saudi Arabia's 13 regions, Qatar's 8 municipalities,
// Kuwait's 6 governorates, Bahrain's 4, Oman's 11, Jordan's 12 and Egypt's 27. A file that lists a
// different number fails here rather than shipping a partial list: change this table only with a
// source that states the new number, and say so in the regions README.
const STATES_EXPECTED = { IN: 36, AE: 7, SA: 13, QA: 8, KW: 6, BH: 4, OM: 11, JO: 12, EG: 27 };
const STATES_FILE_KEYS = ['$shape', 'code', 'name', 'count', 'source', 'districts', 'states'];
const STATES_SOURCE_KEYS = ['name', 'url', 'retrieved'];
const STATES_ENTRY_KEYS = ['code', 'name', 'local', 'localLang', 'parent', 'kind', 'note'];
const STATES_KINDS = new Set(['state', 'union-territory', 'emirate', 'region', 'municipality', 'governorate']);
const STATE_MARKERS = /\/\* atlas:states:start \*\/[\s\S]*?\/\* atlas:states:end \*\//;
const statesByMarket = {};
{
  const dir = path.join(ROOT, STATES_DIR);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^[a-z]{2}\.json$/.test(f)).sort() : [];
  if (!files.length) fail(`${STATES_DIR}: no subdivision files found (one <code>.json per market).`);
  const seen = new Map(); // ISO 3166-2 codes are unique across countries, so the check is global.
  let total = 0;
  for (const file of files) {
    const where = `${STATES_DIR}/${file}`;
    const wanted = file.slice(0, 2).toUpperCase();
    let doc;
    try {
      doc = JSON.parse(read(`${STATES_DIR}/${file}`));
    } catch (e) {
      fail(`${where}: invalid JSON. ${e.message}`);
      continue;
    }
    if (!doc || typeof doc !== 'object' || Array.isArray(doc)) { fail(`${where}: the file must hold one JSON object.`); continue; }

    for (const k of STATES_FILE_KEYS) if (!(k in doc)) fail(`${where} "${k}": missing.`);
    for (const k of Object.keys(doc)) if (!STATES_FILE_KEYS.includes(k)) fail(`${where} "${k}": unknown key. The shape is fixed in ${REGION_DIR}/README.md.`);
    if (doc.$shape !== STATES_SHAPE) fail(`${where} "$shape": must be "${STATES_SHAPE}".`);
    if (doc.code !== wanted) fail(`${where} "code": must be ${wanted} to match the file name, not ${JSON.stringify(doc.code)}.`);
    if (!regions[wanted]) fail(`${where}: ${wanted} has no market profile (${REGION_DIR}/${file} needs a ${file} profile beside it).`);
    else if (doc.name !== regions[wanted].name) fail(`${where} "name": ${JSON.stringify(doc.name)}, but the ${wanted} profile says ${JSON.stringify(regions[wanted].name)}.`);
    if (!doc.source || typeof doc.source !== 'object') fail(`${where} "source": must be an object naming where the list was read.`);
    else {
      for (const k of STATES_SOURCE_KEYS) {
        if (!doc.source[k] || typeof doc.source[k] !== 'string') fail(`${where} "source.${k}": needs the source's name, the url it was read from and the day it was retrieved.`);
      }
      if (doc.source.retrieved && !/^\d{4}-\d{2}-\d{2}$/.test(doc.source.retrieved)) fail(`${where} "source.retrieved": must be a date, YYYY-MM-DD.`);
    }
    if (typeof doc.districts !== 'string' || !doc.districts.trim()) fail(`${where} "districts": required, saying what second-level list is out of scope.`);

    const list = doc.states;
    if (!Array.isArray(list) || !list.length) { fail(`${where} "states": must be a non-empty array.`); continue; }
    const expected = STATES_EXPECTED[wanted];
    if (!expected) fail(`${where}: no expected count for ${wanted}. Add it to STATES_EXPECTED in _core/build.mjs with the source that states it.`);
    else if (list.length !== expected) fail(`${where}: lists ${list.length} subdivisions, but ${wanted} has ${expected}. A partial list is refused; see the regions README.`);
    if (doc.count !== list.length) fail(`${where} "count": says ${JSON.stringify(doc.count)}, the list holds ${list.length}.`);
    const seenHere = new Set();
    for (const [i, s] of list.entries()) {
      const w = `${where} "states[${i}]"`;
      if (!s || typeof s !== 'object' || Array.isArray(s)) { fail(`${w}: must be an object.`); continue; }
      for (const k of STATES_ENTRY_KEYS) if (k !== 'note' && !(k in s)) fail(`${w} "${k}": missing.`);
      for (const k of Object.keys(s)) if (!STATES_ENTRY_KEYS.includes(k)) fail(`${w} "${k}": unknown key.`);
      if (!/^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(String(s.code))) fail(`${w} "code": must be an ISO 3166-2 code such as ${wanted}-XX, not ${JSON.stringify(s.code)}.`);
      if (String(s.code).slice(0, 2) !== wanted) fail(`${w} "code": ${JSON.stringify(s.code)} does not belong to ${wanted}.`);
      if (seenHere.has(s.code)) fail(`${w} "code": ${s.code} is used twice in this file.`);
      seenHere.add(s.code);
      if (seen.has(s.code)) fail(`${w} "code": ${s.code} is used twice (also ${seen.get(s.code)}).`);
      seen.set(s.code, `${STATES_DIR}/${file}`);
      if (typeof s.name !== 'string' || !s.name.trim()) fail(`${w} "name": missing.`);
      if (s.parent !== wanted) fail(`${w} "parent": must be ${wanted}, not ${JSON.stringify(s.parent)}.`);
      if (!STATES_KINDS.has(s.kind)) fail(`${w} "kind": ${JSON.stringify(s.kind)} is not a kind (${[...STATES_KINDS].join(', ')}).`);
      // A local name and its language travel together. A gap is flagged, never quietly blank: a null
      // local name carries a note saying why no source states one.
      if (s.local === null) {
        if (s.localLang !== null) fail(`${w} "localLang": must be null when "local" is null.`);
        if (typeof s.note !== 'string' || !s.note.trim()) fail(`${w} "note": required when "local" is null, saying why no source states one.`);
      } else if (typeof s.local !== 'string' || !s.local.trim()) {
        fail(`${w} "local": must be the name in the market's own language, or null with a note saying why it is unknown.`);
      } else if (!/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(String(s.localLang))) {
        fail(`${w} "localLang": must be a language tag such as ar or hi, not ${JSON.stringify(s.localLang)}.`);
      }
    }
    total += list.length;
    statesByMarket[wanted] = list;
  }

  // One file per market profile, both ways: a market without subdivisions and a file without a market
  // are each a gap in the data, so both fail here instead of showing an empty picker.
  for (const code of Object.keys(regions)) {
    if (!statesByMarket[code]) fail(`${STATES_DIR}: ${code} has a market profile but no ${code.toLowerCase()}.json subdivision file.`);
  }
  for (const code of Object.keys(statesByMarket)) {
    if (!regions[code]) fail(`${STATES_DIR}: ${code.toLowerCase()}.json has no ${code} market profile.`);
  }

  if (!STATE_MARKERS.test(js)) fail('_core/src/081-region.js: the atlas:states:start and atlas:states:end markers are missing; the build writes the subdivisions between them.');
  else js = js.replace(STATE_MARKERS, `/* atlas:states:start */${JSON.stringify(statesByMarket)}/* atlas:states:end */`);

  const counts = Object.keys(statesByMarket).sort().map((c) => `${c} ${statesByMarket[c].length}`).join(', ');
  warnings.push(`subdivisions checked: ${total} first-level subdivisions across ${Object.keys(statesByMarket).length} markets (${counts})`);
}

// ---------------------------------------------------------------- 3e. directory data
// The catalogues a screen reads beside the billers and beneficiaries: documents, deposit products,
// limits, personas and workflows. Each file is validated here for its fixed shape, unique ids, and
// every market it names matching a profile in _core/regions. Sample figures live in the files and
// each file's "note" says they are invented; bank wording is a bracketed slot.
const DIRECTORY_DIR = '_core/directory';
const DIRECTORY_SHAPE = 'atlas-directory/1';
const DIRECTORY_CHANNELS = new Set(['branch', 'courier', 'online']);
const DIRECTORY_FORMATS = new Set(['physical', 'pdf', 'both']);
const DIRECTORY_ROLES = new Set(['customer', 'maker', 'checker', 'ops']);
const isText = (v) => typeof v === 'string' && v.trim().length > 0;
const isSlot = (v) => isText(v) && /^\[.+\]$/.test(v.trim());
const isMarket = (c) => typeof c === 'string' && /^[A-Z]{2}$/.test(c) && Boolean(regions[c]);
const isWhole = (n) => Number.isInteger(n) && n > 0;
const shapeKeys = (obj, required, optional, where) => {
  for (const k of required) if (!(k in obj)) fail(`${where} "${k}": missing.`);
  for (const k of Object.keys(obj)) if (!required.includes(k) && !optional.includes(k)) fail(`${where} "${k}": unknown key. The shape is fixed in ${DIRECTORY_DIR}/README.md.`);
};
const readDirectory = (file) => {
  const where = `${DIRECTORY_DIR}/${file}`;
  let doc;
  try {
    doc = JSON.parse(read(where));
  } catch (e) {
    fail(`${where}: invalid JSON. ${e.message}`);
    return null;
  }
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    fail(`${where}: the file must hold one JSON object.`);
    return null;
  }
  for (const k of ['$shape', 'kind', 'note']) if (!(k in doc)) fail(`${where} "${k}": missing.`);
  if (doc.$shape !== DIRECTORY_SHAPE) fail(`${where} "$shape": must be "${DIRECTORY_SHAPE}".`);
  if (!isText(doc.note)) fail(`${where} "note": required, saying the data is sample and what is invented.`);
  return doc;
};
const marketList = (list, where, field, label) => {
  if (!Array.isArray(list) || !list.length) {
    fail(`${where} "${field}": must be a non-empty list of ${label}.`);
    return;
  }
  const seen = new Set();
  for (const m of list) {
    if (!isMarket(m)) fail(`${where} "${field}": ${JSON.stringify(m)} has no market profile in ${REGION_DIR}/.`);
    else if (seen.has(m)) fail(`${where} "${field}": ${m} is used twice.`);
    seen.add(m);
  }
};
const directoryCounts = [];
{
  const personaIds = new Set();
  // documents.json
  {
    const doc = readDirectory('documents.json');
    if (doc) {
      const where = `${DIRECTORY_DIR}/documents.json`;
      if (doc.kind !== 'documents') fail(`${where} "kind": must be "documents".`);
      shapeKeys(doc, ['$shape', 'kind', 'note', 'documents'], [], where);
      const list = doc.documents;
      if (!Array.isArray(list) || !list.length) fail(`${where} "documents": must be a non-empty array.`);
      else {
        const ids = new Set();
        for (const [i, d] of list.entries()) {
          const w = `${where} "documents[${i}]"`;
          if (!d || typeof d !== 'object' || Array.isArray(d)) {
            fail(`${w}: must be an object.`);
            continue;
          }
          shapeKeys(d, ['id', 'name', 'description', 'channels', 'fee', 'turnaround', 'format', 'markets'], [], w);
          if (!isText(d.id)) fail(`${w} "id": missing.`);
          else if (ids.has(d.id)) fail(`${w} "id": ${JSON.stringify(d.id)} is used twice.`);
          else ids.add(d.id);
          if (!isText(d.name)) fail(`${w} "name": missing.`);
          if (!isText(d.description)) fail(`${w} "description": missing.`);
          if (!Array.isArray(d.channels) || !d.channels.length) fail(`${w} "channels": must list at least one of ${[...DIRECTORY_CHANNELS].join(', ')}.`);
          else {
            const seen = new Set();
            for (const c of d.channels) {
              if (!DIRECTORY_CHANNELS.has(c)) fail(`${w} "channels": ${JSON.stringify(c)} is not branch, courier or online.`);
              else if (seen.has(c)) fail(`${w} "channels": ${c} is used twice.`);
              seen.add(c);
            }
          }
          if (!isSlot(d.fee)) fail(`${w} "fee": must be a bracketed slot [...], the bank's fee wording.`);
          if (!isSlot(d.turnaround)) fail(`${w} "turnaround": must be a bracketed slot [...], the bank's turnaround wording.`);
          if (!DIRECTORY_FORMATS.has(d.format)) fail(`${w} "format": ${JSON.stringify(d.format)} is not physical, pdf or both.`);
          marketList(d.markets, w, 'markets', 'market codes');
        }
        directoryCounts.push(`${list.length} documents`);
      }
    }
  }
  // deposits.json
  {
    const doc = readDirectory('deposits.json');
    if (doc) {
      const where = `${DIRECTORY_DIR}/deposits.json`;
      if (doc.kind !== 'deposits') fail(`${where} "kind": must be "deposits".`);
      shapeKeys(doc, ['$shape', 'kind', 'note', 'products'], [], where);
      const list = doc.products;
      if (!Array.isArray(list) || !list.length) fail(`${where} "products": must be a non-empty array.`);
      else {
        const ids = new Set();
        for (const [i, p] of list.entries()) {
          const w = `${where} "products[${i}]"`;
          if (!p || typeof p !== 'object' || Array.isArray(p)) {
            fail(`${w}: must be an object.`);
            continue;
          }
          shapeKeys(p, ['id', 'name', 'market', 'currency', 'tenureOptions', 'indicativeRate', 'earlyWithdrawal'], [], w);
          if (!isText(p.id)) fail(`${w} "id": missing.`);
          else if (ids.has(p.id)) fail(`${w} "id": ${JSON.stringify(p.id)} is used twice.`);
          else ids.add(p.id);
          if (!isText(p.name)) fail(`${w} "name": missing.`);
          if (!isMarket(p.market)) fail(`${w} "market": ${JSON.stringify(p.market)} has no market profile in ${REGION_DIR}/.`);
          else if (p.currency !== regions[p.market].currency.code) fail(`${w} "currency": the ${p.market} profile says ${regions[p.market].currency.code}, not ${JSON.stringify(p.currency)}.`);
          if (!Array.isArray(p.tenureOptions) || !p.tenureOptions.length) fail(`${w} "tenureOptions": must be a non-empty array.`);
          else {
            const optIds = new Set();
            for (const [j, o] of p.tenureOptions.entries()) {
              const ow = `${w} "tenureOptions[${j}]"`;
              if (!o || typeof o !== 'object' || Array.isArray(o)) {
                fail(`${ow}: must be an object.`);
                continue;
              }
              shapeKeys(o, ['id', 'label', 'years', 'months', 'days'], [], ow);
              if (!isText(o.id)) fail(`${ow} "id": missing.`);
              else if (optIds.has(o.id)) fail(`${ow} "id": ${JSON.stringify(o.id)} is used twice in this product.`);
              else optIds.add(o.id);
              if (!isText(o.label)) fail(`${ow} "label": missing.`);
              for (const k of ['years', 'months', 'days']) if (!Number.isInteger(o[k]) || o[k] < 0) fail(`${ow} "${k}": must be a whole number of 0 or more.`);
              const total = (o.years || 0) * 365 + (o.months || 0) * 30 + (o.days || 0);
              if (!(total > 0)) fail(`${ow}: the term must be longer than zero days.`);
            }
          }
          if (!isSlot(p.indicativeRate)) fail(`${w} "indicativeRate": must be a bracketed slot [...], the bank's indicative rate wording.`);
          if (!isSlot(p.earlyWithdrawal)) fail(`${w} "earlyWithdrawal": must be a bracketed slot [...], the bank's early-withdrawal wording.`);
        }
        directoryCounts.push(`${list.length} deposit products`);
      }
    }
  }
  // limits.json
  {
    const doc = readDirectory('limits.json');
    if (doc) {
      const where = `${DIRECTORY_DIR}/limits.json`;
      if (doc.kind !== 'limits') fail(`${where} "kind": must be "limits".`);
      shapeKeys(doc, ['$shape', 'kind', 'note', 'limits'], [], where);
      const list = doc.limits;
      if (!Array.isArray(list) || !list.length) fail(`${where} "limits": must be a non-empty array.`);
      else {
        const ids = new Set();
        for (const [i, l] of list.entries()) {
          const w = `${where} "limits[${i}]"`;
          if (!l || typeof l !== 'object' || Array.isArray(l)) {
            fail(`${w}: must be an object.`);
            continue;
          }
          shapeKeys(l, ['id', 'market', 'segment', 'channel', 'currency', 'perTransaction', 'daily', 'channelCap'], [], w);
          if (!isText(l.id)) fail(`${w} "id": missing.`);
          else if (ids.has(l.id)) fail(`${w} "id": ${JSON.stringify(l.id)} is used twice.`);
          else ids.add(l.id);
          if (!isMarket(l.market)) {
            fail(`${w} "market": ${JSON.stringify(l.market)} has no market profile in ${REGION_DIR}/.`);
          } else {
            const prof = regions[l.market];
            if (!prof.segments.includes(l.segment)) fail(`${w} "segment": ${JSON.stringify(l.segment)} is not served in ${l.market} (${prof.segments.join(', ')}).`);
            const rails = prof.rails.map((r) => r.code);
            if (!rails.includes(l.channel) && !['branch', 'online', 'cheque'].includes(l.channel)) fail(`${w} "channel": ${JSON.stringify(l.channel)} is not a ${l.market} rail (${rails.join(', ')}) or branch, online, cheque.`);
            if (l.currency !== prof.currency.code) fail(`${w} "currency": the ${l.market} profile says ${prof.currency.code}, not ${JSON.stringify(l.currency)}.`);
          }
          for (const k of ['perTransaction', 'daily', 'channelCap']) if (!isWhole(l[k])) fail(`${w} "${k}": must be a whole number above zero.`);
          if (isWhole(l.perTransaction) && isWhole(l.daily) && l.perTransaction > l.daily) fail(`${w} "perTransaction": ${l.perTransaction} is above the daily limit ${l.daily}.`);
          if (isWhole(l.daily) && isWhole(l.channelCap) && l.daily > l.channelCap) fail(`${w} "daily": ${l.daily} is above the channel cap ${l.channelCap}.`);
        }
        directoryCounts.push(`${list.length} limit rows`);
      }
    }
  }
  // personas.json
  {
    const doc = readDirectory('personas.json');
    if (doc) {
      const where = `${DIRECTORY_DIR}/personas.json`;
      if (doc.kind !== 'personas') fail(`${where} "kind": must be "personas".`);
      shapeKeys(doc, ['$shape', 'kind', 'note', 'personas'], [], where);
      const list = doc.personas;
      if (!Array.isArray(list) || !list.length) fail(`${where} "personas": must be a non-empty array.`);
      else {
        const ids = new Set();
        for (const [i, p] of list.entries()) {
          const w = `${where} "personas[${i}]"`;
          if (!p || typeof p !== 'object' || Array.isArray(p)) {
            fail(`${w}: must be an object.`);
            continue;
          }
          shapeKeys(p, ['id', 'name', 'segment', 'role', 'description', 'can', 'markets'], [], w);
          if (!isText(p.id)) fail(`${w} "id": missing.`);
          else if (ids.has(p.id)) fail(`${w} "id": ${JSON.stringify(p.id)} is used twice.`);
          else ids.add(p.id);
          if (!isText(p.name)) fail(`${w} "name": missing.`);
          if (!SEGMENTS.has(p.segment)) fail(`${w} "segment": ${JSON.stringify(p.segment)} is not a market segment (${[...SEGMENTS].join(', ')}).`);
          if (!DIRECTORY_ROLES.has(p.role)) fail(`${w} "role": ${JSON.stringify(p.role)} is not customer, maker, checker or ops.`);
          if (!isText(p.description)) fail(`${w} "description": missing.`);
          if (!Array.isArray(p.can) || !p.can.length) fail(`${w} "can": must be a non-empty list of capabilities.`);
          else {
            const seen = new Set();
            for (const c of p.can) {
              if (!isText(c)) fail(`${w} "can": every entry must be a sentence fragment.`);
              else if (seen.has(c)) fail(`${w} "can": ${JSON.stringify(c)} is used twice.`);
              seen.add(c);
            }
          }
          marketList(p.markets, w, 'markets', 'market codes');
        }
        for (const id of ['retail', 'sme', 'corporate', 'maker', 'checker', 'ops']) if (!ids.has(id)) fail(`${where}: the persona "${id}" is missing; the folder documents six.`);
        for (const id of ids) personaIds.add(id);
        directoryCounts.push(`${list.length} personas`);
      }
    }
  }
  // workflows.json
  {
    const doc = readDirectory('workflows.json');
    if (doc) {
      const where = `${DIRECTORY_DIR}/workflows.json`;
      if (doc.kind !== 'workflows') fail(`${where} "kind": must be "workflows".`);
      shapeKeys(doc, ['$shape', 'kind', 'note', 'workflows'], [], where);
      const list = doc.workflows;
      if (!Array.isArray(list) || !list.length) fail(`${where} "workflows": must be a non-empty array.`);
      else {
        const wfIds = new Set();
        for (const [i, wf] of list.entries()) {
          const w = `${where} "workflows[${i}]"`;
          if (!wf || typeof wf !== 'object' || Array.isArray(wf)) {
            fail(`${w}: must be an object.`);
            continue;
          }
          shapeKeys(wf, ['id', 'name', 'description', 'markets', 'roles', 'states', 'stages', 'transitions', 'slaWording'], [], w);
          if (!isText(wf.id)) fail(`${w} "id": missing.`);
          else if (wfIds.has(wf.id)) fail(`${w} "id": ${JSON.stringify(wf.id)} is used twice.`);
          else wfIds.add(wf.id);
          if (!isText(wf.name)) fail(`${w} "name": missing.`);
          if (!isText(wf.description)) fail(`${w} "description": missing.`);
          marketList(wf.markets, w, 'markets', 'market codes');
          const roles = new Set();
          if (!Array.isArray(wf.roles) || !wf.roles.length) fail(`${w} "roles": must be a non-empty array of persona ids.`);
          else {
            for (const r of wf.roles) {
              if (!isText(r)) fail(`${w} "roles": every role must be a persona id.`);
              else if (roles.has(r)) fail(`${w} "roles": ${r} is used twice.`);
              else if (personaIds.size && !personaIds.has(r)) fail(`${w} "roles": ${JSON.stringify(r)} is not a persona in personas.json.`);
              roles.add(r);
            }
          }
          const stateIds = new Set();
          let anyTerminal = false;
          if (!Array.isArray(wf.states) || !wf.states.length) fail(`${w} "states": must be a non-empty array.`);
          else {
            for (const [j, s] of wf.states.entries()) {
              const sw = `${w} "states[${j}]"`;
              if (!s || typeof s !== 'object' || Array.isArray(s)) {
                fail(`${sw}: must be an object.`);
                continue;
              }
              shapeKeys(s, ['id', 'name', 'terminal'], [], sw);
              if (!isText(s.id)) fail(`${sw} "id": missing.`);
              else if (stateIds.has(s.id)) fail(`${sw} "id": ${JSON.stringify(s.id)} is used twice.`);
              else stateIds.add(s.id);
              if (!isText(s.name)) fail(`${sw} "name": missing.`);
              if (typeof s.terminal !== 'boolean') fail(`${sw} "terminal": must be true or false.`);
              if (s.terminal === true) anyTerminal = true;
            }
            if (!anyTerminal) fail(`${w} "states": needs at least one terminal state.`);
          }
          if (!Array.isArray(wf.stages) || !wf.stages.length) fail(`${w} "stages": must be a non-empty array.`);
          else {
            const stageIds = new Set();
            const orders = new Set();
            for (const [j, s] of wf.stages.entries()) {
              const sw = `${w} "stages[${j}]"`;
              if (!s || typeof s !== 'object' || Array.isArray(s)) {
                fail(`${sw}: must be an object.`);
                continue;
              }
              shapeKeys(s, ['id', 'order', 'name', 'role', 'slaHours'], [], sw);
              if (!isText(s.id)) fail(`${sw} "id": missing.`);
              else if (stageIds.has(s.id)) fail(`${sw} "id": ${JSON.stringify(s.id)} is used twice.`);
              else stageIds.add(s.id);
              if (!Number.isInteger(s.order) || s.order < 1) fail(`${sw} "order": must be a whole number from 1.`);
              else if (orders.has(s.order)) fail(`${sw} "order": ${s.order} is used twice.`);
              else orders.add(s.order);
              if (!isText(s.name)) fail(`${sw} "name": missing.`);
              if (!roles.has(s.role)) fail(`${sw} "role": ${JSON.stringify(s.role)} is not in the workflow roles.`);
              if (!isWhole(s.slaHours)) fail(`${sw} "slaHours": must be a whole number of hours above zero.`);
            }
            for (let n = 1; n <= wf.stages.length; n += 1) if (!orders.has(n)) fail(`${w} "stages": stage order ${n} is missing; orders run 1..${wf.stages.length}.`);
          }
          if (!Array.isArray(wf.transitions) || !wf.transitions.length) fail(`${w} "transitions": must be a non-empty array.`);
          else {
            const trIds = new Set();
            for (const [j, t] of wf.transitions.entries()) {
              const tw = `${w} "transitions[${j}]"`;
              if (!t || typeof t !== 'object' || Array.isArray(t)) {
                fail(`${tw}: must be an object.`);
                continue;
              }
              shapeKeys(t, ['id', 'from', 'to', 'action', 'roles', 'slaHours'], [], tw);
              if (!isText(t.id)) fail(`${tw} "id": missing.`);
              else if (trIds.has(t.id)) fail(`${tw} "id": ${JSON.stringify(t.id)} is used twice.`);
              else trIds.add(t.id);
              if (!stateIds.has(t.from)) fail(`${tw} "from": ${JSON.stringify(t.from)} is not a state.`);
              if (!stateIds.has(t.to)) fail(`${tw} "to": ${JSON.stringify(t.to)} is not a state.`);
              if (!isText(t.action)) fail(`${tw} "action": missing.`);
              if (!Array.isArray(t.roles) || !t.roles.length) fail(`${tw} "roles": must list at least one workflow role.`);
              else for (const r of t.roles) if (!roles.has(r)) fail(`${tw} "roles": ${JSON.stringify(r)} is not in the workflow roles.`);
              if (!isWhole(t.slaHours)) fail(`${tw} "slaHours": must be a whole number of hours above zero.`);
            }
          }
          if (!isSlot(wf.slaWording)) fail(`${w} "slaWording": must be a bracketed slot [...], the bank's SLA wording.`);
        }
        directoryCounts.push(`${list.length} workflows`);
      }
    }
  }
  if (directoryCounts.length) warnings.push(`directory data checked: ${directoryCounts.join(', ')}`);
}

// ---------------------------------------------------------------- 4. brands
const brandNames = Object.keys(BRANDS).map(K).filter((k) => !k.startsWith('$') && !k.startsWith('_'));
const brandOverrides = {}; // name -> Map(cssVar -> raw value)
for (const name of brandNames) {
  const map = new Map();
  if (!/^[a-z][a-z0-9-]*$/.test(name)) fail(`_custom/brands.json: brand name "${name}" must be lower case letters, digits and hyphens.`);
  const walk = (node, trail) => {
    for (const [key, v] of Object.entries(node || {})) {
      const k = K(key);
      if (k.startsWith('$')) continue;
      const p = [...trail, k];
      if (v && typeof v === 'object' && '~$value' in v) {
        v.$value = v['~$value'];
        const id = p.join('.');
        const t = byPath.get(id);
        if (!t || t.layer !== 'primitive' || !/^color\.(brand|accent)\./.test(id)) fail(`_custom/brands.json ${name}: ${id} is not a color.brand or color.accent primitive.`);
        for (const r of refsOf(v.$value)) if (!byPath.has(r)) fail(`_custom/brands.json ${name} ${id}: {${r}} does not exist.`);
        if (!refsOf(v.$value).length && !/^#[0-9a-f]{6}$/i.test(v.$value)) fail(`_custom/brands.json ${name} ${id}: use a {reference} or a #rrggbb hex value.`);
        if (t) map.set(t.cssVar, v.$value);
      } else if (v && typeof v === 'object') walk(v, p);
    }
  };
  walk(BRANDS[`~${name}`], []);
  brandOverrides[name] = map;
}
{
  const START = '/* atlas:brands:start */', END = '/* atlas:brands:end */';
  const active = brandNames.filter((n) => brandOverrides[n].size);
  const body = active.length
    ? `@layer atlas.overrides {\n${active.map((n) => `  [data-brand="${n}"] {\n${[...brandOverrides[n]].map(([v, raw]) => `    ${v}: ${toCss(raw)};`).join('\n')}\n  }`).join('\n\n')}\n}`
    : '/* No brand overrides yet. Add one to _custom/brands.json (copy "_template"), then run node _core/build.mjs. */';
  const block = `/* Brands: generated from _custom/brands.json by node _core/build.mjs. Do not edit between the markers. */\n${START}\n${body}\n${END}\n`;
  let next;
  if (customCss.includes(START) && customCss.includes(END)) {
    const a = customCss.indexOf(START), z = customCss.indexOf(END) + END.length;
    const lineStart = customCss.lastIndexOf('/* Brands: generated', a);
    next = customCss.slice(0, lineStart >= 0 ? lineStart : a) + block + customCss.slice(z).replace(/^\n/, '');
  } else next = customCss.replace(/\s*$/, '\n\n') + block;
  write('_custom/custom.css', next);
}

// ---------------------------------------------------------------- 5. atlas.data.js (tokens, scale descriptions, brands, counts)
// Usage text for foundation tokens: every component section that references a token is named in its Use cell.
{
  const b = cssBanners(css);
  const use = new Map();
  for (let i = 0; i < b.length; i += 1) {
    const title = b[i].title;
    if (title === 'Tokens') continue;
    let label = '';
    const cm = title.match(/^Component: ([\w-]+) \(/);
    if (cm) label = cm[1];
    else if (title === 'Base: native HTML elements') label = 'base elements';
    else if (title === 'Layout primitives') label = 'layout primitives';
    else continue;
    const body = css.slice(b[i].at, i + 1 < b.length ? b[i + 1].at : css.length);
    const seen = new Set();
    for (const m of body.matchAll(/--atlas-[\w-]+/g)) {
      const v = m[0];
      if (seen.has(v)) continue;
      seen.add(v);
      if (!use.has(v)) use.set(v, []);
      use.get(v).push(label);
    }
  }
  const list = (a) => (a.length === 1 ? a[0] : a.length === 2 ? `${a[0]} and ${a[1]}` : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
  const FOUND = /^--atlas-(density-(?!space-)|border-width-|focus-|elevation-|z-|motion-duration-|easing-|layout-|size-|opacity-)/;
  for (const t of tokens) {
    const used = [...new Set(use.get(t.cssVar) || [])].sort();
    const extra = t.cssVar === '--atlas-density-scale' ? '' : used.length ? `Used by ${list(used)}.` : '';
    if (FOUND.test(t.cssVar) && extra) t.description = `${t.description ? t.description.replace(/\s+$/, '') + ' ' : ''}${extra}`;
  }
}
// Type styles: the atlas-type-* classes in the stylesheet are the single source; group the roles that share one set of tokens.
const typeRoles = [...css.matchAll(/\.atlas-type-([\w-]+)\s*\{\s*font-family:\s*var\((--atlas-[\w-]+)\);\s*font-size:\s*var\((--atlas-[\w-]+)\);\s*line-height:\s*var\((--atlas-[\w-]+)\);\s*letter-spacing:\s*var\((--atlas-[\w-]+)\)/g)].map((m) => ({ role: m[1], family: m[2], size: m[3], leading: m[4], tracking: m[5] }));
for (const r of typeRoles) for (const v of [r.family, r.size, r.leading, r.tracking]) if (!byVar.has(v)) fail(`_core/atlas.css: .atlas-type-${r.role} uses ${v}, which is not a token.`);
D.typeStyles = [];
{
  const at = new Map();
  for (const r of typeRoles) {
    const key = [r.size, r.leading, r.tracking, r.family].join('|');
    if (!at.has(key)) { at.set(key, D.typeStyles.length); D.typeStyles.push({ roles: [], size: r.size, leading: r.leading, tracking: r.tracking, family: r.family }); }
    D.typeStyles[at.get(key)].roles.push(r.role);
  }
}

const aliasOf = (v) => { const m = String(v).match(/^\{([^{}]+)\}$/); return m ? m[1] : (refsOf(v)[0] || ''); };
const SET_MODES = {
  theme: [['theme:light', null], ['theme:dark', 'dark']],
  density: [['density:comfortable', null], ['density:compact', 'compact'], ['density:spacious', 'spacious']],
  motion: [['motion:full', null], ['motion:reduced', 'reduced']],
};
D.tokens = tokens.map((t) => {
  const m = {};
  for (const [key, mode] of SET_MODES[t.set] || [['base', null]]) {
    const raw = rawIn(t, mode);
    // Values are read live from the stylesheet by index.html; only reduced motion, which a page cannot switch on, is stored.
    m[key] = [mode === 'reduced' ? resolve(t, mode) : '', aliasOf(raw)];
  }
  return { v: t.cssVar, l: t.layer, t: t.type, d: t.description, m, ...(t.status ? { s: t.status } : {}) };
});
D.scaleDesc = {};
for (const k of Object.keys(PRIM['~color'] || {}).map(K).filter((x) => !x.startsWith('$'))) D.scaleDesc[k] = groupDesc.get(`color.${k}`) || (byPath.get(`color.${k}`) || {}).description || '';
D.brands = ['default', ...brandNames.filter((n) => n !== 'default' && brandOverrides[n].size)];
D.colorPalettes = {};
for (const k of Object.keys(PRIM['~color'] || {}).map(K).filter((x) => !x.startsWith('$'))) { const g = PRIM['~color']['~' + k]; if (g && g['~$palette']) D.colorPalettes[k] = g['~$palette']; }

// ---------------------------------------------------------------- 6. specs and guides
const specs = D.specs || [];
const specNames = new Set(specs.map((s) => s.name));
const cssTitles = new Set(cssBanners(css).map((b) => b.title));
const cssSectionOf = (s) => (s === 'Base: native HTML elements' || s === 'Layout primitives' ? s : [...cssTitles].find((t) => t.startsWith(`Component: ${s} (`)));
const jsTitles = [...js.matchAll(/\/\/ =+\n\/\/ Component: ([\w-]+) \(/g)].map((m) => m[1]);
const declared = new Set([...css.matchAll(/(--atlas-[\w-]+)\s*:/g), ...customCss.matchAll(/(--atlas-[\w-]+)\s*:/g), ...js.matchAll(/['"`](--atlas-[\w-]+)['"`]/g)].map((m) => m[1]));
const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
const classes = new Set([...cssNoComments.matchAll(/\.(atlas-[\w-]+)/g)].map((m) => m[1]));
const jsClasses = new Set([...js.matchAll(/['"` .](atlas-[a-z][\w-]*)/g)].map((m) => m[1]));
D.classes = [...new Set([...classes, ...jsClasses])].sort();
const seen = new Set();
const scaffolded = new Set();
for (const s of specs) {
  const w = `_core/atlas.data.js spec "${s.name}"`;
  if (seen.has(s.name)) fail(`${w}: name used twice.`);
  seen.add(s.name);
  for (const k of ['name', 'status', 'since', 'group', 'type', 'description']) if (!s[k]) fail(`${w}: "${k}" is missing.`);
  if (!['component', 'foundation', 'template'].includes(s.type)) fail(`${w}: type must be component, foundation or template.`);
  // A template is a screen composed of components and semantic tokens, so it owns no styles of its own:
  // cssSection is null and the two section checks below are skipped for templates only, with this comment.
  // Everything else on the ready bar (anatomy, states, two examples, since) still applies to a template.
  if (s.type !== 'template') {
    if (!s.cssSection) fail(`${w}: "cssSection" is missing.`);
    if (s.cssSection && !cssSectionOf(s.cssSection)) fail(`${w}: cssSection "${s.cssSection}" has no section in _core/atlas.css.`);
    if (s.type === 'foundation' ? !/^(Base|Layout)/.test(s.cssSection) : s.cssSection !== s.name) fail(`${w}: cssSection must be ${s.type === 'foundation' ? '"Base: native HTML elements" or "Layout primitives"' : `"${s.name}"`}.`);
  }
  // A template declares what it is built from: `uses` names the component and foundation specs it composes,
  // and every name must be a real spec. That is the check that stops a template drifting away from the system.
  if (s.type === 'template') {
    if (!Array.isArray(s.uses) || !s.uses.length) fail(`${w}: a template must list the specs it composes in "uses".`);
    else for (const u of s.uses) {
      if (!specNames.has(u)) fail(`${w}: uses "${u}", which is not a spec.`);
      else if (u === s.name) fail(`${w}: uses itself.`);
      else if ((specs.find((x) => x.name === u) || {}).type === 'template') fail(`${w}: uses the template "${u}". A template is composed of components and foundations; several templates make a page.`);
    }
  } else if (s.uses) fail(`${w}: "uses" is for templates only.`);
  if (D.groups && !D.groups.some(([g]) => g === s.group)) fail(`${w}: group "${s.group}" is not in groups.`);
  if (s.jsEnhancer && !jsTitles.includes(s.jsEnhancer)) fail(`${w}: jsEnhancer "${s.jsEnhancer}" has no section in _core/atlas.js.`);
  if (!s.jsEnhancer && jsTitles.includes(s.name)) fail(`${w}: _core/atlas.js has a section for it but jsEnhancer is null.`);
  for (const v of s.tokens || []) if (!byVar.has(v) && !declared.has(v) && !css.includes('var(' + v)) fail(`${w}: token ${v} does not exist.`);
  for (const r of s.related || []) if (!specNames.has(r)) fail(`${w}: related "${r}" does not exist.`);
  if (!(s.examples || []).length) fail(`${w}: needs at least one example.`);
  for (const e of s.examples || []) {
    for (const m of e.html.matchAll(/class="([^"]*)"/g)) {
      for (const c of m[1].split(/\s+/)) if (/^atlas-/.test(c) && !classes.has(c) && !jsClasses.has(c)) fail(`${w} example "${e.title}": class ${c} is not defined in _core/atlas.css.`);
    }
    const styled = [...e.html.matchAll(/\sstyle="([^"]*)"/g)].filter((m) => m[1].split(';').some((d) => d.trim() && !/^\s*--/.test(d)));
    if (styled.length) scaffolded.add(s.name);
  }
}
if (scaffolded.size) warn(`Inline styles that size or place a preview (not part of the component) in examples of: ${[...scaffolded].join(', ')}.`);
const G = D.guides || {};
for (const pg of [...((G.pages || {}).guides || []), ...((G.pages || {}).foundations || [])]) if (!pg.id || !pg.title || !pg.lead) fail(`_core/atlas.data.js guides.pages: every page needs id, title and lead (${pg.id || '?'}).`);
{
  const exported = [...js.matchAll(/^exports\.(\w+) = /gm)].map((m) => m[1]);
  const documented = (G.api || []).map((a) => a.name);
  for (const e of exported) if (!documented.includes(e)) fail(`_core/atlas.js exports Atlas.${e}, but guides.api does not document it.`);
  for (const d of documented) if (!exported.includes(d)) fail(`guides.api documents Atlas.${d}, but _core/atlas.js does not export it.`);
}
for (const u of G.utilities || []) for (const k of u.classes.match(/atlas-[\w-]+/g) || []) if (!/-$/.test(k) && !classes.has(k)) fail(`_core/atlas.data.js guides.utilities: class ${k} is not defined in _core/atlas.css.`);
const linkCheck = (where, name) => { if (name && !specNames.has(name)) fail(`_core/atlas.data.js guides ${where}: "${name}" is not a spec.`); };
for (const tree of G.decisions || []) for (const step of tree.steps || []) linkCheck(`decision "${tree.id}"`, step.spec);
for (const pair of G.codeDoDont || []) linkCheck(`do and don't "${pair.title}"`, pair.spec);
for (const g of (G.html && G.html.groups) || []) for (const r of g.rows || []) for (const n of r.specs || []) linkCheck(`html coverage "${g.title}"`, n);
{
  const H = G.heuristics || {};
  if (!H.intro) fail('_core/atlas.data.js guides.heuristics: intro is missing.');
  const seenIds = new Set();
  const checkFinding = (where, f) => {
    if (!f.id || !f.where || !f.finding || !f.fix) fail(`_core/atlas.data.js guides.heuristics ${where}: every finding needs id, where, finding, severity, status and fix.`);
    if (seenIds.has(f.id)) fail(`_core/atlas.data.js guides.heuristics: duplicate finding id ${f.id}.`);
    seenIds.add(f.id);
    if (!Number.isInteger(f.severity) || f.severity < 0 || f.severity > 4) fail(`_core/atlas.data.js guides.heuristics ${f.id}: severity must be an integer 0 to 4.`);
    if (!['Fixed', 'Left', 'Verified'].includes(f.status)) fail(`_core/atlas.data.js guides.heuristics ${f.id}: status must be Fixed, Left or Verified.`);
  };
  for (const h of H.heuristics || []) {
    if (!h.name || !h.verdict) fail(`_core/atlas.data.js guides.heuristics: every heuristic needs a name and a verdict (${h.n ?? '?'}).`);
    for (const f of h.findings || []) checkFinding(h.name, f);
  }
  for (const f of H.visual || []) checkFinding('visual design', f);
  if (!H.proof) fail('_core/atlas.data.js guides.heuristics: proof is missing.');
  warnings.push(`heuristic evaluation findings checked: ${seenIds.size}`);
}
const classCheck = (where, html) => { for (const m of String(html).matchAll(/class="([^"]*)"/g)) for (const k of m[1].split(/\s+/)) if (/^atlas-/.test(k) && !classes.has(k) && !jsClasses.has(k)) fail(`_core/atlas.data.js guides ${where}: class ${k} is not defined in _core/atlas.css.`); };
for (const tree of G.decisions || []) for (const step of tree.steps || []) classCheck(`decision "${tree.id}"`, step.code);
for (const pg of [...((G.pages || {}).guides || []), ...((G.pages || {}).foundations || [])]) for (const e of pg.examples || []) classCheck(`page "${pg.id}" example "${e.title}"`, e.html);
for (const pair of G.codeDoDont || []) if (pair.lang === 'html') classCheck(`do and don't "${pair.title}"`, pair.do);
{
  const definedVars = new Set([...css.matchAll(/(--atlas-[\w-]+)\s*:/g), ...customCss.matchAll(/(--atlas-[\w-]+)\s*:/g)].map((m) => m[1]));
  let varsChecked = 0;
  const checkVars = (where, text) => {
    for (const m of String(text || '').matchAll(/var\(\s*(--atlas-[\w-]+)\s*[,)]/g)) {
      varsChecked += 1;
      if (!definedVars.has(m[1]) && !byVar.has(m[1])) fail(`_core/atlas.data.js ${where}: var(${m[1]}) is not a defined token or CSS variable.`);
    }
  };
  for (const sp of specs) for (const ex of sp.examples || []) checkVars(`spec "${sp.name}" example "${ex.title}"`, ex.html);
  for (const pg of [...((G.pages || {}).guides || []), ...((G.pages || {}).foundations || [])]) for (const e of pg.examples || []) checkVars(`page "${pg.id}" example "${e.title}"`, e.html);
  for (const pair of G.codeDoDont || []) { checkVars(`do and don't "${pair.title}" (do)`, pair.do); checkVars(`do and don't "${pair.title}" (don't)`, pair.dont); }
  for (const tree of G.decisions || []) for (const step of tree.steps || []) checkVars(`decision "${tree.id}"`, step.code);
  warnings.push(`atlas variables checked in examples: ${varsChecked}`);
}
D.registry = D.registry || {};
D.registry.counts = {
  component: specs.filter((s) => s.type === 'component').length,
  foundation: specs.filter((s) => s.type === 'foundation').length,
  template: specs.filter((s) => s.type === 'template').length,
  total: specs.length,
  cssSections: [...cssTitles].filter((t) => t.startsWith('Component: ')).length,
  jsEnhancers: specs.filter((s) => s.jsEnhancer).length,
  primitiveTokens: tokens.filter((t) => t.layer === 'primitive').length,
  betaPrimitiveTokens: tokens.filter((t) => t.layer === 'primitive' && t.status === 'beta').length,
  semanticTokens: tokens.filter((t) => t.layer === 'semantic').length,
  betaSemanticTokens: tokens.filter((t) => t.layer === 'semantic' && t.status === 'beta').length,
};
{
  const c = D.registry.counts;
  css = css.replace(/\d+ component sections cover \d+ components/, `${c.cssSections} component sections cover ${c.component} components`);
  js = js.replace(/\(\d+ of \d+ components\)/, `(${c.jsEnhancers} of ${c.component} components)`);
}

const cmpVersion = (a, b) => {
  const pa = String(a).split('.').map(Number), pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
};

// ---------------------------------------------------------------- 7. stylesheet checks
{
  const important = (cssNoComments.match(/!important/g) || []).length;
  if (important !== 1) fail(`_core/atlas.css: ${important} !important found; only the one in Reset (the hidden attribute) is allowed.`);
  if (/!important/.test(customCss.replace(/\/\*[\s\S]*?\*\//g, ''))) fail('_custom/custom.css: do not use !important; your rules already win through @layer atlas.overrides.');
  const used = new Set();
  for (const text of [cssNoComments, customCss.replace(/\/\*[\s\S]*?\*\//g, ''), read('index.html')]) for (const m of text.matchAll(/var\((--atlas-[\w-]+)\s*\)/g)) used.add(m[1]);
  for (const v of used) if (!declared.has(v) && !byVar.has(v)) fail(`var(${v}) is used without a fallback but never defined.`);
  const physical = cssNoComments.match(/(?:^|[\s;{])(margin-left|margin-right|padding-left|padding-right|border-left|border-right|text-align:\s*(?:left|right))\b/gm) || [];
  if (physical.length) warn(`_core/atlas.css: ${physical.length} physical properties (use logical ones so RTL mirrors).`);
}
{
  // The motion layer may only use the motion duration and easing tokens: no raw milliseconds or curves.
  const bs = cssBanners(css);
  const mi = bs.findIndex((b) => b.title === 'Motion and interaction');
  if (mi < 0) fail('_core/atlas.css: the "Motion and interaction" section is missing.');
  else {
    const body = css.slice(bs[mi].end, mi + 1 < bs.length ? bs[mi + 1].at : css.length).replace(/\/\*[\s\S]*?\*\//g, '');
    let motionChecked = 0;
    for (const m of body.matchAll(/(?:^|[;{\s])((?:transition|animation)(?:-duration|-timing-function)?)\s*:\s*([^;{}]+)/g)) {
      const prop = m[1], val = m[2].trim();
      if (val === 'none') continue;
      motionChecked += 1;
      if (/^(transition|animation)(-duration)?$/.test(prop) && !/--atlas-motion-duration-/.test(val)) fail(`_core/atlas.css motion layer: ${prop}: ${val.slice(0, 60)} does not use a motion duration token.`);
      if (/^(transition|animation)(-timing-function)?$/.test(prop) && !/--atlas-easing-/.test(val)) fail(`_core/atlas.css motion layer: ${prop}: ${val.slice(0, 60)} does not use an easing token.`);
    }
    warnings.push(`motion layer transitions and animations checked for motion tokens: ${motionChecked}`);
  }
}

// ------------------------------------------- 7b. specs against the stylesheet and the script
{
  const cssRaw = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const cssNorm = cssRaw.replace(/["']/g, '');
  const skipValue = new Set(['', 'none', 'present', 'n/a', 'default']);
  let statesChecked = 0;
  let variantsChecked = 0;
  let anatomyChecked = 0;
  for (const sp of specs) {
    // every documented state must name a selector the stylesheet really has
    for (const st of sp.states || []) {
      const how = String(st.how || '');
      const parts = [];
      for (const m of how.matchAll(/\(([^)]+)\)/g)) parts.push(m[1]);
      for (const chunk of how.split(/[;,]|\band\b/)) parts.push(chunk);
      for (const raw of parts) {
        const sel = String(raw);
        // what matters is that the class a state names really exists; native or ARIA-only
        // selectors ([disabled], [open], [inert]) are the browser's, not the stylesheet's.
        for (const m of sel.matchAll(/\.(atlas-[\w-]+)/g)) {
          statesChecked += 1;
          if (!cssNorm.includes('.' + m[1])) fail(`${sp.name}: state "${st.name}" names .${m[1]}, which the stylesheet does not contain.`);
        }
      }
    }
    // every declared variant value must be styled, or read by the script
    for (const [rawAttr, values] of Object.entries(sp.variants || {})) {
      const key = rawAttr.replace(/\s*\([^)]*\)\s*$/, '').trim();
      const attr = key.split(/\s+/).pop();
      if (!/^(data-|aria-)/.test(attr)) continue;        // a prose key, not an attribute
      for (const raw of values) {
        if (/\(default\)/.test(String(raw))) continue;    // documented default: no rule needed
        if (/^\(/.test(String(raw).trim())) continue;     // "(present)" with a note: the attribute alone is the switch
        const value = String(raw)
          .replace(/^\([^)]*\)\s*:?\s*/, '')
          .replace(/\s*\([^)]*\)\s*$/, '')
          .replace(/:.*$/, '')
          .trim();
        if (skipValue.has(value)) continue;
        variantsChecked += 1;
        const styled = cssRaw.includes(`${attr}="${value}"`) || cssRaw.includes(`${attr}='${value}'`);
        const hooked = js.includes(attr) || attr.startsWith('data-atlas-') || attr.startsWith('aria-') && js.includes(attr.replace('aria-', ''));
        if (!styled && !hooked) fail(`${sp.name}: variant ${attr}="${value}" has no rule in the stylesheet and is not read by the script.`);
      }
    }
  }
  for (const sp of specs) {
    for (const a of sp.anatomy || []) {
      const sel = String(a.selector || '').trim();
      if (!sel.startsWith('.')) continue;
      const cls = sel.split(/[\s:>+~[]/)[0];
      anatomyChecked += 1;
      if (!cssNorm.includes(cls) && !js.includes(cls)) fail(`${sp.name}: anatomy names ${cls}, which neither the stylesheet nor the script creates.`);
    }
    for (const t of sp.tokens || []) {
      const usedInCss = cssRaw.includes('var(' + t) || cssRaw.includes('var( ' + t);
      if (!byVar.has(t) && !cssRaw.includes(t + ':') && !usedInCss) fail(`${sp.name}: tokens used lists ${t}, which is neither a token nor a property the stylesheet sets.`);
    }
  }
  {
    const bs = cssBanners(css);
    let listsChecked = 0;
    for (const sp of specs) {
      if (sp.type !== 'component') continue;
      const bi = bs.findIndex((b) => b.title.startsWith(`Component: ${sp.name} (`));
      if (bi < 0) continue;
      const body = css.slice(bs[bi].end, bi + 1 < bs.length ? bs[bi + 1].at : css.length).replace(/\/\*[\s\S]*?\*\//g, '');
      const used = [...new Set([...body.matchAll(/var\((--atlas-[\w-]+)/g)].map((m) => m[1]))].sort();
      const listed = [...(sp.tokens || [])].sort();
      if (used.join(',') !== listed.join(',')) {
        const missing = used.filter((x) => !listed.includes(x));
        const extra = listed.filter((x) => !used.includes(x));
        fail(`${sp.name}: tokens list does not match the tokens its stylesheet section reads (missing: ${missing.join(', ') || 'none'}; extra: ${extra.join(', ') || 'none'}).`);
      }
      listsChecked += 1;
    }
    warnings.push(`spec token lists matched to stylesheet sections: ${listsChecked}`);
  }
  // Every id reference an example makes must resolve inside that same example, so a copied snippet never
  // ships an aria-labelledby pointing at nothing.
  let refChecked = 0;
  for (const sp of specs) {
    for (const ex of sp.examples || []) {
      const html = String(ex.html || '');
      if (!html || html.includes('{{')) continue;
      const ids = new Set([...html.matchAll(/\bid="([^"{}]+)"/g)].map((m) => m[1].trim()));
      const refs = [
        ...[...html.matchAll(/\baria-(?:labelledby|describedby|controls|owns|activedescendant|details)="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)),
        ...[...html.matchAll(/<label[^>]*\sfor="([^"]*)"/g)].map((m) => m[1]),
      ].map((r) => r.trim()).filter(Boolean);
      for (const r of refs) {
        if (r.includes('{')) continue;
        refChecked += 1;
        if (!ids.has(r)) fail(`${sp.name} example "${ex.title}": ${r} is referenced but no element in the example carries that id.`);
      }
    }
  }
  warnings.push(`id references checked in examples: ${refChecked}`);
  // A <dl> reads term then description: reject any example where a <dd> comes before its <dt>
  // inside a definition list (the marketing pages wrote dd first 16 times).
  let dlChecked = 0;
  const checkDl = (where, html) => {
    for (const m of String(html || '').matchAll(/<dl\b[^>]*>([\s\S]*?)<\/dl>/gi)) {
      dlChecked += 1;
      const tags = [...m[1].matchAll(/<(dt|dd)\b[^>]*>/gi)].map((x) => x[1].toLowerCase());
      if (tags[0] === 'dd') fail(`${where}: a <dd> comes before its <dt> inside a <dl>. Write the <dt> first.`);
    }
  };
  for (const sp of specs) for (const ex of sp.examples || []) checkDl(`${sp.name} example "${ex.title}"`, ex.html);
  for (const pg of [...((G.pages || {}).guides || []), ...((G.pages || {}).foundations || [])]) {
    for (const e of pg.examples || []) checkDl(`_core/atlas.data.js page "${pg.id}" example "${e.title}"`, e.html);
  }
  for (const pair of G.codeDoDont || []) { checkDl(`_core/atlas.data.js do and don't "${pair.title}" (do)`, pair.do); checkDl(`_core/atlas.data.js do and don't "${pair.title}" (don't)`, pair.dont); }
  for (const tree of G.decisions || []) for (const step of tree.steps || []) checkDl(`_core/atlas.data.js decision "${tree.id}" step`, step.code);
  warnings.push(`definition lists checked: ${dlChecked}`);
  // No example may carry a bracketed placeholder such as [fee wording]: examples are finished copy.
  {
    const hits = [];
    const checkPlaceholders = (where, html) => {
      const visible = String(html || '').replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
      const m = visible.match(/\[[^\]\n<]{1,120}\]/);
      if (m) hits.push(`${where}: ${m[0]}`);
    };
    for (const sp of specs) for (const ex of sp.examples || []) checkPlaceholders(`${sp.name} example "${ex.title}"`, ex.html);
    for (const pg of [...((G.pages || {}).guides || []), ...((G.pages || {}).foundations || [])]) for (const e of pg.examples || []) checkPlaceholders(`page "${pg.id}" example "${e.title}"`, e.html);
    if (hits.length) fail(`bracketed placeholder left in an example: ${hits.join('; ')}.`);
  }
  {
    const cssAllNoComments = cssNoComments;
    const allowedNames = new Set([...[...cssAllNoComments.matchAll(/(--atlas-[\w-]+)\s*:/g)].map((m) => m[1]), ...[...customCss.matchAll(/(--atlas-[\w-]+)\s*:/g)].map((m) => m[1]), ...byVar.keys(), ...[...cssAllNoComments.matchAll(/var\((--atlas-[\w-]+)/g)].map((m) => m[1])]);
    let namesChecked = 0;
    const scanNames = (where, text) => {
      for (const m of String(text || '').matchAll(/--atlas-[a-z0-9-]+/g)) {
        const name = m[0];
        if (name.endsWith('-')) continue;
        namesChecked += 1;
        if (!allowedNames.has(name)) fail(`_core/atlas.data.js ${where}: ${name} is not a defined token or CSS custom property.`);
      }
    };
    for (const sp of specs) {
      scanNames(`spec "${sp.name}"`, sp.description);
      for (const st of sp.states || []) scanNames(`spec "${sp.name}" state "${st.name}"`, st.how);
      for (const n of sp.a11y?.notes || []) scanNames(`spec "${sp.name}" a11y`, n);
      for (const n of sp.ai?.usageHints || []) scanNames(`spec "${sp.name}" hints`, n);
      for (const d of sp.doDont?.do || []) scanNames(`spec "${sp.name}" do`, d);
      for (const d of sp.doDont?.dont || []) scanNames(`spec "${sp.name}" dont`, d);
      for (const e of sp.examples || []) scanNames(`spec "${sp.name}" example "${e.title}"`, e.html);
    }
    for (const [k, v] of Object.entries(G)) {
      if (k === '$description' || k === 'contrast') continue;
      scanNames(`guides.${k}`, JSON.stringify(v));
    }
    warnings.push(`atlas token names checked in prose and examples: ${namesChecked}`);
  }
  {
    const seenResize = [];
    const checkResize = (where, html) => {
      const text = String(html || '');
      if (/addEventListener\(\s*['"]resize/.test(text) && !/isConnected|removeEventListener/.test(text)) seenResize.push(where);
    };
    for (const sp of specs) for (const ex of sp.examples || []) checkResize(`spec ${sp.name} / ${ex.title}`, ex.html);
    for (const pg of [...((G.pages || {}).guides || []), ...((G.pages || {}).foundations || [])]) for (const e of pg.examples || []) checkResize(`page ${pg.id} / ${e.title}`, e.html);
    if (seenResize.length) fail(`examples add a resize listener without removing it when the preview leaves the DOM: ${seenResize.join(', ')}.`);
  }
  // A spec's `since` has to name a release that exists, and every spec has to carry a second example:
  // the bar the owner set for "ready".
  const releases = D.releases || [];
  const relVersions = releases.map((r) => r.version);
  if (!releases.length) fail('_core/atlas.data.js: releases is empty; every since has to name a release.');
  for (let i = 1; i < releases.length; i += 1) {
    if (cmpVersion(releases[i].version, releases[i - 1].version) <= 0) fail(`_core/atlas.data.js releases: ${releases[i].version} is not after ${releases[i - 1].version}.`);
    if (String(releases[i].date) < String(releases[i - 1].date)) fail(`_core/atlas.data.js releases: ${releases[i].version} is dated before ${releases[i - 1].version}.`);
  }
  if (releases.length && relVersions[relVersions.length - 1] !== version) fail(`_core/atlas.data.js releases: newest release is ${relVersions[relVersions.length - 1]}, but the script version is ${version}.`);
  for (const sp of specs) {
    if (!relVersions.includes(sp.since)) fail(`${sp.name}: since "${sp.since}" is not a release in releases.`);
    if ((sp.examples || []).length < 2) fail(`${sp.name}: ${(sp.examples || []).length} example(s); ready needs at least two.`);
  }
  warnings.push(`releases checked: ${releases.length}; ready bar met by ${specs.length} specifications`);
  warnings.push(`anatomy selectors checked: ${anatomyChecked}`);
  if (specs.some((sp) => (sp.sizes || []).length && !((sp.variants || {})['data-size'] || []).length)) fail('a spec lists sizes but no data-size variant.');
  if (specs.some((sp) => ((sp.variants || {})['data-size'] || []).length && !(sp.sizes || []).length)) fail('a spec declares data-size but lists no sizes.');
  warnings.push(`specs checked against the stylesheet: ${statesChecked} state selectors, ${variantsChecked} variant values`);
}

// ---------------------------------------------------------------- 8. contrast (WCAG 2.2: text 4.5:1, borders, icons and focus 3:1)
function rgbOf(s) {
  s = String(s).trim();
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (m) { let h = m[1]; if (h.length === 3) h = h.replace(/./g, '$&$&'); const a = h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1; return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(a); }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/,]\s*([\d.]+%?))?\s*\)$/i);
  if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4])];
  return null;
}
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const CONTRAST = ((D.guides && D.guides.contrast) || []).map((x) => [x.fg, x.bg, x.min]); // pairs live in atlas.data.js guides.contrast
const contrastRows = [];
function contrastPass(brand) {
  const over = brand ? brandOverrides[brand] : null;
  const res = (id, mode) => {
    const t = byPath.get(id); if (!t) return null;
    const go = (tok, seen = []) => {
      const raw = over && over.has(tok.cssVar) ? over.get(tok.cssVar) : rawIn(tok, mode);
      return String(raw).replace(REF, (_, r) => { const u = byPath.get(r); return u && !seen.includes(r) ? go(u, [...seen, r]) : ''; });
    };
    return go(t);
  };
  for (const [fg, bg, min] of CONTRAST) {
    if (!byPath.has(fg) || !byPath.has(bg)) { warn(`Contrast pair ${fg} on ${bg}: token missing, pair skipped.`); continue; }
    for (const mode of ['light', 'dark']) {
      const f = rgbOf(res(fg, mode)), b = rgbOf(res(bg, mode));
      if (!f || !b || f[3] < 1 || b[3] < 1) continue;
      const r = ratio(f, b);
      if (!brand) contrastRows.push({ fg, bg, mode, ratio: r, min });
      if (r + 1e-9 < min) fail(`Contrast${brand ? ` (brand ${brand})` : ''}: ${fg} on ${bg} in ${mode} is ${r.toFixed(2)}:1, needs ${min}:1.`);
    }
  }
}
contrastPass(null);
for (const b of brandNames) if (brandOverrides[b].size) contrastPass(b);

// ---------------------------------------------------------------- 9. documents (see buildDocs at the end of this file)
for (const [p, text] of Object.entries(buildDocs())) write(p, text);
{
  const rel = (D.releases || []).slice().reverse();
  const fmt = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const body = rel.map((r) => `## ${r.version} — ${fmt(r.date)}\n\n${r.summary}\n`).join('\n');
  write('CHANGELOG.md', `# Changelog\n\nEvery release of Atlas Design, newest first. The build writes this file from \`releases\` in \`_core/atlas.data.js\`: add an entry there and run \`node _core/build.mjs\`.\n\n${body}`);
}

// ---------------------------------------------------------------- 10. write and report
write('_core/atlas.css', css);
write('_core/atlas.js', js);
write('_core/atlas.data.js', dataPreamble + DATA_HEAD + JSON.stringify(D, null, 1) + ';\n');

if (!errors.length && !CHECK) {
  for (const f of fs.readdirSync(CORE)) {
    // The components-only downloads are retired: one pack, one kit. Clear any copy left behind.
    if (/^components.*\.md$/.test(f)) {
      fs.rmSync(path.join(CORE, f));
      warnings.push('removed a retired components-only file: _core/' + f);
    }
    const keep = `atlas-${version}.md`;
    if (/^atlas-[\d.]+\.md$/.test(f) && f !== keep) {
      fs.rmSync(path.join(CORE, f));
      warnings.push('removed a superseded reference file: _core/' + f + ' (the current one is _core/' + keep + ')');
    }
  }
}
if (!errors.length) for (const [full, text, p] of pending) { fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, text); written.push(p); }
for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`error    ${e}`);
const c = D.registry.counts;
console.log(`Atlas Design ${version}: ${c.primitiveTokens} primitive (${c.betaPrimitiveTokens} beta) and ${c.semanticTokens} semantic (${c.betaSemanticTokens} beta) tokens, ${c.total} specifications, ${contrastRows.length} contrast checks.`);
if (c.betaPrimitiveTokens) console.log(`beta primitive tokens: ${c.betaPrimitiveTokens} (marked $extensions.atlas.status = "beta", labelled Beta in the token docs)`);
if (c.betaSemanticTokens) console.log(`beta semantic tokens: ${c.betaSemanticTokens} (marked $extensions.atlas.status = "beta", labelled Beta in the token docs)`);
if (!errors.length) console.log(written.length ? `Updated: ${written.join(', ')}` : CHECK ? 'Checked: everything is up to date.' : 'Everything was already up to date.');
if (errors.length) { console.log(`${errors.length} error(s).${pending.length ? ' Nothing was written; fix them and run again.' : ''}`); process.exit(1); }

// ==========================================================================
// Documents: _core/atlas.md (everything, for AI tools) and _core/docs/*.md (the same, split for people).
// Every sentence here comes from the token files or from atlas.data.js, so the documents cannot drift.
// ==========================================================================
function checkMachineContract(out) {

  // Machine-readable contract: the site's own JSON-LD parses and names the system, every example that
  // shows money or a date carries its machine twin, and the root files agree with the data the site
  // renders.
  {
    const SITE_URL = 'https://atlas-designs-iota.vercel.app';
    const html = read('index.html');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    const found = {};
    for (const m of blocks) {
      let obj;
      try { obj = JSON.parse(m[1]); } catch (e) { fail(`index.html JSON-LD does not parse: ${e.message}`); continue; }
      if (!obj || typeof obj !== 'object' || Array.isArray(obj)) { fail('index.html JSON-LD is not a single object.'); continue; }
      if (obj['@type']) found[obj['@type']] = obj;
    }
    const need = (type, pairs) => {
      const o = found[type];
      if (!o) { fail(`index.html JSON-LD has no ${type}.`); return; }
      for (const [k, v] of pairs) {
        const val = k.split('.').reduce((x, key) => (x ? x[key] : undefined), o);
        if (val === undefined) fail(`index.html JSON-LD ${type}: ${k} is missing.`);
        else if (v !== true && val !== v) fail(`index.html JSON-LD ${type}: ${k} is ${JSON.stringify(val)}, expected ${JSON.stringify(v)}.`);
      }
    };
    need('SoftwareApplication', [['name', 'Atlas Design'], ['applicationCategory', 'DesignApplication'], ['description', true], ['version', version], ['offers.price', '0'], ['license', true]]);
    need('WebSite', [['name', 'Atlas Design'], ['url', SITE_URL + '/']]);
    need('Organization', [['name', 'Atlas Design'], ['url', SITE_URL + '/']]);
    const mv = html.match(/<meta name="atlas-version" content="([^"]+)">/);
    if (!mv || mv[1] !== version) fail(`index.html: <meta name="atlas-version"> is ${mv ? mv[1] : 'missing'}, expected ${version}.`);
    if (!/id="ds-route-ld"/.test(html)) fail('index.html: the dynamic BreadcrumbList script (id="ds-route-ld") is missing.');
    if (!/<footer\b/.test(html)) fail('index.html: the footer landmark is missing.');
    if (!/name="description"/.test(html)) fail('index.html: the meta description is missing.');
    let amountsChecked = 0, timesChecked = 0;
    const checkMachine = (where, text) => {
      for (const m of String(text).matchAll(/<div class="atlas-amount"[^>]*>/g)) {
        amountsChecked += 1;
        const tag = m[0];
        const v = (tag.match(/data-value="([^"]*)"/) || [])[1];
        const cur = (tag.match(/data-currency="([^"]*)"/) || [])[1];
        if (!v || !/^-?\d+(\.\d+)?$/.test(v)) fail(`${where}: .atlas-amount needs a numeric data-value (got ${v === undefined ? 'none' : v}).`);
        if (!cur || !/^[A-Z]{3}$/.test(cur)) fail(`${where}: .atlas-amount needs an ISO 4217 data-currency (got ${cur === undefined ? 'none' : cur}).`);
      }
      for (const m of String(text).matchAll(/<time\b[^>]*>/g)) {
        timesChecked += 1;
        const d = (m[0].match(/datetime="([^"]*)"/) || [])[1];
        if (!d || !/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/.test(d) || Number.isNaN(Date.parse(d))) fail(`${where}: <time> needs an ISO datetime (got ${d === undefined ? 'none' : d}).`);
      }
      for (const m of String(text).matchAll(/<span[^>]*class="atlas-badge"[^>]*>\s*<\/span>/g)) fail(`${where}: an empty badge carries status by colour only.`);
    };
    for (const sp of specs) for (const ex of sp.examples || []) checkMachine(`spec ${sp.name} / ${ex.title}`, ex.html);
    for (const pg of [...G.pages.guides, ...G.pages.foundations]) for (const ex of pg.examples || []) checkMachine(`page ${pg.id} / ${ex.title}`, ex.html);
    const A = G.ai || {};
    if (!A.intro || !(A.principles || []).length || !(A.structuredData || []).length || !(A.contract || []).length) fail('_core/atlas.data.js guides.ai: the AI agents page is incomplete.');
    if (!A.priceCard || !A.priceCard.do || !A.priceCard.dont) fail('_core/atlas.data.js guides.ai: the do and don\u2019t price card is missing.');
    else { classCheck('AI agents price card (do)', A.priceCard.do); classCheck('AI agents price card (dont)', A.priceCard.dont); }
    if (A.jsonLd) { try { const o = JSON.parse(A.jsonLd); if (o['@type'] !== 'Product' || !o.offers || !o.offers.price) fail('_core/atlas.data.js guides.ai jsonLd: expected a Product with offers.price.'); } catch (e) { fail(`_core/atlas.data.js guides.ai jsonLd does not parse: ${e.message}`); } }
    else fail('_core/atlas.data.js guides.ai: jsonLd example is missing.');
    if (!(A.checklist || []).length) fail('_core/atlas.data.js guides.ai: checklist is missing.');
    for (const f of ['llms.txt', 'llms-full.txt', 'robots.txt', 'sitemap.xml']) if (!Object.prototype.hasOwnProperty.call(out, f)) fail(`the build does not generate ${f}.`);
    if (out['robots.txt'] && !out['robots.txt'].includes(`Sitemap: ${SITE_URL}/sitemap.xml`)) fail('robots.txt: the Sitemap line is missing.');
    for (const bot of ['GPTBot', 'ClaudeBot', 'PerplexityBot']) if (out['robots.txt'] && !out['robots.txt'].includes(`User-agent: ${bot}\nAllow: /`)) fail(`robots.txt: ${bot} is not allowed.`);
    if (out['sitemap.xml']) {
      const locs = [...out['sitemap.xml'].matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      const expectedCount = 1 + G.pages.guides.length - 1 + G.pages.foundations.length + specs.length;
      if (locs.length !== expectedCount) fail(`sitemap.xml lists ${locs.length} routes, expected ${expectedCount}.`);
      for (const s of specs) if (!locs.includes(`${SITE_URL}/#c/${s.name}`)) fail(`sitemap.xml is missing #c/${s.name}.`);
      if (!out['sitemap.xml'].startsWith('<?xml version="1.0" encoding="UTF-8"?>')) fail('sitemap.xml: XML declaration missing.');
    }
    if (out['llms.txt']) {
      for (const ref of ['llms-full.txt', '_core/docs/start.md', '_core/atlas.md', '#ai']) if (!out['llms.txt'].includes(ref)) fail(`llms.txt: no reference to ${ref}.`);
      if (!out['llms.txt'].startsWith('# Atlas Design\n\n> ')) fail('llms.txt: expected an H1 and a blockquote summary.');
    }
    warnings.push(`machine contract checked: ${amountsChecked} amounts, ${timesChecked} time elements, ${blocks.length} JSON-LD blocks in index.html`);
  }

}

function buildDocs() {
  const c = D.registry.counts;
  const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
  const varOf = (id) => `--atlas-${id.replace(/\./g, '-')}`;
  const mer = (s) => String(s).replace(/"/g, '#quot;').replace(/</g, '#lt;').replace(/>/g, '#gt;');
  const nType = (k) => specs.filter((s) => s.type === k).length;
  const GROUPS = Object.fromEntries(D.groups);
  const COLOR_TITLE = { bg: 'Surfaces', text: 'Text', border: 'Borders', action: 'Actions', accent: 'Accent', status: 'Status', dataviz: 'Data visualisation', icon: 'Icons', code: 'Code and syntax', shadow: 'Shadow colours' };

  // token values for display, per mode
  const show = (t, mode) => {
    if (t.set === 'densitySpace') { const base = byPath.get(refsOf(t.value)[0]); return `${base ? resolve(base, null) : ''} × density scale`; }
    return resolve(t, mode);
  };
  const mv = (t, mode) => ({ value: show(t, mode), alias: aliasOf(rawIn(t, mode)) });
  const MODECOL = { 'theme:light': null, 'theme:dark': 'dark', 'density:comfortable': null, 'density:compact': 'compact', 'density:spacious': 'spacious', 'motion:full': null, 'motion:reduced': 'reduced' };
  const derive = (v) => {
    const b = v.replace(/^--atlas-color-/, ''); let m;
    if ((m = b.match(/^(.+)-(hover|active)$/))) return `${m[2] === 'hover' ? 'Hover' : 'Pressed'} state of ${m[1]}.`;
    if ((m = b.match(/^status-(\w+)-border$/))) return `Border of a ${m[1]} alert, badge or field.`;
    if ((m = b.match(/^status-(\w+)-solid-text$/))) return `Text and icons on the solid ${m[1]} fill.`;
    if ((m = b.match(/^action-(\w+)-(text|border)$/))) return `${m[2] === 'text' ? 'Text' : 'Border'} of the ${m[1]} button.`;
    if ((m = b.match(/^dataviz-(\d+)$/))) return `Categorical chart series ${m[1]}, used in order.`;
    if ((m = b.match(/^dataviz-seq-(\d+)$/))) return `Sequential chart scale, step ${m[1]} (light to strong).`;
    if ((m = b.match(/^dataviz-div-(\d+)$/))) return `Diverging chart scale, step ${m[1]}.`;
    if ((m = b.match(/^code-(\w+)$/))) return `Syntax highlighting: ${m[1]} in code blocks.`;
    return '';
  };
  const desc = (t) => t.description || (t.type === 'color' && t.layer === 'semantic' ? derive(t.cssVar) : '');
  const pick = (re) => tokens.filter((t) => re.test(t.cssVar));
  const val = (x) => (x.value !== '' ? `\`${cell(x.value)}\`` : '');
  const ali = (x) => (x.alias ? `\`${varOf(x.alias)}\`` : '');
  const simpleTable = (rows, withAlias = true) => [
    `| Token | Value |${withAlias ? ' Refers to |' : ''} Use | Status |`, `|---|---|${withAlias ? '---|' : ''}---|---|`,
    ...rows.map((t) => { const x = mv(t, null); return `| \`${t.cssVar}\` | ${val(x)} |${withAlias ? ` ${ali(x)} |` : ''} ${cell(desc(t))} | ${t.status === 'beta' ? 'Beta' : ''} |`; }),
  ].join('\n');
  const modeTable = (rows, keys, labels) => [
    `| Token | ${labels.join(' | ')} | Use | Status |`, `|---|${keys.map(() => '---').join('|')}|---|---|`,
    ...rows.map((t) => `| \`${t.cssVar}\` | ${keys.map((k) => { const x = mv(t, MODECOL[k]); return `${val(x)}${x.alias ? ` (${x.alias})` : ''}`; }).join(' | ')} | ${cell(desc(t))} | ${t.status === 'beta' ? 'Beta' : ''} |`),
  ].join('\n');

  // ---------------------------------------------------------------- sections (body only; the caller adds the heading)
  const S = {};
  S.load = (L) => `\`\`\`html
<!doctype html>
<html lang="en" dir="ltr" data-theme="light" data-brand="default" data-density="comfortable">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page title</title>
  <link rel="stylesheet" href="_core/atlas.css">
  <link rel="stylesheet" href="_custom/custom.css">
  <script src="_core/atlas.js"></script> <!-- in head, no defer: applies saved theme, density and language before first paint -->
</head>
<body>
  <a class="atlas-skip-link" href="#main">Skip to main content</a>
  <main id="main" tabindex="-1"> ... exactly one h1 ... </main>
</body>
</html>
\`\`\`

Set the modes on \`<html>\`; any container can override theme or density for its own subtree (see Architecture). Keep \`data-theme\` and \`data-brand\` on the same element.

### JavaScript API

\`_core/atlas.js\` sets \`window.Atlas\`:

| Name | Use | What it does |
|---|---|---|
${G.api.map((x) => `| \`${x.name}\` | \`${cell(x.use)}\` | ${cell(x.text.replace('X.Y.Z', version))} |`).join('\n')}

Events are \`atlas:<name>\` on the component root or \`document\` (open, close, select, change, dismiss, sort, page, toggle, copy, save, saved, invalid, prefschange). CSS works without JavaScript for native elements; enhanced widgets need the script.

### Groups

Every specification belongs to one group, and has one type. The JavaScript for newer components lives in the \`Atlas.extended\` namespace whatever their group.

| Group | Id | Components | Foundations | Templates |
|---|---|---|---|---|
${D.groups.map(([g, l]) => { const n = (k) => specs.filter((x) => x.group === g && x.type === k).length; return `| ${l} | \`${g}\` | ${n('component')} | ${n('foundation')} | ${n('template')} |`; }).join('\n')}
| **All** | | **${c.component}** | **${c.foundation}** | **${c.template}** |

### The folder

| Path | What it is | An app needs it |
|---|---|---|
${G.folder.map((f) => `| ${f.path.split(', ').map((x) => `\`${x}\``).join(', ')} | ${cell(f.what)} | ${f.app ? 'Yes' : 'No'} |`).join('\n')}
`;

  S.architecture = (L) => {
    const A = G.architecture;
    const n = (k) => (k ? c[k] : '');
    const nodes = A.layers.map((l, i) => `  L${i}["${mer(l.name)}${l.count ? `<br/>${n(l.count)}` : ''}<br/>${mer(l.source)}"]`).join('\n');
    return `\`\`\`mermaid
flowchart LR
${nodes}
  ${A.layers.map((_, i) => `L${i}`).join(' --> ')}
  M(["Modes: theme, density, language, motion"]) -.-> L1
  B(["Brands: _custom/brands.json"]) -.-> L0
\`\`\`

| Layer | Lives in | How many | What it is | Rule |
|---|---|---|---|---|
${A.layers.map((l) => `| ${l.name} | ${l.source.split(' and ').map((x) => (x.includes('/') ? `\`${x}\`` : x)).join(' and ')} | ${n(l.count)} | ${cell(l.what)} | ${cell(l.rule)} |`).join('\n')}

One value, followed through every layer:

| Layer | Code | What happens |
|---|---|---|
${A.trace.map((t) => `| ${t.layer} | \`${cell(t.code)}\` | ${cell(t.note)} |`).join('\n')}

Modes change semantic tokens only, so components never need to know about them:

| Mode | Set with | Default | Changes |
|---|---|---|---|
${A.modes.map((m) => `| ${m.name} | ${cell(m.how)} | ${cell(m.default)} | ${cell(m.changes)} |`).join('\n')}

### The build

${A.build.intro}

\`\`\`mermaid
flowchart LR
  subgraph edit["You edit"]
${A.build.edit.map((x, i) => `    E${i}["${mer(x)}"]`).join('\n')}
  end
  X[["node _core/build.mjs"]]
  subgraph out["It writes"]
${A.build.writes.map((x, i) => `    W${i}["${mer(x)}"]`).join('\n')}
  end
${A.build.edit.map((_, i) => `  E${i} --> X`).join('\n')}
${A.build.writes.map((_, i) => `  X --> W${i}`).join('\n')}
\`\`\`

It fails with a clear message unless:

${A.build.checks.map((x) => `- ${x}`).join('\n')}

${A.build.versions}`;
  };

  S.rules = () => `${G.rules.map((r) => `- ${r}`).join('\n')}
- Browser floor: ${Object.entries(G.browsers.floors).map(([k, v]) => `${k} ${v}`).join(', ')}.

### CSS browser support policy

${G.browsers.policy}

| Tier | Rule | Examples |
|---|---|---|
${G.browsers.tiers.map((t) => `| ${t.tier} | ${cell(t.rule)} | ${cell(t.examples)} |`).join('\n')}

${G.browsers.notes.map((x) => `- ${x}`).join('\n')}`;

  S.overview = (L) => `### What Atlas is

A banking design system for India, the UAE and Saudi Arabia: one stylesheet, one script and one data file. ${c.total} specifications (${c.component} components, ${c.foundation} foundations, ${c.template} templates), ${c.primitiveTokens} primitive and ${c.semanticTokens} semantic tokens, checked by the build and proven in Chromium, Firefox and WebKit.

- **Three markets.** India, the UAE and Saudi Arabia, with currency rules, identity formats and right-to-left Arabic.
- **Tokens, one value each.** ${c.primitiveTokens} primitive and ${c.semanticTokens} semantic tokens across light, dark, density and motion.
- **Readable by AI agents.** \`llms.txt\`, \`llms-full.txt\` and a versioned pack with the rules, tokens and markup in one file.
- **The canvas.** Build a page from Atlas blocks on a device frame and export clean markup, with a local LLM if you want one.
- **Proven in three engines.** Chromium, Firefox and WebKit: every route smoke-tested, seven widths checked for overflow and touch targets.
- **Free and self-contained.** No framework, no build step, no dependency.

### Get started

1. **Load the assets.** Copy \`_core\` and \`_custom\`, then link the stylesheet, overrides and script in the head.
2. **Compose with Atlas.** Open the Canvas or a template, then copy only Atlas classes and \`data-*\` variants.

See every component live in [index.html](${L.index}) (double-click it).`;
  S.start = (L) => `### Your first page in 30 minutes

${G.start.map((s, i) => `${i + 1}. **${s.title}.** ${s.text}`).join('\n')}

See every component live in [index.html](${L.index}) (double-click it).

### Load Atlas

${S.load(L)}`;
  S.choosing = (L) => `${G.decisions.map((t) => {
    const steps = t.steps;
    const flow = ['flowchart TD'];
    steps.forEach((s, i) => {
      if (s.q) {
        flow.push(`  q${i}{"${mer(s.q)}"} -- Yes --> a${i}["${mer(s.a)}"]`);
        if (i + 1 < steps.length) flow.push(`  q${i} -- No --> ${steps[i + 1].q ? `q${i + 1}` : `a${i + 1}["${mer(steps[i + 1].a)}"]`}`);
      }
    });
    return `### ${t.title}

\`\`\`mermaid
${flow.join('\n')}
\`\`\`

| If | Use | Markup |
|---|---|---|
${steps.map((s) => `| ${cell(s.q || 'Otherwise')} | [${cell(s.a)}](${L.index}#c/${s.spec}) | \`${cell(s.code)}\` |`).join('\n')}`;
  }).join('\n\n')}`;

  S.banking = (L) => `${G.banking.intro}

| Building block | Use it for | Spec |
|---|---|---|
${G.banking.blocks.map((b) => `| ${b.spec ? `[${cell(b.name)}](${L.index}#c/${b.spec})` : cell(b.name)} | ${cell(b.when)} | ${b.spec ? `\`${b.spec}\`` : 'data and a helper, not a component'} |`).join('\n')}

${G.banking.notes.map((x) => `- ${x}`).join('\n')}`;

  S.dodont = (L) => G.codeDoDont.map((p) => `### ${p.title}

${p.why} See [${p.spec}](${L.index}#c/${p.spec}).

Do:

\`\`\`${p.lang}
${p.do}
\`\`\`

Don't:

\`\`\`${p.lang}
${p.dont}
\`\`\``).join('\n\n');

  S.authentication = () => {
    const A = G.authentication;
    const links = (s) => [s.carries, ...(s.with || [])].map((n) => `\`${n}\``).join(', ');
    return `${A.intro}

${A.steps.map((s) => `### ${s.title}

${s.what}

- **Carried by:** ${links(s)}
- **What the server must do:** ${s.server}
- **Why:** ${s.why}`).join('\n\n')}

### Rules

${A.rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}

### Never

${A.avoid.map((r) => `- ${r}`).join('\n')}`;
  };

  S.accessibility = (L) => {
    const fmt = (r) => `${r.toFixed(2)}:1`;
    const pairs = new Map();
    for (const r of contrastRows) { const k = `${r.fg}|${r.bg}`; if (!pairs.has(k)) pairs.set(k, { ...r }); pairs.get(k)[r.mode] = r.ratio; }
    const wcag = new Map();
    for (const s of specs) for (const w of (s.a11y && s.a11y.wcag) || []) { if (!wcag.has(w)) wcag.set(w, []); wcag.get(w).push(s.name); }
    const crit = [...wcag.keys()].sort((a, b) => a.split('.').map(Number).reduce((x, y, i) => x || y - b.split('.').map(Number)[i], 0) || 0);
    const kb = specs.filter((s) => s.keyboard && s.keyboard.length);
    return `${G.accessibility.map((a) => `- **${a.title}.** ${a.text}`).join('\n')}

### Contrast, measured by the build

| Foreground | Background | Light | Dark | Needs |
|---|---|---|---|---|
${[...pairs.values()].map((p) => `| \`${varOf(p.fg)}\` | \`${varOf(p.bg)}\` | ${p.light ? fmt(p.light) : ''} | ${p.dark ? fmt(p.dark) : ''} | ${p.min}:1 |`).join('\n')}

### WCAG 2.2 success criteria by component

| Criterion | Components |
|---|---|
${crit.map((w) => `| ${w} | ${wcag.get(w).length > 12 ? `${wcag.get(w).length} components` : wcag.get(w).join(', ')} |`).join('\n')}

### Keyboard

| Component | Keys |
|---|---|
${kb.map((s) => `| [${s.name}](${L.index}#c/${s.name}) | ${cell(s.keyboard.map((k) => `${k.keys}: ${k.action}`).join('; '))} |`).join('\n')}`;
  };

  S.brand = () => {
    const B = G.brand;
    return `**Brand palettes.** ${B.palette}

**Writing.**
${B.writing.map((w) => `- ${w}`).join('\n')}

**Iconography.** ${B.iconography} Status never relies on colour alone: pair it with a word or an icon.

**Logo.** ${B.logo}

**Brands.** ${B.brands} Brands now: ${D.brands.join(', ')}.

\`\`\`json
"acme": {
  "$description": "Acme: teal actions, default navy structure.",
  "color": { "brand": { "50": { "$value": "#e6f4f1" }, "...": {}, "950": { "$value": "#06202b" } } }
}
\`\`\``;
  };

  const semColor = tokens.filter((t) => t.type === 'color' && t.layer === 'semantic');
  const primColor = tokens.filter((t) => t.type === 'color' && t.layer === 'primitive');
  S.scales = () => {
    const fam = (t) => t.cssVar.replace(/^--atlas-color-/, '').replace(/-\d+$/, '');
    const scales = [...new Set(primColor.map(fam))];
    const row = (s) => { const steps = primColor.filter((t) => fam(t) === s); return `| \`--atlas-color-${s}${steps.length > 1 || /-\d+$/.test(steps[0].cssVar) ? '-*' : ''}\` | ${steps.map((t) => `${t.cssVar.split('-').pop()} \`${resolve(t, null)}\`${t.status === 'beta' ? ' **Beta**' : ''}`).join(', ')} | ${cell(D.scaleDesc[s] || '')} |`; };
    const table = (list) => `| Scale | Steps | About |\n|---|---|---|\n${list.map(row).join('\n')}`;
    const pal = D.colorPalettes || {};
    const first = scales.findIndex((x) => pal[x]);
    const head = first < 0 ? [] : scales.slice(0, first).filter((x) => !pal[x]);
    const tail = first < 0 ? [] : scales.slice(first).filter((x) => !pal[x]);
    const out = [];
    if (head.length) out.push(table(head));
    for (const pn of [...new Set(Object.values(pal))]) out.push(`### ${pn}\n\n${table(scales.filter((x) => pal[x] === pn))}`);
    if (tail.length) out.push(table(tail));
    return out.join('\n\n');
  };
  S.colors = () => {
    const groups = [...new Set(semColor.map((t) => t.cssVar.split('-')[4]))];
    return `Light and dark values are shown with the primitive each one points at in brackets. Chart and code colours have fixed values. Rows marked Beta in the Status column are documented roles not yet inherited by a component. The build checks every text and UI pair in light and dark (see Accessibility).

${groups.map((g) => `### ${COLOR_TITLE[g] || g}\n\n${modeTable(semColor.filter((t) => t.cssVar.split('-')[4] === g), ['theme:light', 'theme:dark'], ['Light', 'Dark'])}`).join('\n\n')}`;
  };
  S.type = () => {
    const styleRows = (D.typeStyles || []).map((g) => {
      const v = (name) => { const t = byVar.get(name); return t ? resolve(t, null) : ''; };
      const fam = g.family.includes('mono') ? 'mono' : 'sans';
      return `| ${g.roles.join(', ')} | \`${g.size}\` (${v(g.size)}) | \`${g.leading}\` (${v(g.leading)}) | \`${g.tracking}\` (${v(g.tracking)}) | ${fam} |`;
    }).join('\n');
    return `The fonts are self-hosted in \`_core/assets/fonts/\` under the SIL Open Font License 1.1.

### Type styles

Class \`atlas-type-<style>\` in markup composes the value tokens below. Tokens are named by value only: \`--atlas-font-size-<px>\` (font size; suffix is px, the value is rem), \`--atlas-leading-<px>\` (line height), \`--atlas-tracking-<em>\` (letter spacing in em, \`neg-0-01\` for negative), \`--atlas-font-weight-400\` and \`--atlas-font-family-sans|mono\`. Weight is always 400. One \`h1\` per page; \`h4\` for card titles, \`h5\` for groups inside a card. Styles that share size, leading, tracking and family share one row.

| Style | Size | Leading | Tracking | Family |
|---|---|---|---|---|
${styleRows}

\`--atlas-font-size-fluid-32-40\` is fluid: 32px up to a 500px-wide viewport, growing to 40px from 1000px. Every other size is fixed.

### Families

${simpleTable(pick(/^--atlas-font-family-/), false)}

### Type primitives

${simpleTable(pick(/^--atlas-(font-size|font-weight|leading|tracking)-/), false)}`;
  };
  S.space = () => simpleTable(pick(/^--atlas-space-/), false);
  S.density = () => `In your own CSS use \`--atlas-density-space-*\` for padding, margin and gap, so your screens follow density too. Components never use \`--atlas-space-*\` for those; they use \`--atlas-density-space-*\`, the same steps multiplied by \`--atlas-density-scale\`.

| | Compact | Comfortable | Spacious |
|---|---|---|---|
| \`data-density\` | \`compact\` | \`comfortable\` (default) | \`spacious\` |
| Scale | 0.75 | 1 | 1.25 |
| Medium control height | ${['compact', null, 'spacious'].map((m) => { const t = byVar.get('--atlas-density-control-height-md'); const v = t ? resolve(t, m) : ''; return /rem$/.test(v) ? `${parseFloat(v) * 16}px` : v; }).join(' | ')} |
| Suits | Tables and back-office screens | Most screens | Touch-first or occasional-use flows |

${modeTable(pick(/^--atlas-density-(?!space-)/), ['density:compact', 'density:comfortable', 'density:spacious'], ['Compact', 'Comfortable', 'Spacious'])}

Density spacing steps (\`--atlas-density-space-*\`):

${simpleTable(pick(/^--atlas-density-space-/), true)}`;
  S.radius = () => simpleTable(pick(/^--atlas-radius-/));
  S.borders = () => simpleTable([...pick(/^--atlas-border-width-/), ...pick(/^--atlas-focus-/)]);
  S.elevation = () => modeTable(tokens.filter((t) => t.type === 'shadow'), ['theme:light', 'theme:dark'], ['Light', 'Dark']);
  S.layers = () => simpleTable(pick(/^--atlas-z-/));
  S.motion = () => `${modeTable(pick(/^--atlas-motion-/), ['motion:full', 'motion:reduced'], ['Full', 'Reduced'])}

### Easing primitives

${simpleTable(pick(/^--atlas-easing-/), false)}`;
  const layoutSizeRe = /^--atlas-size-(480|640|768|1024|1280|1536|68ch)$/;
  S.layout = () => simpleTable([...pick(/^--atlas-layout-/), ...pick(layoutSizeRe)], false);
  S.other = () => simpleTable([...pick(/^--atlas-size-/).filter((t) => !layoutSizeRe.test(t.cssVar)), ...pick(/^--atlas-opacity-/)]);
  S.utilities = () => `| Class | Attributes | What it does |
|---|---|---|
${G.utilities.map((u) => `| \`${cell(u.classes)}\` | ${cell(u.attributes)} | ${cell(u.what)} |`).join('\n')}

${G.utilitiesNote}`;
  S.canvas = (L) => [
    "The Canvas page (`#canvas`) builds a page from Atlas blocks on a device frame and exports clean markup.",
    "",
    "- Palette: click a block to add it (inside the selected container, or at the end of the page), or drag it onto the stage. The sticky search box filters by name across grouped cards.",
    "- Containers (Stack, Cluster, Grid, Box, Card, Section) take children: drag over one and the drop line shows where the block lands; drag between blocks to reorder, or onto the empty stage for the top level.",
    "- Outline: click a row to select that block, or drag the row to move it; the tree is a bounded scroll list for long pages. Inspector: Gap, Columns, Padding, Surface, Justify, Align and Variant where the block type uses them, plus Move up, Move down, Duplicate and Delete. Delete removes the selection, Escape clears it.",
    "- Stage: zoom with the minus and plus controls, the percentage to reset to 100%, Fit width, Ctrl/Cmd +/- and Ctrl/Cmd 0; dragging still lands on the right block at any zoom. Grid lines overlays 12, 8 or 4 columns and never enters the export.",
    "- Layout: three independently scrolling columns on wide desktops; below 1200px the Blocks and Inspector buttons open a second column; on phones they open as bottom sheets and the stage scales to fit the width.",
    "- Load template seeds any of the ${nType('template')} templates' examples, English or Arabic, as editable blocks; Clear resets to one empty Stack; Undo or Ctrl/Cmd Z restores the last change.",
    "- Code opens a drawer with the full page using the pack's skeleton (doctype, html with lang, dir, data-theme, data-brand and data-density, then atlas.css, custom.css and atlas.js) and checks every atlas class against the stylesheet.",
    "- Generate with AI (in the toolbar) opens a prompt panel for a local LLM (Ollama or any OpenAI-compatible server on this computer). Connect, pick a model and describe a section; the reply is checked against the stylesheet class set and added as editable blocks, and nothing is sent off the machine. See [Bring your own LLM](" + L.index + "#byollm).",
  ].join("\n");
  S.byollm = (L) => `The Canvas can generate a page section from a plain-English prompt using an LLM that runs on your own computer. No account, no API key and no cloud: the prompt goes to the local address you set and nowhere else.

### Quick start with Ollama

1. Install Ollama from [ollama.com/download](https://ollama.com/download) (macOS, Windows or Linux) or run its install script. On macOS the app starts the server on port 11434.
2. Pull a small model: \`ollama pull qwen2.5-coder:3b\` (about 1.9 GB) or \`ollama pull llama3.2:3b\` (about 2.0 GB).
3. If the server is not already running, start it with \`ollama serve\`.
4. Open the [Canvas](${L.index}#canvas), click **Generate with AI**, click **Find models**, pick the model, describe what to build (for example "a sign-in card with email, password and a Sign in button") and click **Generate**.

The answer is added to the page as editable blocks at the end of the page, or inside the layout block you selected. Undo (Ctrl or Cmd Z) brings the previous page back. With no LLM installed, the panel says how to install one: install Ollama, pull a model, then start \`ollama serve\`.

### The endpoint

| Address | What it talks to |
|---|---|
| \`http://localhost:11434\` (default) | Ollama's native API: models from \`/api/tags\`, chat from \`/api/chat\`; \`/v1/chat/completions\` answers too. |
| \`http://localhost:1234/v1\` | Any OpenAI-compatible local server, such as LM Studio: models from \`/v1/models\`, chat from \`/v1/chat/completions\`. |
| \`http://localhost:8080/v1\` | A local llama.cpp server, vLLM or another OpenAI-compatible runner. |

The endpoint and chosen model are kept in this browser's localStorage (\`atlas-canvas-ai\`), so the panel reconnects next time. Only addresses on this computer (\`localhost\`, \`127.0.0.1\`, \`::1\`) are accepted: a remote address is refused before any request is made. If a browser blocks the local request, start Ollama with \`OLLAMA_ORIGINS=*\` so the page's origin is allowed.

### Privacy and offline use

- The prompt, the Atlas rules, the class list and the component summaries are sent only to the local address above. Nothing is sent to Atlas, to any cloud service or anywhere else.
- The panel is offline-first: it uses no CDN and no server of its own, so it works when \`index.html\` is opened straight from the folder or the kit.
- The prompt reaches the model exactly as you typed it; do not paste passwords, keys or customer data into it.

### The system prompt

Every Generate request sends a strict system prompt built from the design system itself:

- the Atlas rules, the same list as the Rules page and the import pack;
- every \`atlas-*\` class that exists in the stylesheet, so the model can only choose real names;
- a one-line summary of every component: what it is, its variants and its sizes;
- the three asset links in the page skeleton, in order: \`_core/atlas.css\`, \`_custom/custom.css\`, \`_core/atlas.js\`.

\`\`\`text
You write HTML for Atlas Design, a CSS-first design system. Return only an HTML fragment...
<link rel="stylesheet" href="_core/atlas.css">
<link rel="stylesheet" href="_custom/custom.css">
<script src="_core/atlas.js"></script>
Hard rule: every generated component inherits only from Atlas Design...
\`\`\`

### Sanitising the answer

The reply is cleaned before anything reaches the canvas, so a generated component inherits only from Atlas Design:

- \`<script>\`, \`<style>\`, \`<link>\`, \`<meta>\`, \`<iframe>\`, \`<object>\`, \`<embed>\`, \`<noscript>\` and \`<template>\` are stripped;
- inline \`style\` attributes and \`on*\` event handlers are removed, and remote \`http(s)\` image sources are dropped so the page stays offline;
- any class that is not \`atlas-*\`, or that is an \`atlas-*\` name absent from the stylesheet class set, is rejected and removed;
- only Atlas markup is left; the status line reports how many blocks were added and what was removed.

### Model suggestions

| Model | Download | Notes |
|---|---|---|
| \`qwen2.5-coder:3b\` | about 1.9 GB | Trained on code, a good default for HTML that follows the class list; fits an 8 GB machine. |
| \`llama3.2:3b\` | about 2.0 GB | General purpose and quick, good for short sections. |
| \`qwen2.5-coder:1.5b\` | about 1 GB | Smallest useful download; weaker at layout. |
| \`llama3.2:1b\` | about 1.3 GB | Fastest on a slow CPU; simplest pages only. |

The model needs room for the system prompt; the panel asks Ollama for a 16,384-token context. A CPU-only machine can take a few minutes; a GPU is much faster. Any OpenAI-compatible local server works too.
`;

  S.html = () => {
    const H = G.html || { intro: '', groups: [] };
    return `${H.intro}

${H.groups.map((g) => `### ${g.title}

| Element | Atlas coverage | Spec | Notes |
|---|---|---|---|
${g.rows.map((r) => `| ${String(r.elements).split(', ').map((e) => `\`${e}\``).join(' ')} | ${cell(r.coverage)} | ${(r.specs || []).map((s) => `\`${s}\``).join(', ') || 'None'} | ${cell(r.note || '')} |`).join('\n')}`).join('\n\n')}`;
  };

  S.heuristic = () => {
    const H = G.heuristics || { intro: '', heuristics: [], visual: [], proof: '' };
    const all = [...H.heuristics.flatMap((h) => h.findings || []), ...(H.visual || [])];
    const count = (st) => all.filter((f) => f.status === st).length;
    const head = '| Id | Where | Finding | Severity | Status | Fix or reason |\n|---|---|---|---|---|---|';
    const rows = (list) => (list || []).map((f) => `| \`${f.id}\` | ${cell(f.where)} | ${cell(f.finding)} | ${f.severity} | ${f.status} | ${cell(f.fix)} |`).join('\n');
    return `${H.intro}

**${all.length} findings: ${count('Fixed')} fixed, ${count('Left')} left open, ${count('Verified')} verified with no change.** Severity runs 0 (none) to 4 (catastrophic).

${H.heuristics.map((h) => `### ${h.n}. ${h.name}

${h.verdict}

${(h.findings || []).length ? `${head}\n${rows(h.findings)}` : 'No findings.'}`).join('\n\n')}

### Visual design review

${head}
${rows(H.visual)}

### Proof

${H.proof}`;
  };

  S.ai = () => {
    const A = G.ai || {};
    const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows].join('\n');
    return `${A.intro}

### Generating components with a local LLM

The Canvas can ask a model on your own computer to build a section from a plain-English prompt. **Generate with AI** sends the rules on this page, the full class list and a summary of every component to a local Ollama or OpenAI-compatible model, then cleans the reply so generated components inherit only from Atlas Design: style, link and script tags are stripped, and non-Atlas or invented classes are rejected against the stylesheet class set. Setup, endpoint, privacy and model suggestions are in [Bring your own LLM](llm.md).

### Principles

${(A.principles || []).map((p, i) => `${i + 1}. **${p.title}.** ${p.text}`).join('\n')}

### Structured data

${table(['Type', 'Use it on', 'What an agent reads'], (A.structuredData || []).map((r) => `| ${cell(r.type)} | ${cell(r.when)} | ${cell(r.fields)} |`))}

### The data contract

${table(['What', 'Markup', 'What a machine reads'], (A.contract || []).map((r) => `| ${cell(r.what)} | \`${cell(r.markup)}\` | ${cell(r.reads)} |`))}

### ${A.priceCard ? A.priceCard.title : 'Do and don\u2019t'}

${A.priceCard ? A.priceCard.why : ''}

Do:

\`\`\`html
${A.priceCard ? A.priceCard.do : ''}
\`\`\`

Don\u2019t:

\`\`\`html
${A.priceCard ? A.priceCard.dont : ''}
\`\`\`

### Example JSON-LD for a price page

\`\`\`json
${A.jsonLd || ''}
\`\`\`

### llms.txt for your own product site

${A.llms || ''}

\`\`\`text
${A.llmsExample || ''}
\`\`\`

### Checklist

${(A.checklist || []).map((c) => `- ${c}`).join('\n')}

### Rules

${(A.rules || []).map((r, i) => `${i + 1}. ${r}`).join('\n')}
`;
  };


  S.components = (L) => {
    const list = (a) => (a && a.length ? a.map((x) => `\`${cell(x)}\``).join(', ') : '');
    const block = (s) => {
      const R = [`#### ${s.name}`, '', `${s.description} [See it live](${L.index}#c/${s.name}).`, ''];
      if (s.ai?.whenToUse) R.push(`- **Use for:** ${s.ai.whenToUse}`);
      if (s.ai?.whenNotToUse) R.push(`- **Not for:** ${s.ai.whenNotToUse}`);
      // A template owns no CSS section: it is composed of the specs in `uses`, which the build checks.
      const cssWhere = s.cssSection ? `\`${s.cssSection}\`` : 'none: composed from the specs it uses';
      R.push(`- **Type:** ${s.type}. **CSS section:** ${cssWhere}. **JS enhancer:** ${s.jsEnhancer ? `\`${s.jsEnhancer}\`` : 'none (CSS-only or native)'}. **Native base:** ${s.native}. **Status:** ${s.status}.`);
      if (s.uses?.length) R.push(`- **Uses:** ${s.uses.map((u) => `\`${u}\``).join(', ')}`);
      const parts = (s.anatomy || []).map((a) => `\`${a.selector}\`${a.required ? '' : ' (optional)'}`);
      if (parts.length) R.push(`- **Anatomy:** ${parts.join(', ')}`);
      if (s.variants) R.push(`- **Variants:** ${Object.entries(s.variants).map(([k, v]) => `\`${k}\` ${v.join(' / ')}`).join('; ')}`);
      if (s.states?.length) R.push(`- **States:** ${s.states.map((x) => `${x.name} (\`${cell(x.how)}\`)`).join(', ')}`);
      if (s.keyboard?.length) R.push(`- **Keyboard:** ${s.keyboard.map((k) => `${k.keys}: ${k.action}`).join('; ')}`);
      if (s.a11y?.pattern || s.a11y?.roles?.length) R.push(`- **Accessibility:** ${[s.a11y.pattern, s.a11y.roles?.length ? `roles ${s.a11y.roles.join(', ')}` : '', s.a11y.minTarget ? `min target ${s.a11y.minTarget}` : ''].filter(Boolean).join('; ')}${s.a11y.notes?.length ? `. ${s.a11y.notes.join(' ')}` : ''}`);
      if (s.events?.length) R.push(`- **Events:** ${s.events.map((e) => `\`${e.name}\``).join(', ')}`);
      if (s.api) { const a = Object.entries(s.api).filter(([, v]) => v && v.length).map(([k, v]) => `${k} ${list(v)}`); if (a.length) R.push(`- **API:** ${a.join('; ')}`); }
      if (s.doDont?.do?.length) R.push(`- **Do:** ${s.doDont.do.join('; ')}`);
      if (s.doDont?.dont?.length) R.push(`- **Don't:** ${s.doDont.dont.join('; ')}`);
      if (s.ai?.usageHints?.length) R.push(`- **Notes:** ${s.ai.usageHints.map((x) => x.replace(/[.:]?\s*$/, '.')).join(' ')}`);
      if (s.related?.length) R.push(`- **Related:** ${s.related.join(', ')}`);
      // A template's second example is its right-to-left proof, so every template example is carried here.
      // A component keeps to its canonical example; the rest are live in index.html.
      const exs = s.type === 'template' ? s.examples || [] : (s.examples || []).slice(0, 1);
      for (const ex of exs) R.push('', `${ex.title}:`, '', '```html', ex.html.trim(), '```');
      return R.join('\n');
    };
    const ofType = (g, k) => specs.filter((s) => s.group === g && s.type === k);
    return `Copy the markup, then change only text, values and ids. Every entry in \`_core/atlas.data.js\` has further examples, and \`index.html\` shows them live.

Each specification has a **type**: \`component\` (a reusable UI element, ${nType('component')}), \`foundation\` (styles for native HTML or layout primitives, ${nType('foundation')}: \`text\` and \`layout\`), or \`template\` (a whole screen composed of the other two, ${nType('template')}). A component names its **CSS section** in \`_core/atlas.css\` and its **JS enhancer** in \`_core/atlas.js\`. Every component has its own section, named after it (${c.cssSections} sections); the ${c.foundation} foundations live in the Base and Layout primitives sections, so ${c.cssSections} + ${c.foundation} = ${c.component}. Only interactive entries have a JavaScript enhancer: ${c.jsEnhancers} of ${c.component}. The rest are CSS-only or native HTML by design. A template owns no section of its own; it declares \`uses\`, the specs it is built from, and the build checks every name.

${Object.keys(GROUPS).filter((g) => specs.some((s) => s.group === g && s.type === 'component')).map((g) => { const l = ofType(g, 'component'); return `### ${GROUPS[g]} (${l.length})\n\n${l.map(block).join('\n\n')}`; }).join('\n\n')}

### Templates (${nType('template')})

Screens, not elements: each one is components arranged with the layout primitives and semantic tokens, and its \`uses\` list is checked by the build against the specs it names.

${specs.filter((s) => s.type === 'template').map(block).join('\n\n')}`;
  };

  S.templates = (L) => {
    const T = G.templates;
    const list = specs.filter((s) => s.type === 'template');
    return `${T.intro}

${T.atoms}

### A template, a component and a page

| Kind | What it is | Who owns it | Example |
|---|---|---|---|
${T.difference.map((d) => `| ${d.kind} | ${cell(d.what)} | ${cell(d.who)} | ${cell(d.example)} |`).join('\n')}

### Rules

${T.rules.map((r, i) => `${i + 1}. ${r}`).join('\n')}

### Notes

${T.notes.map((n) => `- ${n}`).join('\n')}

### The templates in this release (${list.length})

| Template | Components it composes | Examples | Since |
|---|---|---|---|
${list.map((s) => `| [${s.name}](${L.index}#c/${s.name}) | ${s.uses.map((u) => `\`${u}\``).join(', ')} | ${s.examples.length} | ${s.since} |`).join('\n')}
`;
  };

  // ---------------------------------------------------------------- assemble
  const GEN = `<!-- Generated by node _core/build.mjs from _core/primitives.json, _core/semantics.json, _core/atlas.data.js and _custom/brands.json. Edit those, not this file. -->`;
  const tidy = (t) => t.replace(/\n{3,}/g, '\n\n').replace(/\s*$/, '\n');
  const out = {};

  // Sections follow the pages of index.html (atlas.data.js guides.pages), so the browser and the documents share one structure.
  const page = (id) => [...G.pages.guides, ...G.pages.foundations].find((x) => x.id === id);
  // A page with examples that also has its own token (or class) table, which every foundation page does.
  const pageTokens = (id) => ((G.pages.foundations || []).some((x) => x.id === id) ? `\n\n### ${id === 'utilities' ? 'Classes' : 'Tokens'}\n\n` : '');
  const pageEx = (id) => ((page(id).examples || []).length ? `### Examples\n\nEach one is live on the ${page(id).title} page of \`index.html\`.\n\n${page(id).examples.map((e) => `${e.title}:\n\n\`\`\`html\n${e.html.trim()}\n\`\`\``).join('\n\n')}${pageTokens(id)}` : '');
  const sec = (id) => [page(id).title, (L) => `${page(id).lead}\n\n${pageEx(id)}${S[id](L)}`];
  const comps = [`Components and foundations (${c.total})`, S.components];
  // one file for AI tools
  const L1 = { index: '../index.html' };
  const full = [...G.pages.guides.map((x) => sec(x.id)), ...G.pages.foundations.map((x) => sec(x.id)), comps];

  // one compact file any design tool or AI model can take whole: rules, tokens, every component's markup
  const pack = () => {
    const line = (x) => String(x ?? '').replace(/\s*\n\s*/g, ' ').trim();
    const tok = { semantic: {}, primitives: {}, beta: [] };
    for (const t of tokens) {
      if (t.status === 'beta') tok.beta.push(t.cssVar);
      const target = t.layer === 'semantic' ? tok.semantic : tok.primitives;
      const base = resolve(t, null);
      const rest = {};
      for (const m of ['dark', 'compact', 'spacious', 'reduced']) { const v = resolve(t, m); if (v !== base) rest[m] = v; }
      target[t.cssVar] = Object.keys(rest).length ? [base, rest] : base;
    }
    const comp = (sp) => {
      const o = [`### ${sp.name}${sp.type === 'foundation' ? ' (foundation)' : sp.type === 'template' ? ' (template)' : ''}`, line(sp.description)];
      if (sp.uses && sp.uses.length) o.push(`Uses: ${sp.uses.join(', ')}`);
      const v = Object.entries(sp.variants || {}).map(([k, a]) => `\`${k}\`: ${a.join(' ')}`);
      if (v.length) o.push(`Variants: ${v.join(' · ')}`);
      if ((sp.sizes || []).length) o.push(`Sizes: ${sp.sizes.join(', ')}`);
      if (sp.ai && sp.ai.whenToUse) o.push(`Use for: ${line(sp.ai.whenToUse)}`);
      if (sp.ai && sp.ai.whenNotToUse) o.push(`Not for: ${line(sp.ai.whenNotToUse)}`);
      // A template ships its left-to-right and right-to-left examples both: the Arabic one is part of the spec.
      const exs = sp.type === 'template' ? sp.examples || [] : (sp.examples || []).slice(0, 1);
      for (const ex of exs) o.push('```html', ex.html, '```');
      if (sp.keyboard && sp.keyboard.length) o.push(`Keyboard: ${sp.keyboard.map((k) => `${k.keys}: ${line(k.action)}`).join('; ')}`);
      if (sp.states && sp.states.length) o.push(`States: ${sp.states.map((x) => `${x.name} (${line(x.how)})`).join('; ')}`);
      o.push(sp.js && sp.js !== 'none' ? `JavaScript: ${sp.js}` : 'JavaScript: none needed');
      return o.join('\n');
    };
    const groups = D.groups.filter(([gid]) => specs.some((x) => x.group === gid && x.type === 'component')).map(([gid, label]) => {
      const list = specs.filter((x) => x.group === gid && x.type === 'component');
      return `## ${label} (${list.length})\n\n${list.map(comp).join('\n\n')}`;
    }).join('\n\n');
    const foundations = specs.filter((x) => x.type === 'foundation');
    const templates = specs.filter((x) => x.type === 'template');
    const page = [
      '<!doctype html>',
      `<html lang="en" dir="ltr" data-theme="light" data-brand="default" data-density="comfortable">`,
      '<head>',
      '  <meta charset="utf-8">',
      '  <meta name="viewport" content="width=device-width, initial-scale=1">',
      '  <title>Page title</title>',
      '  <link rel="stylesheet" href="_core/atlas.css">',
      '  <link rel="stylesheet" href="_custom/custom.css">',
      '  <script src="_core/atlas.js"></script>',
      '</head>',
      '<body>',
      '  <a class="atlas-skip-link" href="#main">Skip to main content</a>',
      '  <header> ... </header>',
      '  <main id="main" tabindex="-1">',
      '    <h1>Page title</h1>',
      '  </main>',
      '  <footer> ... </footer>',
      '</body>',
      '</html>',
    ].join('\n');
    const rules = [
      '1. Load the system, never restate it. Every page links the three assets in this order in <head>: `_core/atlas.css`, `_custom/custom.css`, then `_core/atlas.js` without defer. Never copy, inline, minify or re-declare the stylesheet, and never define a --atlas-* variable yourself. A screen that carries its own :root block or its own component CSS is rejected even if it looks right.',
      '2. Atlas only: no Tailwind, Bootstrap, React, Material, or any other CSS framework or UI library. Do not load one from a CDN or use its classes. Atlas is the only styling layer.',
      '3. Only names in this file. Every atlas-* class, data-* attribute, attribute value and --atlas-* token you write must appear in this file. The Class index at the end lists every class that exists. Never invent a class or token name; if the thing you need has no entry, say so in one line and compose from the layout primitives. Names that do not exist include atlas-input, atlas-hero, atlas-section and atlas-page-head: the real ones are atlas-text-field, atlas-page-header and the layout primitives.',
      '4. Copy the canonical Atlas markup from this file exactly. Change text, values, ids and href only. Keep every wrapper, role, aria-* attribute and class. Drop a style that sizes a preview in an example; never add your own inline style.',
      '5. Variants are data-* attributes with the exact values listed. State is ARIA or native: aria-expanded, aria-current, aria-busy, aria-disabled, disabled. No other variant values.',
      '6. Custom CSS goes in _custom/custom.css only, uses semantic tokens only, never a hex value, never !important, and never restyles a component class.',
      '7. Every page: doctype, lang and dir, one h1, header, main and footer landmarks, a skip link, headings in order with no level skipped, a label on every field, no control under 24px. In a dl, dt comes before dd.',
      '8. An empty list on a component means it has none of that thing, not that it was undocumented: no sizes, no states, no events.',
      '9. Motion is opt-in, never required: use only the motion utilities (atlas-animate-fade, atlas-animate-rise, atlas-animate-scale, atlas-animate-stagger, atlas-animate-enter, atlas-reveal, atlas-lift, atlas-press, atlas-vt, atlas-motion-scope) or a component\'s built-in transition; animate opacity, translate and scale only, with the motion duration and easing tokens; never add keyframes, raw ms values or cubic-bezier in custom CSS, and never hide content that a reveal would show.',
      '10. Machine-readable semantics. Every page exposes its content to an agent as well as to a person: real landmarks (header, nav, main, footer) with accessible names; a name on every control that says what it does; structured data (JSON-LD) where the page states a product, a price, a rate, an FAQ or its path; amounts with data-value and their ISO 4217 code in data-currency; dates as <time datetime> with an ISO 8601 value; status as text plus data-tone; and state in ARIA. Never leave content only in a pseudo-element, a colour or a hover.',
      '11. Check before you return. Search your own output and confirm: no <style> block; the three asset links above present and unchanged; no Tailwind, Bootstrap, framework or other library class anywhere; every atlas- class matches the Class index; no invented class or token name; no #hex, rgb() or hsl() colour anywhere; no --atlas- variable assigned in :root; no inline style on a component. Fix anything that fails before answering.',
    ];
    return [
      `${GEN}# Atlas Design ${version}: import pack`,
      '',
      `One file to import into any design tool or AI model. It carries the rules, every semantic token with its value in each mode, and the markup of all ${c.total} specifications (${c.component} components, ${c.foundation} foundations and ${c.template} templates) of Atlas Design ${version}. Paste it into Stitch, Claude, ChatGPT, Lovable, Cursor or a local model and ask for a screen: the result should be plain HTML using Atlas classes. The page needs \`_core/atlas.css\`, then \`_custom/custom.css\`, and \`_core/atlas.js\` in the head without defer. The deeper reference, with every example, anatomy table, event and do and don't per component, is generated beside this file in \`_core/docs/\`.`,
      '',
      'The site publishes its machine-readable surface at the root: \`llms.txt\` (a short index of everything below), \`llms-full.txt\` (the documents in full), \`robots.txt\` (AI crawlers allowed, sitemap named) and \`sitemap.xml\` (every route).',
      '',
      '## The page',
      '',
      '```html',
      page,
      '```',
      '',
      'Modes go on `<html>`: `data-theme` light, dark or auto; `data-density` compact, comfortable or spacious; `data-brand`; `lang` and `dir` for English and Arabic. Any container may override theme or density for its own subtree.',
      '',
      '## Rules',
      '',
      rules.join('\n'),
      '',
      '## Tokens',
      '',
      `\`semantic\` are the only tokens a screen or custom CSS uses. \`primitives\` carry the raw palette, the type scale, the spacing steps, radii and durations: never used directly, but they hold the exact values a tool needs to reproduce a screen. A string means one value in every mode; an array is [default, { mode: value }] for the modes that change it.`,
      '',
      '```json',
      JSON.stringify(tok),
      '```',
      '',
      `## Components and foundations (${c.total})`,
      '',
      'Each entry: what it is, its variants, when to use it, the canonical markup, its keyboard and states.',
      '',
      groups,
      '',
      `## Foundations (${foundations.length})`,
      '',
      'Styles for native HTML rather than components: they are not components and not tokens, and they are the layer everything else is built on.',
      '',
      foundations.map(comp).join('\n\n'),
      '',
      `## Templates (${templates.length})`,
      '',
      'Screens, not elements. Each one is components arranged with the layout primitives and tokens, and it lists in `Uses` the specs the build checks it against. A page is several templates; a template is the unit to reach for first.',
      '',
      templates.map(comp).join('\n\n'),
      '',
      '## Class index',
      '',
      'Every `atlas-` class that exists in the stylesheet, sorted. A class outside this list does not exist; check your output against it before returning.',
      '',
      '```',
      [...new Set([...css.matchAll(/\.(atlas-[a-z0-9_-]+)/g)].map((m) => m[1]))].sort().join(' '),
      '```',
      '',
      '',
    ].join('\n');
  };

  // The pack ships twice: a stable name a visitor can always download, and the versioned one for
  // anyone pinning a release. The stable one is rewritten every build, so it is never stale.
  const packText = tidy(pack());
  out[`_core/atlas-${version}.md`] = packText;
  out['_core/atlas.md'] = packText;

  // the same, split for people
  const L2 = { index: '../../index.html' };
  const fids = G.pages.foundations.map((x) => x.id).filter((x) => x !== 'utilities');
  const DOCS = [
    ['start', 'Start here', 'What Atlas is, how it is built, the rules, and your first page in 30 minutes.', ['overview', 'start', 'architecture', 'rules', 'html'].map(sec)],
    ['components', 'Components', 'Which component to use, what a template is and where it sits beside components and pages, the banking building blocks, the authentication patterns a bank screen needs, and every component and template with its markup.', [...['choosing', 'templates', 'banking', 'dodont', 'authentication', 'utilities'].map(sec), comps]],
    ['tokens', 'Tokens', 'Every primitive and semantic token with its value in each mode. Primitive verdicts and reasons are recorded in the [primitive audit](primitive-audit.md); semantic verdicts and reasons in the [semantic audit](semantic-audit.md).', fids.map(sec)],
    ['accessibility', 'Accessibility', 'How Atlas meets WCAG 2.2 AA, with the contrast the build measures.', [sec('accessibility')]],
    ['ai', 'AI agents', 'The machine-readable contract: structured data, data attributes, accessible names, ARIA state, a parseable price card and a checklist.', [sec('ai')]],
    ['llm', 'Bring your own LLM', 'How the Canvas generates Atlas blocks with a local LLM: endpoint, system prompt, sanitising, privacy, offline use and model suggestions.', [sec('byollm')]],
    ['heuristic', 'Heuristic evaluation', 'A Nielsen heuristic evaluation of the documentation browser: every finding, its severity, what was fixed in 1.38.0 and what was left open with the reason.', [sec('heuristic')]],
    ['branding', 'Branding', 'Character, palette, writing, icons and how to add a brand.', [sec('brand')]],
  ];
  const nav = (self) => DOCS.map(([f, t]) => (f === self ? t : `[${t}](${f}.md)`)).join(' · ');
  for (const [file, title, lead, parts] of DOCS) {
    out[`_core/docs/${file}.md`] = tidy(`${GEN}
# Atlas Design ${version}: ${title}

${lead}

${nav(file)} · [Live browser](${L2.index})

${parts.length > 1 ? `## Contents\n${parts.map(([t], i) => `${i + 1}. ${t}`).join('\n')}\n\n` : ''}${parts.map(([t, f]) => `## ${t}\n\n${f(L2)}`).join('\n\n')}
`);
  }
  // ---------------------------------------------------------------- Figma import set
  const figName = (id) => id.split('.').join('/');
  const hexObj = (hex) => {
    let h = String(hex).trim().replace('#', '');
    if (h.length === 3) h = h.split('').map((x) => x + x).join('');
    const alpha = h.length === 8 ? +(parseInt(h.slice(6, 8), 16) / 255).toFixed(3) : 1;
    const comp = [0, 2, 4].map((i) => +(parseInt(h.slice(i, i + 2), 16) / 255).toFixed(6));
    return { colorSpace: 'srgb', components: comp, alpha, hex: '#' + h.slice(0, 6) };
  };
  const pxVal = (v) => {
    const t = String(v).trim();
    if (t === '0' || t === '0px') return { value: 0, unit: 'px' };
    let m = t.match(/^(-?[\d.]+)rem$/);
    if (m) return { value: +(parseFloat(m[1]) * 16).toFixed(3), unit: 'px' };
    m = t.match(/^(-?[\d.]+)px$/);
    if (m) return { value: parseFloat(m[1]), unit: 'px' };
    return null;
  };
  const secVal = (v) => {
    const t = String(v).trim();
    let m = t.match(/^([\d.]+)ms$/);
    if (m) return { value: +(parseFloat(m[1]) / 1000).toFixed(3), unit: 's' };
    m = t.match(/^([\d.]+)s$/);
    if (m) return { value: parseFloat(m[1]), unit: 's' };
    return null;
  };
  const famVal = (v) => {
    const t = String(v);
    if (/ABeeZee/.test(t)) return 'ABeeZee';
    if (/mono/i.test(t)) return 'SF Mono';
    return t.split(',')[0].replace(/['"]/g, '').trim();
  };
  const FIG_TYPES = ['color', 'dimension', 'duration', 'fontFamily', 'number'];
  const figValue = (t, mode) => {
    if (!FIG_TYPES.includes(t.type)) return null;
    const raw = String(rawIn(t, mode));
    const one = raw.match(/^\{([^}]+)\}$/);
    if (one && byPath.has(one[1])) {
      const target = byPath.get(one[1]);
      if (target.type === t.type) return `{${figName(target.id)}}`;
    }
    const v = resolve(t, mode);
    switch (t.type) {
      case 'color': return /^#[0-9a-f]{3,8}$/i.test(v) ? hexObj(v) : null;
      case 'dimension': return pxVal(v);
      case 'duration': return secVal(v);
      case 'fontFamily': return famVal(v);
      case 'number': return Number.isFinite(Number(v)) ? Number(v) : null;
      default: return null;
    }
  };
  const importable = tokens.filter((t) => figValue(t, 'light') !== null);
  const withRefs = (seed) => {
    const set = new Map(seed.map((t) => [t.id, t]));
    let grew = true;
    while (grew) {
      grew = false;
      for (const t of [...set.values()]) {
        for (const mode of ['light', ...Object.keys(t.modes || {})]) {
          for (const r of refsOf(rawIn(t, mode))) {
            const u = byPath.get(r);
            if (u && !set.has(u.id)) { set.set(u.id, u); grew = true; }
          }
        }
      }
    }
    return [...set.values()];
  };
  const emitSet = (pairs) => {
    const files = {};
    for (const [label, mode, list] of pairs) {
      const tree = {};
      for (const t of list) {
        const val = figValue(t, mode);
        if (val === null) continue;
        const segs = figName(t.id).split('/');
        let cur = tree;
        for (const seg of segs.slice(0, -1)) {
          if (typeof cur[seg] !== 'object' || cur[seg] === null || cur[seg].$value) cur[seg] = {};
          cur = cur[seg];
        }
        const node = { $type: t.type, $value: val };
        if (t.description) node.$description = t.description;
        cur[segs[segs.length - 1]] = node;
      }
      files[label] = JSON.stringify(tree, null, 1) + '\n';
    }
    return files;
  };
  const themeList = withRefs(importable);
  const densityList = withRefs(importable.filter((t) => String(rawIn(t, 'compact')) !== String(rawIn(t, 'light')) || String(rawIn(t, 'spacious')) !== String(rawIn(t, 'light')) || (t.modes && (t.modes.compact || t.modes.spacious))));
  const motionList = withRefs(importable.filter((t) => t.modes && t.modes.reduced));
  for (const [f, txt] of Object.entries(emitSet([['light', 'light', themeList], ['dark', 'dark', themeList]]))) {
    out[`_external/figma/atlas-theme-${f}.json`] = txt;
  }
  for (const [f, txt] of Object.entries(emitSet([['comfortable', 'light', densityList], ['compact', 'compact', densityList], ['spacious', 'spacious', densityList]]))) {
    out[`_external/figma/atlas-density-${f}.json`] = txt;
  }
  for (const [f, txt] of Object.entries(emitSet([['full', 'light', motionList], ['reduced', 'reduced', motionList]]))) {
    out[`_external/figma/atlas-motion-${f}.json`] = txt;
  }
  const left = tokens.filter((t) => figValue(t, 'light') === null).map((t) => t.type);
  const leftCount = Object.fromEntries([...new Set(left)].map((k) => [k, left.filter((x) => x === k).length]));
  warnings.push('figma export: ' + importable.length + ' tokens importable, left out by type ' + JSON.stringify(leftCount));
  out['_external/figma/README.md'] = [
    '# Atlas Design ' + version + ', tokens for Figma',
    '',
    'Import these in Figma Design, in the Variables view. Each file becomes one mode, so drag a collection\'s files in together.',
    '',
    '| Collection | Files | Modes |',
    '|---|---|---|',
    '| Atlas theme | `atlas-theme-light.json`, `atlas-theme-dark.json` | Light, Dark |',
    '| Atlas density | `atlas-density-comfortable.json`, `atlas-density-compact.json`, `atlas-density-spacious.json` | Comfortable, Compact, Spacious |',
    '| Atlas motion | `atlas-motion-full.json`, `atlas-motion-reduced.json` | Full, Reduced |',
    '',
    'Steps: open Variables, create a new collection, then drag that collection\'s files into the Variables view. Figma only creates a variable for a token that appears in every file with the same type, which is how these are built.',
    '',
    'The theme collection carries every token at the default density and with full motion. Density and motion sit in their own collections, since Figma picks one mode per collection and cannot combine two.',
    '',
    'Names use `/` for groups: `color/bg/canvas` is the variable canvas, in group bg, in group color. Values are in the Design Tokens Community Group format Figma imports: colours as sRGB, dimensions in px, durations in seconds, font families as a single name. An alias is kept where a token points at another token in the same file, so editing a primitive updates the roles that use it.',
    '',
    'Not importable, and left out (' + (tokens.length - importable.length) + ' tokens): ' + Object.entries(leftCount).map(([k, v]) => k + ' ' + v).join(', ') + '. Figma has no variable type for those. They stay in `_core/primitives.json` and `_core/semantics.json`, and the CSS carries them.',
    '',
    'These files are generated: rebuild them with `node _core/build.mjs`, never by hand.',
  ].join('\n');

  // ---------------------------------------------------------------- machine-readable root files
  // The site's own discovery surface, generated from the same data the pages render: llms.txt (a
  // concise index with links), llms-full.txt (the documents concatenated), robots.txt (AI crawlers
  // welcome, sitemap named) and sitemap.xml (every route). Written to the repo root, which the
  // static site serves as its root.
  {
    const SITE = 'https://atlas-designs-iota.vercel.app';
    const latest = (D.releases || [])[D.releases.length - 1] || { date: '' };
    const day = new Date(latest.date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '\u2026' : s; };
    const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const doc = (f) => `${SITE}/_core/docs/${f}.md`;
    const guideLines = G.pages.guides.map((p) => `- [${p.title}](${p.id === 'overview' ? SITE + '/' : SITE + '/#' + p.id}): ${cut(p.lead, 150)}`).join('\n');
    const foundLines = G.pages.foundations.map((p) => `- [${p.title}](${SITE}/#${p.id}): ${cut(p.lead, 150)}`).join('\n');
    const groupLines = D.groups.map(([g, label]) => {
      const list = specs.filter((s) => s.group === g && s.type === 'component');
      const first = list[0];
      return first ? `- [${label}](${SITE}/#c/${first.name}): ${list.length} components` : '';
    }).filter(Boolean).join('\n');
    out['llms.txt'] = [
      '# Atlas Design',
      '',
      `> A banking design system for India, the UAE and Saudi Arabia: one stylesheet, one script and one data file. ${c.primitiveTokens} primitive and ${c.semanticTokens} semantic tokens, ${c.total} specifications (${c.component} components, ${c.foundation} foundations, ${c.template} templates), rules, examples and a page builder.`,
      '',
      `Version ${version}, released ${day}. Live at ${SITE}/.`,
      '',
      'Start with the pack (`_core/atlas.md`) to build a screen, or read `llms-full.txt` for every document in one file. Pages use Atlas classes only; the rules are in the pack and in the Start here page.',
      '',
      '## Docs',
      `- [Start here](${doc('start')}): what Atlas is, how it is built, the rules, and a first page in 30 minutes.`,
      `- [Components](${doc('components')}): every component and template with its markup, anatomy and notes.`,
      `- [Tokens](${doc('tokens')}): every primitive and semantic token with its value in each mode.`,
      `- [Accessibility](${doc('accessibility')}): WCAG 2.2 AA patterns, measured contrast and keyboard.`,
      `- [AI agents](${doc('ai')}): the machine-readable contract: structured data, data attributes, accessible names, ARIA state and a checklist.`,
      `- [Bring your own LLM](${doc('llm')}): the Canvas Generate with AI panel, the local endpoint, the system prompt, sanitising, privacy and model suggestions.`,
      `- [Branding](${doc('branding')}): character, palette, writing and icons.`,
      `- [llms-full.txt](${SITE}/llms-full.txt): the docs above concatenated into one file.`,
      '',
      '## Files',
      `- [Pack](${SITE}/_core/atlas.md): rules, tokens and the markup of every specification in one file for any AI or design tool.`,
      `- [Stylesheet](${SITE}/_core/atlas.css)`,
      `- [Script](${SITE}/_core/atlas.js)`,
      `- [Data](${SITE}/_core/atlas.data.js)`,
      `- [Components kit](${SITE}/dist/atlas-design.zip): offline copy with every component rendered.`,
      `- [Sitemap](${SITE}/sitemap.xml) and [robots.txt](${SITE}/robots.txt)`,
      '',
      '## Guides',
      '',
      guideLines,
      '',
      '## Foundations',
      '',
      foundLines,
      '',
      '## Components by group',
      '',
      groupLines,
      '',
    ].join('\n');
    const FULL = ['start', 'components', 'tokens', 'accessibility', 'ai', 'llm', 'branding'];
    out['llms-full.txt'] = tidy(`# Atlas Design ${version}, full documentation\n\n${FULL.map((f) => (out[`_core/docs/${f}.md`] || '').replace(/^<!--[^\n]*-->\n/, '').trim()).join('\n\n---\n\n')}\n`);
    out['robots.txt'] = [
      '# Atlas Design documentation: every page is public and AI crawlers are welcome.',
      'User-agent: *',
      'Allow: /',
      '',
      '# AI crawlers, named so an allowlist-based crawler reads the intent.',
      ...['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'anthropic-ai', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'cohere-ai', 'meta-externalagent'].flatMap((a) => [`User-agent: ${a}`, 'Allow: /', '']),
      `Sitemap: ${SITE}/sitemap.xml`,
      '',
    ].join('\n');
    const route = (u) => `  <url><loc>${xml(u)}</loc><lastmod>${latest.date}</lastmod></url>`;
    const urls = [SITE + '/', ...G.pages.guides.filter((p) => p.id !== 'overview').map((p) => `${SITE}/#${p.id}`), ...G.pages.foundations.map((p) => `${SITE}/#${p.id}`), ...specs.map((s) => `${SITE}/#c/${s.name}`)];
    out['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(route).join('\n')}\n</urlset>\n`;
  }

  {
    const tokMd = out['_core/docs/tokens.md'] || '';
    const names = [...tokMd.matchAll(/^\| `(--atlas-[\w-]+)` \|/gm)].map((m) => m[1]);
    const counts = new Map();
    for (const n of names) counts.set(n, (counts.get(n) || 0) + 1);
    const dups = [...counts.entries()].filter(([, c]) => c > 1).map(([n]) => n);
    if (dups.length) fail(`_core/docs/tokens.md: token rows appear more than once: ${dups.join(', ')}.`);
    const seen = new Set(names);
    const expected = tokens.filter((t) => !(t.layer === 'primitive' && t.type === 'color')).map((t) => t.cssVar);
    const missing = expected.filter((v) => !seen.has(v));
    if (missing.length) fail(`_core/docs/tokens.md: tokens missing from the tables: ${missing.join(', ')}.`);
  }

  // Every markdown table row closes its pipe: the generated docs and the two source audits alike.
  {
    const mdFiles = Object.fromEntries(Object.entries(out).filter(([p]) => p.startsWith('_core/docs/')));
    for (const f of ['_core/docs/semantic-audit.md', '_core/docs/primitive-audit.md']) if (exists(f)) mdFiles[f] = read(f);
    for (const [f, txt] of Object.entries(mdFiles)) {
      const bad = txt.split('\n').map((l, i) => [l, i + 1]).filter(([l]) => /^\s*\|/.test(l) && !/\|\s*$/.test(l));
      if (bad.length) fail(`${f}: ${bad.length} table row(s) do not end with a pipe (first at line ${bad[0][1]}).`);
    }
  }

  checkMachineContract(out);

  return out;
}
