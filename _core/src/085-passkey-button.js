// ==========================================================================
// Component: passkey-button (Atlas.forms)
// ==========================================================================
// atlas-passkey-button: Custom Element, light DOM. A real <button> for signing in with a passkey, with
// the states the ceremony goes through, and nothing else: the challenge, the allow-list and the
// verification belong to the server, so this reports what it can see and lets the page run the call.
//
// <atlas-passkey-button data-atlas-label="Sign in with a passkey">
//   <button type="button" class="atlas-passkey-button__action">Sign in with a passkey</button>
// </atlas-passkey-button>
//
// On connect it asks the browser two questions, once: is WebAuthn here at all, and does it offer
// passkeys in a field's autofill (conditional mediation). Supported renders the button; unsupported
// hides it and shows the fallback line, so the screen sends the person to the one-time code instead of
// offering something that cannot work. Everything else is state the page sets as the ceremony moves.
//
// element.state = 'pending' | 'verified' | 'failed' | 'supported' | 'unsupported'
// Event: atlas:passkey with { supported, conditional } when the button is activated.
// No dependency, no fetch, no credential stored or read here.

const PASSKEY_STATES = ['checking', 'supported', 'unsupported', 'pending', 'verified', 'failed'];

class AtlasPasskeyButton extends HTMLElement {
  connectedCallback() {
    if (this._passkeyReady) {
      this._sync();
      return;
    }
    this._passkeyReady = true;
    this._build();
    this._bind();
    this._detect();
  }

  disconnectedCallback() {
    (this._off || []).forEach((fn) => fn());
    this._off = [];
    this._passkeyReady = false;
  }

  // Public API ---------------------------------------------------------------
  /** True when the browser has WebAuthn at all. */
  get supported() { return this._supported === true; }

  /** True when the browser also offers passkeys in a field's autofill (conditional UI). */
  get conditional() { return this._conditional === true; }

  /** One of checking, supported, unsupported, pending, verified, failed. */
  get state() {
    const value = this.getAttribute('data-atlas-state');
    return PASSKEY_STATES.includes(value) ? value : 'checking';
  }

  set state(value) {
    if (!PASSKEY_STATES.includes(value)) return;
    this.setAttribute('data-atlas-state', value);
    this._sync();
  }

  /** Back to the starting state, after a failure or a cancelled ceremony. */
  reset() {
    this.state = this.supported ? 'supported' : 'unsupported';
  }

  // Build ----------------------------------------------------------------------
  _t(key, fallback) { return label$2(this, key, fallback); }

  _build() {
    this._made = [];
    this.button = this.querySelector('button');
    if (!this.button) {
      this.button = document.createElement('button');
      this.button.type = 'button';
      this.button.className = 'atlas-passkey-button__action';
      this.button.textContent = this._t('action', 'Sign in with a passkey');
      this.appendChild(this.button);
      this._made.push(this.button);
    }
    this.button.classList.add('atlas-passkey-button__action');
    if (!this.button.type) this.button.type = 'button';

    // The glyph is decoration: the button's own words are its name.
    if (!this.button.querySelector('svg')) {
      const icon = document.createElement('span');
      icon.className = 'atlas-passkey-button__icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = SVG.key;
      this.button.prepend(icon);
      this._made.push(icon);
    }

    this.status = this.querySelector('.atlas-passkey-button__status');
    if (!this.status) {
      this.status = document.createElement('span');
      this.status.className = 'atlas-passkey-button__status';
      this.appendChild(this.status);
      this._made.push(this.status);
    }
    this.status.setAttribute('role', 'status');

    this.fallback = this.querySelector('.atlas-passkey-button__fallback');
    if (!this.fallback) {
      this.fallback = document.createElement('p');
      this.fallback.className = 'atlas-passkey-button__fallback';
      this.fallback.textContent = this._t('fallback', 'This browser cannot use a passkey. Sign in with a one-time code.');
      this.appendChild(this.fallback);
      this._made.push(this.fallback);
    }
    if (!this.hasAttribute('data-atlas-state')) this.setAttribute('data-atlas-state', 'checking');
    this._sync();
  }

  _bind() {
    const off = [];
    const click = (e) => {
      if (this.state === 'pending') return;
      // aria-disabled keeps the button reachable, so the reason is never a button that does nothing.
      if (this.state === 'unsupported' || this.button.getAttribute('aria-disabled') === 'true') return;
      if (this.hasAttribute('disabled')) return;
      e.preventDefault();
      emit(this, 'passkey', { supported: this.supported, conditional: this.conditional });
    };
    this.button.addEventListener('click', click);
    off.push(() => this.button.removeEventListener('click', click));
    this._off = off;
  }

  async _detect() {
    let supported = false;
    let conditional = false;
    try {
      supported = typeof PublicKeyCredential === 'function';
      if (supported && typeof PublicKeyCredential.isConditionalMediationAvailable === 'function') {
        conditional = await PublicKeyCredential.isConditionalMediationAvailable();
      }
    } catch (e) {
      supported = false;
      conditional = false;
    }
    this._supported = !!supported;
    this._conditional = !!conditional;
    this.setAttribute('data-atlas-conditional', String(this._conditional));
    this.state = this._supported ? 'supported' : 'unsupported';
    emit(this, 'support', { supported: this._supported, conditional: this._conditional });
  }

  _sync() {
    if (!this.button) return;
    const state = this.state;
    const words = {
      pending: this._t('status-pending', 'Waiting for your passkey…'),
      verified: this._t('status-verified', 'Verified'),
      failed: this._t('status-failed', 'That did not work. Try again, or use a one-time code.'),
      unsupported: this._t('fallback', 'This browser cannot use a passkey. Sign in with a one-time code.'),
    };
    // Unsupported: the button cannot work, so it is not offered; the line beside it says why.
    this.button.hidden = state === 'unsupported';
    this.fallback.hidden = state !== 'unsupported';
    this.status.textContent = words[state] || '';
    if (state === 'pending') {
      this.button.setAttribute('aria-busy', 'true');
      this.button.setAttribute('aria-disabled', 'true');
    } else {
      this.button.removeAttribute('aria-busy');
      this.button.removeAttribute('aria-disabled');
    }
  }
}

function define$6(tag = 'atlas-passkey-button') {
  if (typeof customElements !== 'undefined' && !customElements.get(tag)) customElements.define(tag, AtlasPasskeyButton);
}
