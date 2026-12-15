#!/usr/bin/env node
// ==========================================================================
// Atlas Designs build. One small script, no dependencies (Node 22 LTS or later).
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
//   const version in _core/src/082-entry.js       the version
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
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) { console.error("_core/atlas.js: const version = 'X.Y.Z'; not found."); process.exit(1); }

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
    const t = { id, layer, file, type: v['~$type'], value: v['~$value'], description: v['~$description'] || '', cssVar: ext['~cssVar'], modes };
    const where = `${file} ${id}`;
    if (!TYPES.has(t.type)) fail(`${where}: unknown $type "${t.type}".`);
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

  /* Mode-independent semantic tokens (type styles, focus) */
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
  const groupOf = Object.fromEntries((D.specs || []).map((s) => [s.cssSection, s.group]));
  css = css.replace(BANNER, (m0, num, t) => { const m = t.match(/^Component: ([\w-]+) \(([^)]*)\)$/); return m && label[groupOf[m[1]]] ? m0.replace(t, `Component: ${m[1]} (${label[groupOf[m[1]]]})`) : m0; });
}
// renumber the sections and rewrite the contents list
{
  let n = 0;
  css = css.replace(BANNER, (m0, num, title) => m0.replace(/ {3}\d+\. /, `   ${++n}. `));
  const list = cssBanners(css).map((x) => `   ${String(x.n).padStart(3)}. ${x.title}`).join('\n');
  css = css.replace(/( {3}Contents\n)(?: +\d+\. [^\n]*\n)+/, (m0, a) => `${a}${list}\n`);
  css = css.replace(/Atlas Designs \d+\.\d+\.\d+: the complete stylesheet/, `Atlas Designs ${version}: the complete stylesheet`);
}

// atlas.js: version line and contents list
{
  const heads = [...js.matchAll(/\/\/ =+\n\/\/ ([^\n]+)\n\/\/ =+\n/g)].map((m) => m[1]).filter((x) => !/^Atlas Designs /.test(x));
  const list = heads.map((h, i) => `//   ${String(i + 1).padStart(3)}. ${h}`).join('\n');
  js = js.replace(/(\/\/ Contents\n)(\/\/ +\d+\.[^\n]*\n)+/, `$1${list}\n`);
  js = js.replace(/Atlas Designs \d+\.\d+\.\d+: all component scripting/, `Atlas Designs ${version}: all component scripting`);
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
  return { v: t.cssVar, l: t.layer, t: t.type, d: t.description, m };
});
D.scaleDesc = {};
for (const k of Object.keys(PRIM['~color'] || {}).map(K).filter((x) => !x.startsWith('$'))) D.scaleDesc[k] = groupDesc.get(`color.${k}`) || (byPath.get(`color.${k}`) || {}).description || '';
D.brands = ['default', ...brandNames.filter((n) => n !== 'default' && brandOverrides[n].size)];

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
const seen = new Set();
const scaffolded = new Set();
for (const s of specs) {
  const w = `_core/atlas.data.js spec "${s.name}"`;
  if (seen.has(s.name)) fail(`${w}: name used twice.`);
  seen.add(s.name);
  for (const k of ['name', 'status', 'since', 'group', 'type', 'cssSection', 'description']) if (!s[k]) fail(`${w}: "${k}" is missing.`);
  if (!['component', 'foundation'].includes(s.type)) fail(`${w}: type must be component or foundation.`);
  if (s.cssSection && !cssSectionOf(s.cssSection)) fail(`${w}: cssSection "${s.cssSection}" has no section in _core/atlas.css.`);
  if (s.type === 'foundation' ? !/^(Base|Layout)/.test(s.cssSection) : s.cssSection !== s.name) fail(`${w}: cssSection must be ${s.type === 'foundation' ? '"Base: native HTML elements" or "Layout primitives"' : `"${s.name}"`}.`);
  if (D.groups && !D.groups.some(([g]) => g === s.group)) fail(`${w}: group "${s.group}" is not in groups.`);
  if (s.jsEnhancer && !jsTitles.includes(s.jsEnhancer)) fail(`${w}: jsEnhancer "${s.jsEnhancer}" has no section in _core/atlas.js.`);
  if (!s.jsEnhancer && jsTitles.includes(s.name)) fail(`${w}: _core/atlas.js has a section for it but jsEnhancer is null.`);
  for (const v of s.tokens || []) if (!byVar.has(v) && !declared.has(v)) fail(`${w}: token ${v} does not exist.`);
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
const classCheck = (where, html) => { for (const m of String(html).matchAll(/class="([^"]*)"/g)) for (const k of m[1].split(/\s+/)) if (/^atlas-/.test(k) && !classes.has(k) && !jsClasses.has(k)) fail(`_core/atlas.data.js guides ${where}: class ${k} is not defined in _core/atlas.css.`); };
for (const tree of G.decisions || []) for (const step of tree.steps || []) classCheck(`decision "${tree.id}"`, step.code);
for (const pg of [...((G.pages || {}).guides || []), ...((G.pages || {}).foundations || [])]) for (const e of pg.examples || []) classCheck(`page "${pg.id}" example "${e.title}"`, e.html);
for (const pair of G.codeDoDont || []) if (pair.lang === 'html') classCheck(`do and don't "${pair.title}"`, pair.do);
D.registry = D.registry || {};
D.registry.counts = {
  component: specs.filter((s) => s.type === 'component').length,
  foundation: specs.filter((s) => s.type === 'foundation').length,
  total: specs.length,
  cssSections: [...cssTitles].filter((t) => t.startsWith('Component: ')).length,
  jsEnhancers: specs.filter((s) => s.jsEnhancer).length,
  primitiveTokens: tokens.filter((t) => t.layer === 'primitive').length,
  semanticTokens: tokens.filter((t) => t.layer === 'semantic').length,
};
{
  const c = D.registry.counts;
  css = css.replace(/\d+ component sections cover \d+ specifications/, `${c.cssSections} component sections cover ${c.total} specifications`);
  js = js.replace(/\(\d+ of \d+ specifications\)/, `(${c.jsEnhancers} of ${c.total} specifications)`);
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
      if (!byVar.has(t) && !cssRaw.includes(t + ':')) fail(`${sp.name}: tokens used lists ${t}, which is neither a token nor a property the stylesheet sets.`);
    }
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
  write('CHANGELOG.md', `# Changelog\n\nEvery release of Atlas Designs, newest first. The build writes this file from \`releases\` in \`_core/atlas.data.js\`: add an entry there and run \`node _core/build.mjs\`.\n\n${body}`);
}

// ---------------------------------------------------------------- 10. write and report
write('_core/atlas.css', css);
write('_core/atlas.js', js);
write('_core/atlas.data.js', dataPreamble + DATA_HEAD + JSON.stringify(D, null, 1) + ';\n');

if (!errors.length && !CHECK) {
  for (const f of fs.readdirSync(CORE)) {
    const keep = `atlas-${version}.md`;
    if (/^atlas(-[\d.]+)?\.md$/.test(f) && f !== keep) {
      fs.rmSync(path.join(CORE, f));
      warnings.push('removed a superseded reference file: _core/' + f + ' (the current one is _core/' + keep + ')');
    }
  }
}
if (!errors.length) for (const [full, text, p] of pending) { fs.mkdirSync(path.dirname(full), { recursive: true }); fs.writeFileSync(full, text); written.push(p); }
for (const w of warnings) console.log(`warning  ${w}`);
for (const e of errors) console.log(`error    ${e}`);
const c = D.registry.counts;
console.log(`Atlas Designs ${version}: ${c.primitiveTokens} primitive and ${c.semanticTokens} semantic tokens, ${c.total} specifications, ${contrastRows.length} contrast checks.`);
if (!errors.length) console.log(written.length ? `Updated: ${written.join(', ')}` : CHECK ? 'Checked: everything is up to date.' : 'Everything was already up to date.');
if (errors.length) { console.log(`${errors.length} error(s).${pending.length ? ' Nothing was written; fix them and run again.' : ''}`); process.exit(1); }

// ==========================================================================
// Documents: _core/atlas.md (everything, for AI tools) and _core/docs/*.md (the same, split for people).
// Every sentence here comes from the token files or from atlas.data.js, so the documents cannot drift.
// ==========================================================================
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
    `| Token | Value |${withAlias ? ' Refers to |' : ''} Use |`, `|---|---|${withAlias ? '---|' : ''}---|`,
    ...rows.map((t) => { const x = mv(t, null); return `| \`${t.cssVar}\` | ${val(x)} |${withAlias ? ` ${ali(x)} |` : ''} ${cell(desc(t))} |`; }),
  ].join('\n');
  const modeTable = (rows, keys, labels) => [
    `| Token | ${labels.join(' | ')} | Use |`, `|---|${keys.map(() => '---').join('|')}|---|`,
    ...rows.map((t) => `| \`${t.cssVar}\` | ${keys.map((k) => { const x = mv(t, MODECOL[k]); return `${val(x)}${x.alias ? ` (${x.alias})` : ''}`; }).join(' | ')} | ${cell(desc(t))} |`),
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

| Group | Id | Components | Foundations |
|---|---|---|---|
${D.groups.map(([g, l]) => { const n = (k) => specs.filter((x) => x.group === g && x.type === k).length; return `| ${l} | \`${g}\` | ${n('component')} | ${n('foundation')} |`; }).join('\n')}
| **All** | | **${c.component}** | **${c.foundation}** |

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

  S.overview = (L) => `### Your first page in 30 minutes

${S.start(L)}

### Load Atlas

${S.load(L)}`;
  S.start = (L) => `${G.start.map((s, i) => `${i + 1}. **${s.title}.** ${s.text}`).join('\n')}

See every component live in [index.html](${L.index}) (double-click it).`;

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
    return `**Solar System palette.** ${B.palette}

**Writing.**
${B.writing.map((w) => `- ${w}`).join('\n')}

**Iconography.** ${B.iconography} Status never relies on colour alone: pair it with a word or an icon.

**Logo.** ${B.logo}

**Brands.** ${B.brands} Brands now: ${D.brands.join(', ')}.

\`\`\`json
"acme": {
  "$description": "Acme: teal actions, default navy structure.",
  "color": { "brand": { "50": { "$value": "{color.neptune.50}" }, "...": {}, "950": { "$value": "#06202b" } } }
}
\`\`\``;
  };

  const semColor = tokens.filter((t) => t.type === 'color' && t.layer === 'semantic');
  const primColor = tokens.filter((t) => t.type === 'color' && t.layer === 'primitive');
  S.scales = () => {
    const scales = [...new Set(primColor.map((t) => t.cssVar.replace(/^--atlas-color-/, '').replace(/-\d+$/, '')))];
    return `| Scale | Steps | About |
|---|---|---|
${scales.map((s) => { const steps = primColor.filter((t) => t.cssVar.replace(/^--atlas-color-/, '').replace(/-\d+$/, '') === s); return `| \`--atlas-color-${s}${steps.length > 1 || /-\d+$/.test(steps[0].cssVar) ? '-*' : ''}\` | ${steps.map((t) => `${t.cssVar.split('-').pop()} \`${resolve(t, null)}\``).join(', ')} | ${cell(D.scaleDesc[s] || '')} |`; }).join('\n')}`;
  };
  S.colors = () => {
    const groups = [...new Set(semColor.map((t) => t.cssVar.split('-')[4]))];
    return `Light and dark values are shown with the primitive each one points at in brackets. Chart and code colours have fixed values. The build checks every text and UI pair in light and dark (see Accessibility).

${groups.map((g) => `### ${COLOR_TITLE[g] || g}\n\n${modeTable(semColor.filter((t) => t.cssVar.split('-')[4] === g), ['theme:light', 'theme:dark'], ['Light', 'Dark'])}`).join('\n\n')}`;
  };
  S.type = () => {
    const names = [...new Set(tokens.map((t) => (t.cssVar.match(/^--atlas-text-(.+)-size$/) || [])[1]).filter(Boolean))];
    const tv = (n, k) => { const t = byVar.get(`--atlas-text-${n}-${k}`); return t ? resolve(t, null) : ''; };
    const fam = (n) => (aliasOf((byVar.get(`--atlas-text-${n}-family`) || {}).value || '').includes('mono') ? 'mono' : 'sans');
    return `The fonts are self-hosted in \`_core/assets/fonts/\` under the SIL Open Font License 1.1.

### Type styles

Class \`atlas-type-<style>\` in markup, or the \`--atlas-text-<style>-*\` tokens in CSS. Weight is always 400. One \`h1\` per page; \`h4\` for card titles, \`h5\` for groups inside a card.

| Style | Size | Line height | Tracking | Family |
|---|---|---|---|---|
${names.map((n) => `| ${n} | \`${tv(n, 'size')}\` | \`${tv(n, 'line-height')}\` | \`${tv(n, 'tracking')}\` | ${fam(n)} |`).join('\n')}

\`display\` is fluid: 32px up to a 500px-wide viewport, growing to 40px from 1000px. Every other style is a fixed size.

### Families

${simpleTable(pick(/^--atlas-font-family-/), false)}

### Type primitives

${simpleTable(pick(/^--atlas-font-(size|weight|line-height|tracking)-/), false)}`;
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
  S.layers = () => simpleTable([...pick(/^--atlas-layer-/), ...pick(/^--atlas-z-/)]);
  S.motion = () => `${modeTable(pick(/^--atlas-motion-/), ['motion:full', 'motion:reduced'], ['Full', 'Reduced'])}

### Motion primitives

${simpleTable([...pick(/^--atlas-duration-/), ...pick(/^--atlas-easing-/)], false)}`;
  S.layout = () => simpleTable([...pick(/^--atlas-layout-/), ...pick(/^--atlas-breakpoint-/)]);
  S.other = () => simpleTable([...pick(/^--atlas-size-/), ...pick(/^--atlas-opacity-/), ...pick(/^--atlas-state-/)]);
  S.utilities = () => `| Class | Attributes | What it does |
|---|---|---|
${G.utilities.map((u) => `| \`${cell(u.classes)}\` | ${cell(u.attributes)} | ${cell(u.what)} |`).join('\n')}

${G.utilitiesNote}`;
  S.components = (L) => {
    const list = (a) => (a && a.length ? a.map((x) => `\`${cell(x)}\``).join(', ') : '');
    const block = (s) => {
      const R = [`#### ${s.name}`, '', `${s.description} [See it live](${L.index}#c/${s.name}).`, ''];
      if (s.ai?.whenToUse) R.push(`- **Use for:** ${s.ai.whenToUse}`);
      if (s.ai?.whenNotToUse) R.push(`- **Not for:** ${s.ai.whenNotToUse}`);
      R.push(`- **Type:** ${s.type}. **CSS section:** \`${s.cssSection}\`. **JS enhancer:** ${s.jsEnhancer ? `\`${s.jsEnhancer}\`` : 'none (CSS-only or native)'}. **Native base:** ${s.native}. **Status:** ${s.status}.`);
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
      const ex = s.examples?.[0];
      if (ex) R.push('', `${ex.title}:`, '', '```html', ex.html.trim(), '```');
      return R.join('\n');
    };
    return `Copy the markup, then change only text, values and ids. Every entry in \`_core/atlas.data.js\` has further examples, and \`index.html\` shows them live.

Each specification has a **type**: \`component\` (a reusable UI element, ${nType('component')}) or \`foundation\` (styles for native HTML or layout primitives, ${nType('foundation')}: \`text\` and \`layout\`). It also names its **CSS section** in \`_core/atlas.css\` and its **JS enhancer** in \`_core/atlas.js\`. Every component has its own section, named after it (${c.cssSections} sections); the ${c.foundation} foundations live in the Base and Layout primitives sections, so ${c.cssSections} + ${c.foundation} = ${c.total}. Only interactive entries have a JavaScript enhancer: ${c.jsEnhancers} of ${c.total}. The rest are CSS-only or native HTML by design.

${Object.keys(GROUPS).filter((g) => specs.some((s) => s.group === g)).map((g) => { const l = specs.filter((s) => s.group === g); return `### ${GROUPS[g]} (${l.length})\n\n${l.map(block).join('\n\n')}`; }).join('\n\n')}`;
  };

  // ---------------------------------------------------------------- assemble
  const GEN = `<!-- Generated by node _core/build.mjs from _core/primitives.json, _core/semantics.json, _core/atlas.data.js and _custom/brands.json. Edit those, not this file. -->`;
  const tidy = (t) => t.replace(/\n{3,}/g, '\n\n').replace(/\s*$/, '\n');
  const out = {};

  // Sections follow the pages of index.html (atlas.data.js guides.pages), so the browser and the documents share one structure.
  const page = (id) => [...G.pages.guides, ...G.pages.foundations].find((x) => x.id === id);
  const pageEx = (id) => ((page(id).examples || []).length ? `### Examples\n\nEach one is live on the ${page(id).title} page of \`index.html\`.\n\n${page(id).examples.map((e) => `${e.title}:\n\n\`\`\`html\n${e.html.trim()}\n\`\`\``).join('\n\n')}\n\n### ${id === 'utilities' ? 'Classes' : 'Tokens'}\n\n` : '');
  const sec = (id) => [page(id).title, (L) => `${page(id).lead}\n\n${pageEx(id)}${S[id](L)}`];
  const comps = [`Components and foundations (${c.total})`, S.components];
  const GEN2 = GEN;

  // one file for AI tools
  const L1 = { index: '../index.html' };
  const full = [...G.pages.guides.map((x) => sec(x.id)), ...G.pages.foundations.map((x) => sec(x.id)), comps];

  // machine-readable token list for design tools that cannot run CSS
  const tokenAppendix = () => {
    const rows = tokens.map((t) => {
      const base = resolve(t, null);
      const o = { token: t.cssVar, type: t.type, value: base };
      const modes = {};
      for (const m of ['dark', 'compact', 'spacious', 'reduced']) { const v = resolve(t, m); if (v !== base) modes[m] = v; }
      if (Object.keys(modes).length) o.modes = modes;
      const al = aliasOf(rawIn(t, null));
      if (al) o.ref = varOf(al);
      return o;
    });
    return '```json\n' + JSON.stringify({ version, tokens: rows }) + '\n```';
  };

  // one compact file any design tool or AI model can take whole: rules, tokens, every component's markup
  const pack = () => {
    const line = (x) => String(x ?? '').replace(/\s*\n\s*/g, ' ').trim();
    const tok = { semantic: {}, primitives: {} };
    for (const t of tokens) {
      const target = t.layer === 'semantic' ? tok.semantic : tok.primitives;
      const base = resolve(t, null);
      const rest = {};
      for (const m of ['dark', 'compact', 'spacious', 'reduced']) { const v = resolve(t, m); if (v !== base) rest[m] = v; }
      target[t.cssVar] = Object.keys(rest).length ? [base, rest] : base;
    }
    const comp = (sp) => {
      const o = [`### ${sp.name}${sp.type === 'foundation' ? ' (foundation)' : ''}`, line(sp.description)];
      const v = Object.entries(sp.variants || {}).map(([k, a]) => `\`${k}\`: ${a.join(' ')}`);
      if (v.length) o.push(`Variants: ${v.join(' · ')}`);
      if ((sp.sizes || []).length) o.push(`Sizes: ${sp.sizes.join(', ')}`);
      if (sp.ai && sp.ai.whenToUse) o.push(`Use for: ${line(sp.ai.whenToUse)}`);
      if (sp.ai && sp.ai.whenNotToUse) o.push(`Not for: ${line(sp.ai.whenNotToUse)}`);
      o.push('```html', (sp.examples && sp.examples[0] && sp.examples[0].html) || '', '```');
      if (sp.keyboard && sp.keyboard.length) o.push(`Keyboard: ${sp.keyboard.map((k) => `${k.keys}: ${line(k.action)}`).join('; ')}`);
      if (sp.states && sp.states.length) o.push(`States: ${sp.states.map((x) => `${x.name} (${line(x.how)})`).join('; ')}`);
      o.push(sp.js && sp.js !== 'none' ? `JavaScript: ${sp.js}` : 'JavaScript: none needed');
      return o.join('\n');
    };
    const groups = D.groups.map(([gid, label]) => {
      const list = specs.filter((x) => x.group === gid && x.type === 'component');
      return `## ${label} (${list.length})\n\n${list.map(comp).join('\n\n')}`;
    }).join('\n\n');
    const foundations = specs.filter((x) => x.type === 'foundation');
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
      '1. Build with a component from the list below before inventing anything. Arrange it with the layout primitives in the Data display and layout group.',
      '2. Never invent a class, a `data-*` attribute or a token. A name that is not in this file does not exist.',
      '3. In custom CSS use semantic tokens only (`var(--atlas-...)` as listed under Tokens), never a primitive and never a hex value.',
      '4. Variants are `data-*` attributes. State is ARIA or native: `aria-expanded`, `aria-current`, `aria-busy`, `aria-disabled`, `disabled`.',
      '5. Every page: one `h1`, header, main and footer landmarks, a skip link, a label on every field, and no target under 24px.',
      '6. Copy the markup exactly and change only text, values and ids. Do not restyle a component with custom CSS.',
      '7. An empty list on a component means it has none of that thing, not that it was undocumented: no sizes, no states, no events. An inline `style` in an example sizes the preview only; drop it when you copy.',
    ];
    return [
      `${GEN2}# Atlas Designs ${version}: import pack`,
      '',
      `One file to import into any design tool or AI model. It carries the rules, every semantic token with its value in each mode, and the markup of all ${c.total} specifications (${c.component} components and ${c.foundation} foundations) of Atlas Designs ${version}. Paste it into Stitch, Claude, ChatGPT, Lovable, Cursor or a local model and ask for a screen: the result should be plain HTML using Atlas classes. The page needs \`_core/atlas.css\`, then \`_custom/custom.css\`, and \`_core/atlas.js\` in the head without defer. The deeper reference, with every example, anatomy table, event and do and don't per component, is generated beside this file in \`_core/docs/\`.`,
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
    ].join('\n');
  };

  out[`_core/atlas-${version}.md`] = tidy(pack());

  // the same, split for people
  const L2 = { index: '../../index.html' };
  const fids = G.pages.foundations.map((x) => x.id).filter((x) => x !== 'utilities');
  const DOCS = [
    ['start', 'Start here', 'What Atlas is, how it is built, the rules, and your first page in 30 minutes.', ['overview', 'architecture', 'rules'].map(sec)],
    ['components', 'Components', 'Which component to use, how to use it well, and every component with its markup.', [...['choosing', 'dodont', 'utilities'].map(sec), comps]],
    ['tokens', 'Tokens', 'Every primitive and semantic token with its value in each mode.', fids.map(sec)],
    ['accessibility', 'Accessibility', 'How Atlas meets WCAG 2.2 AA, with the contrast the build measures.', [sec('accessibility')]],
    ['branding', 'Branding', 'Character, palette, writing, icons and how to add a brand.', [sec('brand')]],
  ];
  const nav = (self) => DOCS.map(([f, t]) => (f === self ? t : `[${t}](${f}.md)`)).join(' · ');
  for (const [file, title, lead, parts] of DOCS) {
    out[`_core/docs/${file}.md`] = tidy(`${GEN2}
# Atlas Designs ${version}: ${title}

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
    '# Atlas Designs ' + version + ', tokens for Figma',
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

  return out;
}
