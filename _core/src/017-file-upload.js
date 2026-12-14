// ==========================================================================
// Component: file-upload (Atlas.forms)
// ==========================================================================
// file-upload: real <input type=file> stays the primary control. Drag and drop is additive (2.5.7).
// Validates size/type/count, lists files with remove buttons, announces changes politely.

function matchesAccept(file, accept) {
  if (!accept) return true;
  return accept.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).some((rule) => {
    if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith('/*')) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
    return file.type.toLowerCase() === rule;
  });
}

function init$$(root = document) {
  return enhance('file-upload', root, '.atlas-file-upload', (host) => {
    const input = host.querySelector('input[type="file"]');
    if (!input) return;
    const zone = host.querySelector('.atlas-file-upload__zone');
    let list = host.querySelector('.atlas-file-upload__list');
    if (!list) {
      list = document.createElement('ul');
      list.className = 'atlas-file-upload__list';
      list.setAttribute('role', 'list');
      host.appendChild(list);
    }
    const maxSize = Number(hook$1(host, 'max-size') || 0); // bytes
    const maxFiles = Number(hook$1(host, 'max-files') || 0);
    const size = (n) => new Intl.NumberFormat(lang(host), { style: 'unit', unit: n >= 1048576 ? 'megabyte' : 'kilobyte', maximumFractionDigits: 1 }).format(n >= 1048576 ? n / 1048576 : n / 1024);

    let accepted = [];  // File[] currently in the input
    let rejected = [];  // { file, reason }[]

    const setInputFiles = (files) => {
      const dt = new DataTransfer();
      files.forEach((f) => dt.items.add(f));
      input.files = dt.files;
    };
    const reasonFor = (file) => {
      if (!matchesAccept(file, input.accept)) return label$2(host, 'type-rejected', '{name} is not an accepted file type', { name: file.name });
      if (maxSize && file.size > maxSize) return label$2(host, 'too-large', '{name} is larger than {size}', { name: file.name, size: size(maxSize) });
      return '';
    };

    const render = () => {
      list.replaceChildren();
      const row = (file, reason) => {
        const li = document.createElement('li');
        li.className = 'atlas-file-upload__item';
        if (reason) li.dataset.state = 'error';
        const name = document.createElement('span'); name.className = 'atlas-file-upload__name'; name.textContent = file.name;
        const meta = document.createElement('span'); meta.className = 'atlas-file-upload__meta'; meta.textContent = size(file.size);
        const rm = document.createElement('button');
        rm.type = 'button'; rm.className = 'atlas-file-upload__remove'; rm.innerHTML = SVG.x;
        rm.setAttribute('aria-label', label$2(host, 'remove', 'Remove {name}', { name: file.name }));
        rm.addEventListener('click', () => remove(file, rm));
        li.append(name, meta, rm);
        if (reason) { const er = document.createElement('p'); er.className = 'atlas-file-upload__error'; er.textContent = reason; li.appendChild(er); }
        return li;
      };
      accepted.forEach((f) => list.appendChild(row(f, '')));
      rejected.forEach(({ file, reason }) => list.appendChild(row(file, reason)));
      host.toggleAttribute('aria-invalid', false);
      if (rejected.length) host.setAttribute('aria-invalid', 'true'); else host.removeAttribute('aria-invalid');
    };

    const remove = (file, button) => {
      const items = [...list.querySelectorAll('.atlas-file-upload__remove')];
      const idx = items.indexOf(button);
      accepted = accepted.filter((f) => f !== file);
      rejected = rejected.filter((r) => r.file !== file);
      setInputFiles(accepted);
      render();
      const after = [...list.querySelectorAll('.atlas-file-upload__remove')];
      (after[Math.min(idx, after.length - 1)] || input).focus();
      announce(label$2(host, 'removed', '{name} removed', { name: file.name }));
      emit(host, 'change', { value: accepted.map((f) => f.name), files: accepted });
      fireNative(input);
    };

    const add = (incoming) => {
      const multiple = input.multiple;
      const next = multiple ? accepted.slice() : [];
      rejected = [];
      for (const file of incoming) {
        const reason = reasonFor(file) || (maxFiles && next.length >= maxFiles ? label$2(host, 'too-many', 'Only {n} files are allowed', { n: maxFiles }) : '');
        if (reason) rejected.push({ file, reason }); else next.push(file);
      }
      accepted = multiple ? next : next.slice(0, 1);
      setInputFiles(accepted);
      render();
      announce(rejected.length
        ? rejected.map((r) => r.reason).join('. ')
        : label$2(host, 'selected', '{n} files selected', { n: accepted.length }));
      emit(host, 'change', { value: accepted.map((f) => f.name), files: accepted });
    };

    const onChange = () => { if (!input.dataset.atlasInternal) add([...input.files]); };
    input.addEventListener('change', onChange);
    const cleanups = [() => input.removeEventListener('change', onChange)];

    if (zone) {
      const over = (e) => { e.preventDefault(); if (!input.disabled) zone.dataset.state = 'dragover'; };
      const leave = (e) => { if (!zone.contains(e.relatedTarget)) delete zone.dataset.state; };
      const drop = (e) => {
        e.preventDefault();
        delete zone.dataset.state;
        if (input.disabled || host.getAttribute('aria-disabled') === 'true') return;
        add([...(e.dataTransfer ? e.dataTransfer.files : [])]);
      };
      zone.addEventListener('dragenter', over);
      zone.addEventListener('dragover', over);
      zone.addEventListener('dragleave', leave);
      zone.addEventListener('drop', drop);
      cleanups.push(() => {
        zone.removeEventListener('dragenter', over); zone.removeEventListener('dragover', over);
        zone.removeEventListener('dragleave', leave); zone.removeEventListener('drop', drop);
      });
    }
    if (input.files && input.files.length) { accepted = [...input.files]; render(); }
    return () => cleanups.forEach((f) => f());
  });
}

