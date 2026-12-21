const root = document.querySelector('[data-connect-phones]');
if (root) {
  const cards = [...root.querySelectorAll('.connect-phone')];
  const dialog = root.querySelector('.phone-dialog');
  const dialogBody = root.querySelector('.phone-dialog-body');
  const close = root.querySelector('.phone-dialog-close');
  let activeCard = null;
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

  function openPreview(card) {
    activeCard = card;
    const preview = card.querySelector('.phone-preview').cloneNode(true);
    preview.removeAttribute('aria-hidden');
    const cta = preview.querySelector('.phone-cta');
    const link = document.createElement('a');
    link.className = cta.className;
    link.href = card.href;
    if (card.target) { link.target = card.target; link.rel = card.rel; }
    link.textContent = cta.textContent.trim();
    cta.replaceWith(link);
    if (card.dataset.profile === 'email') {
      const address = card.href.replace(/^mailto:/i, '').split('?')[0];
      const gmail = document.createElement('a');
      gmail.className = 'phone-cta';
      gmail.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(address);
      gmail.target = '_blank';
      gmail.rel = 'noopener noreferrer';
      gmail.textContent = 'Compose in Gmail';
      link.after(gmail);
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'phone-cta';
      copy.textContent = 'Copy email address';
      copy.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(address); copy.textContent = 'Email copied'; }
        catch { copy.textContent = address; }
      });
      gmail.after(copy);
    }
    dialog.style.setProperty('--phone-accent', card.style.getPropertyValue('--phone-accent'));
    dialog.setAttribute('aria-label', card.dataset.profile + ' preview');
    dialogBody.replaceChildren(preview);
    dialog.showModal();
    close.focus();
    loadSnapshot();
  }

  for (const card of cards) {
    let touched = false;
    card.addEventListener('pointerdown', event => { touched = event.pointerType === 'touch'; });
    card.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') loadSnapshot(); });
    card.addEventListener('focus', loadSnapshot);
    card.addEventListener('click', event => {
      if ((card.dataset.profile === 'email' || touchMode.matches || touched) && typeof dialog.showModal === 'function' && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        openPreview(card);
      }
      touched = false;
    });
  }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    const previous = activeCard;
    activeCard = null;
    dialogBody.replaceChildren();
    previous?.focus({preventScroll:true});
  });
}
