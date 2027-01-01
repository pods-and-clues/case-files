(() => {
  const measurement = 'G-1KVBW0E8NH';
  const banner = document.getElementById('reader-consent');
  const settings = document.getElementById('privacy-settings');
  if (!banner || !settings) return;


  const key = 'pods-clues.analytics.v1';
  const path = location.pathname.replace(/index\.html$/, '').replace(/\/$/, '');
  const scoped = ['', '/cases/case-000', '/cases/case-001'].includes(path);
  let enabled = false;
  let track = () => {};

  function preference() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && saved.expires > Date.now() && ['yes', 'no'].includes(saved.choice)) return saved.choice;
    } catch { /* Storage is optional. */ }
    return null;
  }

  function measureLink(link, name) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey || link.target ||
          !enabled) return;
      event.preventDefault();
      let pending = true;
      function follow() {
        if (!pending) return;
        pending = false;
        location.assign(link.href);
      }
      // Never leave a reader waiting on a blocked analytics request.
      setTimeout(follow, 450);
      track(name, { event_callback: follow, event_timeout: 400 });
    });
  }

  function enable() {
    if (!scoped || enabled) return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    function send() { window.dataLayer.push(arguments); }
    send('js', new Date());
    send('config', measurement, {
      page_location: location.origin + location.pathname,
      page_referrer: '',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    track = (name, options = {}) => send('event', name, options);
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
    document.head.append(script);
  }

  function stop() {
    if (!enabled) return;
    window['ga-disable-' + measurement] = true;
    track = () => {};
    location.reload();
  }

  const article = document.querySelector('article.md-content__inner');
  const reveal = article?.querySelector('details.reveal');
  reveal?.addEventListener('toggle', () => {
    if (reveal.open) track('case_reveal_open');
  });
  article?.querySelectorAll('a[href*="case-001"]').forEach(link => measureLink(link, 'next_case_click'));
  const dialog = document.getElementById('case-dispatch');
  document.querySelectorAll('[data-case-updates]').forEach(link => {
    if (!dialog?.showModal) {
      measureLink(link, 'signup_link_click');
      return;
    }
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      const frame = dialog.querySelector('iframe');
      if (!frame.hasAttribute('src')) frame.src = frame.dataset.src;
      dialog.showModal();
      event.preventDefault();
      track('signup_link_click');
    });
  });
  dialog?.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });

  if (navigator.globalPrivacyControl) return;

  settings.hidden = false;
  settings.onclick = () => {
    banner.hidden = !banner.hidden;
    if (!banner.hidden) banner.querySelector('button').focus();
  };
  banner.querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      const choice = button.value;
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + 6);
      try {
        localStorage.setItem(key, JSON.stringify({choice, expires: expiry.getTime()}));
      } catch { /* Apply only to this page if storage is unavailable. */ }
      banner.hidden = true;
      if (choice === 'yes') enable();
      else stop();
    };
  });
  function sync() {
    const choice = preference();
    banner.hidden = !scoped || !!choice;
    if (choice === 'yes') enable();
    else stop();
  }
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) sync();
  });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();
})();
