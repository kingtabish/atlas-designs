// ==========================================================================
// Pre-paint preferences (runs immediately; ES5 on purpose)
// ==========================================================================
(function () {
  var d = document.documentElement, p = {};
  var attr = { theme: 'data-theme', brand: 'data-brand', density: 'data-density', dir: 'dir', lang: 'lang' };
  var opt = { theme: ['light', 'dark', 'auto'], density: ['compact', 'comfortable', 'spacious'], dir: ['ltr', 'rtl'] };
  var def = { theme: 'light', brand: 'default', density: 'comfortable', dir: 'ltr' };
  function ok(k, v) {
    if (k === 'lang') return typeof v === 'string' && /^[a-z]{2,3}(-[a-z0-9]+)*$/i.test(v);
    if (k === 'brand') return typeof v === 'string' && /^[a-z0-9-]+$/i.test(v);
    return opt[k].indexOf(v) > -1;
  }
  try { p = JSON.parse(localStorage.getItem('atlas:prefs')) || {}; } catch (e) { p = {}; }
  if (typeof p !== 'object') p = {};
  if (p.theme === 'high-contrast') p.theme = 'auto'; // removed theme name
  try {
    for (var k in def) {
      var v = p[k];
      if (!ok(k, v)) { v = d.getAttribute(attr[k]); if (!ok(k, v)) v = def[k]; }
      d.setAttribute(attr[k], v);
    }
    var l = p.lang;
    if (!ok('lang', l)) l = ok('dir', p.dir) ? (p.dir === 'rtl' ? 'ar' : 'en') : d.getAttribute('lang');
    if (!ok('lang', l)) l = d.getAttribute('dir') === 'rtl' ? 'ar' : 'en';
    d.setAttribute('lang', l);
  } catch (e) {}
})();

var Atlas = (function (exports) {
'use strict';

