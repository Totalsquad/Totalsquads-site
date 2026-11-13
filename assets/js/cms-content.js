/* Public content only. Editing is authenticated by Pages CMS and GitHub. */
(() => {
  'use strict';
  const base = new URL('.', document.currentScript ? new URL('../../', document.currentScript.src) : location.href);
  const text = (selector, value) => { const e = document.querySelector(selector); if (e && typeof value === 'string') e.textContent = value; };
  const el = (tag, cls, value) => { const e = document.createElement(tag); if (cls) e.className = cls; if (value !== undefined) e.textContent = String(value); return e; };
  function imageURL(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const relative = value.replace(/^\/+/, '');
    const u = new URL(relative, base);
    return u.origin === location.origin && u.pathname.startsWith(base.pathname) && /\.(png|jpe?g|webp|gif|avif)$/i.test(u.pathname) ? u.href : null;
  }
  function setImage(e, value, alt) { const src = imageURL(value); if (e && src) { e.src = src; if (typeof alt === 'string') e.alt = alt; } }
  function icon(value) { return el('i', 'bi bi-' + (/^[a-z0-9-]+$/.test(value || '') ? value : 'pc-display')); }
  function itemImage(item) { const src = imageURL(item.image); if (!src) return null; const e = el('img', 'cms-item-image'); e.src = src; e.alt = item.title || ''; e.loading = 'lazy'; return e; }
  function enquiry(a, service, equipment) {
    a.href = '#contact';
    a.addEventListener('click', () => {
      const select = document.querySelector('#service');
      if (select) select.value = equipment ? 'Equipment quotation' : service;
      const message = document.querySelector('#message');
      if (equipment && message && !message.value.trim()) message.value = 'I would like a quotation for: ' + service + '.';
    });
  }
  function render(data) {
    if (!data || typeof data !== 'object') return;
    const {home, about, services, shop, contact, branding} = data;
    if (branding) {
      if (typeof branding.title === 'string') document.title = branding.title;
      const meta = document.querySelector('meta[name="description"]'); if (meta && typeof branding.description === 'string') meta.content = branding.description;
      document.querySelectorAll('.brand img,.footer-top img').forEach(e => setImage(e, branding.logo));
    }
    if (home) {
      const heading = document.querySelector('#home h1');
      if (heading) { heading.replaceChildren(document.createTextNode(home.heading || ''), el('br'), document.createTextNode((home.heading_second || '') + ' '), el('em', '', home.highlight || '')); }
      const eyebrow = document.querySelector('#home .eyebrow'); if (eyebrow && typeof home.eyebrow === 'string') eyebrow.replaceChildren(el('span'), document.createTextNode(home.eyebrow));
      text('#home p', home.description); setImage(document.querySelector('.home-photo'), home.image, home.image_alt);
      const button = document.querySelector('.hero-actions .button'); if (button && typeof home.button === 'string') button.replaceChildren(document.createTextNode(home.button + ' '), icon('arrow-up-right'));
    }
    if (about) { text('#about h2', about.title); text('#about p', about.description); }
    if (services) {
      text('#services h2', services.title); text('#services .section-heading > p', services.intro);
      if (Array.isArray(services.items)) {
        const grid = document.querySelector('#services .row.g-4');
        const nodes = services.items.filter(i => i && typeof i.title === 'string' && i.title.trim()).slice(0,100).map(item => {
          const col = el('div', 'col-md-6 col-xl-3'), card = el('a', 'service-card');
          card.append(itemImage(item) || icon(item.icon), el('h3', '', item.title), el('p', '', item.description || '')); enquiry(card, item.title, false); col.append(card); return col;
        });
        if (grid) grid.replaceChildren(...nodes);
        const select = document.querySelector('#service');
        if (select) {
          const current = select.value, placeholder = el('option', '', 'Select a service'); placeholder.value = '';
          const titles = [...new Set(services.items.map(i => i.title).filter(Boolean))];
          select.replaceChildren(placeholder, ...[...titles, 'Equipment quotation', 'Other enquiry'].map(t => { const o = el('option', '', t); o.value = t; return o; })); select.value = current;
        }
      }
    }
    if (shop) {
      text('#shop h2', shop.title); text('#shop .section-heading > p', shop.intro);
      if (Array.isArray(shop.items)) {
        const grid = document.querySelector('.equipment-grid');
        const nodes = shop.items.filter(i => i && typeof i.title === 'string' && i.title.trim()).slice(0,200).map(item => {
          const article = el('article'); article.dataset.category = ['computers','printing','accessories'].includes(item.category) ? item.category : 'accessories';
          const art = el('div', 'equipment-art'); art.append(itemImage(item) || icon(item.icon));
          article.append(art, el('h3', '', item.title), el('p', '', item.description || ''));
          if (item.price) article.append(el('p', 'cms-price', item.price));
          const a = el('a', '', 'Request a quotation '); a.append(icon('arrow-up-right')); enquiry(a, item.title, true); article.append(a); return article;
        }); if (grid) grid.replaceChildren(...nodes);
        const active = document.querySelector('.shop-filters [aria-pressed="true"]');
        if (active) nodes.forEach(n => n.hidden = active.dataset.filter !== 'all' && n.dataset.category !== active.dataset.filter);
      }
    }
    if (contact) {
      text('#contact h2', contact.title); text('#contact .section-heading > p', contact.intro);
      if (typeof contact.phone === 'string') document.querySelectorAll('a[href^="tel:"]').forEach(e => { e.textContent = contact.phone; e.href = 'tel:' + contact.phone.replace(/[^+0-9]/g,''); });
      if (typeof contact.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) document.querySelectorAll('a[href^="mailto:"]').forEach(e => { e.textContent = contact.email; e.href = 'mailto:' + contact.email; });
      if (/^[0-9]{8,15}$/.test(contact.whatsapp || '')) document.querySelectorAll('a[href^="https://wa.me/"]').forEach(e => e.href = 'https://wa.me/' + contact.whatsapp);
    }
    if (window.AOS) window.AOS.refresh();
  }
  window.totalSquadContentReady = fetch(new URL('content/site.json', base), {cache:'no-cache'})
    .then(r => { if (!r.ok) throw new Error('Content unavailable'); return r.json(); })
    .then(render).catch(error => { console.warn('Using built-in website content:', error.message); });
})();
