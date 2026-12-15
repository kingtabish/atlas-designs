// ==========================================================================
// Component: duration-input (Atlas.extended)
// ==========================================================================
// duration-input: years, months and days as three linked numeric fields under one legend, with the total in
// days in words and a day count refused when the month it would land in is unknown. Data attributes only:
// data-atlas-duration-input on the fieldset, data-atlas-max-years for the ceiling, data-unit on each input.
// The day total is nominal: a year is 365 days and a month 30, because a form with no start date cannot
// know which months it is spanning. A screen that knows the start date should show the real end date as well.

function initDurationInput(root = document) {
  return enhance('duration-input', root, '.atlas-duration-input[data-atlas-duration-input]', (el) => {
    const unit = (name) => el.querySelector(`[data-unit="${name}"]`);
    const years = unit('years');
    const months = unit('months');
    const days = unit('days');
    if (!years || !months || !days) return undefined;
    const totalEl = el.querySelector('.atlas-duration-input__total');
    const errorEl = el.querySelector('.atlas-field__error');
    const maxYears = Math.max(1, parseInt(el.getAttribute('data-atlas-max-years') || '50', 10) || 50);
    const inputs = [years, months, days];
    let numberFormat = null;
    try {
      numberFormat = new Intl.NumberFormat(document.documentElement.lang || undefined);
    } catch (e) {
      numberFormat = new Intl.NumberFormat('en');
    }
    const valueOf = (input) => {
      const n = parseInt(String(input.value).replace(/[^\d]/g, ''), 10);
      return Number.isFinite(n) ? n : 0;
    };
    const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

    // Returned in reading order, so the first problem is the one the customer meets first.
    const problem = () => {
      const y = valueOf(years);
      const m = valueOf(months);
      const d = valueOf(days);
      if (y > maxYears) return { input: years, message: label$2(el, 'years-range', 'Enter {max} years or fewer.', { max: maxYears }) };
      if (m > 11) return { input: months, message: label$2(el, 'months-range', 'Enter 11 months or fewer: twelve months is a year.') };
      // A day count above 29 cannot be placed without a month, and February has 29 in a leap year at best,
      // so both cases refuse anything above 29: the day is the only field whose ceiling depends on another.
      const monthKnown = m >= 1;
      if (!monthKnown || m === 2) {
        if (d > 29) {
          return {
            input: days,
            message: monthKnown
              ? label$2(el, 'days-february', 'February has 29 days; enter 29 or fewer.')
              : label$2(el, 'days-no-month', 'Choose a month as well, or enter 29 days or fewer.'),
          };
        }
      } else if (d > 31) {
        return { input: days, message: label$2(el, 'days-range', 'A month has 31 days at most; enter 31 or fewer.') };
      }
      return null;
    };

    const total = () => {
      const y = valueOf(years);
      const m = valueOf(months);
      const d = valueOf(days);
      const inDays = y * 365 + m * 30 + d;
      const parts = [y && plural(y, 'year', 'years'), m && plural(m, 'month', 'months'), d && plural(d, 'day', 'days')].filter(Boolean);
      return { inDays, parts, text: `${numberFormat.format(inDays)} ${inDays === 1 ? 'day' : 'days'} (${parts.join(', ') || '0 days'})` };
    };

    function sync(source = 'init') {
      const bad = problem();
      inputs.forEach((input) => { input.removeAttribute('aria-invalid'); input.removeAttribute('aria-describedby'); });
      if (bad) {
        if (errorEl) {
          errorEl.id ||= uid('atlas-duration-error');
          errorEl.textContent = bad.message;
          errorEl.hidden = false;
          bad.input.setAttribute('aria-invalid', 'true');
          bad.input.setAttribute('aria-describedby', errorEl.id);
        }
      } else if (errorEl) {
        errorEl.textContent = '';
        errorEl.hidden = true;
      }
      const t = total();
      if (totalEl) totalEl.textContent = t.text;
      if (source !== 'init') {
        emit(el, 'change', {
          years: valueOf(years), months: valueOf(months), days: valueOf(days), total: t.inDays, valid: !bad,
        });
      }
    }

    const step = (input, delta) => {
      const ceiling = input === years ? maxYears : input === months ? 11 : 31;
      input.value = String(Math.min(ceiling, Math.max(0, valueOf(input) + delta)));
      sync('key');
    };

    const cleanups = inputs.map((input) => {
      const onKey = (e) => {
        if (e.key === 'ArrowUp') { e.preventDefault(); step(input, e.shiftKey ? 10 : 1); return; }
        if (e.key === 'ArrowDown') { e.preventDefault(); step(input, e.shiftKey ? -10 : -1); }
      };
      const onInput = () => {
        const digitsOnly = String(input.value).replace(/[^\d]/g, '');
        if (digitsOnly !== input.value) input.value = digitsOnly;
        sync('input');
      };
      const onBlur = () => {
        input.value = String(valueOf(input));
        sync('blur');
      };
      input.addEventListener('keydown', onKey);
      input.addEventListener('input', onInput);
      input.addEventListener('blur', onBlur);
      return () => {
        input.removeEventListener('keydown', onKey);
        input.removeEventListener('input', onInput);
        input.removeEventListener('blur', onBlur);
      };
    });
    sync('init');
    return () => cleanups.forEach((fn) => fn());
  });
}
