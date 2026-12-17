#!/usr/bin/env node
/**
 * Canvas proof. Loads the Canvas page (#canvas) in Chromium, Firefox and WebKit and drives the
 * whole flow: zoom fit and zoom controls, add from the palette, nest by drag, reorder by drag,
 * switch device, edit the inspector and undo, seed a template example, delete and clear selection,
 * read and check the exported markup, reload and confirm persistence, drag at non-100% zoom,
 * and the responsive layout at 320, 390, 768 and 1280 (no sideways overflow, panels collapse).
 * Generate with AI is proved against local mock Ollama and OpenAI-compatible servers (endpoint, model
 * picker, system prompt, sanitising, editable blocks, Undo, remote refusal, localStorage); when Ollama
 * answers on http://127.0.0.1:11434, one real generation runs and must contain only Atlas classes.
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

// Local mock LLMs for the Generate with AI flow: one speaks Ollama's native API, the other only
// OpenAI's. They record what the canvas sends so the whole flow is proved without a real model.
const mockRequests = [];
const sendJson = (res, code, obj) => { res.writeHead(code, { 'content-type': 'application/json', 'access-control-allow-origin': '*' }); res.end(JSON.stringify(obj)); };
const cors = (req, res) => {
  if (req.method !== 'OPTIONS') return false;
  res.writeHead(204, { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST, OPTIONS' }); res.end(); return true;
};
const mockCanned = '```html\n<style>.cv-x { color: red; }</style>\n<section class="atlas-section" data-surface="subtle">\n  <h2 class="atlas-type-h3">Mock generated heading</h2>\n  <p class="atlas-type-body">Built by the local mock model.</p>\n  <div class="atlas-alert" data-tone="info"><p class="atlas-alert__title">Local only</p></div>\n  <button type="button" class="atlas-button bogus-class atlas-not-a-real-class" data-variant="primary" style="color:red" onclick="window.__cvPwned = true">Continue</button>\n  <img src="https://example.com/tracker.png" alt="">\n  <script>window.__cvPwned = true;</script>\n</section>\n```';
const mockLlm = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    if (cors(req, res)) return;
    if (req.method === 'GET' && u.pathname === '/api/tags') { sendJson(res, 200, { models: [{ name: 'atlas-mock:latest', model: 'atlas-mock:latest', size: 0 }] }); return; }
    if (req.method === 'GET' && u.pathname === '/v1/models') { sendJson(res, 200, { object: 'list', data: [{ id: 'atlas-mock:latest', object: 'model' }] }); return; }
    if (req.method === 'POST' && (u.pathname === '/api/chat' || u.pathname === '/v1/chat/completions')) {
      let parsed = {}; try { parsed = JSON.parse(body || '{}'); } catch (e) { parsed = {}; }
      mockRequests.push({ path: u.pathname, body: parsed });
      if (u.pathname === '/api/chat') sendJson(res, 200, { model: 'atlas-mock:latest', message: { role: 'assistant', content: mockCanned }, done: true });
      else sendJson(res, 200, { id: 'mock', object: 'chat.completion', choices: [{ index: 0, message: { role: 'assistant', content: mockCanned }, finish_reason: 'stop' }] });
      return;
    }
    sendJson(res, 404, { error: 'not found' });
  });
});
await new Promise((r) => mockLlm.listen(0, '127.0.0.1', r));
const mockBase = `http://127.0.0.1:${mockLlm.address().port}`;
const mockOpenai = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://127.0.0.1');
  let body = '';
  req.on('data', (c) => { body += c; });
  req.on('end', () => {
    if (cors(req, res)) return;
    if (req.method === 'GET' && u.pathname === '/v1/models') { sendJson(res, 200, { object: 'list', data: [{ id: 'atlas-openai-mock', object: 'model' }] }); return; }
    if (req.method === 'POST' && u.pathname === '/v1/chat/completions') {
      let parsed = {}; try { parsed = JSON.parse(body || '{}'); } catch (e) { parsed = {}; }
      mockRequests.push({ path: u.pathname, body: parsed });
      sendJson(res, 200, { choices: [{ index: 0, message: { role: 'assistant', content: '<div class="atlas-card"><h2 class="atlas-type-h3">OpenAI mock card</h2><button type="button" class="atlas-button" data-variant="secondary">Go</button></div>' }, finish_reason: 'stop' }] });
      return;
    }
    sendJson(res, 404, { error: 'not found' });
  });
});
await new Promise((r) => mockOpenai.listen(0, '127.0.0.1', r));
const mockOpenaiBase = `http://127.0.0.1:${mockOpenai.address().port}/v1`;

// The same class universe the build checks examples against.
const cssText = fs.readFileSync(path.join(root, '_core/atlas.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const jsText = fs.readFileSync(path.join(root, '_core/atlas.js'), 'utf8');
const atlasClasses = new Set([...cssText.matchAll(/\.(atlas-[\w-]+)/g)].map((m) => m[1]));
for (const m of jsText.matchAll(/['"` .](atlas-[a-z][\w-]*)/g)) atlasClasses.add(m[1]);

const argEngine = (() => { const i = process.argv.indexOf('--browser'); return i > -1 ? process.argv[i + 1] : null; })();
const argNoReal = process.argv.includes('--no-real');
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
    const loc = (typeof m.location === 'function' && m.location()) || {};
    // the dead-endpoint test deliberately fetches 127.0.0.1:59999; browsers log the refusal
    if (/127\.0\.0\.1:59999/.test((loc.url || '') + ' ' + text) && /Failed to load resource|Cross-Origin Request Blocked/.test(text)) return;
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

  // 5. Select the first stack in the outline, set Spacing to Roomy in the inspector (maps to data-gap 8)
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(80);
  check(await page.evaluate(() => !!document.querySelector('#cv-inspector #cv-spacing')), 'spacing control missing for stack', fails);
  await page.selectOption('#cv-inspector #cv-spacing', 'roomy');
  await sleep(100);
  m = await markup();
  check(m.includes('<div class="atlas-stack" data-gap="8">'), 'inspector spacing change not in markup', fails);
  check(/<div class="atlas-stack" data-gap="8">\s*<div class="atlas-alert"/.test(m), 'stack lost its child after the inspector change', fails);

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
  await page.selectOption('#cv-tpl', 'template-otp');
  await sleep(60);
  const exTitles = await page.evaluate(() => [...document.querySelectorAll('#cv-tpl-example option')].map((o) => o.textContent));
  check(exTitles.length === 2, `template-otp shows ${exTitles.length} examples, expected 2`, fails);
  await page.click('#cv-tpl-load');
  await sleep(200);
  m = await markup();
  check(m.includes('Enter your verification code') && m.includes('atlas-page-header') && m.includes('atlas-form'), 'template example 0 was not seeded', fails);
  const tplRows = await page.evaluate(() => document.querySelectorAll('#cv-tree [data-cv-tree]').length);
  check(tplRows >= 3, `template was not parsed into selectable blocks (${tplRows} rows)`, fails);
  check(await page.evaluate(() => document.querySelectorAll('#cv-blocks [data-cv-id]').length >= 3), 'template blocks are not selectable on the stage', fails);
  await page.selectOption('#cv-tpl-example', '1');
  await page.click('#cv-tpl-load');
  await sleep(200);
  m = await markup();
  check(m.includes('When a code does not work'), 'template example 1 was not seeded', fails);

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
  check(m.includes('Enter your verification code') && m.includes('<div class="atlas-stack" data-gap="6">'), 'seeded template markup missing from export', fails);
  check(!/\sstyle\s*=/i.test(m), 'export contains an inline style', fails);
  check(!/class="[^"]*\bds-/.test(m), 'export contains a ds- scaffolding class', fails);
  check(!/<script/i.test(m.replace(/<script src="_core\/atlas\.js"><\/script>/, '')), 'export contains an example script', fails);
  check(!/ds-cv-grid|ds-cv-col|cv-grid/.test(m), 'grid overlay leaked into the exported markup', fails);
  const exportedClasses = new Set();
  for (const x of m.matchAll(/class="([^"]*)"/g)) for (const c of x[1].split(/\s+/)) if (c.startsWith('atlas-')) exportedClasses.add(c);
  const unknown = [...exportedClasses].filter((c) => !atlasClasses.has(c));
  check(unknown.length === 0, `export has classes not in the stylesheet: ${unknown.slice(0, 5).join(', ')}`, fails);
  check(['atlas-stack', 'atlas-page-header', 'atlas-form', 'atlas-button'].every((c) => exportedClasses.has(c)), 'expected atlas classes missing from export', fails);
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
  check(after.includes('Enter your verification code') && after.includes('data-gap="6"'), 'persisted markup lost the seeded template or inspector change', fails);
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
  const gapVal = () => page.evaluate(() => { const s = document.querySelector('#cv-inspector #cv-spacing'); return s ? s.value : null; });
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(80);
  const gapBefore = await gapVal();
  check(gapBefore !== null, 'spacing control missing for the undo check', fails);
  await page.selectOption('#cv-inspector #cv-spacing', 'roomy');
  await sleep(100);
  check((await gapVal()) === 'roomy' && (await markup()).includes('<div class="atlas-stack" data-gap="8">'), 'inspector spacing change to roomy not applied', fails);
  await page.click('#cv-undo');
  await sleep(100);
  check((await gapVal()) === gapBefore && !(await markup()).includes('<div class="atlas-stack" data-gap="8">'), 'Undo button did not restore the spacing', fails);
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(60);
  await page.selectOption('#cv-inspector #cv-spacing', 'tight');
  await sleep(100);
  check((await gapVal()) === 'tight', 'second inspector spacing edit not applied', fails);
  await page.keyboard.down('Control'); await page.keyboard.press('KeyZ'); await page.keyboard.up('Control');
  await sleep(100);
  check((await gapVal()) === gapBefore, `Ctrl+Z did not undo the inspector edit (spacing ${await gapVal()}, expected ${gapBefore})`, fails);
  await page.click('#cv-clear');
  await sleep(80);
  check(!(await markup()).includes('Enter your verification code'), 'Clear did not empty the page', fails);
  await page.click('#cv-undo');
  await sleep(100);
  check((await markup()).includes('Enter your verification code'), 'Undo did not bring the cleared page back', fails);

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

  // 15. 1.41.0 beginner-first canvas: plain labels and hints, starter pages, the how-to strip,
  // preview mode, the Advanced bar, the inspector's More options and the root-level sizing fix.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(base + '#canvas', { waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(220);
  const bars141 = await page.evaluate(() => {
    const vis = (sel) => { const el = document.querySelector(sel); if (!el) return false; const r = el.getBoundingClientRect(); return !!r.width && !!r.height; };
    return {
      top: !!document.querySelector('.ds-cv-top'), adv: !!document.querySelector('#cv-advanced'),
      preview: vis('#cv-preview-btn'), undo: vis('#cv-undo'), code: vis('#cv-code-btn'), tpl: vis('#cv-tpl'),
      zoomInAdv: !!document.querySelector('#cv-advanced #cv-zoom-in'), gridInAdv: !!document.querySelector('#cv-advanced #cv-grid-btn'),
      topHasZoom: !!document.querySelector('.ds-cv-top #cv-zoom-in'),
    };
  });
  check(bars141.top && bars141.adv && bars141.preview && bars141.undo && bars141.code && bars141.tpl, 'the primary toolbar is missing a tool', fails);
  check(bars141.zoomInAdv && bars141.gridInAdv && !bars141.topHasZoom, 'zoom and grid lines are not in the Advanced bar', fails);
  const fit141 = await page.evaluate(() => { const app = document.getElementById('cv-app'); const r = app.getBoundingClientRect(); return { varH: app.style.getPropertyValue('--ds-cv-h'), bottom: r.bottom, winH: window.innerHeight, scrollY: window.scrollY }; });
  check(/^\d+px$/.test(fit141.varH) && Math.abs(fit141.bottom - fit141.winH) <= 2 && fit141.scrollY === 0, `canvas app does not fit the viewport (--ds-cv-h ${fit141.varH || 'unset'}, bottom ${Math.round(fit141.bottom)} of ${fit141.winH})`, fails);
  const pal141 = await page.evaluate(() => {
    const get = (k) => { const el = document.querySelector('#cv-palette [data-pal="' + k + '"]'); if (!el) return null; return { name: (el.querySelector('.ds-cv-pal-name') || {}).textContent || '', tech: (el.querySelector('.ds-cv-pal-tech') || {}).textContent || '', sub: (el.querySelector('.ds-cv-pal-sub') || {}).textContent || '', title: el.getAttribute('title') || '' }; };
    return { fld: get('basic:field'), ph: get('spec:page-header'), btn: get('spec:button'), hd: get('basic:heading'), pic: get('spec:figure'), stack: get('layout:stack') };
  });
  check(!!pal141.fld && pal141.fld.name === 'Form field' && pal141.fld.sub.length > 5 && pal141.fld.title.length > 8, 'the Form field block lacks a plain name or hint', fails);
  check(!!pal141.ph && pal141.ph.name === 'Page heading' && pal141.ph.tech === 'Page header' && pal141.ph.sub.length > 5, 'the page header is not shown as a plain name over its technical name', fails);
  check(!!pal141.btn && pal141.btn.name === 'Button' && pal141.btn.sub.length > 5 && !!pal141.hd && pal141.hd.name === 'Heading' && !!pal141.pic && pal141.pic.name === 'Picture', 'the Basics blocks or their hints are missing', fails);
  check(!!pal141.stack && pal141.stack.name === 'Column' && pal141.stack.tech === 'Stack', 'the Column layout block is not named plainly over Stack', fails);
  const starters141 = await page.evaluate(() => [...document.querySelectorAll('#cv-palette [data-starter]')].map((b) => ({ id: b.getAttribute('data-starter'), h: b.getBoundingClientRect().height })));
  check(starters141.length === 4 && starters141.every((s) => s.h >= 64), `starter cards are ${starters141.length}, expected 4 large cards`, fails);
  check(starters141.map((s) => s.id).join(',') === 'login,dashboard,contact,empty', 'starter cards are not Login, Dashboard, Contact form and Empty page', fails);
  await page.click('#cv-palette [data-starter="login"]');
  await sleep(160);
  m = await markup();
  check(m.includes('Sign in') && m.includes('type="email"') && m.includes('type="password"'), 'Login starter did not build a sign-in page', fails);
  await page.click('#cv-palette [data-starter="dashboard"]');
  await sleep(160);
  m = await markup();
  check((m.match(/class="atlas-stat"/g) || []).length >= 3 && m.includes('Dashboard'), 'Dashboard starter did not build three stats', fails);
  const st141 = await page.evaluate(() => ({ ok: document.getElementById('cv-code-status').getAttribute('data-ok'), text: document.getElementById('cv-code-status').textContent }));
  check(st141.ok === 'true' && /^Clean markup/.test(st141.text), `starter markup is not clean: ${st141.text}`, fails);
  await page.click('#cv-palette [data-starter="contact"]');
  await sleep(160);
  m = await markup();
  check(m.includes('Contact us') && m.includes('atlas-select') && m.includes('atlas-textarea'), 'Contact form starter is incomplete', fails);
  await page.click('#cv-palette [data-starter="empty"]');
  await sleep(120);
  check(await page.evaluate(() => document.querySelectorAll('#cv-blocks > [data-cv-container]').length === 1 && document.querySelectorAll('#cv-blocks [data-cv-id]').length === 1), 'Empty page starter did not reset to one empty stack', fails);
  // root-level sizing: a page header fills the frame instead of measuring 0px, a button stays natural
  await page.click('#cv-palette [data-pal="spec:page-header"]');
  await sleep(140);
  const hdrW = await page.evaluate(() => { const el = document.querySelector('#cv-blocks > .atlas-page-header'); if (!el) return null; const r = el.getBoundingClientRect(); const stage = document.getElementById('cv-stage').getBoundingClientRect(); return { w: r.width, h: r.height, stage: stage.width }; });
  check(!!hdrW && hdrW.w > 200 && hdrW.h > 20 && hdrW.w <= hdrW.stage + 1, `root page header measures ${hdrW ? Math.round(hdrW.w) : 'none'}px wide in a ${hdrW ? Math.round(hdrW.stage) : 0}px frame`, fails);
  await page.click('#cv-palette [data-pal="spec:button"]');
  await sleep(140);
  const btnW141 = await page.evaluate(() => { const els = [...document.querySelectorAll('#cv-blocks > .atlas-button')]; const el = els[els.length - 1]; return el ? el.getBoundingClientRect().width : 0; });
  check(btnW141 > 30 && btnW141 < 300, `root button keeps its natural width (${Math.round(btnW141)}px)`, fails);
  // inspector: hint, common controls first, a closed More options disclosure and the Text field
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(80);
  const ins141 = await page.evaluate(() => { const i = document.getElementById('cv-inspector'); const d = i.querySelector('details.ds-cv-more'); return { hint: (i.querySelector('.ds-cv-ins-sub') || {}).textContent || '', more: !!d, moreOpen: !!(d && d.open), gap: !!i.querySelector('#cv-spacing') }; });
  check(ins141.hint.length > 8 && ins141.more && !ins141.moreOpen && ins141.gap, 'the inspector does not show a hint, the spacing control and a closed More options disclosure', fails);
  await page.click('#cv-tree [data-cv-tree] >> nth=1');
  await sleep(80);
  const txtField141 = await page.evaluate(() => { const f = document.getElementById('cv-text-main'); return f ? f.value : null; });
  check(!!txtField141, 'the inspector has no Text field for a block with text', fails);
  await page.fill('#cv-text-main', 'Edited heading');
  await page.keyboard.press('Tab');
  await sleep(140);
  m = await markup();
  check(m.includes('Edited heading'), 'the inspector Text edit did not reach the markup', fails);
  // how-to strip: shown on first use, dismissible, dismissal survives a reload
  const howto141 = await page.evaluate(() => { const h = document.getElementById('cv-howto'); return h ? { hidden: h.hidden, text: h.textContent } : null; });
  check(!!howto141 && !howto141.hidden && /step|starter|block/i.test(howto141.text), 'the how-to strip is not shown on first use', fails);
  await page.click('#cv-howto-close');
  await sleep(60);
  check(await page.evaluate(() => document.getElementById('cv-howto').hidden), 'Got it did not dismiss the how-to strip', fails);
  // preview mode hides the editor chrome and shows the page on the chosen device
  await page.click('#cv-device-mobile');
  await sleep(80);
  await page.click('#cv-preview-btn');
  await sleep(180);
  const prev141 = await page.evaluate(() => {
    const p = document.getElementById('cv-preview'); if (!p) return null;
    const visible = (el) => { if (!el) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && el.getBoundingClientRect().width > 0; };
    const f = document.getElementById('cv-preview-frame');
    return { shown: !p.hidden && visible(p), chromeTop: visible(document.querySelector('.ds-cv-top')), chromeBody: visible(document.querySelector('.ds-cv-body')), frameW: f ? parseFloat(f.style.width || getComputedStyle(f).width) : 0, hasHeading: p.textContent.includes('Edited heading'), back: !!document.getElementById('cv-preview-exit') };
  });
  check(!!prev141 && prev141.shown && !prev141.chromeTop && !prev141.chromeBody, 'Preview did not hide the editor chrome and show the page', fails);
  check(prev141.frameW === 390 && prev141.hasHeading && prev141.back, 'Preview does not show the page at the mobile width with a way back', fails);
  await page.click('#cv-preview-exit');
  await sleep(160);
  check(await page.evaluate(() => { const p = document.getElementById('cv-preview'); const top = document.querySelector('.ds-cv-top'); return p.hidden && getComputedStyle(top).display !== 'none' && document.getElementById('cv-app').getAttribute('data-preview') === 'false'; }), 'Back to editor did not restore the editor', fails);
  await page.click('#cv-device-desktop');
  await sleep(60);
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(220);
  check(await page.evaluate(() => document.getElementById('cv-howto').hidden), 'the how-to dismissal did not survive a reload', fails);


  // 16. 1.41.0 auto layout and text sizing: text-bearing blocks span the page instead of wrapping
  // one word per row, top-level blocks sit on a real gap, page padding is comfortable, and the
  // simple Spacing choice (Tight / Normal / Roomy) drives data-gap.
  await page.click('#cv-palette [data-starter="empty"]');
  await sleep(140);
  await page.click('#cv-palette [data-pal="basic:heading"]');
  await sleep(140);
  const head141 = await page.evaluate(() => {
    const root = document.getElementById('cv-blocks');
    const h = [...root.querySelectorAll('[data-cv-id]')].find((el) => /atlas-type-h/.test(el.className));
    if (!h) return null;
    const cs = getComputedStyle(root);
    const contentW = root.offsetWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const lh = parseFloat(getComputedStyle(h).lineHeight) || 1;
    return { w: h.offsetWidth, h: h.offsetHeight, contentW, padT: parseFloat(cs.paddingTop) || 0, padL: parseFloat(cs.paddingLeft) || 0, lines: Math.max(1, Math.round(h.offsetHeight / lh)) };
  });
  check(!!head141 && head141.w >= head141.contentW * 0.85 && head141.lines <= 2, `bare heading measures ${head141 ? Math.round(head141.w) + 'x' + Math.round(head141.h) : 'none'}px in a ${head141 ? Math.round(head141.contentW) : 0}px page`, fails);
  check(!!head141 && head141.padT >= 16 && head141.padL >= 16, `page padding is ${head141 ? head141.padT + '/' + head141.padL : 'none'}px, expected comfortable padding`, fails);
  await page.click('#cv-palette [data-pal="basic:text"]');
  await sleep(140);
  const gap141 = await page.evaluate(() => {
    const els = [...document.querySelectorAll('#cv-blocks > [data-cv-id]')].filter((el) => !el.hasAttribute('data-cv-container'));
    if (els.length < 2) return null;
    const a = els[0].getBoundingClientRect(), b = els[1].getBoundingClientRect();
    return { gap: b.top - a.bottom };
  });
  check(!!gap141 && gap141.gap > 2, `two dropped blocks have a gap of ${gap141 ? Math.round(gap141.gap) : 'none'}px, expected real whitespace between them`, fails);
  await page.selectOption('#cv-tpl', 'template-otp');
  await sleep(100);
  await page.selectOption('#cv-tpl-example', '0');
  await page.click('#cv-tpl-load');
  await sleep(360);
  const tpl141 = await page.evaluate(() => {
    const root = document.getElementById('cv-blocks');
    const ph = root.querySelector('.atlas-page-header');
    const title = ph ? ph.querySelector('h1, h2, .atlas-page-header__title') : null;
    const bc = root.querySelector('.atlas-breadcrumb');
    const cs = getComputedStyle(root);
    const contentW = root.offsetWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    const lines = (el) => el ? Math.max(1, Math.round(el.offsetHeight / (parseFloat(getComputedStyle(el).lineHeight) || 1))) : 0;
    return { contentW, phW: ph ? ph.offsetWidth : 0, titleW: title ? title.offsetWidth : 0, titleLines: lines(title), bcW: bc ? bc.offsetWidth : 0, bcLines: lines(bc) };
  });
  check(tpl141.phW >= tpl141.contentW * 0.8 && tpl141.titleW >= 120 && tpl141.titleLines <= 3, `seeded page header is ${Math.round(tpl141.phW)}px wide with a ${Math.round(tpl141.titleW)}px title over ${tpl141.titleLines} lines in a ${Math.round(tpl141.contentW)}px page`, fails);
  check(!tpl141.bcW || (tpl141.bcW >= tpl141.contentW * 0.2 && tpl141.bcLines <= 3), `seeded breadcrumb is ${Math.round(tpl141.bcW)}px wide over ${tpl141.bcLines} lines`, fails);
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(100);
  const sp141 = await page.evaluate(() => { const s = document.getElementById('cv-spacing'); return s ? { val: s.value, opts: [...s.options].map((o) => o.textContent) } : null; });
  check(!!sp141 && sp141.opts.join(',') === 'Default,Tight,Normal,Roomy', `Spacing choice options are ${sp141 ? sp141.opts.join(',') : 'missing'}`, fails);
  const kidGap141 = () => page.evaluate(() => {
    const st = document.querySelector('#cv-blocks [data-cv-id][data-cv-container]');
    if (!st) return null;
    const kids = [...st.children].filter((c) => c.hasAttribute && c.hasAttribute('data-cv-id'));
    if (kids.length < 2) return null;
    return { attr: st.getAttribute('data-gap'), gap: kids[1].getBoundingClientRect().top - kids[0].getBoundingClientRect().bottom };
  });
  await page.selectOption('#cv-inspector #cv-spacing', 'roomy');
  await sleep(150);
  const gRoomy141 = await kidGap141();
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(60);
  await page.selectOption('#cv-inspector #cv-spacing', 'tight');
  await sleep(150);
  const gTight141 = await kidGap141();
  m = await markup();
  check(!!gRoomy141 && !!gTight141 && gRoomy141.attr === '8' && gTight141.attr === '2' && gRoomy141.gap > gTight141.gap + 4, `Spacing choice did not change the gap between blocks (roomy ${gRoomy141 && Math.round(gRoomy141.gap)}, tight ${gTight141 && Math.round(gTight141.gap)})`, fails);
  check(/<div class="atlas-stack" data-gap="2"/.test(m), 'Spacing tight is not in the exported markup', fails);

  // 16. 1.42.0: Generate with AI. The local mock proves the whole flow: the panel sits behind the
  // Generate with AI button, lists models from /api/tags, sends the strict Atlas system prompt,
  // sanitises the canned answer, adds editable blocks, refuses remote addresses and keeps settings.
  await page.goto(base + '#canvas', { waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(220);
  await page.evaluate(() => { try { localStorage.removeItem('atlas-canvas-ai'); } catch (e) {} });
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(220);
  await page.click('#cv-clear');
  await sleep(80);
  check(await page.evaluate(() => { const b = document.getElementById('cv-ai-btn'); return !!b && /generate with ai/i.test(b.textContent) && b.getAttribute('aria-expanded') === 'false'; }), 'Generate with AI button missing or mislabelled', fails);
  await page.click('#cv-ai-btn');
  await sleep(150);
  check(await page.evaluate(() => !document.getElementById('cv-ai-panel').hidden && document.getElementById('cv-ai-btn').getAttribute('aria-expanded') === 'true'), 'Generate with AI panel did not open', fails);
  check(await page.evaluate(() => /ollama/i.test(document.getElementById('cv-ai-fallback').textContent) && /install/i.test(document.getElementById('cv-ai-fallback').textContent) && /privacy|local address|internet/i.test(document.getElementById('cv-ai-privacy').textContent)), 'no-LLM fallback or privacy line missing', fails);
  // a dead local port answers with the plain install message
  await page.fill('#cv-ai-endpoint', 'http://127.0.0.1:59999');
  await page.click('#cv-ai-connect');
  await page.waitForFunction(() => /No answer|only talks to/i.test(document.getElementById('cv-ai-status').textContent), null, { timeout: 12000 });
  const aiDown = await page.evaluate(() => ({ text: document.getElementById('cv-ai-status').textContent, tone: document.getElementById('cv-ai-status').getAttribute('data-tone') }));
  check(aiDown.tone === 'error' && /No answer at http:\/\/127\.0\.0\.1:59999/.test(aiDown.text) && /ollama\.com\/download/.test(aiDown.text) && /ollama pull/.test(aiDown.text), `dead endpoint message unclear: ${aiDown.text}`, fails);
  // connect to the Ollama-style mock: the picker lists installed models from /api/tags
  await page.fill('#cv-ai-endpoint', mockBase);
  await page.click('#cv-ai-connect');
  await page.waitForFunction(() => /Connected|No answer/i.test(document.getElementById('cv-ai-status').textContent), null, { timeout: 10000 });
  const aiConn = await page.evaluate(() => ({ status: document.getElementById('cv-ai-status').textContent, models: [...document.querySelectorAll('#cv-ai-model option')].map((o) => o.value), model: document.getElementById('cv-ai-model').value, stored: JSON.parse(localStorage.getItem('atlas-canvas-ai') || '{}') }));
  check(/^Connected\. 1 model found; using atlas-mock:latest\.$/.test(aiConn.status) && aiConn.models.join(',') === 'atlas-mock:latest' && aiConn.model === 'atlas-mock:latest', `model picker did not use /api/tags: ${aiConn.status} / ${aiConn.models.join(',')}`, fails);
  check(aiConn.stored.endpoint === mockBase && aiConn.stored.model === 'atlas-mock:latest' && aiConn.stored.kind === 'ollama', `endpoint or model not stored in localStorage: ${JSON.stringify(aiConn.stored)}`, fails);
  // remote addresses are refused before any request is sent
  const beforeRemote = mockRequests.length;
  await page.fill('#cv-ai-endpoint', 'https://api.example.com/v1');
  await page.click('#cv-ai-connect');
  await sleep(150);
  const aiRemote = await page.evaluate(() => document.getElementById('cv-ai-status').textContent);
  check(/only talks to an LLM on this computer/i.test(aiRemote) && mockRequests.length === beforeRemote, `remote endpoint not refused: ${aiRemote}`, fails);
  await page.fill('#cv-ai-endpoint', mockBase);
  await page.click('#cv-ai-connect');
  await page.waitForFunction(() => /^Connected/.test(document.getElementById('cv-ai-status').textContent), null, { timeout: 10000 });
  // generate against the mock: system prompt, sanitising, editable blocks
  const beforeMock = mockRequests.length;
  await page.fill('#cv-ai-prompt', 'Make a small notice section');
  await page.click('#cv-ai-generate');
  await page.waitForFunction(() => { const s = document.getElementById('cv-ai-status'); return /^Added /.test(s.textContent) || s.getAttribute('data-tone') === 'error'; }, null, { timeout: 15000 });
  const aiGen = await page.evaluate(() => ({ status: document.getElementById('cv-ai-status').textContent, tone: document.getElementById('cv-ai-status').getAttribute('data-tone'), pwned: typeof window.__cvPwned !== 'undefined' }));
  check(aiGen.tone === 'ok' && /^Added 1 block from atlas-mock:latest\./.test(aiGen.status), `generate status unexpected: ${aiGen.status}`, fails);
  check(/Rejected 2 classes not in Atlas \(bogus-class, atlas-not-a-real-class\)/.test(aiGen.status), `rejected classes not reported: ${aiGen.status}`, fails);
  check(/Stripped style, script\./.test(aiGen.status) && /Removed 3 unsafe attributes\./.test(aiGen.status), `stripped tags or attributes not reported: ${aiGen.status}`, fails);
  check(!aiGen.pwned, 'a generated script ran on the page', fails);
  m = await markup();
  check(m.includes('Mock generated heading') && m.includes('atlas-section') && m.includes('atlas-alert') && m.includes('Continue'), 'generated Atlas blocks were not added to the canvas', fails);
  check(!/bogus-class|atlas-not-a-real-class|style=|<script|onclick|example\.com/.test(m.replace(/<script src="_core\/atlas\.js"><\/script>/, '')), 'sanitizer let a non-Atlas class, style, script, handler or remote image into the canvas', fails);
  const genUnknown = [];
  for (const x of m.matchAll(/class="([^"]*)"/g)) for (const c of x[1].split(/\s+/)) if (c && (!c.startsWith('atlas-') || !atlasClasses.has(c))) genUnknown.push(c);
  check(genUnknown.length === 0, `generated markup has classes outside the stylesheet: ${[...new Set(genUnknown)].slice(0, 5).join(', ')}`, fails);
  const genRows = await page.evaluate(() => ({ names: [...document.querySelectorAll('#cv-tree .ds-cv-tname')].map((x) => x.textContent), nodes: document.querySelectorAll('#cv-blocks [data-cv-id]').length }));
  check(genRows.names.includes('Section') && genRows.nodes >= 1, `generated blocks are not editable in the outline and stage: ${genRows.names.join('|')}`, fails);
  check(mockRequests.length === beforeMock + 1, `expected one mock request, got ${mockRequests.length - beforeMock}`, fails);
  const req0 = mockRequests[beforeMock] || {};
  const msgs0 = (req0.body && req0.body.messages) || [];
  const sys0 = (msgs0.find((x) => x.role === 'system') || {}).content || '';
  const user0 = (msgs0.find((x) => x.role === 'user') || {}).content || '';
  check(req0.path === '/api/chat' && req0.body.model === 'atlas-mock:latest' && /Make a small notice section/.test(user0), 'the mock request is not an Ollama chat call with the prompt', fails);
  check(sys0.includes('_core/atlas.css') && sys0.includes('_custom/custom.css') && sys0.includes('_core/atlas.js'), 'system prompt does not link the three Atlas assets', fails);
  check(sys0.includes('Hard rule: every generated component inherits only from Atlas Design') && sys0.includes('Atlas rules:') && sys0.includes('Every atlas-* class that exists') && sys0.includes('atlas-button') && sys0.includes('Component summaries'), 'system prompt is missing the hard rule, rules, class list or component summaries', fails);
  check(!sys0.includes('atlas-not-a-real-class') && !sys0.includes('bogus-class'), 'system prompt contains a class that does not exist', fails);
  // Undo removes the generated blocks
  await page.click('#cv-undo');
  await sleep(120);
  check(!(await markup()).includes('Mock generated heading'), 'Undo did not remove the generated blocks', fails);
  // OpenAI-compatible base URL: listing falls back to /v1/models and Generate uses /v1/chat/completions
  await page.fill('#cv-ai-endpoint', mockOpenaiBase);
  await page.click('#cv-ai-connect');
  await page.waitForFunction(() => /Connected|No answer/i.test(document.getElementById('cv-ai-status').textContent), null, { timeout: 10000 });
  const aiOpen = await page.evaluate(() => ({ status: document.getElementById('cv-ai-status').textContent, model: document.getElementById('cv-ai-model').value, stored: JSON.parse(localStorage.getItem('atlas-canvas-ai') || '{}') }));
  check(/^Connected\. 1 model found; using atlas-openai-mock\.$/.test(aiOpen.status) && aiOpen.model === 'atlas-openai-mock' && aiOpen.stored.kind === 'openai', `OpenAI-compatible listing failed: ${aiOpen.status}`, fails);
  const beforeOpenai = mockRequests.length;
  await page.fill('#cv-ai-prompt', 'Make a card with a button');
  await page.click('#cv-ai-generate');
  await page.waitForFunction(() => { const s = document.getElementById('cv-ai-status'); return /^Added /.test(s.textContent) || s.getAttribute('data-tone') === 'error'; }, null, { timeout: 15000 });
  m = await markup();
  check(/^Added 1 block from atlas-openai-mock\./.test(await page.evaluate(() => document.getElementById('cv-ai-status').textContent)) && m.includes('OpenAI mock card') && m.includes('atlas-card'), 'OpenAI-compatible generation did not add the card', fails);
  check((mockRequests[beforeOpenai] || {}).path === '/v1/chat/completions', 'OpenAI-compatible generate did not call /v1/chat/completions', fails);
  // settings survive a reload; the panel closes from its button
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(220);
  const aiReload = await page.evaluate(() => ({ ep: document.getElementById('cv-ai-endpoint').value, model: document.getElementById('cv-ai-model').value, hidden: document.getElementById('cv-ai-panel').hidden }));
  check(aiReload.ep === mockOpenaiBase && aiReload.model === 'atlas-openai-mock' && aiReload.hidden, `Generate with AI settings did not survive a reload: ${JSON.stringify(aiReload)}`, fails);
  await page.click('#cv-ai-btn');
  await sleep(150);
  check(await page.evaluate(() => !document.getElementById('cv-ai-panel').hidden), 'Generate with AI panel did not reopen after reload', fails);
  await page.click('#cv-ai-close');
  await sleep(80);
  check(await page.evaluate(() => document.getElementById('cv-ai-panel').hidden && document.getElementById('cv-ai-btn').getAttribute('aria-expanded') === 'false'), 'Close did not close the Generate with AI panel', fails);
  await page.evaluate(() => { try { localStorage.removeItem('atlas-canvas-ai'); } catch (e) {} });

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
// Real local LLM check: only when Ollama answers on this machine. One real generation must land
// with only Atlas classes in the output; no model server means the check is skipped and said so.
if (!argNoReal) {
  let models = null;
  try {
    const r = await fetch('http://127.0.0.1:11434/api/tags');
    if (r.ok) models = ((await r.json()).models || []).map((m) => m.name).filter(Boolean);
  } catch (e) { /* Ollama not running */ }
  if (models && models.length) {
    const model = models.find((n) => /qwen2\.5-coder:3b/.test(n)) || models.find((n) => /llama3\.2:3b/.test(n)) || models[0];
    const browser = await playwright.chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + String((e && e.message) || e)));
    await page.goto(base + '#canvas', { waitUntil: 'load' });
    await page.waitForSelector('#cv-blocks');
    await page.evaluate(() => { try { localStorage.removeItem('atlas-canvas-ai'); } catch (e) {} });
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('#cv-blocks');
    await sleep(220);
    await page.click('#cv-clear');
    await page.click('#cv-ai-btn');
    await sleep(200);
    await page.fill('#cv-ai-endpoint', 'http://127.0.0.1:11434');
    await page.click('#cv-ai-connect');
    await page.waitForFunction(() => /Connected|No answer/i.test(document.getElementById('cv-ai-status').textContent), null, { timeout: 15000 });
    const listed = await page.evaluate(() => [...document.querySelectorAll('#cv-ai-model option')].map((o) => o.value));
    if (listed.includes(model)) await page.selectOption('#cv-ai-model', model);
    await page.fill('#cv-ai-prompt', 'Create a small sign-in card with an email field, a password field and a Sign in button.');
    await page.click('#cv-ai-generate');
    await page.waitForFunction(() => { const s = document.getElementById('cv-ai-status'); return /^Added /.test(s.textContent) || s.getAttribute('data-tone') === 'error'; }, null, { timeout: 900000 });
    const status = await page.evaluate(() => document.getElementById('cv-ai-status').textContent);
    const pageMarkup = await page.evaluate(() => document.getElementById('cv-code').textContent);
    const bad = [];
    for (const x of pageMarkup.matchAll(/class="([^"]*)"/g)) for (const c of x[1].split(/\s+/)) if (c && (!c.startsWith('atlas-') || !atlasClasses.has(c))) bad.push(c);
    const safe = !/<script|<style/i.test(pageMarkup.replace(/<script src="_core\/atlas\.js"><\/script>/, ''));
    if (/^Added /.test(status) && bad.length === 0 && safe && errors.length === 0) {
      console.log(`ok real generation with ${model}: ${status}`);
    } else {
      allOk = false;
      console.log(`FAIL real generation with ${model}: ${status} | bad classes: ${[...new Set(bad)].slice(0, 6).join(', ') || 'none'} | safe: ${safe} | errors: ${errors.slice(0, 2).join(' | ') || 'none'}`);
    }
    await browser.close();
  } else {
    console.log('skipped real generation: no Ollama server answered on http://127.0.0.1:11434');
  }
} else console.log('skipped real generation: --no-real');
mockLlm.close();
mockOpenai.close();
server.close();
process.exit(allOk ? 0 : 1);
