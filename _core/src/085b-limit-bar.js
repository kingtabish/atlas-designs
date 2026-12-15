// ==========================================================================
// Component: limit-bar (Atlas.extended)
// ==========================================================================
// limit-bar: the fill is what is used and the track is what is left, both also in words. The numbers come
// from data-used, data-limit and data-currency, which are the source of truth: the enhancer draws the bar
// from them and, when the markup left the sentences empty, writes them with Atlas.format.money.
//   <div class="atlas-limit-bar" data-atlas-limit-bar data-used="4500" data-limit="20000" data-currency="AED">
//     … label / value / track > used / remaining …
//   </div>

function initLimitBar(root = document) {
  return enhance('limit-bar', root, '.atlas-limit-bar[data-atlas-limit-bar]', (el) => {
    const track = el.querySelector('.atlas-limit-bar__track');
    const valueEl = el.querySelector('.atlas-limit-bar__value');
    const restEl = el.querySelector('.atlas-limit-bar__remaining');
    if (!track) return undefined;
    const num = (v) => {
      const n = parseFloat(String(v ?? '').replace(/,/g, ''));
      return Number.isFinite(n) ? n : NaN;
    };
    const money = (n) => format.money(n, { currency: el.getAttribute('data-currency') || 'AED', locale: el.getAttribute('data-locale') || undefined });
    let last = null;
    function sync(source = 'init') {
      const used = num(el.getAttribute('data-used'));
      const limit = num(el.getAttribute('data-limit'));
      // Nothing is drawn from a half-written pair: the attributes are the numbers, or there are none.
      if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0 || used < 0) return;
      const code = (el.getAttribute('data-currency') || 'AED').toUpperCase();
      const share = Math.min(1, Math.max(0, used / limit));
      track.style.setProperty('--atlas-limit-used', `${(share * 100).toFixed(2)}%`);
      const over = used > limit;
      if (over) el.setAttribute('data-over', 'true');
      else el.removeAttribute('data-over');
      const usedText = `${code} ${money(used)} ${label$2(el, 'used', 'used')}`;
      const restText = over
        ? `${code} ${money(used - limit)} ${label$2(el, 'over', 'over the limit')}`
        : label$2(el, 'left', '{left} left of {limit}', { left: `${code} ${money(limit - used)}`, limit: `${code} ${money(limit)}` });
      const write = (node, text) => { if (node && (source !== 'init' || !node.textContent.trim())) node.textContent = text; };
      write(valueEl, usedText);
      write(restEl, restText);
      if (source !== 'init' && last !== null && (last.used !== used || last.limit !== limit)) {
        emit(el, 'change', { used, limit, remaining: limit - used, over });
      }
      last = { used, limit };
    }
    sync('init');
    const mo = new MutationObserver(() => sync('attribute'));
    mo.observe(el, { attributes: true, attributeFilter: ['data-used', 'data-limit', 'data-currency', 'data-locale'] });
    el.atlasLimitBar = {
      get used() { return num(el.getAttribute('data-used')); },
      get limit() { return num(el.getAttribute('data-limit')); },
      get remaining() { return num(el.getAttribute('data-limit')) - num(el.getAttribute('data-used')); },
    };
    return () => { mo.disconnect(); delete el.atlasLimitBar; };
  });
}
