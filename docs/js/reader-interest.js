// Public settings only. Leave blank until the owner verifies the destinations.
(() => {
  const signup = '/updates.html';
  const measurement = 'G-1KVBW0E8NH'; // GA4 G-... ID
  const article = document.querySelector('article.md-content__inner');
  const path = location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
  if (!article || !['', '/cases/case-000', '/cases/case-001'].includes(path)) return;
  let track = () => {};
  function measureLink(link, name) {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey || link.target ||
          !window.dataLayer) return;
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
  const panel = document.createElement('aside');
  panel.className = 'admonition info';
  function add(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    panel.append(node);
    return node;
  }
  if (signup) {
    add('p', 'LRI • Investigator dispatches').className = 'admonition-title';
    add('p', 'What brought the Pod back? Get new Pods & Clues cases and occasional practice challenges by email. Unsubscribe anytime.');
    const link = add('a', 'Request case updates →');
    link.className = 'md-button';
    link.href = signup;
    measureLink(link, 'signup_link_click');
  }
  if (/^G-[A-Z0-9]+$/.test(measurement) && !navigator.globalPrivacyControl) {
    const controls = document.createElement('p');
    controls.textContent = 'Allow Google Analytics (uses cookies) and Cloudflare Web Analytics on this page? We measure visits, reveal opens and link clicks. ';
    article.prepend(controls);
    for (const choice of ['Allow', 'Decline']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'md-button';
      button.textContent = choice;
      button.style.margin = '0.25rem';
      controls.append(button);
      button.onclick = () => {
        if (choice !== 'Allow') {
          controls.remove();
          return;
        }
        const stop = document.createElement('button');
        stop.type = 'button';
        stop.className = 'md-button';
        stop.textContent = 'Stop analytics and reload';
        stop.onclick = () => {
          window['ga-disable-' + measurement] = true;
          track = () => {};
          location.reload();
        };
        controls.replaceChildren(stop);
        const beacon = document.querySelector('meta[name="reader-beacon"]');
        if (beacon) {
          const cf = document.createElement('script');
          cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
          cf.dataset.cfBeacon = JSON.stringify({token: beacon.content});
          document.head.append(cf);
        }
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
        window.dataLayer = window.dataLayer || [];
        function send() { window.dataLayer.push(arguments); }
        send('js', new Date());
        send('config', measurement, {
          page_location: location.origin + location.pathname,
          page_referrer: '',
          allow_google_signals: false, allow_ad_personalization_signals: false
        });
        track = (name, options = {}) => send('event', name, options);
        document.head.append(script);
      };
    }
    const reveal = article.querySelector('details.reveal');
    if (reveal) reveal.addEventListener('toggle', () => {
      if (reveal.open) track('case_reveal_open');
    });
    article.querySelectorAll('a[href*="case-001"]').forEach(link => {
      measureLink(link, 'next_case_click');
    });
  }
  if (panel.childElementCount) article.append(panel);
})();
