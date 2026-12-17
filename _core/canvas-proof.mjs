#!/usr/bin/env node
/**
 * Canvas proof. Loads the Canvas page (#canvas) in Chromium, Firefox and WebKit and drives the
 * whole flow: zoom fit and zoom controls, add from the palette, nest by drag, reorder by drag,
 * switch device, edit the inspector and undo, seed a template example, delete and clear selection,
 * read and check the exported markup, reload and confirm persistence, drag at non-100% zoom,
 * and the responsive layout at 320, 390, 768 and 1280 (no sideways overflow, panels collapse).
 * Any console error or page error fails the engine.
 *
 *   node _core/canvas-proof.mjs                 (chromium, firefox and webkit)
 *   node _core/canvas-proof.mjs --browser webkit
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const playwright = await import('playwright').catch(() => null);
if (!playwright) { console.error('Playwright is not installed.'); process.exit(2); }

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
};
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(root, rel === '/' ? 'index.html' : rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/index.html`;

// The same class universe the build checks examples against.
const cssText = fs.readFileSync(path.join(root, '_core/atlas.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const jsText = fs.readFileSync(path.join(root, '_core/atlas.js'), 'utf8');
const atlasClasses = new Set([...cssText.matchAll(/\.(atlas-[\w-]+)/g)].map((m) => m[1]));
for (const m of jsText.matchAll(/['"` .](atlas-[a-z][\w-]*)/g)) atlasClasses.add(m[1]);

const argEngine = (() => { const i = process.argv.indexOf('--browser'); return i > -1 ? process.argv[i + 1] : null; })();
const engines = argEngine ? [argEngine] : ['chromium', 'firefox', 'webkit'];

const check = (cond, msg, fails) => { if (!cond) fails.push(msg); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const resetScroll = async (page) => page.evaluate(() => { const h = document.documentElement; const prev = h.style.scrollBehavior; h.style.scrollBehavior = 'auto'; window.scrollTo(0, 0); h.style.scrollBehavior = prev; });
const showPaletteItem = async (page, sel) => {
  await page.evaluate((s) => {
    const h = document.documentElement; h.style.scrollBehavior = 'auto';
    const app = document.getElementById('cv-app');
    window.scrollTo(0, Math.max(0, app.getBoundingClientRect().top + window.scrollY - 64));
    const list = document.getElementById('cv-palette');
    const el = document.querySelector(s);
    list.scrollTop += (el.getBoundingClientRect().top - list.getBoundingClientRect().top) - 24;
    const vp = document.querySelector('.ds-cv-vp'); vp.scrollLeft = 0; vp.scrollTop = 0;
    const st = document.getElementById('cv-stage'); st.scrollLeft = 0; st.scrollTop = 0;
  }, sel);
  await sleep(80);
};

async function dragPoint(page, from, toX, toY, expectIndicator) {
  const fb = await from.boundingBox();
  if (!fb) throw new Error('drag source has no box');
  const sx = fb.x + Math.min(fb.width / 2, 60), sy = fb.y + fb.height / 2;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  for (let i = 1; i <= 14; i += 1) await page.mouse.move(sx + (toX - sx) * i / 14, sy + (toY - sy) * i / 14);
  await sleep(60);
  let indicator = false;
  if (expectIndicator) indicator = await page.evaluate(() => { const el = document.getElementById('cv-indicator'); return !!el && !el.hidden; });
  await page.mouse.up();
  await sleep(120);
  return indicator;
}

let allOk = true;
for (const engine of engines) {
  const fails = [];
  const errors = [];
  const browser = await playwright[engine].launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  // Firefox headless skips the optional cross-document view transition on reload and logs it as a console error
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    if (engine === 'firefox' && /Skipped ViewTransition due to document being hidden/.test(text)) return;
    errors.push('console: ' + text);
  });
  page.on('pageerror', (e) => errors.push('pageerror: ' + String((e && e.message) || e)));
  const markup = () => page.evaluate(() => document.getElementById('cv-code').textContent);

  await page.goto(base + '#canvas', { waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(200);

  // page present, default is one empty stack, no sideways scroll of main
  check(await page.evaluate(() => !!document.getElementById('cv-app')), 'canvas app not mounted', fails);
  check(await page.evaluate(() => document.querySelectorAll('#cv-blocks > [data-cv-container]').length === 1), 'default canvas is not one stack', fails);
  const over = await page.evaluate(() => { const m = document.querySelector('main'); return m.scrollWidth - m.clientWidth; });
  check(over <= 1, `main scrolls ${over}px sideways`, fails);
  const navLink = await page.evaluate(() => [...document.querySelectorAll('a[href="#canvas"]')].length);
  check(navLink >= 2, 'canvas is not linked from both the top bar and the sidebar', fails);

  // Zoom opens in fit-to-width: the frame is scaled to the stage, the label matches and Fit is pressed
  const fit0 = await page.evaluate(() => {
    const frame = document.getElementById('cv-frame'), vp = document.querySelector('.ds-cv-vp');
    const cs = getComputedStyle(vp);
    return {
      fit: document.getElementById('cv-zoom-fit').getAttribute('aria-pressed'),
      label: document.getElementById('cv-zoom-label').textContent,
      scale: Number(document.getElementById('cv-canvas').getAttribute('data-scale')),
      painted: frame.getBoundingClientRect().width,
      avail: vp.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0),
    };
  });
  check(fit0.fit === 'true', 'default zoom is not fit to width', fails);
  check(fit0.painted <= fit0.avail + 1.5, `fit zoom paints the frame ${Math.round(fit0.painted)}px inside ${Math.round(fit0.avail)}px`, fails);
  check(Math.abs(parseFloat(fit0.label) - fit0.scale * 100) <= 1, `zoom label ${fit0.label} does not match scale ${fit0.scale}`, fails);
  // Reset to 100% so the fixed-width checks below measure the frame at its logical size
  await page.click('#cv-zoom-label');
  await sleep(100);
  check((await page.textContent('#cv-zoom-label')) === '100%', 'zoom reset button did not set 100%', fails);
  check(await page.evaluate(() => { const m = document.querySelector('main'); return m.scrollWidth - m.clientWidth <= 1; }), 'main scrolls sideways at 100% zoom', fails);

  // 0. Grid overlay: on by default, 12 columns on desktop, 16px gutters, 24px margins, pointer events off
  const grid0 = await page.evaluate(() => {
    const g = document.getElementById('cv-grid'); if (!g) return null;
    const cs = getComputedStyle(g);
    return { hidden: g.hidden, cols: g.getAttribute('data-cols'), gap: g.getAttribute('data-gap'), margin: g.getAttribute('data-margin'), n: g.children.length, pe: cs.pointerEvents, z: Number(cs.zIndex) };
  });
  check(!!grid0 && !grid0.hidden, 'grid overlay is missing or hidden by default', fails);
  check(grid0 && grid0.cols === '12' && grid0.n === 12, `desktop grid overlay has ${grid0 && grid0.n} columns, expected 12`, fails);
  check(grid0 && grid0.gap === '16' && grid0.margin === '24', `desktop grid overlay gap/margin is ${grid0 && grid0.gap}/${grid0 && grid0.margin}, expected 16/24`, fails);
  check(grid0 && grid0.pe === 'none', 'grid overlay blocks pointer events', fails);
  check(grid0 && grid0.z > 0, 'grid overlay is not layered above the stage', fails);

  // 1. Clear, then add a button and a stack from the palette by click
  await page.click('#cv-clear');
  await sleep(80);
  await page.click('#cv-palette [data-pal="spec:button"]');
  await sleep(80);
  await page.click('#cv-palette [data-pal="layout:stack"]');
  await sleep(80);
  let m = await markup();
  check(m.includes('<button type="button" class="atlas-button" data-variant="primary">Save changes</button>'), 'palette button was not added', fails);
  check((m.match(/class="atlas-stack"/g) || []).length === 2, 'palette stack was not added', fails);
  const rows1 = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  check(rows1 === 3, `expected 3 outline rows after adding, got ${rows1}`, fails);

  // 2. Drag a component from the palette into the first stack
  const alertItem = page.locator('#cv-palette [data-pal="spec:alert"]');
  await alertItem.scrollIntoViewIfNeeded();
  const stack1 = page.locator('#cv-blocks > [data-cv-container]').first();
  await stack1.scrollIntoViewIfNeeded();
  await page.evaluate(() => { const vp = document.querySelector('.ds-cv-vp'); vp.scrollLeft = 0; vp.scrollTop = 0; const s = document.getElementById('cv-stage'); s.scrollTop = 0; s.scrollLeft = 0; });
  const stBox = await page.locator('#cv-stage').boundingBox();
  const sb = await stack1.boundingBox();
  const px = Math.max(sb.x, stBox.x) + 40, py = sb.y + sb.height / 2;
  const ind = await dragPoint(page, alertItem, px, py, true);
  check(ind, 'no drop indicator shown while dragging over the stack', fails);
  m = await markup();
  check(/<div class="atlas-stack" data-gap="4">\s*<div class="atlas-alert" data-tone="warning">/.test(m), 'dragged component did not land inside the stack', fails);
  const rows2 = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  check(rows2 === 4, `expected 4 outline rows after nesting, got ${rows2}`, fails);

  // 3. Add a page header, then drag it above the button (reorder two siblings)
  await page.click('#cv-palette [data-pal="spec:page-header"]');
  await sleep(80);
  await page.evaluate(() => { const s = document.getElementById('cv-stage'); s.scrollTop = 0; s.scrollLeft = 0; });
  const hdrRow = page.locator('#cv-tree [data-cv-tree]', { hasText: 'Page header' }).first();
  await hdrRow.scrollIntoViewIfNeeded();
  const saveBtn = page.locator('#cv-blocks button.atlas-button', { hasText: 'Save changes' });
  await saveBtn.scrollIntoViewIfNeeded();
  await page.evaluate(() => { const vp = document.querySelector('.ds-cv-vp'); vp.scrollLeft = 0; vp.scrollTop = 0; const s = document.getElementById('cv-stage'); s.scrollTop = 0; s.scrollLeft = 0; });
  const bb = await saveBtn.boundingBox();
  const ind2 = await dragPoint(page, hdrRow, bb.x + bb.width / 2, bb.y + 4, true);
  check(ind2, 'no drop indicator shown while reordering', fails);
  m = await markup();
  const orderRows = await page.evaluate(() => [...document.querySelectorAll('#cv-tree .ds-cv-tname')].map((x) => x.textContent));
  check(orderRows.join('|') === 'Stack|Alert|Page header|Button|Stack', `reorder landed as ${orderRows.join('|')}`, fails);
  check(m.indexOf('Acme Trading Co.') > -1 && m.indexOf('Acme Trading Co.') < m.indexOf('Save changes'), 'page header was not moved above the button', fails);

  // 4. Device switch: Mobile, Tablet and back to Desktop
  await page.click('#cv-device-mobile');
  await sleep(80);
  check(await page.evaluate(() => document.getElementById('cv-frame').getAttribute('data-device') === 'mobile'), 'device did not switch to mobile', fails);
  check((await page.textContent('#cv-device-label')).includes('Mobile · 390px'), 'mobile label missing', fails);
  const wm = await page.evaluate(() => Math.round(document.getElementById('cv-frame').getBoundingClientRect().width));
  check(wm === 390, `mobile frame is ${wm}px wide, expected 390`, fails);
  const gm = await page.evaluate(() => { const g = document.getElementById('cv-grid'); return { cols: g.getAttribute('data-cols'), n: g.children.length, margin: g.getAttribute('data-margin') }; });
  check(gm.cols === '4' && gm.n === 4 && gm.margin === '16', `mobile grid overlay is ${gm.n} columns with ${gm.margin}px margins, expected 4 and 16`, fails);
  await page.click('#cv-device-tablet');
  await sleep(60);
  const wt = await page.evaluate(() => Math.round(document.getElementById('cv-frame').getBoundingClientRect().width));
  check(wt === 768 && (await page.textContent('#cv-device-label')).includes('768px'), `tablet frame is ${wt}px`, fails);
  const gt = await page.evaluate(() => { const g = document.getElementById('cv-grid'); return { cols: g.getAttribute('data-cols'), n: g.children.length, margin: g.getAttribute('data-margin') }; });
  check(gt.cols === '8' && gt.n === 8 && gt.margin === '24', `tablet grid overlay is ${gt.n} columns with ${gt.margin}px margins, expected 8 and 24`, fails);
  await page.click('#cv-device-desktop');
  await sleep(60);
  check(await page.evaluate(() => document.getElementById('cv-frame').getAttribute('data-device') === 'desktop'), 'device did not switch back to desktop', fails);
  check((await page.textContent('#cv-device-label')).includes('Desktop · 1280px'), 'desktop label missing', fails);
  const gd = await page.evaluate(() => { const g = document.getElementById('cv-grid'); return { cols: g.getAttribute('data-cols'), n: g.children.length }; });
  check(gd.cols === '12' && gd.n === 12, `desktop grid overlay is ${gd.n} columns after switching back, expected 12`, fails);

  // grid overlay toggle
  await page.click('#cv-grid-btn');
  await sleep(60);
  const gridOff = await page.evaluate(() => ({ hidden: document.getElementById('cv-grid').hidden, pressed: document.getElementById('cv-grid-btn').getAttribute('aria-pressed'), n: document.getElementById('cv-grid').children.length }));
  check(gridOff.hidden && gridOff.pressed === 'false' && gridOff.n === 0, 'grid overlay toggle did not hide the guides', fails);
  await page.click('#cv-grid-btn');
  await sleep(60);
  const gridOn = await page.evaluate(() => ({ hidden: document.getElementById('cv-grid').hidden, pressed: document.getElementById('cv-grid-btn').getAttribute('aria-pressed'), n: document.getElementById('cv-grid').children.length }));
  check(!gridOn.hidden && gridOn.pressed === 'true' && gridOn.n === 12, 'grid overlay toggle did not bring the 12 guides back', fails);

  // 5. Select the first stack in the outline, change Gap to 6 in the inspector
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(80);
  check(await page.evaluate(() => !!document.querySelector('#cv-inspector #cv-attr-data-gap')), 'gap control missing for stack', fails);
  await page.selectOption('#cv-inspector #cv-attr-data-gap', '6');
  await sleep(100);
  m = await markup();
  check(m.includes('<div class="atlas-stack" data-gap="6">'), 'inspector gap change not in markup', fails);
  check(/<div class="atlas-stack" data-gap="6">\s*<div class="atlas-alert"/.test(m), 'stack lost its child after the inspector change', fails);

  // 6. Delete the button with the keyboard; Escape clears a selection
  const btnId = await page.evaluate(() => { const r = [...document.querySelectorAll('#cv-tree [data-cv-tree]')].find((x) => x.querySelector('.ds-cv-tname').textContent === 'Button'); return r && r.getAttribute('data-cv-tree'); });
  check(!!btnId, 'button row missing from outline', fails);
  await page.click(`#cv-tree [data-cv-tree="${btnId}"]`);
  await sleep(60);
  await page.keyboard.press('Delete');
  await sleep(100);
  m = await markup();
  check(!m.includes('Save changes'), 'Delete key did not remove the selected block', fails);
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(60);
  await page.keyboard.press('Escape');
  await sleep(60);
  check(await page.evaluate(() => document.querySelectorAll('#cv-tree .is-sel').length === 0), 'Escape did not clear the selection', fails);
  // plus the inspector actions: duplicate then Move up
  await page.click('#cv-tree [data-cv-tree] >> nth=0', { button: 'right' });
  await sleep(60);
  const rowsBeforeDup = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  await page.click('#cv-menu [data-cv-menu="dup"]');
  await sleep(80);
  const rowsAfterDup = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  check(rowsAfterDup === rowsBeforeDup + 2, `duplicate added ${rowsAfterDup - rowsBeforeDup} rows, expected 2 (the stack and its child)`, fails);
  await page.keyboard.press('Delete');
  await sleep(80);

  // 7. Seed a template: example 0 then example 1 from the select
  await page.selectOption('#cv-tpl', 'template-transfer');
  await sleep(60);
  const exTitles = await page.evaluate(() => [...document.querySelectorAll('#cv-tpl-example option')].map((o) => o.textContent));
  check(exTitles.length === 3, `template-transfer shows ${exTitles.length} examples, expected 3`, fails);
  await page.click('#cv-tpl-load');
  await sleep(200);
  m = await markup();
  check(m.includes('Transfer money') && m.includes('atlas-page-header') && m.includes('atlas-stepper'), 'template example 0 was not seeded', fails);
  const tplRows = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  check(tplRows > 3, `template was not parsed into selectable blocks (${tplRows} rows)`, fails);
  check(await page.evaluate(() => document.querySelectorAll('#cv-blocks [data-cv-id]').length > 3), 'template blocks are not selectable on the stage', fails);
  await page.selectOption('#cv-tpl-example', '1');
  await page.click('#cv-tpl-load');
  await sleep(200);
  m = await markup();
  check(m.includes('Check the transfer'), 'template example 1 was not seeded', fails);

  // delete one block of the seeded template via the outline context menu
  const tplRows2 = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  const lastRow = page.locator('#cv-tree [data-cv-tree]').last();
  await lastRow.click({ button: 'right' });
  await sleep(60);
  await page.click('#cv-menu [data-cv-menu="del"]');
  await sleep(100);
  const tplRows3 = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  check(tplRows3 < tplRows2, 'inspector delete did not remove a block', fails);

  // reload example 0 for the export and persistence checks (editable seeded markup)
  await page.selectOption('#cv-tpl-example', '0');
  await page.click('#cv-tpl-load');
  await sleep(200);

  // 8. Export: open the Code panel, read the markup and check it
  await page.click('#cv-code-btn');
  await sleep(120);
  m = await markup();
  check(m.startsWith('<!doctype html>\n<html lang="en" dir="ltr" data-theme="light" data-brand="default" data-density="comfortable">'), 'export skeleton head line missing', fails);
  const headOrder = ['_core/atlas.css', '_custom/custom.css', '_core/atlas.js'].map((x) => m.indexOf(x));
  check(headOrder.every((i) => i > -1) && headOrder[0] < headOrder[1] && headOrder[1] < headOrder[2], 'the three asset links are not in pack order', fails);
  check(m.includes('<head>') && m.includes('</head>') && m.includes('<body>') && m.includes('</body>'), 'page skeleton incomplete', fails);
  check(m.includes('Transfer money') && m.includes('<div class="atlas-stack" data-gap="6">'), 'seeded template markup missing from export', fails);
  check(!/\sstyle\s*=/i.test(m), 'export contains an inline style', fails);
  check(!/class="[^"]*\bds-/.test(m), 'export contains a ds- scaffolding class', fails);
  check(!/<script/i.test(m.replace(/<script src="_core\/atlas\.js"><\/script>/, '')), 'export contains an example script', fails);
  check(!/ds-cv-grid|ds-cv-col|cv-grid/.test(m), 'grid overlay leaked into the exported markup', fails);
  const exportedClasses = new Set();
  for (const x of m.matchAll(/class="([^"]*)"/g)) for (const c of x[1].split(/\s+/)) if (c.startsWith('atlas-')) exportedClasses.add(c);
  const unknown = [...exportedClasses].filter((c) => !atlasClasses.has(c));
  check(unknown.length === 0, `export has classes not in the stylesheet: ${unknown.slice(0, 5).join(', ')}`, fails);
  check(['atlas-stack', 'atlas-page-header', 'atlas-stepper', 'atlas-button'].every((c) => exportedClasses.has(c)), 'expected atlas classes missing from export', fails);
  const status = await page.evaluate(() => ({ ok: document.getElementById('cv-code-status').getAttribute('data-ok'), text: document.getElementById('cv-code-status').textContent }));
  check(status.ok === 'true' && /^Clean markup/.test(status.text), `code status not clean: ${status.text}`, fails);
  // Download canvas.html
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#cv-download')]);
  check(download.suggestedFilename() === 'canvas.html', `download named ${download.suggestedFilename()}`, fails);
  const dlPath = await download.path();
  check(dlPath && fs.readFileSync(dlPath, 'utf8') === m, 'downloaded canvas.html does not match the shown markup', fails);

  // 9. Persistence: switch device, reload, compare
  await page.click('#cv-device-tablet');
  await sleep(80);
  const before = await markup();
  const rowsBefore = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(250);
  check(await page.evaluate(() => document.getElementById('cv-frame').getAttribute('data-device') === 'tablet'), 'device did not survive a reload', fails);
  check((await page.textContent('#cv-device-label')).includes('Tablet · 768px'), 'tablet label missing after reload', fails);
  await page.click('#cv-code-btn');
  await sleep(120);
  const after = await markup();
  const rowsAfter = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  check(rowsAfter === rowsBefore, `blocks did not survive a reload (${rowsBefore} then ${rowsAfter})`, fails);
  check(after === before, 'exported markup changed after a reload', fails);
  check(after.includes('Transfer money') && after.includes('data-gap="6"'), 'persisted markup lost the seeded template or inspector change', fails);
  const gAfter = await page.evaluate(() => { const g = document.getElementById('cv-grid'); return { hidden: g.hidden, cols: g.getAttribute('data-cols'), n: g.children.length }; });
  check(!gAfter.hidden && gAfter.cols === '8' && gAfter.n === 8, `grid overlay after reload is ${gAfter.n} columns, expected 8 on tablet`, fails);

  // grid overlay off state survives a reload
  await page.click('#cv-grid-btn');
  await sleep(60);
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(200);
  const gOffAfter = await page.evaluate(() => ({ hidden: document.getElementById('cv-grid').hidden, pressed: document.getElementById('cv-grid-btn').getAttribute('aria-pressed') }));
  check(gOffAfter.hidden && gOffAfter.pressed === 'false', 'grid overlay off state did not survive a reload', fails);

  // 10. Inspector edit and undo (button and keyboard), and Clear can be undone
  await page.click('#cv-device-desktop');
  await sleep(60);
  await page.click('#cv-zoom-label');
  await sleep(80);
  const gapVal = () => page.evaluate(() => { const s = document.querySelector('#cv-inspector #cv-attr-data-gap'); return s ? s.value : null; });
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(80);
  const gapBefore = await gapVal();
  check(gapBefore !== null, 'gap control missing for the undo check', fails);
  await page.selectOption('#cv-inspector #cv-attr-data-gap', '10');
  await sleep(100);
  check((await gapVal()) === '10' && (await markup()).includes('<div class="atlas-stack" data-gap="10">'), 'inspector edit to gap 10 not applied', fails);
  await page.click('#cv-undo');
  await sleep(100);
  check((await gapVal()) === gapBefore && !(await markup()).includes('<div class="atlas-stack" data-gap="10">'), 'Undo button did not restore the gap', fails);
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(60);
  await page.selectOption('#cv-inspector #cv-attr-data-gap', '8');
  await sleep(100);
  check((await gapVal()) === '8', 'second inspector edit not applied', fails);
  await page.keyboard.down('Control'); await page.keyboard.press('KeyZ'); await page.keyboard.up('Control');
  await sleep(100);
  check((await gapVal()) === gapBefore, `Ctrl+Z did not undo the inspector edit (gap ${await gapVal()}, expected ${gapBefore})`, fails);
  await page.click('#cv-clear');
  await sleep(80);
  check(!(await markup()).includes('Transfer money'), 'Clear did not empty the page', fails);
  await page.click('#cv-undo');
  await sleep(100);
  check((await markup()).includes('Transfer money'), 'Undo did not bring the cleared page back', fails);

  // 11. Zoom controls and keyboard: 100%, out, in, Ctrl + and -, Ctrl 0 fit
  await page.click('#cv-zoom-label');
  await sleep(80);
  const z100 = await page.evaluate(() => ({ label: document.getElementById('cv-zoom-label').textContent, w: Math.round(document.getElementById('cv-frame').getBoundingClientRect().width) }));
  check(z100.label === '100%' && z100.w === 1280, `desktop at 100% is ${z100.w}px, expected 1280`, fails);
  await page.click('#cv-zoom-out');
  await sleep(60);
  const zOut = await page.evaluate(() => Number(document.getElementById('cv-canvas').getAttribute('data-scale')));
  check(zOut < 1, `zoom out did not go below 100% (${zOut})`, fails);
  await page.click('#cv-zoom-in');
  await sleep(60);
  check((await page.textContent('#cv-zoom-label')) === '100%', `zoom in from below 100% did not return to 100% (${await page.textContent('#cv-zoom-label')})`, fails);
  await page.keyboard.down('Control'); await page.keyboard.press('Equal'); await page.keyboard.up('Control');
  await sleep(60);
  check(await page.evaluate(() => Number(document.getElementById('cv-canvas').getAttribute('data-scale')) > 1), 'Ctrl + did not zoom in', fails);
  await page.keyboard.down('Control'); await page.keyboard.press('Minus'); await page.keyboard.up('Control');
  await sleep(60);
  check((await page.textContent('#cv-zoom-label')) === '100%', 'Ctrl - did not return to 100%', fails);
  await page.keyboard.down('Control'); await page.keyboard.press('Digit0'); await page.keyboard.up('Control');
  await sleep(80);
  const zFitKey = await page.evaluate(() => {
    const vp = document.querySelector('.ds-cv-vp'), cs = getComputedStyle(vp);
    return {
      fit: document.getElementById('cv-zoom-fit').getAttribute('aria-pressed'),
      painted: document.getElementById('cv-frame').getBoundingClientRect().width,
      avail: vp.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0),
      scale: Number(document.getElementById('cv-canvas').getAttribute('data-scale')),
    };
  });
  check(zFitKey.fit === 'true' && zFitKey.painted <= zFitKey.avail + 1.5, 'Ctrl 0 did not fit the stage to width', fails);
  check(zFitKey.scale < 1, `fit scale at a 1280px viewport is ${zFitKey.scale}, expected below 1`, fails);
  await page.click('#cv-zoom-fit');
  await sleep(80);
  check((await page.locator('#cv-zoom-fit').getAttribute('aria-pressed')) === 'true', 'Fit width button did not set fit mode', fails);

  // 12. Drag still lands correctly at fit zoom and at 150%
  await page.click('#cv-clear');
  await sleep(100);
  await page.click('#cv-zoom-fit');
  await sleep(120);
  const stackFit = page.locator('#cv-blocks > [data-cv-container]').first();
  await showPaletteItem(page, '#cv-palette [data-pal="spec:button"]');
  const itemBtn = page.locator('#cv-palette [data-pal="spec:button"]');
  const sf = await stackFit.boundingBox();
  const vf = await page.locator('#cv-stage').boundingBox();
  const indF = await dragPoint(page, itemBtn, Math.max(sf.x, vf.x) + Math.min(30, sf.width / 2), sf.y + Math.min(sf.height / 2, vf.height / 2), true);
  check(indF, 'no drop indicator while dragging at fit zoom', fails);
  m = await markup();
  check(/<div class="atlas-stack" data-gap="4">\s*<button type="button" class="atlas-button" data-variant="primary">Save changes<\/button>/.test(m), 'drag at fit zoom did not land inside the stack', fails);

  await page.click('#cv-zoom-label');
  await sleep(60);
  await page.click('#cv-zoom-in'); await page.click('#cv-zoom-in'); await page.click('#cv-zoom-in');
  await sleep(100);
  const z150 = await page.evaluate(() => ({ label: document.getElementById('cv-zoom-label').textContent, scale: Number(document.getElementById('cv-canvas').getAttribute('data-scale')) }));
  check(z150.label === '150%' && z150.scale === 1.5, `zoom ladder did not reach 150% (${z150.label}, ${z150.scale})`, fails);
  await showPaletteItem(page, '#cv-palette [data-pal="spec:alert"]');
  const alertZoom = page.locator('#cv-palette [data-pal="spec:alert"]');
  const sf2 = await page.locator('#cv-blocks > [data-cv-container]').first().boundingBox();
  const vf2 = await page.locator('#cv-stage').boundingBox();
  const indZ = await dragPoint(page, alertZoom, Math.max(sf2.x, vf2.x) + 24, Math.max(sf2.y, vf2.y) + 24, true);
  check(indZ, 'no drop indicator while dragging at 150% zoom', fails);
  m = await markup();
  check(/<div class="atlas-stack" data-gap="4">\s*<div class="atlas-alert" data-tone="warning">/.test(m), 'drag at 150% zoom did not land inside the stack', fails);
  await page.click('#cv-zoom-fit');
  await sleep(80);

  // 13. Responsive: no sideways overflow at 1280/768/390/320 and panels collapse as designed
  for (const width of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + '?w=' + width + '#canvas', { waitUntil: 'load' });
    await page.waitForSelector('#cv-blocks');
    await sleep(250);
    const snap = () => page.evaluate(() => {
      const main = document.querySelector('main');
      const app = document.getElementById('cv-app');
      const pal = document.getElementById('cv-palette-panel'), side = document.getElementById('cv-side-panel');
      const stage = document.querySelector('.ds-cv-center'), vp = document.querySelector('.ds-cv-vp');
      const vis = (el) => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
      const box = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width, h: b.height }; };
      const cs = getComputedStyle(vp);
      return {
        vw: window.innerWidth, vh: window.innerHeight,
        docOver: document.documentElement.scrollWidth - window.innerWidth,
        mainOver: main.scrollWidth - main.clientWidth,
        pal: vis(pal), side: vis(side), palBox: box(pal), sideBox: box(side), stageBox: box(stage),
        palBtn: vis(document.getElementById('cv-pal-btn')), inspBtn: vis(document.getElementById('cv-insp-btn')),
        fit: document.getElementById('cv-zoom-fit').getAttribute('aria-pressed'),
        canvasW: document.getElementById('cv-canvas').getBoundingClientRect().width,
        stageAvail: vp.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0),
        panelAttr: app.getAttribute('data-panel'),
      };
    });
    let s = await snap();
    check(s.docOver <= 1 && s.mainOver <= 1, `page overflows sideways at ${width}px (doc ${s.docOver}, main ${s.mainOver})`, fails);
    check(s.fit === 'true' && s.canvasW <= s.stageAvail + 1.5, `stage does not fit the width at ${width}px (${Math.round(s.canvasW)} > ${Math.round(s.stageAvail)})`, fails);
    const smallCtl = await page.evaluate(() => {
      const sel = 'button, [role="button"], input:not([type="hidden"]), select, textarea';
      return [...document.querySelectorAll('#cv-app ' + sel)].filter((el) => !el.closest('#cv-blocks') && el.offsetParent !== null).filter((el) => { const r = el.getBoundingClientRect(); return r.width && r.height && (r.width < 24 || r.height < 24); }).slice(0, 3).map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`);
    });
    check(smallCtl.length === 0, `canvas control under 24px at ${width}px: ${smallCtl.join(', ')}`, fails);
    if (width === 1280) {
      check(s.pal && s.side && !s.palBtn && !s.inspBtn, `desktop columns wrong at 1280 (palette ${s.pal}, side ${s.side}, toggles ${s.palBtn}/${s.inspBtn})`, fails);
      check(s.palBox.r <= s.stageBox.l + 1 && s.stageBox.r <= s.sideBox.l + 1, 'desktop is not palette | stage | inspector', fails);
      const treeBox = await page.evaluate(() => { const t = document.getElementById('cv-tree'); const cs = getComputedStyle(t); return { ov: cs.overflowY, mh: cs.maxHeight }; });
      check(treeBox.ov === 'auto' && treeBox.mh !== 'none', 'outline tree is not a bounded scroll list', fails);
      const cols = await page.evaluate(() => { const p = document.getElementById('cv-palette-panel'); const vp = document.querySelector('.ds-cv-vp'); const sc = document.querySelector('.ds-cv-side'); return [getComputedStyle(p).overflowY, getComputedStyle(sc).overflowY, getComputedStyle(vp).overflowY]; });
      check(cols[0] !== 'visible' && cols[1] !== 'visible' && cols[2] !== 'visible', 'desktop panels do not scroll independently', fails);
    } else if (width === 768) {
      check(!s.pal && !s.side && s.palBtn && s.inspBtn, 'tablet panels are not collapsed by default', fails);
      await page.click('#cv-pal-btn');
      await sleep(160);
      s = await snap();
      check(s.panelAttr === 'palette' && s.pal && !s.side, 'Blocks toggle did not open the palette column at 768', fails);
      check(s.palBox.l >= s.stageBox.r - 1 && s.palBox.r <= width + 1, 'palette column is not beside the stage at 768', fails);
      check(s.docOver <= 1 && s.mainOver <= 1, `page overflows sideways with the palette open at 768 (doc ${s.docOver}, main ${s.mainOver})`, fails);
      await page.click('#cv-insp-btn');
      await sleep(160);
      s = await snap();
      check(s.panelAttr === 'side' && s.side && !s.pal, 'Inspector toggle did not switch to the side column at 768', fails);
      check(s.sideBox.l >= s.stageBox.r - 1, 'inspector column is not beside the stage at 768', fails);
      check(s.docOver <= 1 && s.mainOver <= 1, `page overflows sideways with the inspector open at 768 (doc ${s.docOver}, main ${s.mainOver})`, fails);
      await page.click('#cv-insp-btn');
      await sleep(120);
      check((await page.locator('#cv-app').getAttribute('data-panel')) === 'none', 'Inspector toggle did not collapse the panel at 768', fails);
    } else {
      check(!s.pal && !s.side && s.palBtn && s.inspBtn, `mobile panels are not collapsed by default at ${width}`, fails);
      await page.click('#cv-pal-btn');
      await sleep(160);
      s = await snap();
      check(s.panelAttr === 'palette' && s.pal, `Blocks toggle did not open the palette sheet at ${width}`, fails);
      check(s.palBox.l >= -1 && s.palBox.r <= width + 1 && s.palBox.b <= 901 && s.palBox.t >= 0, `palette sheet is outside the viewport at ${width}`, fails);
      check(s.docOver <= 1, `page overflows sideways with the palette sheet open at ${width} (doc ${s.docOver})`, fails);
      await page.click('#cv-palette-panel .ds-cv-panel-close');
      await sleep(140);
      check((await page.locator('#cv-app').getAttribute('data-panel')) === 'none', `palette sheet close did not collapse it at ${width}`, fails);
      await page.click('#cv-insp-btn');
      await sleep(160);
      s = await snap();
      check(s.panelAttr === 'side' && s.side, `Inspector toggle did not open the panel sheet at ${width}`, fails);
      check(s.sideBox.l >= -1 && s.sideBox.r <= width + 1 && s.sideBox.b <= 901 && s.sideBox.t >= 0, `inspector sheet is outside the viewport at ${width}`, fails);
      check(s.docOver <= 1, `page overflows sideways with the inspector sheet open at ${width} (doc ${s.docOver})`, fails);
      await page.click('#cv-side-panel .ds-cv-panel-close');
      await sleep(140);
      check((await page.locator('#cv-app').getAttribute('data-panel')) === 'none', `inspector sheet close did not collapse it at ${width}`, fails);
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });

  check(errors.length === 0, `console/page errors: ${errors.slice(0, 3).join(' | ')}`, fails);

  await browser.close();
  if (fails.length) {
    allOk = false;
    console.log(`FAIL ${engine}`);
    for (const f of fails) console.log('  - ' + f);
  } else {
    console.log(`ok ${engine}: canvas flow passed, 0 console errors, ${exportedClasses.size} atlas classes in the export`);
  }
}
server.close();
process.exit(allOk ? 0 : 1);
