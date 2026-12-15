#!/usr/bin/env node
/**
 * Atlas smoke test.
 *
 * Loads the documentation browser once per specification and fails on any console error or
 * uncaught page error, which is what a broken component usually shows first.
 *
 *   npm i -D playwright && npx playwright install chromium
 *   node _core/smoke.mjs
 *   node _core/smoke.mjs --browser webkit   (chromium, firefox or webkit)
 *   node _core/smoke.mjs --harness          (no browser: proves the server and the route list)
 *
 * Exit codes: 0 clean, 1 problems found, 2 Playwright is not installed.
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// The specifications, read from the same data the browser reads: no second list to keep in step.
const data = fs.readFileSync(path.join(root, '_core/atlas.data.js'), 'utf8');
const D = JSON.parse(data.slice(data.indexOf('window.ATLAS_DATA = ') + 19, data.lastIndexOf(';')));
const routes = D.specs.map((s) => s.name);

const browserName = (() => {
  const i = process.argv.indexOf('--browser');
  const name = i > -1 ? process.argv[i + 1] : 'chromium';
  return ['chromium', 'firefox', 'webkit'].includes(name) ? name : 'chromium';
})();

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(root, rel === '/' ? 'index.html' : rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return;
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const listen = () => new Promise((r) => server.listen(0, '127.0.0.1', r));

// --harness: prove the static server and the route list work, without a browser (runs anywhere).
if (process.argv.includes('--harness')) {
  await listen();
  const port = server.address().port;
  const get = (p) => fetch(`http://127.0.0.1:${port}${p}`);
  const [index, d, js] = await Promise.all([get('/index.html'), get('/_core/atlas.data.js'), get('/_core/atlas.js')]);
  const body = await index.text();
  server.close();
  const ok = index.status === 200 && body.includes('<html') && d.status === 200 && js.status === 200 && routes.length > 100;
  console.log(`${ok ? 'harness ok' : 'harness failed'}: index.html ${index.status}, atlas.data.js ${d.status}, atlas.js ${js.status}, ${routes.length} routes`);
  process.exit(ok ? 0 : 1);
}

const playwright = await import('playwright').catch(() => null);
if (!playwright) {
  console.error(`Playwright is not installed. Run: npm i -D playwright && npx playwright install ${browserName}`);
  process.exit(2);
}

await listen();
const base = `http://127.0.0.1:${server.address().port}/index.html`;

const browser = await playwright[browserName].launch();
const page = await browser.newPage();
let failures = 0;
const notes = [];

page.on('console', (m) => { if (m.type() === 'error') notes.push({ kind: 'console', text: m.text() }); });
page.on('pageerror', (e) => notes.push({ kind: 'pageerror', text: String((e && e.message) || e) }));

for (const route of routes) {
  notes.length = 0;
  // The docs browser routes a component page as #c/<name>. A bare #<name> silently falls back to
  // Overview, which would make every route pass without testing anything.
  await page.goto(`${base}#c/${route}`, { waitUntil: 'load' });
  // The browser renders the route after load; give it a frame to settle before reading.
  await page.waitForTimeout(120);
  const rendered = await page.evaluate(() => {
    const main = document.querySelector('main') || document.body;
    return {
      text: (main.textContent || '').trim().length,
      title: (document.title || '').trim(),
      hash: location.hash,
    };
  });
  if (!rendered.text) notes.push({ kind: 'empty', text: 'the route rendered no text' });
  // A route that falls back to Overview rendered fine, so only the title and the hash catch it.
  if (/^overview\b/i.test(rendered.title) && route !== 'overview') {
    notes.push({ kind: 'fallback', text: `the route opened Overview instead of the ${route} specification` });
  }
  if (rendered.hash !== `#c/${route}`) notes.push({ kind: 'route', text: `landed on ${rendered.hash || '(no hash)'}` });
  if (notes.length) {
    failures += 1;
    console.log(`FAIL ${route}`);
    for (const n of notes) console.log(`  ${n.kind}: ${n.text.split('\n')[0].slice(0, 200)}`);
  }
}

await browser.close();
server.close();

if (failures) {
  console.log(`\n${failures} of ${routes.length} routes reported a problem in ${browserName}.`);
  process.exit(1);
}
console.log(`${routes.length} routes loaded clean in ${browserName}: no console errors, no page errors, every route rendered.`);
