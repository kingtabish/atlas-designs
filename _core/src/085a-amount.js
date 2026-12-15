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

function initAmount(root = document) {
  return enhance('amount', root, '.atlas-amount[data-atlas-amount]', (el) => {
    const toggle = el.querySelector('.atlas-amount__toggle');
    const digits = el.querySelector('.atlas-amount__digits');
    const mask = el.querySelector('.atlas-amount__mask');
    const note = el.querySelector('.atlas-amount__note');
    if (!toggle || !digits) return undefined;
    const labelEl = toggle.querySelector('.atlas-amount__toggle-label');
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
    const onClick = () => apply(el.getAttribute('data-mask') !== 'on', 'toggle');
    toggle.addEventListener('click', onClick);
    if (el.getAttribute('data-mask') === 'on') apply(true, 'init');
    return () => toggle.removeEventListener('click', onClick);
  });
}
