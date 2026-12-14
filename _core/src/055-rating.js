// ==========================================================================
// Component: rating (Atlas.extended)
// ==========================================================================
// Rating enhancer. The radio group works without JavaScript; this adds read-only enforcement, clearing and events.
// <div class="atlas-rating" data-atlas-rating [data-atlas-clearable] [data-readonly]> inside a <fieldset>. Value is the checked radio's value.

const ARROWS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', ' ', 'PageUp', 'PageDown']);

function init$r(root = document) {
  return enhance('rating', root, '.atlas-rating[data-atlas-rating]', (el) => {
    const inputs = () => [...el.querySelectorAll('input[type="radio"]')];
    const readonly = () => el.hasAttribute('data-readonly');
    const clearable = () => el.hasAttribute('data-atlas-clearable');
    const checked = () => inputs().find((i) => i.checked) || null;
    if (readonly()) { const fs = el.closest('fieldset'); if (fs) { fs.setAttribute('role', 'radiogroup'); fs.setAttribute('aria-readonly', 'true'); } } // aria-readonly is only valid on radiogroup
    let was = null; // radio that was checked when the pointer went down
    let lastValue = checked()?.value ?? '';

    const onPointerDown = (e) => { was = e.target.closest('label, input') ? checked() : null; };
    const onClick = (e) => {
      const target = e.target.closest('input[type="radio"], label');
      if (!target) return;
      if (readonly()) { e.preventDefault(); return; }
      const input = target.matches('input') ? target : el.querySelector(`#${CSS.escape(target.htmlFor || '')}`);
      // Clicking the checked star again clears the rating. Act on the radio's own click (a label click re-dispatches one),
      // so the value is cleared synchronously and nothing re-checks it afterwards.
      if (clearable() && was && input === was && target.matches('input') && input.checked) {
        was = null; input.checked = false; sync('pointer');
      }
    };
    const onChange = (e) => { if (e.target.matches('input[type="radio"]')) sync('input'); };
    const onKeyDown = (e) => {
      if (!e.target.matches('input[type="radio"]')) return;
      if (readonly() && ARROWS.has(e.key)) { e.preventDefault(); return; }
      if (clearable() && !readonly() && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); const c = checked(); if (c) { c.checked = false; sync('keyboard'); } }
    };
    function sync(source) {
      const v = checked()?.value ?? '';
      if (v === lastValue) return;
      lastValue = v;
      emit(el, 'change', { value: v, source });
    }
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('click', onClick);
    el.addEventListener('change', onChange);
    el.addEventListener('keydown', onKeyDown);
    el.atlasRating = {
      get value() { return checked()?.value ?? ''; },
      set value(v) { const t = inputs().find((i) => i.value === String(v)); inputs().forEach((i) => { i.checked = i === t; }); sync('api'); },
    };
    return () => {
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('click', onClick);
      el.removeEventListener('change', onChange);
      el.removeEventListener('keydown', onKeyDown);
      delete el.atlasRating;
    };
  });
}

