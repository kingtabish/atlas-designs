// ==========================================================================
// Component: amount (Atlas.data)
// ==========================================================================
// amount: the hide/show mask. The digits stay in the DOM as text, so a masked figure is bullets for the eye
// and the words "Amount hidden" for a screen reader, never a row of zeros or a figure the customer hid.
//   <div class="atlas-amount" data-atlas-amount data-mask="off">
//     <span class="atlas-amount__value">
//       <span class="atlas-amount__digits">12,480.50</span>
//       <span class="atlas-amount__mask" hidden>••••••</span>
//       <span class="atlas-amount__note atlas-sr-only" hidden>Amount hidden</span>
//     </span>
//     <button type="button" class="atlas-amount__toggle" aria-pressed="false">
//       <span class="atlas-amount__toggle-label atlas-sr-only">Hide amount</span><svg aria-hidden="true">…</svg>
//     </button>
//   </div>
// A server-rendered mask (data-mask="on" with the pieces already hidden) is honoured as it stands.
//
// Masking has three settings, all on the same mask and the same button, picked by data-mask-style:
//   dots    (default) ••••••••  the mask stays until the customer shows it
//   bullets ●●●●●●●●  a heavier round, for a display-size figure
//   reveal  ••••••••  a tap shows the figure for ten seconds, then it hides itself again
// A segmented control of radios carrying data-atlas-mask-style="dots|bullets|reveal" inside the amount
// switches the setting; the component reads them, so no other script is needed.

const AMOUNT_REVEAL_MS = 10000;
const AMOUNT_MASK_GLYPH = { dots: '••••••••', bullets: '●●●●●●●●', reveal: '••••••••' };

function initAmount(root = document) {
  return enhance('amount', root, '.atlas-amount[data-atlas-amount]', (el) => {
    const toggle = el.querySelector('.atlas-amount__toggle');
    const digits = el.querySelector('.atlas-amount__digits');
    const mask = el.querySelector('.atlas-amount__mask');
    const note = el.querySelector('.atlas-amount__note');
    if (!toggle || !digits) return undefined;
    const labelEl = toggle.querySelector('.atlas-amount__toggle-label');
    const styleOf = () => { const v = el.getAttribute('data-mask-style'); return AMOUNT_MASK_GLYPH[v] ? v : 'dots'; };
    let revealTimer;
    const clearReveal = () => { if (revealTimer) { clearTimeout(revealTimer); revealTimer = undefined; } };
    const apply = (masked, source) => {
      el.setAttribute('data-mask', masked ? 'on' : 'off');
      toggle.setAttribute('aria-pressed', String(masked));
      digits.hidden = masked;
      if (mask) mask.hidden = !masked;
      if (note) note.hidden = !masked;
      if (labelEl) labelEl.textContent = masked ? label$2(el, 'show', 'Show amount') : label$2(el, 'hide', 'Hide amount');
      if (source === 'init') return;
      // The toggle is the only thing that changed and focus stays on it, so say what happened.
      announce(masked ? label$2(el, 'hidden', 'Amount hidden') : label$2(el, 'shown', 'Amount shown'));
      emit(el, 'change', { masked, source });
    };
    // The mask glyph belongs to the setting, so the character is set here rather than written four ways in markup.
    const paintMask = () => { if (mask) mask.textContent = AMOUNT_MASK_GLYPH[styleOf()]; };
    const setStyle = (value) => {
      if (!AMOUNT_MASK_GLYPH[value]) return;
      clearReveal();
      el.setAttribute('data-mask-style', value);
      paintMask();
      if (value === 'reveal' && el.getAttribute('data-mask') !== 'on') apply(true, 'style');
    };
    const onClick = () => {
      const masked = el.getAttribute('data-mask') === 'on';
      clearReveal();
      if (!masked) { apply(true, 'toggle'); return; }
      apply(false, 'toggle');
      // reveal: the figure is shown for ten seconds and then hides itself, so a shoulder behind the customer sees dots again.
      if (styleOf() === 'reveal') revealTimer = setTimeout(() => apply(true, 'reveal'), AMOUNT_REVEAL_MS);
    };
    // The segmented control that sets the mask style usually sits beside the amount, so it is found in the
    // nearest group wrapper when there is one; two amounts on a page never share a group.
    const group = el.closest('[data-atlas-amount-group]') || el;
    const radios = [...group.querySelectorAll('[data-atlas-mask-style]')];
    const onStyle = (event) => setStyle(event.target.getAttribute('data-atlas-mask-style'));
    const stopStyle = radios.map((radio) => { radio.addEventListener('change', onStyle); return () => radio.removeEventListener('change', onStyle); });
    paintMask();
    toggle.addEventListener('click', onClick);
    if (el.getAttribute('data-mask') === 'on') apply(true, 'init');
    return () => { clearReveal(); toggle.removeEventListener('click', onClick); stopStyle.forEach((stop) => stop()); };
  });
}
