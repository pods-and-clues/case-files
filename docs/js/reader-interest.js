// Public settings only. Leave blank until the owner verifies the destinations.
(() => {
  const signup = ''; // Kit hosted signup page HTTPS URL
  const measurement = 'G-1KVBW0E8NH'; // GA4 G-... ID
  const article = document.querySelector('article.md-content__inner');
  const path = location.pathname.replace(/\/index\.html$/, '/').replace(/\/$/, '');
  if (!article || !['', '/cases/case-000', '/cases/case-001'].includes(path)) return;
  let track = () => {};
  const panel = document.createElement('aside');
  panel.className = 'admonition info';
  function add(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    panel.append(node);
    return node;
  }
  if (/^https:\/\/[a-z0-9.-]+(?:\/|$)/i.test(signup)) {
    add('p', 'LRI • Investigator dispatches').className = 'admonition-title';
    add('p', 'What brought the Pod back? Get new Pods & Clues cases and occasional practice challenges by email. Unsubscribe anytime.');
    const link = add('a', 'Request case updates →');
    link.className = 'md-button';
    link.href = signup;
    link.addEventListener('click', () => track('signup_link_click'));
  }
  if (/^G-[A-Z0-9]+$/.test(measurement) && !navigator.globalPrivacyControl) {
    const controls = document.createElement('p');
    controls.textContent = 'Allow Google Analytics to measure page visits, reveals and link clicks on this page? ';
    article.prepend(controls);
    for (const choice of ['Allow', 'Decline']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'md-button';
      button.textContent = choice;
      controls.append(button);
      button.onclick = () => {
        controls.remove();
        if (choice !== 'Allow') return;
        const script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
        window.dataLayer = window.dataLayer || [];
        function send() { window.dataLayer.push(arguments); }
        send('js', new Date());
        send('config', measurement, {
          page_location: location.origin + location.pathname,
          allow_google_signals: false, allow_ad_personalization_signals: false
        });
        track = name => send('event', name);
        document.head.append(script);
      };
    }
    const reveal = article.querySelector('details.reveal');
    if (reveal) reveal.addEventListener('toggle', () => {
      if (reveal.open) track('case_reveal_open');
    });
    article.querySelectorAll('a[href*="case-001"]').forEach(link => {
      link.addEventListener('click', () => track('next_case_click'));
    });
  }
  if (panel.childElementCount) article.append(panel);
})();
