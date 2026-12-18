// ==========================================================================
// Helper: theme
// ==========================================================================
// Preferences: theme, brand, density and font (the site-chrome font family; the token default stays Inter). Motion follows the operating system setting. Persisted per browser, applied as attributes on <html>.

const KEY = 'atlas:prefs';
const root = () => document.documentElement;

const options = {
  theme: ['light', 'dark', 'auto'],
  density: ['compact', 'comfortable', 'spacious'],
  font: ['abeezee', 'inter'],
};

const attr = { theme: 'data-theme', brand: 'data-brand', density: 'data-density', font: 'data-font' };
const fallback = { theme: 'light', brand: 'default', density: 'comfortable', font: 'inter' };

// Storage: one key, localStorage inside try/catch, with an in-memory copy when storage is blocked.
let memory = {};
const readStore = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch { return { ...memory }; }
};
const writeStore = (v) => { memory = { ...v }; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked: memory copy only */ } };

function valid(key, value) {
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
  for (const k of ['theme', 'brand', 'density', 'font']) el.removeAttribute(attr[k]);
  emit(document, 'prefschange', { changed: {}, prefs: get(), reset: true });
  syncControls();
}

/** Make every attribute explicit: stored value, else the page's own valid value, else the default. */
function applyStored() {
  const saved = clean(readStore());
  const cur = get();
  const toApply = { ...cur, ...saved };
  const changed = apply(toApply);
  if (Object.keys(changed).length) emit(document, 'prefschange', { changed, prefs: get() });
  syncControls();
}

// Local switchers: any <select data-pref="data-theme|data-brand|data-density"> reads and writes the shared store.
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

var theme$2 = /*#__PURE__*/Object.freeze({
__proto__: null,
brand: brand$1,
density: density$1,
get: get,
init: init$19,
options: options,
reset: reset,
resolvedTheme: resolvedTheme,
set: set,
theme: theme$1
});
