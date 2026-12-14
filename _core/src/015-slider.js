// ==========================================================================
// Component: slider (Atlas.forms)
// ==========================================================================
// slider: fill percentage for single sliders; dual thumb (data-range) with two overlaid ranges, never crossing,
// plus optional numeric inputs [data-slider-number="min|max"] as the non-drag alternative (WCAG 2.5.7).

const pct = (input, v = input.value) => {
  const min = Number(input.min || 0), max = Number(input.max || 100);
  return max === min ? 0 : ((Number(v) - min) / (max - min)) * 100;
};

function init$11(root = document) {
  return enhance('slider', root, '.atlas-slider', (host) => {
    const inputs = [...host.querySelectorAll('input[type="range"]')];
    if (!inputs.length) return;
    const out = host.querySelector('.atlas-slider__output');
    const unit = hook$1(host, 'unit') || '';
    const range = host.hasAttribute('data-range') && inputs.length === 2;
    const [a, b] = inputs;
    const numMin = host.querySelector(hookSel('slider-number','min'));
    const numMax = host.querySelector(hookSel('slider-number','max'));
    const control = host.querySelector('.atlas-slider__control') || host;

    const text = (v) => `${v}${unit}`;
    const render = () => {
      if (range) {
        const lo = Number(a.value), hi = Number(b.value);
        control.style.setProperty('--_start', `${pct(a)}%`);
        control.style.setProperty('--_end', `${pct(b)}%`);
        a.setAttribute('aria-valuetext', text(lo));
        b.setAttribute('aria-valuetext', text(hi));
        if (out) out.textContent = `${text(lo)} – ${text(hi)}`;
        if (numMin) numMin.value = a.value;
        if (numMax) numMax.value = b.value;
      } else {
        a.style.setProperty('--_fill', `${pct(a)}%`);
        a.setAttribute('aria-valuetext', text(a.value));
        if (out) out.textContent = text(a.value);
      }
    };
    const clamp = (src) => {
      if (!range) return;
      if (Number(a.value) > Number(b.value)) { if (src === a) a.value = b.value; else b.value = a.value; }
    };
    const onInput = (e) => { clamp(e.target); render(); emit(host, 'change', { value: range ? [Number(a.value), Number(b.value)] : Number(a.value), source: 'slider' }); };
    inputs.forEach((i) => i.addEventListener('input', onInput));

    const fromNumber = (target, num) => () => {
      const v = Math.min(Number(target.max), Math.max(Number(target.min), Number(num.value)));
      if (Number.isNaN(v)) return;
      target.value = String(v);
      clamp(target);
      render();
      fireNative(target);
    };
    const nm = numMin && fromNumber(a, numMin), nx = numMax && fromNumber(b, numMax);
    if (nm) numMin.addEventListener('change', nm);
    if (nx) numMax.addEventListener('change', nx);
    render();
    return () => {
      inputs.forEach((i) => i.removeEventListener('input', onInput));
      if (nm) numMin.removeEventListener('change', nm);
      if (nx) numMax.removeEventListener('change', nx);
    };
  });
}

