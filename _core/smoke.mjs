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
const specNames = new Set(D.specs.map((s) => s.name));
const pageRoutes = [...((D.guides && D.guides.pages && D.guides.pages.guides) || []), ...((D.guides && D.guides.pages && D.guides.pages.foundations) || [])].map((p) => p.id).filter((id) => id !== 'overview' && id !== 'canvas' && !specNames.has(id));
const routes = [...D.specs.map((s) => s.name), ...pageRoutes];
const hashFor = (r) => (specNames.has(r) ? `#c/${r}` : `#${r}`);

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

const telemetryHits = [];
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && decodeURIComponent((req.url || '/').split('?')[0]) === '/__telemetry') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => { try { telemetryHits.push(JSON.parse(body)); } catch (e) { telemetryHits.push({ raw: body }); } res.writeHead(204); res.end(); });
    return;
  }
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
  const ok = index.status === 200 && body.includes('<html') && body.includes('id="ds-mega"') && body.includes('id="ds-menu-toggle"') && d.status === 200 && js.status === 200 && routes.length > 100;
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

// --widths adds the responsive pass: every route at each width, failing on a page that scrolls
// sideways and on an interactive control smaller than the 24px minimum target.
const widths = process.argv.includes('--widths') ? [320, 375, 414, 768, 1024, 1440, 2560] : [1280];

const browser = await playwright[browserName].launch();
const page = await browser.newPage();
let failures = 0;
const notes = [];

page.on('console', (m) => { if (m.type() === 'error') notes.push({ kind: 'console', text: m.text() }); });
page.on('pageerror', (e) => notes.push({ kind: 'pageerror', text: String((e && e.message) || e) }));

for (const width of widths) {
await page.setViewportSize({ width, height: 900 });
for (const route of routes) {
  notes.length = 0;
  // The docs browser routes a component page as #c/<name>. A bare #<name> silently falls back to
  // Overview, which would make every route pass without testing anything.
  await page.goto(`${base}${hashFor(route)}`, { waitUntil: 'load' });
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
  if (rendered.hash !== hashFor(route)) notes.push({ kind: 'route', text: `landed on ${rendered.hash || '(no hash)'}` });
  // The content area only: the documentation page's own sidebar is not an Atlas component.
  const fit = await page.evaluate(() => {
    const main = document.querySelector('main') || document.body;
    const over = main.scrollWidth - main.clientWidth;
    // Controls, not inline links or the native box of a checkbox whose label is the target.
    const sel = 'button, [role="button"], input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select, textarea';
    const small = [...main.querySelectorAll(sel)]
      .filter((el) => !el.closest('label') && el.offsetParent !== null)
      .filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.height && (r.width < 24 || r.height < 24); })
      .slice(0, 3).map((el) => `${el.tagName.toLowerCase()}.${(el.className || '').toString().split(' ')[0]} ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`);
    return { over, small };
  });
  if (fit.over > 1) notes.push({ kind: 'overflow', text: `the page scrolls ${fit.over}px sideways at ${width}px` });
  if (fit.small.length) notes.push({ kind: 'target', text: `under 24px at ${width}px: ${fit.small.join(', ')}` });
  if (notes.length) {
    failures += 1;
    console.log(`FAIL ${route}${widths.length > 1 ? ` at ${width}px` : ''}`);
    for (const n of notes) console.log(`  ${n.kind}: ${n.text.split('\n')[0].slice(0, 200)}`);
  }
}

}
// Interaction check: removing a tooltip and its trigger while the show delay is pending must not throw
// (WebKit raises InvalidStateError from showPopover on a disconnected element).
await page.setViewportSize({ width: 1280, height: 900 });
notes.length = 0;
await page.goto(`${base}#overview`, { waitUntil: 'load' });
await page.waitForTimeout(120);
await page.evaluate(() => {
  const host = document.createElement('div');
  host.id = 'smoke-tooltip';
  host.innerHTML = '<button type="button" id="smoke-tip-btn">Info</button><div class="atlas-tooltip" id="smoke-tip">Helpful text</div>';
  document.body.append(host);
  window.Atlas.init(host);
});
await page.hover('#smoke-tip-btn');
await page.waitForTimeout(80);
await page.evaluate(() => document.getElementById('smoke-tooltip')?.remove());
await page.waitForTimeout(450);
if (notes.length) {
  failures += 1;
  console.log('FAIL interaction: tooltip removed mid-delay');
  for (const n of notes) console.log(`  ${n.kind}: ${n.text.split('\n')[0].slice(0, 200)}`);
}

// API surface: window.Atlas exports exactly the documented JavaScript API.
notes.length = 0;
const api = await page.evaluate(() => ({
  exported: Object.keys(window.Atlas || {}).sort(),
  documented: ((window.ATLAS_DATA && window.ATLAS_DATA.guides && window.ATLAS_DATA.guides.api) || []).map((a) => a.name).sort(),
}));
if (JSON.stringify(api.exported) !== JSON.stringify(api.documented)) {
  failures += 1;
  console.log(`FAIL api-keys: exported ${api.exported.join(',')} | documented ${api.documented.join(',')}`);
}

// Telemetry: off by default. track() and flush() before enable() must queue and send nothing.
notes.length = 0;
await page.goto(`${base}#overview`, { waitUntil: 'load' });
await page.waitForTimeout(120);
const telemetryOff = await page.evaluate(() => {
  const t = window.Atlas && window.Atlas.telemetry;
  if (!t) return { ok: false };
  const badEndpoints = [t.enable(''), t.enable('javascript:alert(1)'), t.enable('ftp://example.com/x')];
  return { ok: true, enabled: t.enabled(), pending: t.pending(), sent: t.sent(), tracked: t.track('component.render', { component: 'button' }), flushed: t.flush(), badEndpoints: badEndpoints.every((x) => x === false) };
});
await page.waitForTimeout(200);
if (!telemetryOff.ok || telemetryOff.enabled !== false || telemetryOff.pending !== 0 || telemetryOff.sent !== 0 || telemetryOff.tracked !== false || telemetryOff.flushed !== false || telemetryOff.badEndpoints !== true || telemetryHits.length !== 0) {
  failures += 1;
  console.log('FAIL telemetry-default: ' + JSON.stringify(telemetryOff) + ' server hits ' + telemetryHits.length);
}
// Opt-in: enable(same-origin endpoint) then track queues, flush sends one batch, disable stops.
const telemetryOn = await page.evaluate(async (endpoint) => {
  const t = window.Atlas.telemetry;
  const on = t.enable(endpoint, { intervalMs: 60000 });
  const rejected = t.track('not.a.real.event', { x: 1 });
  const tracked = t.track('component.render', { component: 'button', count: 2 });
  const pending = t.pending();
  const flushed = t.flush();
  await new Promise((r) => setTimeout(r, 200));
  const sent = t.sent();
  t.track('a11y.finding', { rule: 'color-contrast' });
  t.disable();
  const afterDisable = t.track('flow.ship', { flow: 'login' });
  const pendingAfter = t.pending();
  await new Promise((r) => setTimeout(r, 100));
  return { on, rejected, tracked, pending, flushed, sent, afterDisable, pendingAfter, enabled: t.enabled() };
}, `http://127.0.0.1:${server.address().port}/__telemetry`);
const hit = telemetryHits[telemetryHits.length - 1];
const hitEvents = hit && Array.isArray(hit.events) ? hit.events : [];
if (!telemetryOn.on || telemetryOn.rejected !== false || telemetryOn.tracked !== true || telemetryOn.pending !== 1 || telemetryOn.flushed !== true || telemetryOn.sent !== 1 || telemetryOn.afterDisable !== false || telemetryOn.pendingAfter !== 0 || telemetryOn.enabled !== false || telemetryHits.length !== 1 || hitEvents.length !== 1 || hitEvents[0].event !== 'component.render' || hitEvents[0].props.component !== 'button') {
  failures += 1;
  console.log('FAIL telemetry-optin: ' + JSON.stringify(telemetryOn) + ' hits ' + JSON.stringify(telemetryHits));
}

// Shell: the top-bar Menu button opens the mega panel (click, search, focus trap, Esc, click outside, small-screen sheet).
await page.setViewportSize({ width: 1280, height: 900 });
notes.length = 0;
await page.goto(`${base}#overview`, { waitUntil: 'load' });
await page.waitForTimeout(150);
await page.click('#ds-menu-toggle');
await page.waitForTimeout(100);
const menuOpenState = await page.evaluate(() => {
  const m = document.getElementById('ds-mega'), t = document.getElementById('ds-menu-toggle');
  const heads = [...m.querySelectorAll('h2, h3')].map((h) => h.textContent.replace(/\s+/g, ' ').trim());
  return {
    open: !m.hidden, expanded: t.getAttribute('aria-expanded'), focused: document.activeElement === document.getElementById('ds-filter'),
    links: m.querySelectorAll('a[href]').length, guides: heads.includes('Guides'), foundations: heads.includes('Foundations'),
    components: heads.includes('Components'), forms: heads.includes('Forms'), overlays: heads.includes('Overlays'), data: heads.includes('Data display'),
    sidebar: !!document.querySelector('.ds-side, .ds-shell'),
  };
});
if (!menuOpenState.open || menuOpenState.expanded !== 'true' || !menuOpenState.focused || menuOpenState.links < 130 || !menuOpenState.guides || !menuOpenState.foundations || !menuOpenState.components || !menuOpenState.forms || !menuOpenState.overlays || !menuOpenState.data || menuOpenState.sidebar) {
  failures += 1;
  console.log('FAIL menu-open: ' + JSON.stringify(menuOpenState));
}
const menuList = () => page.evaluate(() => {
  const m = document.getElementById('ds-mega');
  const f = [...m.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])')].filter((el) => !el.hidden && el.getClientRects().length);
  return { first: f[0] && (f[0].id || f[0].textContent.trim().slice(0, 20)), count: f.length };
});
const menuFocus = () => page.evaluate(() => document.activeElement && (document.activeElement.id || document.activeElement.textContent.trim().slice(0, 20)));
const mlist = await menuList();
await page.evaluate(() => { const m = document.getElementById('ds-mega'); const f = [...m.querySelectorAll('a[href], button:not([disabled]), input:not([disabled])')].filter((el) => !el.hidden && el.getClientRects().length); f[f.length - 1].focus(); });
await page.keyboard.press('Tab');
const forwardTo = await menuFocus();
if (mlist.count < 50 || forwardTo !== mlist.first) { failures += 1; console.log(`FAIL menu-trap: Tab from the last control landed on ${forwardTo}, expected ${mlist.first}`); }
await page.type('#ds-filter', 'calendar');
await page.waitForTimeout(80);
const filtered = await page.evaluate(() => ({ links: document.querySelectorAll('#ds-nav a[href]').length, status: document.getElementById('ds-filter-status').textContent, clearShown: !document.getElementById('ds-filter-clear').hidden }));
if (!filtered.links || filtered.links > 12 || !/match/.test(filtered.status) || !filtered.clearShown) { failures += 1; console.log('FAIL menu-search: ' + JSON.stringify(filtered)); }
await page.keyboard.press('Escape');
await page.waitForTimeout(80);
const closed = await page.evaluate(() => ({ hidden: document.getElementById('ds-mega').hidden, expanded: document.getElementById('ds-menu-toggle').getAttribute('aria-expanded'), focus: document.activeElement && document.activeElement.id }));
if (!closed.hidden || closed.expanded !== 'false' || closed.focus !== 'ds-menu-toggle') { failures += 1; console.log('FAIL menu-close: ' + JSON.stringify(closed)); }
await page.keyboard.press('/');
await page.waitForTimeout(80);
const slashOpen = await page.evaluate(() => !document.getElementById('ds-mega').hidden && document.activeElement === document.getElementById('ds-filter'));
if (!slashOpen) { failures += 1; console.log('FAIL menu-slash: "/" did not open the menu with search focused'); }
await page.evaluate(() => document.getElementById('ds-mega-scrim').click());
await page.waitForTimeout(80);
if (!(await page.evaluate(() => document.getElementById('ds-mega').hidden))) { failures += 1; console.log('FAIL menu-outside: clicking outside the panel did not close it'); }
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}#overview`, { waitUntil: 'load' });
await page.waitForTimeout(120);
await page.click('#ds-menu-toggle');
await page.waitForTimeout(100);
const sheet = await page.evaluate(() => { const m = document.getElementById('ds-mega'), r = m.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), vw: window.innerWidth, vh: window.innerHeight, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
if (sheet.h < sheet.vh - 1 || sheet.w < sheet.vw - 1 || sheet.overflow > 0) { failures += 1; console.log('FAIL menu-sheet: ' + JSON.stringify(sheet)); }
await page.keyboard.press('Escape');
await page.setViewportSize({ width: 1280, height: 900 });

await browser.close();
server.close();

if (failures) {
  console.log(`\n${failures} of ${routes.length} routes reported a problem in ${browserName}.`);
  process.exit(1);
}
console.log(`${routes.length} routes x ${widths.length} width${widths.length > 1 ? 's' : ''} loaded clean in ${browserName}: no console errors, no page errors, every route rendered${widths.length > 1 ? ', no sideways scroll, no target under 24px' : ''}.`);
