#!/usr/bin/env node
/**
 * Canvas proof (1.48.0, extended 1.54.0 and 1.55.0). Loads the prompt-first Canvas page (#canvas) in Chromium,
 * Firefox and WebKit, composes pages from prompts with the offline composer using both the Compose
 * button and the Enter key, checks the page renders on the chosen device frame and that the mobile
 * prompt sheet gets out of the stage's way, checks every value
 * comes from Atlas tokens, validates the exported single HTML file with the contract validator
 * (_core/validate.mjs), checks the published absolute asset links, download, persistence, undo,
 * inspector, preview, zoom, grid and the responsive layout at 1280, 768, 390 and 320.
 * Any console error or page error fails the engine.
 *
 *   node _core/canvas-proof.mjs                 (chromium, firefox and webkit)
 *   node _core/canvas-proof.mjs --browser webkit
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContracts, validateHtml } from './validate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const playwright = await import('playwright').catch(() => null);
if (!playwright) { console.error('Playwright is not installed.'); process.exit(2); }
const contracts = await loadContracts(path.join(root, '_core/contracts'));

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

const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const cssText = fs.readFileSync(path.join(root, '_core/atlas.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const jsText = fs.readFileSync(path.join(root, '_core/atlas.js'), 'utf8');
const atlasClasses = new Set([...cssText.matchAll(/\.(atlas-[\w-]+)/g)].map((m) => m[1]));
for (const m of jsText.matchAll(/['"` .](atlas-[a-z][\w-]*)/g)) atlasClasses.add(m[1]);
const spaceValues = new Set([...cssText.matchAll(/--atlas-(?:density-)?space-([\w-]+):/g)].map((m) => m[1]));
const LOCAL_ASSETS = ['https://atlas-designs-iota.vercel.app/_core/atlas.css', 'https://atlas-designs-iota.vercel.app/_canvas/custom.css', 'https://atlas-designs-iota.vercel.app/_core/atlas.js'];

// Static token audit of the canvas chrome CSS: no raw colour, spacing, radius, shadow, transition or animation literals.
const styleBlock = (indexHtml.match(/<style>([\s\S]*?)<\/style>/) || ['', ''])[1];
const cssLiterals = [];
for (const m of styleBlock.matchAll(/([^{}]*ds-cv[^{}]*)\{([^}]*)\}/g)) {
  for (const decl of m[2].split(';')) {
    const cut = decl.indexOf(':');
    if (cut < 0) continue;
    const prop = decl.slice(0, cut).trim();
    const val = decl.slice(cut + 1).trim();
    if (!/^(color|background|background-color|border-color|border-radius|box-shadow|padding|padding-inline|padding-block|margin|margin-inline|margin-block|gap|row-gap|column-gap|transition|animation|border|outline)(-[a-z]+)?$/.test(prop)) continue;
    if (/#[0-9a-fA-F]{3,8}|\brgba?\(|\bhsla?\(|\b\d+(\.\d+)?(px|rem|em)\b/.test(val) && !val.includes('var(--')) cssLiterals.push(`${prop}: ${val}`);
  }
}

const argEngine = (() => { const i = process.argv.indexOf('--browser'); return i > -1 ? process.argv[i + 1] : null; })();
const engines = argEngine ? [argEngine] : ['chromium', 'firefox', 'webkit'];

const check = (cond, msg, fails) => { if (!cond) fails.push(msg); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const assetErrors = (markup) => validateHtml(markup, contracts, { cssClasses: atlasClasses });
const classesOf = (markup) => new Set([...markup.matchAll(/class="([^"]*)"/g)].flatMap((x) => x[1].split(/\s+/)).filter((c) => c.startsWith('atlas-')));

let allOk = true;
for (const engine of engines) {
  const fails = [];
  const errors = [];
  const browser = await playwright[engine].launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    if (engine === 'firefox' && /Skipped ViewTransition due to document being hidden/.test(text)) return;
    errors.push('console: ' + text);
  });
  page.on('pageerror', (e) => errors.push('pageerror: ' + String((e && e.message) || e)));
  const markup = () => page.evaluate(() => document.getElementById('cv-code').textContent);
  const compose = async (text) => {
    await page.fill('#cv-prompt', text);
    await page.click('#cv-compose');
    await page.waitForFunction(() => document.getElementById('cv-code-status').getAttribute('data-validator') === 'contracts', null, { timeout: 20000 }).catch(() => {});
    await sleep(180);
  };
  const checkExport = (m, label) => {
    const errs = assetErrors(m);
    check(errs.length === 0, `${label}: validator reported ${errs.length} error(s): ${errs.slice(0, 2).map((e) => e.code + ' ' + e.message).join(' | ')}`, fails);
    const order = LOCAL_ASSETS.map((x) => m.indexOf(x));
    check(order.every((i) => i > -1) && order[0] < order[1] && order[1] < order[2], `${label}: the three published asset URLs are not linked in pack order in <head>`, fails);
    const head = m.slice(m.indexOf('<head>'), m.indexOf('</head>'));
    check(head.includes(`href="${LOCAL_ASSETS[0]}"`) && head.includes(`href="${LOCAL_ASSETS[1]}"`) && head.includes(`src="${LOCAL_ASSETS[2]}"`), `${label}: assets are not linked by absolute https URLs in the head`, fails);
    check(!/\sstyle\s*=/i.test(m), `${label}: export contains an inline style`, fails);
    check(!/class="[^"]*\bds-/.test(m), `${label}: export contains a ds- scaffolding class`, fails);
    check(!/<style[\s>]/i.test(m) && !new RegExp('<script(?![^>]*src="' + LOCAL_ASSETS[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '")', 'i').test(m), `${label}: export contains a style or extra script block`, fails);
    const unknown = [...classesOf(m)].filter((c) => !atlasClasses.has(c));
    check(unknown.length === 0, `${label}: export has classes not in atlas.css: ${unknown.slice(0, 4).join(', ')}`, fails);
    for (const x of m.matchAll(/\bdata-(?:gap|pad)="([^"]+)"/g)) check(spaceValues.has(x[1]), `${label}: ${x[0]} is not an Atlas space token value`, fails);
  };

  await page.goto(base + '#canvas', { waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(250);

  // 1. Prompt-first shell, no palette or drag surface, responsive nav links
  check(await page.evaluate(() => !!document.getElementById('cv-app') && !!document.getElementById('cv-prompt') && !!document.getElementById('cv-compose')), 'prompt composer controls are missing', fails);
  check(await page.evaluate(() => document.querySelectorAll('#cv-suggestions [data-cv-suggest]').length >= 4), 'example prompt chips are missing', fails);
  check(await page.evaluate(() => !document.querySelector('#cv-palette .ds-cv-pal-item, [data-pal], [data-starter]')), 'old palette or starter cards are still present', fails);
  check(await page.evaluate(() => /Describe the page/.test(document.getElementById('cv-blocks').textContent)), 'default empty state does not point at the prompt panel', fails);
  const over = await page.evaluate(() => { const m = document.querySelector('main'); return m.scrollWidth - m.clientWidth; });
  check(over <= 1, `main scrolls ${over}px sideways`, fails);
  check((await page.evaluate(() => [...document.querySelectorAll('a[href="#canvas"]')].length)) >= 2, 'canvas is not linked from both the top bar and the menu', fails);
  // Whole-page canvas: no page header or long guide prose, and the app fills the viewport width.
  const whole = await page.evaluate(() => {
    const app = document.getElementById('cv-app'), crumb = document.querySelector('.ds-crumb'), foot = document.getElementById('ds-foot');
    const main = document.getElementById('ds-main');
    return {
      guide: !!document.querySelector('.ds-cv-guide'), head: !!document.querySelector('main .ds-page-head'),
      crumbHidden: !crumb || getComputedStyle(crumb).display === 'none', footHidden: !foot || getComputedStyle(foot).display === 'none',
      appW: app.getBoundingClientRect().width, vw: document.documentElement.clientWidth, mainPad: getComputedStyle(main).paddingLeft,
      addBtn: !!document.getElementById('cv-add-btn') && !!document.getElementById('cv-add-menu'),
    };
  });
  check(!whole.guide && !whole.head, 'canvas page still carries a page header or the long guide prose', fails);
  check(whole.crumbHidden && whole.footHidden && whole.appW >= whole.vw - 2 && whole.mainPad === '0px', `canvas is not whole-page: ${JSON.stringify(whole)}`, fails);
  check(whole.addBtn, 'the toolbar Add component affordance or its menu is missing', fails);

  // 1b. Add component menu: toolbar and right-click, searchable, plus Paste/Undo/Clear/Preview.
  await page.click('#cv-add-btn');
  await sleep(120);
  const menu0 = await page.evaluate(() => {
    const m = document.getElementById('cv-add-menu'), s = document.getElementById('cv-add-search');
    return { shown: !m.hidden, focused: document.activeElement === s, count: document.querySelectorAll('#cv-add-list [data-cv-add]').length, actions: ['cv-add-paste', 'cv-add-undo', 'cv-add-clear', 'cv-add-preview'].every((id) => !!document.getElementById(id)), undoDisabled: document.getElementById('cv-add-undo').disabled, expanded: document.getElementById('cv-add-btn').getAttribute('aria-expanded') };
  });
  check(menu0.shown && menu0.expanded === 'true' && menu0.focused && menu0.count >= 100 && menu0.actions && menu0.undoDisabled, `Add component menu from the toolbar is wrong: ${JSON.stringify(menu0)}`, fails);
  await page.fill('#cv-add-search', 'button');
  await sleep(100);
  const filt = await page.evaluate(() => ({ n: document.querySelectorAll('#cv-add-list [data-cv-add]').length, has: !!document.querySelector('#cv-add-list [data-cv-add="button"]'), status: document.getElementById('cv-add-status').textContent }));
  check(filt.has && filt.n > 0 && filt.n < menu0.count && /match/.test(filt.status), `Add component search did not filter: ${JSON.stringify(filt)}`, fails);
  await page.click('#cv-add-list [data-cv-add="button"]');
  await sleep(140);
  let em = await markup();
  check(em.includes('atlas-button') && (await page.evaluate(() => document.getElementById('cv-add-menu').hidden)), 'adding Button did not place an Atlas button block and close the menu', fails);
  checkExport(em, 'added-button');
  await page.click('#cv-undo');
  await sleep(120);
  check(!(await markup()).includes('atlas-button'), 'Undo did not remove the added component', fails);
  // Right-click on the empty canvas opens the same menu.
  await page.evaluate(() => { const b = document.getElementById('cv-blocks'); b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 220, clientY: 260 })); });
  await sleep(100);
  check(!(await page.evaluate(() => document.getElementById('cv-add-menu').hidden)), 'right-click on the empty canvas did not open the Add component menu', fails);
  await page.fill('#cv-add-search', 'card');
  await sleep(100);
  await page.click('#cv-add-list [data-cv-add="card"]');
  await sleep(140);
  check((await markup()).includes('atlas-card'), 'Add component from the right-click menu did not add a card', fails);
  await page.evaluate(() => { const b = document.getElementById('cv-blocks'); b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 220, clientY: 260 })); });
  await sleep(80);
  await page.click('#cv-add-preview');
  await sleep(160);
  check(await page.evaluate(() => !document.getElementById('cv-preview').hidden), 'Preview action in the Add component menu did not open the preview', fails);
  await page.click('#cv-preview-exit');
  await sleep(120);
  await page.evaluate(() => { const b = document.getElementById('cv-blocks'); b.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 220, clientY: 260 })); });
  await sleep(80);
  check(await page.evaluate(() => document.getElementById('cv-add-undo').disabled === false), 'Undo in the menu was not enabled after a change', fails);
  await page.click('#cv-add-clear');
  await sleep(120);
  check(!(await markup()).includes('atlas-card'), 'Clear in the Add component menu did not empty the page', fails);
  await page.click('#cv-undo');
  await sleep(120);
  check((await markup()).includes('atlas-card'), 'Undo did not restore the cleared page', fails);
  await page.click('#cv-add-btn');
  await sleep(80);
  await page.keyboard.press('Escape');
  await sleep(80);
  check(await page.evaluate(() => document.getElementById('cv-add-menu').hidden && document.activeElement === document.getElementById('cv-add-btn')), 'Escape did not close the Add component menu and return focus', fails);
  await page.click('#cv-clear');
  await sleep(100);
  check(!(await markup()).includes('atlas-card'), 'toolbar Clear did not empty the page', fails);

  // 1c. Prepared pages from _canvas: listed from the manifest, loaded onto the stage, downloaded
  await page.waitForSelector('#cv-prepared-list [data-cv-prepared]', { timeout: 10000 });
  const prep = await page.evaluate(async () => {
    const r = await fetch('_canvas/index.json', { cache: 'no-store' });
    const doc = await r.json();
    const items = [...document.querySelectorAll('#cv-prepared-list [data-cv-prepared]')].map((b) => b.getAttribute('data-cv-prepared'));
    return { manifestOk: r.ok, listed: doc.pages.map((p) => p.id), items, files: doc.pages.map((p) => p.file), title: (document.getElementById('cv-prepared-title') || {}).textContent || '' };
  });
  check(prep.manifestOk && prep.listed.length >= 4 && prep.listed.every((id) => prep.items.includes(id)), `prepared pages are not listed from _canvas/index.json: ${JSON.stringify(prep)}`, fails);
  check(['login', 'dashboard', 'contact', 'pricing'].every((id) => prep.items.includes(id)), `prepared page presets missing from the canvas list: ${JSON.stringify(prep.items)}`, fails);
  await page.click('[data-cv-prepared="login"]');
  await sleep(350);
  const prepLoaded = await page.evaluate(() => ({
    text: document.getElementById('cv-blocks').textContent,
    blocks: document.querySelectorAll('#cv-blocks [data-cv-id]').length,
    theme: document.getElementById('cv-blocks').getAttribute('data-theme'),
    prompt: document.getElementById('cv-prompt').value,
    intent: document.getElementById('cv-intent').textContent,
    status: document.getElementById('cv-code-status').getAttribute('data-ok'),
    validator: document.getElementById('cv-code-status').getAttribute('data-validator'),
  }));
  check(prepLoaded.blocks >= 6 && /Sign in/.test(prepLoaded.text) && prepLoaded.theme === 'dark', `prepared login page did not load onto the stage: ${JSON.stringify(prepLoaded)}`, fails);
  check(/Login page/.test(prepLoaded.prompt) && /Login page/.test(prepLoaded.intent) && prepLoaded.status === 'true' && prepLoaded.validator === 'contracts', `prepared page did not set the prompt, intent or validated code: ${JSON.stringify(prepLoaded)}`, fails);
  checkExport(await markup(), 'prepared-login');
  const prepDisk = fs.readFileSync(path.join(root, '_canvas/login.html'), 'utf8');
  const [prepDl] = await Promise.all([page.waitForEvent('download'), page.click('[data-cv-prepared-download="login"]')]);
  check(prepDl.suggestedFilename() === 'login.html', `prepared download named ${prepDl.suggestedFilename()}`, fails);
  const prepDlPath = await prepDl.path();
  check(!!prepDlPath && fs.readFileSync(prepDlPath, 'utf8') === prepDisk, 'prepared download does not match _canvas/login.html', fails);

  // 2. Fit zoom at load, label matches, reset to 100%
  const fit0 = await page.evaluate(() => {
    const frame = document.getElementById('cv-frame'), vp = document.querySelector('.ds-cv-vp');
    const cs = getComputedStyle(vp);
    return {
      fit: document.getElementById('cv-zoom-fit').getAttribute('aria-pressed'), label: document.getElementById('cv-zoom-label').textContent,
      scale: Number(document.getElementById('cv-canvas').getAttribute('data-scale')),
      painted: frame.getBoundingClientRect().width,
      avail: vp.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0),
    };
  });
  check(fit0.fit === 'true' && fit0.painted <= fit0.avail + 1.5, `fit zoom paints the frame ${Math.round(fit0.painted)}px inside ${Math.round(fit0.avail)}px`, fails);
  check(Math.abs(parseFloat(fit0.label) - fit0.scale * 100) <= 1, `zoom label ${fit0.label} does not match scale ${fit0.scale}`, fails);
  await page.click('#cv-zoom-label');
  await sleep(100);
  check((await page.textContent('#cv-zoom-label')) === '100%', 'zoom reset button did not set 100%', fails);

  // 2b. Pressing Enter in the prompt composes on the stage; Shift+Enter keeps a new line
  await page.fill('#cv-prompt', 'Pricing page with three plans');
  await page.focus('#cv-prompt');
  await page.keyboard.press('Enter');
  await sleep(220);
  const enterCompose = await page.evaluate(() => ({ cards: document.querySelectorAll('#cv-blocks .atlas-card').length, text: document.getElementById('cv-blocks').textContent, intent: document.getElementById('cv-intent').textContent, focused: document.activeElement === document.getElementById('cv-prompt') }));
  check(enterCompose.cards === 3 && /Pricing/.test(enterCompose.text), 'pressing Enter in the prompt did not compose the pricing page on the stage', fails);
  check(/Pricing/.test(enterCompose.intent) && enterCompose.focused, 'pressing Enter did not update the intent status or keep focus in the prompt', fails);
  const beforeShiftEnter = await markup();
  await page.fill('#cv-prompt', 'Dashboard');
  await page.focus('#cv-prompt');
  await page.keyboard.press('Shift+Enter');
  await sleep(120);
  const shiftEnter = await page.evaluate(() => ({ value: document.getElementById('cv-prompt').value, intent: document.getElementById('cv-intent').textContent }));
  check(shiftEnter.value.includes('\n') && /Pricing/.test(shiftEnter.intent) && (await markup()) === beforeShiftEnter, 'Shift+Enter should insert a new line without composing', fails);

  // 3. Compose a login page from a prompt: layout intent, theme and spacing token, validated export
  await compose('Login page for Acme with email and password, dark, roomy');
  let m = await markup();
  check(m.includes('Sign in') && m.includes('Acme') && m.includes('type="email"') && m.includes('type="password"'), 'login prompt did not build the sign-in page', fails);
  check(m.includes('data-theme="dark"') && !m.includes('data-contrast="high"'), 'login prompt did not set the dark theme in the export', fails);
  check(m.includes('<div class="atlas-stack" data-gap="8">'), 'roomy prompt did not map to the space-8 gap token', fails);
  checkExport(m, 'login');
  const st = await page.evaluate(() => ({ ok: document.getElementById('cv-code-status').getAttribute('data-ok'), val: document.getElementById('cv-code-status').getAttribute('data-validator'), text: document.getElementById('cv-code-status').textContent }));
  check(st.ok === 'true' && st.val === 'contracts' && /^Validated by the contract validator/.test(st.text), `code status is not contract-validated: ${JSON.stringify(st)}`, fails);
  const loginClassCount = classesOf(m).size;
  check(loginClassCount >= 8, `login export has only ${loginClassCount} atlas classes`, fails);
  const intentText = await page.textContent('#cv-intent');
  check(/Login page/i.test(intentText) && /email/i.test(intentText), `intent summary missing: ${intentText}`, fails);

  // 4. Every canvas chrome and stage value draws from Atlas tokens
  const tokenChecks = await page.evaluate(() => {
    const root = document.documentElement;
    const probe = (prop, token, value) => {
      const el = document.createElement('div');
      el.style.position = 'absolute'; el.style.visibility = 'hidden';
      if (value) el.style[prop] = value; else el.style[prop] = `var(${token})`;
      document.body.appendChild(el);
      const v = getComputedStyle(el)[prop];
      el.remove();
      return v;
    };
    const eq = (sel, prop, token) => {
      const el = document.querySelector(sel); if (!el) return { ok: false, sel };
      const a = getComputedStyle(el)[prop]; const b = probe(prop, token);
      return { ok: a === b, sel, prop, got: a, want: b };
    };
    const chip = document.querySelector('#cv-suggestions [data-cv-suggest]');
    const chipDur = chip ? getComputedStyle(chip).transitionDuration.split(',')[0].trim() : '';
    const motion = probe('transitionDuration', '--atlas-motion-duration-fast');
    const grid = document.getElementById('cv-grid');
    return {
      appBg: eq('#cv-app', 'backgroundColor', '--atlas-color-bg-surface'),
      addMenuRadius: eq('#cv-add-menu', 'borderRadius', '--atlas-radius-surface'),
      addMenuBorder: eq('#cv-add-menu', 'borderTopColor', '--atlas-color-border-default'),
      frameShadow: eq('#cv-frame', 'boxShadow', '--atlas-elevation-2'),
      frameBorder: eq('#cv-frame', 'borderColor', '--atlas-color-border-default'),
      stagePad: eq('#cv-blocks', 'paddingTop', '--atlas-density-space-6'),
      promptBg: eq('#cv-palette-panel', 'backgroundColor', '--atlas-color-bg-surface'),
      gridGap: eq('#cv-grid', 'columnGap', '--atlas-density-space-4'),
      gridPad: eq('#cv-grid', 'paddingLeft', '--atlas-density-space-6'),
      stackGap: eq('#cv-blocks .atlas-stack', 'rowGap', '--atlas-density-space-8'),
      chipMotion: chipDur === motion,
      gridCols: grid ? grid.getAttribute('data-cols') : null,
      gridGapAttr: grid ? grid.getAttribute('data-gap') : null,
      gridMarginAttr: grid ? grid.getAttribute('data-margin') : null,
      motion, chipDur,
    };
  });
  for (const k of ['appBg', 'addMenuRadius', 'addMenuBorder', 'frameShadow', 'frameBorder', 'stagePad', 'promptBg', 'gridGap', 'gridPad', 'stackGap']) {
    check(tokenChecks[k] && tokenChecks[k].ok, `canvas token check failed for ${k}: ${JSON.stringify(tokenChecks[k])}`, fails);
  }
  check(tokenChecks.chipMotion, `prompt chip transition is not the Atlas motion token (got ${tokenChecks.chipDur}, want ${tokenChecks.motion})`, fails);
  check(tokenChecks.gridCols === '12' && tokenChecks.gridGapAttr === '4' && tokenChecks.gridMarginAttr === 'space-6', `desktop grid tokens are ${tokenChecks.gridCols}/${tokenChecks.gridGapAttr}/${tokenChecks.gridMarginAttr}`, fails);
  check(cssLiterals.length === 0, `canvas CSS has raw literals: ${cssLiterals.slice(0, 4).join('; ')}`, fails);

  // 5. Download canvas.html matches the shown markup
  await page.click('#cv-code-btn');
  await sleep(120);
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#cv-download')]);
  check(download.suggestedFilename() === 'canvas.html', `download named ${download.suggestedFilename()}`, fails);
  const dlPath = await download.path();
  check(dlPath && fs.readFileSync(dlPath, 'utf8') === m, 'downloaded canvas.html does not match the shown markup', fails);
  await page.click('#cv-code-close');
  await sleep(80);

  // 6. Dashboard prompt: stat count, columns, high contrast, compact density, list, validated
  await compose('Dashboard with 4 stats and a recent list, high contrast, compact');
  m = await markup();
  check((m.match(/class="atlas-stat"/g) || []).length >= 4, 'dashboard prompt did not build 4 stats', fails);
  check(m.includes('data-cols="4"') && m.includes('data-gap="3"'), 'dashboard grid columns or compact spacing token missing', fails);
  check(m.includes('data-contrast="high"') && m.includes('data-density="compact"') && m.includes('data-theme="light"'), 'dashboard prompt did not set high contrast or compact density', fails);
  check(/class="atlas-list/.test(m) && m.includes('Recent activity'), 'dashboard prompt did not build the recent list', fails);
  checkExport(m, 'dashboard');

  // 7. Contact prompt: fields, textarea, warning alert, validated
  await compose('Contact form with name, email, phone and message, with a warning alert');
  m = await markup();
  for (const lab of ['Name', 'Email', 'Phone', 'Message']) check(m.includes('>' + lab + '<'), `contact prompt is missing the ${lab} field`, fails);
  check(m.includes('class="atlas-textarea"') && m.includes('data-tone="warning"'), 'contact prompt is missing the textarea or warning alert', fails);
  checkExport(m, 'contact');

  // 8. Settings, pricing, landing and generic prompts all compose valid Atlas pages
  await compose('Settings page with account and notification switches');
  m = await markup();
  check((m.match(/class="atlas-switch"/g) || []).length >= 2 && (m.match(/class="atlas-card"/g) || []).length >= 2, 'settings prompt did not build switch cards', fails);
  checkExport(m, 'settings');
  await compose('Pricing page with three plans');
  m = await markup();
  check((m.match(/class="atlas-card"/g) || []).length === 3 && m.includes('Pricing') && m.includes('Choose Team'), 'pricing prompt did not build three plans', fails);
  checkExport(m, 'pricing');
  await compose('Landing page called Atlas Studio with a hero and three features');
  m = await markup();
  check(m.includes('atlas-hero') && (m.match(/class="atlas-card"/g) || []).length === 3, 'landing prompt did not build a hero and three feature cards', fails);
  checkExport(m, 'landing');
  await compose('A simple page about invoices with a table');
  m = await markup();
  check(m.includes('atlas-table') || m.includes('atlas-data-grid'), 'generic page with a table did not include a table component', fails);
  checkExport(m, 'generic');

  // 8b. The Compose button renders blocks on the chosen device frame (Mobile)
  await page.click('#cv-device-mobile');
  await sleep(80);
  await page.fill('#cv-prompt', 'Contact form with name, email, phone and message, with a warning alert');
  await page.click('#cv-compose');
  await sleep(220);
  const devCompose = await page.evaluate(() => {
    const stage = document.getElementById('cv-stage'), frame = document.getElementById('cv-frame');
    const first = stage.querySelector('#cv-blocks [data-cv-id]');
    const sr = stage.getBoundingClientRect(), fr = first ? first.getBoundingClientRect() : null;
    return {
      device: frame.getAttribute('data-device'), frameW: Math.round(frame.getBoundingClientRect().width),
      blocks: stage.querySelectorAll('#cv-blocks [data-cv-id]').length, text: stage.textContent,
      inside: !!fr && fr.width > 0 && fr.left >= sr.left - 1 && fr.right <= sr.right + 1,
    };
  });
  check(devCompose.device === 'mobile' && devCompose.frameW === 390, `Compose changed the device frame (${devCompose.device} ${devCompose.frameW}px)`, fails);
  check(devCompose.blocks >= 5 && /Contact us/.test(devCompose.text) && devCompose.inside, `Compose button did not render blocks on the mobile stage: ${JSON.stringify(devCompose)}`, fails);
  await page.click('#cv-device-desktop');
  await sleep(80);

  // 9. Persistence: prompt, blocks, device and theme survive a reload
  await compose('Login page with email and password, dark, roomy');
  await page.click('#cv-device-tablet');
  await sleep(80);
  const before = await markup();
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('#cv-blocks');
  await sleep(300);
  check(await page.evaluate(() => document.getElementById('cv-frame').getAttribute('data-device') === 'tablet'), 'device did not survive a reload', fails);
  check((await page.inputValue('#cv-prompt')).includes('Login page'), 'prompt did not survive a reload', fails);
  check((await markup()) === before, 'composed page changed after a reload', fails);
  const gAfter = await page.evaluate(() => { const g = document.getElementById('cv-grid'); return { hidden: g.hidden, cols: g.getAttribute('data-cols'), n: g.children.length, margin: g.getAttribute('data-margin') }; });
  check(!gAfter.hidden && gAfter.cols === '8' && gAfter.n === 8 && gAfter.margin === 'space-6', `tablet grid overlay after reload is ${JSON.stringify(gAfter)}`, fails);
  await page.click('#cv-device-desktop');
  await sleep(60);

  // 10. Inspector spacing edit and undo; Clear and undo
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(80);
  check(await page.evaluate(() => !!document.querySelector('#cv-inspector #cv-spacing')), 'spacing control missing for stack', fails);
  await page.selectOption('#cv-inspector #cv-spacing', 'normal');
  await sleep(100);
  check((await markup()).includes('<div class="atlas-stack" data-gap="4">'), 'inspector spacing change not in markup', fails);
  await page.click('#cv-undo');
  await sleep(100);
  check((await markup()).includes('<div class="atlas-stack" data-gap="8">'), 'Undo button did not restore the spacing token', fails);
  await page.click('#cv-tree [data-cv-tree] >> nth=0');
  await sleep(60);
  await page.selectOption('#cv-inspector #cv-spacing', 'tight');
  await sleep(100);
  check((await markup()).includes('<div class="atlas-stack" data-gap="2">'), 'second spacing edit did not apply', fails);
  await page.keyboard.down('Control'); await page.keyboard.press('KeyZ'); await page.keyboard.up('Control');
  await sleep(100);
  check((await markup()).includes('<div class="atlas-stack" data-gap="8">'), 'Ctrl+Z did not undo the inspector edit', fails);
  await page.click('#cv-clear');
  await sleep(80);
  check(!(await markup()).includes('Sign in'), 'Clear did not empty the page', fails);
  await page.click('#cv-undo');
  await sleep(100);
  check((await markup()).includes('Sign in'), 'Undo did not bring the cleared page back', fails);

  // 11. Grid overlay toggle, zoom controls, preview mode
  const gridStart = await page.evaluate(() => document.getElementById('cv-grid').children.length);
  await page.click('#cv-grid-btn');
  await sleep(60);
  check(await page.evaluate(() => document.getElementById('cv-grid').hidden && document.getElementById('cv-grid').children.length === 0 && document.getElementById('cv-grid-btn').getAttribute('aria-pressed') === 'false'), 'grid overlay toggle did not hide the guides', fails);
  await page.click('#cv-grid-btn');
  await sleep(60);
  check((await page.evaluate(() => document.getElementById('cv-grid').children.length)) === gridStart, 'grid overlay toggle did not bring the guides back', fails);
  await page.click('#cv-zoom-label'); await sleep(80);
  check(await page.evaluate(() => document.getElementById('cv-zoom-label').textContent === '100%' && Math.round(document.getElementById('cv-frame').getBoundingClientRect().width) === 1280), '100% zoom is not 1280px on desktop', fails);
  await page.click('#cv-zoom-out'); await sleep(60);
  check((await page.evaluate(() => Number(document.getElementById('cv-canvas').getAttribute('data-scale')))) < 1, 'zoom out did not go below 100%', fails);
  await page.click('#cv-zoom-in'); await sleep(60);
  check((await page.textContent('#cv-zoom-label')) === '100%', 'zoom in did not return to 100%', fails);
  await page.keyboard.down('Control'); await page.keyboard.press('Digit0'); await page.keyboard.up('Control'); await sleep(80);
  check((await page.locator('#cv-zoom-fit').getAttribute('aria-pressed')) === 'true', 'Ctrl 0 did not fit the stage to width', fails);
  await page.click('#cv-device-mobile'); await sleep(60);
  await page.click('#cv-preview-btn'); await sleep(180);
  const prev = await page.evaluate(() => {
    const p = document.getElementById('cv-preview');
    const visible = (el) => { if (!el) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && el.getBoundingClientRect().width > 0; };
    const f = document.getElementById('cv-preview-frame');
    return { shown: !p.hidden && visible(p), chromeTop: visible(document.querySelector('.ds-cv-top')), chromeBody: visible(document.querySelector('.ds-cv-body')), frameW: f ? parseFloat(f.style.width || getComputedStyle(f).width) : 0, hasText: p.textContent.includes('Sign in'), back: !!document.getElementById('cv-preview-exit') };
  });
  check(!!prev && prev.shown && !prev.chromeTop && !prev.chromeBody, 'Preview did not hide the editor chrome and show the page', fails);
  check(prev && prev.frameW === 390 && prev.hasText && prev.back, `Preview is wrong at mobile (${JSON.stringify(prev)})`, fails);
  await page.click('#cv-preview-exit'); await sleep(160);
  check(await page.evaluate(() => { const p = document.getElementById('cv-preview'); const top = document.querySelector('.ds-cv-top'); return p.hidden && getComputedStyle(top).display !== 'none' && document.getElementById('cv-app').getAttribute('data-preview') === 'false'; }), 'Back to editor did not restore the editor', fails);

  // 12. Responsive: 1280, 768, 390, 320 no overflow, panels fit, controls >= 24px, grid token margins
  for (const width of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + '?w=' + width + '#canvas', { waitUntil: 'load' });
    await page.waitForSelector('#cv-blocks');
    await page.evaluate((w) => { const id = w === 1280 ? '#cv-device-desktop' : w === 768 ? '#cv-device-tablet' : '#cv-device-mobile'; const b = document.querySelector(id); if (b) b.click(); }, width);
    await sleep(260);
    const snap = () => page.evaluate(() => {
      const main = document.querySelector('main'), app = document.getElementById('cv-app');
      const pal = document.getElementById('cv-palette-panel'), side = document.getElementById('cv-side-panel');
      const stage = document.querySelector('.ds-cv-center'), vp = document.querySelector('.ds-cv-vp');
      const vis = (el) => !!el && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
      const box = (el) => { const b = el.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, w: b.width }; };
      const cs = getComputedStyle(vp);
      const grid = document.getElementById('cv-grid');
      return {
        docOver: document.documentElement.scrollWidth - window.innerWidth, mainOver: main.scrollWidth - main.clientWidth,
        pal: vis(pal), side: vis(side), palBox: box(pal), sideBox: box(side), stageBox: box(stage),
        palBtn: vis(document.getElementById('cv-pal-btn')), inspBtn: vis(document.getElementById('cv-insp-btn')),
        fit: document.getElementById('cv-zoom-fit').getAttribute('aria-pressed'),
        canvasW: document.getElementById('cv-canvas').getBoundingClientRect().width,
        stageAvail: vp.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0),
        panelAttr: app.getAttribute('data-panel'),
        gridMargin: grid ? grid.getAttribute('data-margin') : null, gridPad: grid ? getComputedStyle(grid).paddingLeft : null,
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
      check(s.pal && s.side && !s.palBtn && !s.inspBtn, `desktop columns wrong at 1280 (prompt ${s.pal}, side ${s.side}, toggles ${s.palBtn}/${s.inspBtn})`, fails);
      check(s.palBox.r <= s.stageBox.l + 1 && s.stageBox.r <= s.sideBox.l + 1, 'desktop is not prompt | stage | inspector', fails);
      check(s.gridMargin === 'space-6' && s.gridPad === '24px', `desktop grid margin is ${s.gridMargin}/${s.gridPad}, expected space-6/24px`, fails);
      const cols = await page.evaluate(() => { const p = document.getElementById('cv-palette-panel'); const vp = document.querySelector('.ds-cv-vp'); const sc = document.querySelector('.ds-cv-side'); return [getComputedStyle(p).overflowY, getComputedStyle(sc).overflowY, getComputedStyle(vp).overflowY]; });
      check(cols[0] !== 'visible' && cols[1] !== 'visible' && cols[2] !== 'visible', 'desktop panels do not scroll independently', fails);
    } else if (width === 768) {
      check(!s.pal && !s.side && s.palBtn && s.inspBtn, 'tablet panels are not collapsed by default', fails);
      await page.click('#cv-pal-btn'); await sleep(160);
      s = await snap();
      check(s.panelAttr === 'palette' && s.pal && !s.side, 'Prompt toggle did not open the prompt column at 768', fails);
      check(s.palBox.l >= s.stageBox.r - 1 && s.palBox.r <= width + 1, 'prompt column is not beside the stage at 768', fails);
      check(s.docOver <= 1 && s.mainOver <= 1, `page overflows sideways with the prompt open at 768 (doc ${s.docOver}, main ${s.mainOver})`, fails);
      await page.click('#cv-insp-btn'); await sleep(160);
      s = await snap();
      check(s.panelAttr === 'side' && s.side && !s.pal && s.sideBox.l >= s.stageBox.r - 1, 'Inspector toggle did not switch to the side column at 768', fails);
      await page.click('#cv-insp-btn'); await sleep(120);
      check((await page.locator('#cv-app').getAttribute('data-panel')) === 'none', 'Inspector toggle did not collapse the panel at 768', fails);
    } else {
      check(!s.pal && !s.side && s.palBtn && s.inspBtn, `mobile panels are not collapsed by default at ${width}`, fails);
      check(s.gridMargin === 'space-4' && s.gridPad === '16px', `mobile grid margin is ${s.gridMargin}/${s.gridPad}, expected space-4/16px`, fails);
      await page.click('#cv-pal-btn'); await sleep(160);
      s = await snap();
      check(s.panelAttr === 'palette' && s.pal, `Prompt toggle did not open the prompt sheet at ${width}`, fails);
      check(s.palBox.l >= -1 && s.palBox.r <= width + 1 && s.palBox.b <= 901 && s.palBox.t >= 0, `prompt sheet is outside the viewport at ${width}`, fails);
      check(s.docOver <= 1, `page overflows sideways with the prompt sheet open at ${width} (doc ${s.docOver})`, fails);
      await page.fill('#cv-prompt', 'Login page with email and password, dark, roomy');
      await page.click('#cv-compose'); await sleep(220);
      const sheetCompose = await page.evaluate(() => {
        const app = document.getElementById('cv-app'), pal = document.getElementById('cv-palette-panel'), stage = document.getElementById('cv-stage');
        const pb = pal.getBoundingClientRect(), sb = stage.getBoundingClientRect();
        const covered = getComputedStyle(pal).display !== 'none' ? Math.max(0, Math.min(window.innerHeight, pb.bottom) - Math.max(0, sb.top)) : 0;
        return { panel: app.getAttribute('data-panel'), blocks: document.querySelectorAll('#cv-blocks [data-cv-id]').length, text: stage.textContent, covered, stageH: sb.height };
      });
      check(sheetCompose.panel === 'none' && sheetCompose.covered <= 1, `composing in the prompt sheet at ${width}px left it covering the stage`, fails);
      check(sheetCompose.blocks >= 4 && /Sign in/.test(sheetCompose.text) && sheetCompose.stageH > 0, `Compose in the prompt sheet at ${width}px did not render the page on the stage`, fails);
      await page.click('#cv-pal-btn'); await sleep(160);
      await page.click('#cv-palette-panel .ds-cv-panel-close'); await sleep(140);
      check((await page.locator('#cv-app').getAttribute('data-panel')) === 'none', `prompt sheet close did not collapse it at ${width}`, fails);
      await page.click('#cv-insp-btn'); await sleep(160);
      s = await snap();
      check(s.panelAttr === 'side' && s.side && s.sideBox.l >= -1 && s.sideBox.r <= width + 1 && s.sideBox.b <= 901 && s.sideBox.t >= 0, `inspector sheet is outside the viewport at ${width}`, fails);
      await page.click('#cv-side-panel .ds-cv-panel-close'); await sleep(140);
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
    console.log(`ok ${engine}: prompt canvas passed, 0 console errors, validated export (${loginClassCount} atlas classes, 0 contract errors across ${Object.keys(contracts).length} contracts)`);
  }
}
server.close();
process.exit(allOk ? 0 : 1);
