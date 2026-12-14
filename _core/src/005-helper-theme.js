// ==========================================================================
// Helper: theme
// ==========================================================================
// Preferences: theme, brand, density and language (direction). Motion follows the operating system setting. Persisted per browser, applied as attributes on <html>.

const KEY = 'atlas:prefs';
const root = () => document.documentElement;

const options = {
  theme: ['light', 'dark', 'auto'],
  density: ['compact', 'comfortable', 'spacious'],
  dir: ['ltr', 'rtl'],
};

const attr = { theme: 'data-theme', brand: 'data-brand', density: 'data-density', dir: 'dir', lang: 'lang' };
const fallback = { theme: 'light', brand: 'default', density: 'comfortable', dir: 'ltr' };
const langFor = (dir) => (dir === 'rtl' ? 'ar' : 'en');

// Storage: one key, localStorage inside try/catch, with an in-memory copy when storage is blocked.
let memory = {};
const readStore = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch { return { ...memory }; }
};
const writeStore = (v) => { memory = { ...v }; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked: memory copy only */ } };

function valid(key, value) {
  if (key === 'lang') return typeof value === 'string' && /^[a-z]{2,3}(-[a-z0-9]+)*$/i.test(value);
  if (key === 'brand') return typeof value === 'string' && /^[a-z0-9-]+$/i.test(value);
  return !!options[key]?.includes(value);
}

/** Keep only valid pairs. A removed theme name (for example "high-contrast") becomes "auto". */
function clean(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  const src = { ...raw };
  if (src.theme === 'high-contrast') src.theme = 'auto';
  for (const k of Object.keys(attr)) if (valid(k, src[k])) out[k] = src[k];
  return out;
}

function get() {
  const el = root();
  const out = {};
  for (const k of Object.keys(fallback)) { const v = el.getAttribute(attr[k]); out[k] = valid(k, v) ? v : fallback[k]; }
  const lang = el.getAttribute('lang');
  out.lang = valid('lang', lang) ? lang : langFor(out.dir);
  return out;
}

/** The theme actually showing, with "auto" resolved against the OS. */
function resolvedTheme() {
  const t = get().theme;
  if (t !== 'auto') return t;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function apply(partial) {
  const el = root();
  const changed = {};
  for (const [k, v] of Object.entries(partial)) {
    if (!(k in attr) || !valid(k, v)) continue;
    if (el.getAttribute(attr[k]) !== v) { el.setAttribute(attr[k], v); changed[k] = v; }
  }
  return changed;
}

function set(partial, { persist = true } = {}) {
  const input = clean(partial);
  // Direction owns the language unless the caller names one: rtl -> ar, ltr -> en.
  if (input.dir && !input.lang) input.lang = langFor(input.dir);
  if (input.lang && !input.dir) input.dir = input.lang === 'ar' ? 'rtl' : 'ltr';
  const changed = apply(input);
  if (persist && Object.keys(input).length) writeStore({ ...clean(readStore()), ...input });
  if (Object.keys(changed).length) emit(document, 'prefschange', { changed, prefs: get() });
  syncControls();
  return get();
}

function reset() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  memory = {};
  const el = root();
  for (const k of ['theme', 'brand', 'density']) el.removeAttribute(attr[k]);
  el.setAttribute('dir', fallback.dir);
  el.setAttribute('lang', langFor(fallback.dir));
  emit(document, 'prefschange', { changed: {}, prefs: get(), reset: true });
  syncControls();
}

/** Make every attribute explicit: stored value, else the page's own valid value, else the default. */
function applyStored() {
  const saved = clean(readStore());
  if (saved.dir && !saved.lang) saved.lang = langFor(saved.dir);
  const cur = get();
  const toApply = { ...cur, ...saved };
  const changed = apply(toApply);
  if (Object.keys(changed).length) emit(document, 'prefschange', { changed, prefs: get() });
  syncControls();
}

// Local switchers: any <select data-pref="data-theme|data-brand|data-density|dir|lang"> reads and writes the shared store.
const prefKey = (name) => Object.keys(attr).find((k) => attr[k] === name);
function syncControls() {
  if (typeof document === 'undefined') return;
  const p = get();
  for (const el of document.querySelectorAll('select[data-pref]')) {
    const k = prefKey(el.getAttribute('data-pref'));
    if (k && el.value !== p[k] && [...el.options].some((o) => o.value === p[k])) el.value = p[k];
  }
}

let booted = false;
/** Apply saved preferences and keep following them (other tabs, a parent docs page, local switchers). Safe to call more than once. */
function init$19() {
  applyStored();
  if (booted || typeof window === 'undefined') return get();
  booted = true;
  // Other tabs and windows.
  window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) applyStored(); });
  // Back/forward cache restores a page without running scripts: re-read the store.
  window.addEventListener('pageshow', (e) => { if (e.persisted) applyStored(); });
  // A parent page (the docs preview frames) pushes its prefs here. Never persisted from this side.
  window.addEventListener('message', (e) => {
    const p = e.data && e.data.atlasPrefs;
    if (!p || e.source !== window.parent || window.parent === window) return;
    const input = clean(p);
    if (input.dir && !input.lang) input.lang = langFor(input.dir);
    const changed = apply(input);
    if (Object.keys(changed).length) emit(document, 'prefschange', { changed, prefs: get(), fromParent: true });
    syncControls();
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLSelectElement) || !el.hasAttribute('data-pref')) return;
    const k = prefKey(el.getAttribute('data-pref'));
    if (k) set({ [k]: el.value });
  });
  return get();
}

// Convenience shortcuts
const theme$1 = { get: () => get().theme, set: (v) => set({ theme: v }), resolved: resolvedTheme,
  toggle: () => set({ theme: resolvedTheme() === 'dark' ? 'light' : 'dark' }) };
const brand$1 = { get: () => get().brand, set: (v) => set({ brand: v }) };
const density$1 = { get: () => get().density, set: (v) => set({ density: v }) };
/** Language: en (left to right) or ar (right to left). Sets lang and dir together. */
const language$1 = { get: () => get().lang, set: (l) => set({ lang: l, dir: l === 'ar' ? 'rtl' : 'ltr' }) };
const direction$1 = { get: () => get().dir, set: (v, lang) => set(lang ? { dir: v, lang } : { dir: v }),
  toggle: () => set({ dir: get().dir === 'rtl' ? 'ltr' : 'rtl' }) };

var theme$2 = /*#__PURE__*/Object.freeze({
__proto__: null,
brand: brand$1,
density: density$1,
direction: direction$1,
get: get,
init: init$19,
language: language$1,
options: options,
reset: reset,
resolvedTheme: resolvedTheme,
set: set,
theme: theme$1
});

