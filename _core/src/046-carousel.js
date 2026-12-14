// ==========================================================================
// Component: carousel (Atlas.data)
// ==========================================================================
// Atlas carousel: Prev/Next buttons over a scroll-snap viewport. No autoplay. Off-screen slides are made inert so focus cannot land in hidden slides.

const ready$4 = new WeakSet();

function init$C(root = document) {
  const cleanups = [];
  const targets = new Set(root.querySelectorAll('.atlas-carousel'));
  if (root.nodeType === 1 && root.matches?.('.atlas-carousel')) targets.add(root);
  targets.forEach((carousel) => {
    if (ready$4.has(carousel)) return;
    const viewport = carousel.querySelector('.atlas-carousel__viewport');
    const slides = [...carousel.querySelectorAll('.atlas-carousel__slide')];
    const prev = carousel.querySelector('[data-atlas-carousel="prev"]');
    const next = carousel.querySelector('[data-atlas-carousel="next"]');
    if (!viewport || !slides.length) return;
    ready$4.add(carousel);
    carousel.setAttribute('data-atlas-ready', '');
    const status = carousel.querySelector('.atlas-carousel__status');
    let current = 0;

    const visible = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.intersectionRatio >= 0.6 ? visible.add(e.target) : visible.delete(e.target)));
      slides.forEach((s) => { if (visible.has(s)) s.removeAttribute('inert'); else s.setAttribute('inert', ''); });
      const first = slides.findIndex((s) => visible.has(s));
      if (first !== -1 && first !== current) { current = first; emit(carousel, 'change', { value: current, index: current, source: 'carousel' }); }
      sync();
    }, { root: viewport, threshold: [0, 0.6, 1] });
    slides.forEach((s) => io.observe(s));

    function sync() {
      const last = slides.reduce((acc, s, i) => (visible.has(s) ? i : acc), 0);
      if (prev) prev.setAttribute('aria-disabled', String(current <= 0));
      if (next) next.setAttribute('aria-disabled', String(last >= slides.length - 1));
      if (status) status.textContent = `${current + 1} / ${slides.length}`;
    }
    const step = (dir) => {
      const index = Math.min(slides.length - 1, Math.max(0, current + dir));
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      // scrollIntoView honours direction (RTL) and gaps; block: nearest avoids vertical page jumps.
      slides[index].scrollIntoView({ inline: 'start', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      announce(`${label(carousel, 'slide', 'Slide')} ${Math.min(slides.length, Math.max(1, current + dir + 1))} / ${slides.length}`);
    };
    const onClick = (e) => {
      const b = e.target.closest('[data-atlas-carousel]');
      if (!b || !carousel.contains(b) || b.getAttribute('aria-disabled') === 'true') return;
      step(b.getAttribute('data-atlas-carousel') === 'next' ? 1 : -1);
    };
    carousel.addEventListener('click', onClick);
    sync();
    cleanups.push(() => { io.disconnect(); carousel.removeEventListener('click', onClick); ready$4.delete(carousel); carousel.removeAttribute('data-atlas-ready'); slides.forEach((s) => s.removeAttribute('inert')); });
  });
  return () => cleanups.forEach((fn) => fn());
}

