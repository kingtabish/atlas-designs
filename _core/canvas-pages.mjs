// Atlas Design Canvas prepared pages (1.55.0).
// The prompt presets of the Canvas are committed as real HTML files in _canvas/: the build
// writes them from this module, checks they are up to date and validates every _canvas/*.html
// against the component contracts. The Canvas lists them from _canvas/index.json, loads one onto
// the stage and can download it; the prompt composer keeps producing new pages and exports them
// with the published linked assets.

export const CV_ASSET_LINKS = {
  css: '../_core/atlas.css',
  custom: 'custom.css',
  js: '../_core/atlas.js',
};

const LOGIN_BODY = `<div class="atlas-stack" data-gap="8">
    <h1 class="atlas-type-h2">Sign in</h1>
    <p class="atlas-type-body">Welcome back. Enter your details to continue.</p>
    <div class="atlas-field"><label class="atlas-field__label" for="cv-login-email">Email</label><input class="atlas-text-field" id="cv-login-email" name="email" type="email" autocomplete="email"></div>
    <div class="atlas-field"><label class="atlas-field__label" for="cv-login-password">Password</label><div class="atlas-password-field"><input class="atlas-password-field__input" id="cv-login-password" name="password" type="password" autocomplete="current-password"><button type="button" class="atlas-password-field__toggle" aria-label="Show password" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" data-icon="show"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" stroke-width="2"></path><circle cx="12" cy="12" r="3" stroke-width="2"></circle></svg></button></div></div>
    <div class="atlas-cluster" data-gap="3">
      <button type="button" class="atlas-button" data-variant="primary">Sign in</button>
      <a class="atlas-link" href="#forgot">Forgot password?</a>
    </div>
  </div>`;

const DASHBOARD_BODY = `<div class="atlas-stack" data-gap="6">
    <h1 class="atlas-type-h2">Dashboard</h1>
    <p class="atlas-type-body">Here is what is happening today.</p>
    <div class="atlas-grid" data-gap="4" data-cols="4">
      <dl class="atlas-stat"><dt class="atlas-stat__label">Total balance</dt><dd class="atlas-stat__value" data-value="48200"><bdi>48,200</bdi></dd></dl>
      <dl class="atlas-stat"><dt class="atlas-stat__label">Monthly spend</dt><dd class="atlas-stat__value" data-value="12400"><bdi>12,400</bdi></dd></dl>
      <dl class="atlas-stat"><dt class="atlas-stat__label">Pending tasks</dt><dd class="atlas-stat__value" data-value="7"><bdi>7</bdi></dd></dl>
      <dl class="atlas-stat"><dt class="atlas-stat__label">Active users</dt><dd class="atlas-stat__value" data-value="1284"><bdi>1,284</bdi></dd></dl>
    </div>
    <h2 class="atlas-type-h3">Recent activity</h2>
    <ul class="atlas-list" role="list" data-variant="plain">
      <li class="atlas-list__item"><span class="atlas-list__main"><span class="atlas-list__title">Design tokens</span><span class="atlas-list__meta">Updated today</span></span><span class="atlas-list__end"><bdi>12</bdi></span></li>
      <li class="atlas-list__item"><span class="atlas-list__main"><span class="atlas-list__title">Components</span><span class="atlas-list__meta">Updated yesterday</span></span><span class="atlas-list__end"><bdi>72</bdi></span></li>
      <li class="atlas-list__item"><span class="atlas-list__main"><span class="atlas-list__title">Page layouts</span><span class="atlas-list__meta">Updated <time datetime="2026-12-03">03/Dec/2026</time></span></span><span class="atlas-list__end"><bdi>7</bdi></span></li>
    </ul>
  </div>`;

const CONTACT_BODY = `<div class="atlas-stack" data-gap="6">
    <h1 class="atlas-type-h2">Contact us</h1>
    <p class="atlas-type-body">Send a message and we will get back to you.</p>
    <div class="atlas-alert" data-tone="warning"><svg class="atlas-alert__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 18 17H2z"></path><path d="M10 8v4M10 14.5v.01"></path></svg><div class="atlas-alert__body"><p class="atlas-alert__title">Please check this notice</p><p class="atlas-alert__text">The composed form keeps the message visible with text and icon, never colour alone.</p></div></div>
    <div class="atlas-field"><label class="atlas-field__label" for="cv-contact-name">Name</label><input class="atlas-text-field" id="cv-contact-name" name="name" type="text" autocomplete="name"></div>
    <div class="atlas-field"><label class="atlas-field__label" for="cv-contact-email">Email</label><input class="atlas-text-field" id="cv-contact-email" name="email" type="email" autocomplete="email"></div>
    <div class="atlas-field"><label class="atlas-field__label" for="cv-contact-topic">Topic</label><div class="atlas-select-wrap"><select class="atlas-select" id="cv-contact-topic" name="topic"><option value="">Choose a topic</option><option>General question</option><option>Support</option><option>Feedback</option></select></div></div>
    <div class="atlas-field"><label class="atlas-field__label" for="cv-contact-phone">Phone</label><input class="atlas-text-field" id="cv-contact-phone" name="phone" type="tel" autocomplete="tel"></div>
    <div class="atlas-field"><label class="atlas-field__label" for="cv-contact-message">Message</label><textarea class="atlas-textarea" id="cv-contact-message" name="message" rows="4"></textarea></div>
    <div class="atlas-alert" data-tone="warning"><svg class="atlas-alert__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 18 17H2z"></path><path d="M10 8v4M10 14.5v.01"></path></svg><div class="atlas-alert__body"><p class="atlas-alert__title">Before you send</p><p class="atlas-alert__text">Check the details above; required fields are marked by their labels.</p></div></div>
    <div class="atlas-cluster" data-gap="3">
      <button type="button" class="atlas-button" data-variant="primary">Send message</button>
      <button type="button" class="atlas-button" data-variant="secondary">Cancel</button>
    </div>
  </div>`;

const PRICING_BODY = `<div class="atlas-stack" data-gap="6">
    <h1 class="atlas-type-h2">Pricing</h1>
    <p class="atlas-type-body">Simple plans that grow with the work.</p>
    <div class="atlas-grid" data-gap="4" data-cols="3">
      <article class="atlas-card" data-variant="outlined"><div class="atlas-card__header"><h2 class="atlas-card__title">Starter</h2></div><div class="atlas-card__body"><p class="atlas-type-h3">$0</p><p class="atlas-type-body">For personal projects and first prototypes.</p></div><div class="atlas-card__footer"><button type="button" class="atlas-button" data-variant="secondary">Choose Starter</button></div></article>
      <article class="atlas-card" data-variant="raised"><div class="atlas-card__header"><h2 class="atlas-card__title">Team</h2></div><div class="atlas-card__body"><p class="atlas-type-h3">$24</p><p class="atlas-type-body">For growing teams shipping every week.</p></div><div class="atlas-card__footer"><button type="button" class="atlas-button" data-variant="primary">Choose Team</button></div></article>
      <article class="atlas-card" data-variant="outlined"><div class="atlas-card__header"><h2 class="atlas-card__title">Enterprise</h2></div><div class="atlas-card__body"><p class="atlas-type-h3">Custom</p><p class="atlas-type-body">For organisations with governance needs.</p></div><div class="atlas-card__footer"><button type="button" class="atlas-button" data-variant="secondary">Choose Enterprise</button></div></article>
    </div>
  </div>`;

const SETTINGS_BODY = `<div class="atlas-stack" data-gap="6">
    <h1 class="atlas-type-h2">Settings</h1>
    <p class="atlas-type-body">Choose how the account behaves and how the interface looks.</p>
    <div class="atlas-grid" data-gap="4" data-cols="2">
      <article class="atlas-card" data-variant="outlined"><div class="atlas-card__header"><h2 class="atlas-card__title">Account</h2></div><div class="atlas-card__body"><label class="atlas-switch"><input class="atlas-switch__input" type="checkbox" role="switch" name="notify-email" checked><span class="atlas-switch__label">Email notifications</span></label><label class="atlas-switch"><input class="atlas-switch__input" type="checkbox" role="switch" name="notify-product"><span class="atlas-switch__label">Product updates</span></label></div></article>
      <article class="atlas-card" data-variant="outlined"><div class="atlas-card__header"><h2 class="atlas-card__title">Appearance</h2></div><div class="atlas-card__body"><label class="atlas-switch"><input class="atlas-switch__input" type="checkbox" role="switch" name="density-compact"><span class="atlas-switch__label">Compact density</span></label><label class="atlas-switch"><input class="atlas-switch__input" type="checkbox" role="switch" name="reduce-motion"><span class="atlas-switch__label">Reduce motion</span></label></div></article>
    </div>
    <div class="atlas-cluster" data-gap="3">
      <button type="button" class="atlas-button" data-variant="primary">Save settings</button>
    </div>
  </div>`;

const LANDING_BODY = `<div class="atlas-stack" data-gap="6">
    <section class="atlas-hero" aria-labelledby="cv-landing-hero-title">
      <div class="atlas-hero__inner">
        <div class="atlas-hero__content">
          <p class="atlas-hero__overline">For product teams</p>
          <h1 class="atlas-hero__title" id="cv-landing-hero-title">Build product pages faster</h1>
          <p class="atlas-hero__lead">One system for every screen, with the controls your team needs from day one.</p>
          <div class="atlas-hero__actions">
            <button type="button" class="atlas-button" data-variant="primary">Get started</button>
            <button type="button" class="atlas-button" data-variant="secondary">Book a demo</button>
          </div>
        </div>
        <div class="atlas-hero__metrics">
          <div class="atlas-hero__metric"><span class="atlas-hero__metric-value">2.4M</span><span class="atlas-hero__metric-label">Teams served</span></div>
          <div class="atlas-hero__metric"><span class="atlas-hero__metric-value">99.99%</span><span class="atlas-hero__metric-label">Service uptime</span></div>
          <div class="atlas-hero__metric"><span class="atlas-hero__metric-value">24/7</span><span class="atlas-hero__metric-label">Support hours</span></div>
        </div>
      </div>
    </section>
    <h2 class="atlas-type-h3">What you get</h2>
    <div class="atlas-grid" data-gap="4" data-cols="3">
      <article class="atlas-card" data-variant="outlined"><div class="atlas-card__header"><h2 class="atlas-card__title">Feature 1</h2></div><div class="atlas-card__body"><p class="atlas-type-body">A short description of what this part of the product does.</p></div></article>
      <article class="atlas-card" data-variant="outlined"><div class="atlas-card__header"><h2 class="atlas-card__title">Feature 2</h2></div><div class="atlas-card__body"><p class="atlas-type-body">A short description of what this part of the product does.</p></div></article>
      <article class="atlas-card" data-variant="outlined"><div class="atlas-card__header"><h2 class="atlas-card__title">Feature 3</h2></div><div class="atlas-card__body"><p class="atlas-type-body">A short description of what this part of the product does.</p></div></article>
    </div>
  </div>`;

export const CANVAS_PRESETS = [
  { id: 'login', title: 'Sign in', prompt: 'Login page with email and password, dark, roomy', summary: 'Login page · email, password', description: 'Sign-in form with email and password in dark mode.', theme: 'dark', contrast: 'standard', density: 'comfortable', body: LOGIN_BODY },
  { id: 'dashboard', title: 'Dashboard', prompt: 'Dashboard with 4 stats and a recent list, high contrast', summary: 'Dashboard · 4 stats · list', description: 'Four statistics, recent activity list and high contrast.', theme: 'light', contrast: 'high', density: 'comfortable', body: DASHBOARD_BODY },
  { id: 'contact', title: 'Contact us', prompt: 'Contact form with name, email, phone and message, with a warning alert', summary: 'Contact · fields name, email, topic, phone, message', description: 'Contact form with topic select and warning alerts.', theme: 'light', contrast: 'standard', density: 'comfortable', body: CONTACT_BODY },
  { id: 'pricing', title: 'Pricing', prompt: 'Pricing page with three plans', summary: 'Pricing page · three plan cards', description: 'Three plan cards with prices and actions.', theme: 'light', contrast: 'standard', density: 'comfortable', body: PRICING_BODY },
  { id: 'settings', title: 'Settings', prompt: 'Settings page with account and notification switches', summary: 'Settings · account and appearance cards with switches', description: 'Account and appearance cards with switches.', theme: 'light', contrast: 'standard', density: 'comfortable', body: SETTINGS_BODY },
  { id: 'landing', title: 'Landing page', prompt: 'Landing page called Atlas Studio with a hero and three features', summary: 'Landing page · hero and feature cards', description: 'Hero section and three feature cards.', theme: 'light', contrast: 'standard', density: 'comfortable', body: LANDING_BODY },
];

function escText(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function canvasPageHtml(p) {
  const attrs = `lang="en" dir="ltr" data-theme="${p.theme}"${p.contrast === 'high' ? ' data-contrast="high"' : ''} data-brand="default" data-density="${p.density}"`;
  const body = p.body.split('\n').map((line) => (line ? '  ' + line : line)).join('\n');
  return ['<!doctype html>', `<html ${attrs}>`, '<head>', '  <meta charset="utf-8">', '  <meta name="viewport" content="width=device-width, initial-scale=1">', `  <title>${escText(p.title)} · Atlas Design</title>`, `  <link rel="stylesheet" href="${CV_ASSET_LINKS.css}">`, `  <link rel="stylesheet" href="${CV_ASSET_LINKS.custom}">`, `  <script src="${CV_ASSET_LINKS.js}"></scr` + 'ipt>', '</head>', '<body>', body, '</body>', '</html>'].join('\n') + '\n';
}

export function canvasPageManifest(version) {
  return {
    $contract: 'atlas.canvas.pages/1',
    atlas: version || '',
    count: CANVAS_PRESETS.length,
    pages: CANVAS_PRESETS.map((p) => ({
      id: p.id, file: p.id + '.html', title: p.title, prompt: p.prompt, summary: p.summary,
      description: p.description, theme: p.theme, contrast: p.contrast, density: p.density,
    })),
  };
}

export function buildCanvasPages(version) {
  const files = {};
  for (const p of CANVAS_PRESETS) files['_canvas/' + p.id + '.html'] = canvasPageHtml(p);
  files['_canvas/index.json'] = JSON.stringify(canvasPageManifest(version), null, 2) + '\n';
  return files;
}
