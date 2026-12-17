// Builds the portable components kit: one zip a developer or an AI tool can open and work from
// with no site, no network and no dependency on anyone. Run after the build.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = process.cwd();
const core = path.join(root, '_core');
const js = fs.readFileSync(path.join(core, 'atlas.js'), 'utf8');
const version = (js.match(/const version = '([^']+)'/) || [])[1] || '0.0.0';

const dataSrc = fs.readFileSync(path.join(core, 'atlas.data.js'), 'utf8');
const data = (() => {
  const sandbox = { window: {} };
  new Function('window', dataSrc)(sandbox.window);
  return sandbox.window.ATLAS_DATA;
})();

const parts = data.specs.filter((s) => s.type === 'component' && s.examples && s.examples.length);
const groups = [...new Set(parts.map((p) => p.group))].filter(Boolean);
let serial = 0;
const byGroup = groups.map((g) => ({ group: g, items: parts.filter((p) => p.group === g).map((p) => ({ n: ++serial, p })) }));
const flat = byGroup.flatMap((g) => g.items);

// Demo headings are demoted so the kit page keeps one h1 and no skipped levels; data-ds-h restores the
// original type size from the token scale. The example source in atlas.data.js is unchanged.
function demoteHeadings(html) {
  const opens = [...html.matchAll(/<h([1-6])([\s][^>]*)?>/gi)];
  if (!opens.length) return html;
  const min = Math.min(...opens.map((m) => +m[1]));
  const levels = [];
  let prev = 3;
  for (const m of opens) {
    const orig = +m[1];
    const lvl = Math.min(6, 4 + (orig - min), prev + 1);
    prev = lvl;
    levels.push(lvl);
  }
  let k = 0;
  const stack = [];
  return html.replace(/<(\/?)h([1-6])([\s][^>]*)?>/gi, (m, close, origS, attrs = '') => {
    const orig = +origS;
    if (!close) {
      const lvl = levels[k++];
      stack.push(lvl);
      return lvl === orig ? `<h${lvl}${attrs}>` : `<h${lvl} data-ds-h="${orig}"${attrs}>`;
    }
    const lvl = stack.pop() || orig;
    return `</h${lvl}>`;
  });
}

const gallery = `<!doctype html>
<html lang="en" dir="ltr" data-theme="light" data-brand="default" data-density="comfortable">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>Atlas components, v${version}</title>
<link rel="stylesheet" href="_core/atlas.css">
<style>body{margin:0;padding:2rem;font-family:var(--atlas-font-family-sans);background:var(--atlas-color-bg-canvas);color:var(--atlas-color-text-primary)}h1{font-size:var(--atlas-font-size-32)}section{margin-block:3rem}h2{font-size:var(--atlas-font-size-28)}.ex{border:1px solid var(--atlas-color-border-subtle);border-radius:var(--atlas-radius-lg);padding:1.5rem;margin-block:1rem;background:var(--atlas-color-bg-surface)}.ex h3{font-size:var(--atlas-font-size-14);margin:0 0 1rem}.ex h3 .n{display:inline-block;min-inline-size:2.75rem;color:var(--atlas-color-text-tertiary);font-variant-numeric:tabular-nums}.ex-body [data-ds-h="1"]{font-size:var(--atlas-font-size-32);line-height:var(--atlas-leading-36);letter-spacing:var(--atlas-tracking-neg-0-01)}.ex-body [data-ds-h="2"]{font-size:var(--atlas-font-size-28);line-height:var(--atlas-leading-36);letter-spacing:var(--atlas-tracking-neg-0-01)}.ex-body [data-ds-h="3"]{font-size:var(--atlas-font-size-22);line-height:var(--atlas-leading-30);letter-spacing:var(--atlas-tracking-0)}.ex-body [data-ds-h="4"]{font-size:var(--atlas-font-size-18);line-height:var(--atlas-leading-24);letter-spacing:var(--atlas-tracking-0)}.ex-body [data-ds-h="5"]{font-size:var(--atlas-font-size-16);line-height:var(--atlas-leading-24);letter-spacing:var(--atlas-tracking-0)}.ex-body [data-ds-h="6"]{font-size:var(--atlas-font-size-14);line-height:var(--atlas-leading-22);letter-spacing:var(--atlas-tracking-0-02)}</style>
<script src="_core/atlas.data.js"></script>
<script src="_core/atlas.js"></script>
</head>
<body>
<h1>Atlas components, v${version}</h1>
<p>${flat.length} components in numbered order, rendered from the shipping stylesheet and script. Open this file directly, no server needed. <a href="index.html">Index</a></p>
${byGroup.map(({ group, items }) => `
<section>
  <h2>${group}</h2>
${items.map(({ n, p }) => `  <div class="ex" id="c${n}"><h3><span class="n">${n}.</span> ${p.name}</h3><div class="ex-body">${demoteHeadings(p.examples[0].html)}</div></div>`).join('\n')}
</section>`).join('\n')}
</body>
</html>
`;

const index = `<!doctype html>
<html lang="en" dir="ltr" data-theme="light" data-brand="default" data-density="comfortable">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,">
<title>Atlas Design kit, v${version}</title>
<link rel="stylesheet" href="_core/atlas.css">
<style>body{margin:0;padding:2rem;font-family:var(--atlas-font-family-sans);background:var(--atlas-color-bg-canvas);color:var(--atlas-color-text-primary);max-inline-size:48rem}h1{font-size:var(--atlas-font-size-32)}ol{columns:2;gap:2rem}</style>
<script src="_core/atlas.data.js"></script>
<script src="_core/atlas.js"></script>
</head>
<body>
<h1>Atlas Design, v${version}</h1>
<p>The portable kit: the stylesheet, the script, the specs and the tokens, with every component rendered in <a href="components.html">components.html</a> in numbered order. Open it directly, no server needed.</p>
<p>For an AI agent: <code>llms.txt</code> is a short index of the system and <code>llms-full.txt</code> carries the documentation in full. <a href="llms.txt">llms.txt</a> · <a href="llms-full.txt">llms-full.txt</a></p>
<h2>${flat.length} components</h2>
<ol>${flat.map(({ n, p }) => `<li><a href="components.html#c${n}">${p.name}</a></li>`).join('')}</ol>
</body>
</html>
`;

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(path.relative(root, p).split(path.sep).join('/'));
  }
  return out;
}
const fontFiles = walk(path.join(core, 'assets', 'fonts')).sort().map((f) => [f, fs.readFileSync(path.join(root, f))]);

const files = [
  ['index.html', index],
  ['components.html', gallery],
  ['_core/atlas.css', fs.readFileSync(path.join(core, 'atlas.css'), 'utf8')],
  ['_core/atlas.js', js],
  ['_core/atlas.data.js', dataSrc],
  ['_core/primitives.json', fs.readFileSync(path.join(core, 'primitives.json'), 'utf8')],
  ['_core/semantics.json', fs.readFileSync(path.join(core, 'semantics.json'), 'utf8')],
  ['llms.txt', fs.readFileSync(path.join(root, 'llms.txt'), 'utf8')],
  ['llms-full.txt', fs.readFileSync(path.join(root, 'llms-full.txt'), 'utf8')],
  ...fontFiles,
];

// Build checks: the kit must be self-contained (every referenced local file present, fonts included)
// and every generated page must carry exactly one h1.
{
  const problems = [];
  const map = new Map(files.map(([n, c]) => [n, c]));
  for (const f of fontFiles) if (!f[1] || !f[1].length) problems.push(`empty font file ${f[0]}`);
  if (!fontFiles.length) problems.push('the kit has no font files');
  for (const [name, content] of files) {
    if (!name.endsWith('.html')) continue;
    const text = String(content);
    const h1 = (text.match(/<h1\b/gi) || []).length;
    if (h1 !== 1) problems.push(`${name}: ${h1} h1 elements, expected 1`);
    for (const m of text.matchAll(/(?:src|href)="(_core\/[^"]+)"/g)) if (!map.has(m[1])) problems.push(`${name}: missing ${m[1]}`);
  }
  const cssText = fs.readFileSync(path.join(core, 'atlas.css'), 'utf8');
  for (const m of cssText.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
    const u = m[2];
    if (/^(data:|https?:|#)/.test(u)) continue;
    const relPath = path.posix.normalize('_core/' + u);
    if (!map.has(relPath)) problems.push(`atlas.css references missing ${relPath}`);
  }
  if (problems.length) {
    for (const p of problems) console.error('error    ' + p);
    console.error(`${problems.length} kit problem(s). Nothing was written.`);
    process.exit(1);
  }
}

// A small zip writer: deflate each entry, no dependencies, so the build works anywhere.
const crcTable = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
const crc32 = (buf) => {
  let c = -1;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};

const local = [];
const central = [];
let offset = 0;
const base = `atlas-design-${version}/`;
for (const [name, content] of files) {
  const nameBuf = Buffer.from(base + name, 'utf8');
  const raw = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
  const deflated = zlib.deflateRawSync(raw, { level: 9 });
  const crc = crc32(raw);
  const head = Buffer.alloc(30);
  head.writeUInt32LE(0x04034b50, 0);
  head.writeUInt16LE(20, 4);
  head.writeUInt16LE(0x0800, 6);
  head.writeUInt16LE(8, 8);
  head.writeUInt32LE(0, 10);
  head.writeUInt32LE(crc, 14);
  head.writeUInt32LE(deflated.length, 18);
  head.writeUInt32LE(raw.length, 22);
  head.writeUInt16LE(nameBuf.length, 26);
  head.writeUInt16LE(0, 28);
  local.push(head, nameBuf, deflated);
  const cen = Buffer.alloc(46);
  cen.writeUInt32LE(0x02014b50, 0);
  cen.writeUInt16LE(20, 4);
  cen.writeUInt16LE(20, 6);
  cen.writeUInt16LE(0x0800, 8);
  cen.writeUInt16LE(8, 10);
  cen.writeUInt32LE(crc, 16);
  cen.writeUInt32LE(deflated.length, 20);
  cen.writeUInt32LE(raw.length, 24);
  cen.writeUInt16LE(nameBuf.length, 28);
  cen.writeUInt32LE(offset, 42);
  central.push(cen, nameBuf);
  offset += head.length + nameBuf.length + deflated.length;
}
const cenBuf = Buffer.concat(central);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(files.length, 8);
end.writeUInt16LE(files.length, 10);
end.writeUInt32LE(cenBuf.length, 12);
end.writeUInt32LE(offset, 16);
const zip = Buffer.concat([...local, cenBuf, end]);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', `atlas-design-${version}.zip`), zip);
fs.writeFileSync(path.join(root, 'dist', 'atlas-design.zip'), zip);
console.log(`dist/atlas-design-${version}.zip`, (zip.length / 1024).toFixed(0) + ' KB', files.length + ' files (' + fontFiles.length + ' font assets)');
