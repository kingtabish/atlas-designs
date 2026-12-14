// ==========================================================================
// Component: search-field (Atlas.forms)
// ==========================================================================
// search-field: clear button visibility, Escape to clear, atlas:change on clear.

function init$14(root = document) {
  return enhance('search-field', root, '.atlas-search-field', (host) => {
    const input = host.querySelector('input[type="search"], .atlas-search-field__input');
    if (!input) return;
    let clear = host.querySelector('.atlas-search-field__clear');
    if (!clear) {
      clear = document.createElement('button');
      clear.type = 'button';
      clear.className = 'atlas-search-field__clear';
      clear.innerHTML = SVG.x;
      host.appendChild(clear);
    }
    if (!clear.hasAttribute('aria-label') && !clear.textContent.trim()) clear.setAttribute('aria-label', label$2(host, 'clear', 'Clear search'));
    clear.type = 'button';

    const sync = () => { clear.hidden = input.value === ''; };
    const doClear = (source) => {
      if (input.value === '') return;
      input.value = '';
      fireNative(input);
      sync();
      input.focus();
      emit(host, 'change', { value: '', source });
    };
    const onKey = (e) => { if (e.key === 'Escape' && input.value !== '') { e.preventDefault(); doClear('escape'); } };
    const onClear = () => doClear('button');
    input.addEventListener('input', sync);
    input.addEventListener('keydown', onKey);
    clear.addEventListener('click', onClear);
    sync();
    return () => {
      input.removeEventListener('input', sync);
      input.removeEventListener('keydown', onKey);
      clear.removeEventListener('click', onClear);
    };
  });
}

