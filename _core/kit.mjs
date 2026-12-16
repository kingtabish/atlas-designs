// Builds the portable components kit: one zip a developer or an AI tool can open and work from with
// no site, no network and no dependency on anyone. Run after the build.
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

const gallery = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Atlas components, v${version}</title>
<link rel="stylesheet" href="_core/atlas.css">
<link rel="stylesheet" href="_custom/custom.css">
<style>body{margin:0;padding:2rem;font-family:var(--atlas-font-family-sans);background:var(--atlas-color-bg-canvas);color:var(--atlas-color-text-primary)}h1{font-size:var(--atlas-text-h1-size)}section{margin-block:3rem}h2{font-size:var(--atlas-text-h4-size)}.ex{border:1px solid var(--atlas-color-border-subtle);border-radius:var(--atlas-radius-lg);padding:1.5rem;margin-block:1rem;background:var(--atlas-color-bg-surface)}.ex h3{font-size:var(--atlas-text-body-sm-size);color:var(--atlas-color-text-secondary);margin:0 0 1rem}</style>
</head>
<body>
<h1>Atlas components, v${version}</h1>
<p>Every component, rendered from the shipping stylesheet and script. Open this file directly, no server needed.</p>
${groups.map((g) => `
<section>
  <h2>${g}</h2>
${parts.filter((p) => p.group === g).map((p) => `  <div class="ex"><h3>${p.name}</h3>${p.examples[0].html}</div>`).join('\n')}
</section>`).join('\n')}
<script src="_core/atlas.js"></script>
</body>
</html>
`;

const readme = `# Atlas components, v${version}

A portable kit. No build step, no network, no dependency on the live site.

## What is inside

- \`components.html\`: every component rendered. Open it in a browser as a file, it works offline.
- \`components.md\`: the component reference: parts, classes and one real example each.
- \`components-figma.md\`: the same reference cut to fit Figma's 65,536 character instruction limit.
- \`_core/atlas.css\`, \`_core/atlas.js\`: the whole system, one stylesheet and one script.
- \`_core/atlas.data.js\`: the specs as data, if a tool wants to read rather than parse.
- \`_core/primitives.json\`, \`_core/semantics.json\`: the tokens in DTCG, for Figma variables or any tool that reads them.
- \`_custom/custom.css\`, \`_custom/brands.json\`: the brand layer.

## How to start

1. Put the folder where your project can serve it.
2. Link \`_core/atlas.css\` then \`_custom/custom.css\`; load \`_core/atlas.js\` at the end of the body.
3. Copy any markup from \`components.html\` or \`components.md\`.

For an AI tool: hand it \`components-figma.md\` if it has a character limit, otherwise \`components.md\`, and give it the CSS and JS files beside it.
`;

const files = [
  ['README.md', readme],
  ['components.html', gallery],
  ['components.md', fs.readFileSync(path.join(core, 'components.md'), 'utf8')],
  ['components-figma.md', fs.readFileSync(path.join(core, 'components-figma.md'), 'utf8')],
  ['_core/atlas.css', fs.readFileSync(path.join(core, 'atlas.css'), 'utf8')],
  ['_core/atlas.js', js],
  ['_core/atlas.data.js', dataSrc],
  ['_core/primitives.json', fs.readFileSync(path.join(core, 'primitives.json'), 'utf8')],
  ['_core/semantics.json', fs.readFileSync(path.join(core, 'semantics.json'), 'utf8')],
  ['_custom/custom.css', fs.readFileSync(path.join(root, '_custom', 'custom.css'), 'utf8')],
  ['_custom/brands.json', fs.readFileSync(path.join(root, '_custom', 'brands.json'), 'utf8')],
];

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
const base = `atlas-components-${version}/`;
for (const [name, content] of files) {
  const nameBuf = Buffer.from(base + name, 'utf8');
  const raw = Buffer.from(content, 'utf8');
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
fs.writeFileSync(path.join(root, 'dist', `atlas-components-${version}.zip`), zip);
fs.writeFileSync(path.join(root, 'dist', 'atlas-components.zip'), zip);
console.log(`dist/atlas-components-${version}.zip`, (zip.length / 1024).toFixed(0) + ' KB', files.length + ' files');
