const root = document.querySelector('[data-connect-phones]');
if (root) {
  const cards = [...root.querySelectorAll('.connect-phone')];
  const dialog = root.querySelector('.phone-dialog');
  const dialogBody = root.querySelector('.phone-dialog-body');
  const close = root.querySelector('.phone-dialog-close');
  let activeCard = null;
  let inlineCard = null;
  let snapshotPromise;
  const touchMode = matchMedia('(hover:none), (pointer:coarse)');
  const text = (el, value) => { if (typeof value === 'string' && value.trim()) el.textContent = value; };
  const formatCount = n => Number.isSafeInteger(n) && n >= 0 ? new Intl.NumberFormat('en').format(n) : null;

  function renderSnapshot(container, key, data) {
    if (!data || !['github','orcid'].includes(key)) return;
    const date = new Date(data.fetchedAt);
    if (!Number.isFinite(date.getTime())) return;
    text(container.querySelector('[data-name]'), data.name);
    text(container.querySelector('[data-detail]'), data.detail);
    const stats = container.querySelector('[data-stats]');
    const values = key === 'github'
      ? [[formatCount(data.repositories), 'repos'], [formatCount(data.followers), 'followers']]
      : [[formatCount(data.works), 'public works']];
    const labels = values.filter(([value]) => value !== null).map(([value, label]) => value + ' ' + label);
    if (labels.length) { stats.textContent = labels.join(' · '); stats.hidden = false; }
    if (key === 'github' && typeof data.avatar === 'string') {
      try {
        const url = new URL(data.avatar);
        if (url.protocol === 'https:' && url.hostname === 'avatars.githubusercontent.com') {
          const avatar = container.querySelector('.phone-avatar');
          const image = new Image();
          image.alt = '';
          image.referrerPolicy = 'no-referrer';
          image.addEventListener('error', () => { avatar.textContent = 'MH'; }, {once:true});
          image.src = url.href;
          avatar.replaceChildren(image);
        }
      } catch {}
    }
    const label = 'Synced ' + new Intl.DateTimeFormat('en', {month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(date);
    text(container.querySelector('[data-source]'), label);
  }

  function loadSnapshot() {
    // One same-origin request per page, and only when a visitor requests a preview.
    if (!snapshotPromise) snapshotPromise = fetch('/social-profiles.json', {cache:'no-cache'})
      .then(res => { if (!res.ok) throw new Error('Profile data unavailable'); return res.json(); })
      .then(data => {
        cards.forEach(card => renderSnapshot(card, card.dataset.profile, data[card.dataset.profile]));
        if (activeCard) renderSnapshot(dialogBody, activeCard.dataset.profile, data[activeCard.dataset.profile]);
      }).catch(() => {});
    return snapshotPromise;
  }

  function setInline(card) {
    const next = inlineCard === card ? null : card;
    if (inlineCard) {
      inlineCard.classList.remove('is-inline-open');
      const oldPreview = inlineCard.querySelector('.phone-preview');
      oldPreview.inert = true;
      oldPreview.setAttribute('aria-hidden', 'true');
      inlineCard.querySelector('.phone-trigger').setAttribute('aria-expanded', 'false');
    }
    inlineCard = next;
    if (inlineCard) {
      inlineCard.classList.add('is-inline-open');
      const preview = inlineCard.querySelector('.phone-preview');
      preview.inert = false;
      preview.removeAttribute('aria-hidden');
      preview.scrollTop = 0;
      inlineCard.querySelector('.phone-trigger').setAttribute('aria-expanded', 'true');
      loadSnapshot();
    }
  }

  // Desktop email retains the existing dialog and its three actions.
  function openEmailDialog(card) {
    activeCard = card;
    const preview = card.querySelector('.phone-preview').cloneNode(true);
    preview.inert = false;
    preview.removeAttribute('aria-hidden');
    dialog.style.setProperty('--phone-accent', card.style.getPropertyValue('--phone-accent'));
    dialog.setAttribute('aria-label', 'email preview');
    dialogBody.replaceChildren(preview);
    dialog.showModal();
    close.focus();
    loadSnapshot();
  }

  function updateMode(touch) {
    root.classList.toggle('is-touch', touch);
    if (!touch && inlineCard) setInline(inlineCard);
    cards.forEach(card => {
      const trigger = card.querySelector('.phone-trigger');
      if (touch) trigger.setAttribute('aria-expanded', String(card === inlineCard));
      else trigger.removeAttribute('aria-expanded');
    });
  }
  updateMode(touchMode.matches);
  touchMode.addEventListener('change', () => updateMode(touchMode.matches));

  for (const card of cards) {
    const trigger = card.querySelector('.phone-trigger');
    card.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch') updateMode(true);
    });
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !touchMode.matches) updateMode(false);
      if (event.pointerType !== 'touch') loadSnapshot();
    });
    trigger.addEventListener('focus', loadSnapshot);
    trigger.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (root.classList.contains('is-touch')) {
        event.preventDefault();
        setInline(card);
      } else if (card.dataset.profile === 'email' && typeof dialog.showModal === 'function') {
        event.preventDefault();
        openEmailDialog(card);
      }
    });
    // Preview body toggles closed; actual links and copy button remain independent.
    card.querySelector('.phone-preview').addEventListener('click', event => {
      if (inlineCard === card && !event.target.closest('a,button')) {
        setInline(card);
        trigger.focus({preventScroll:true});
      }
    });
  }

  root.addEventListener('click', async event => {
    const copy = event.target.closest('[data-copy-email]');
    if (!copy) return;
    const address = copy.dataset.copyEmail;
    try {
      await navigator.clipboard.writeText(address);
      copy.textContent = 'Email copied';
    } catch {
      copy.textContent = address;
    }
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && inlineCard) {
      const trigger = inlineCard.querySelector('.phone-trigger');
      setInline(inlineCard);
      trigger.focus({preventScroll:true});
    }
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    const previous = activeCard;
    activeCard = null;
    dialogBody.replaceChildren();
    previous?.querySelector('.phone-trigger').focus({preventScroll:true});
  });
}
