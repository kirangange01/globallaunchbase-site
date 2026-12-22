/* Global Launch Base: phone menu, cookie choice, contact form. No libraries. */
(function () {
  'use strict';

  /* ---------- phone menu ---------- */
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('site-menu');
  if (btn && menu) {
    var setMenu = function (open) {
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    btn.addEventListener('click', function () { setMenu(menu.hidden); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); btn.focus(); }
    });
  }

  /* ---------- cookie choice ----------
     Google Analytics is loaded only after someone accepts. */
  var GA = 'G-3V85P90MX4';
  var KEY = 'glb-consent';
  var banner = document.getElementById('consent');
  var counting = false;
  var read = function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  var save = function (v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private window: ask again next time */ } };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  function startCounting() {
    window['ga-disable-' + GA] = false;
    if (counting) return;
    counting = true;
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
    document.head.appendChild(s);
  }
  function stopCounting() {
    window['ga-disable-' + GA] = true;
    counting = false;
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      ['', '; domain=' + host, '; domain=.' + host].forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }
  var choice = read();
  if (choice === 'granted') startCounting();
  if (banner) {
    if (choice !== 'granted' && choice !== 'denied') banner.hidden = false;
    banner.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-consent');
      if (!v) return;
      save(v);
      banner.hidden = true;
      if (v === 'granted') startCounting(); else stopCounting();
    });
    var change = document.getElementById('change-consent');
    if (change) change.addEventListener('click', function () {
      banner.hidden = false;
      banner.querySelector('button').focus();
    });
  }

  /* ---------- contact form ----------
     Posts to the GLB form handler, which emails the enquiry to GLB. If that fails,
     the visitor gets a ready-made email instead, so nothing typed is lost.

     The handler was written for farm applications and has no route of its own for enquiries.
     So the whole enquiry travels in its free-text fields, and the automatic reply it sends to farm
     applicants goes to GLB's own mailbox, not to the visitor. */
  var form = document.getElementById('brief');
  if (!form) return;
  var ENDPOINT = 'https://glb-readiness-platform.vercel.app/api/apply';
  var MAIL = 'info@globallaunchbase.com';
  var send = form.querySelector('[type=submit]');
  var failed = document.getElementById('failed');
  var sent = document.getElementById('sent');
  var groups = [].slice.call(form.querySelectorAll('[data-kind]'));

  function show(kind) {
    groups.forEach(function (g) {
      var on = g.getAttribute('data-kind') === kind;
      g.hidden = !on;
      g.disabled = !on;
      if (on) send.textContent = g.getAttribute('data-send');
    });
  }
  function current() { return form.querySelector('[name=kind]:checked').value; }
  function fromHash() {
    var r = form.querySelector('[name=kind][value="' + location.hash.slice(1).replace(/[^a-z]/g, '') + '"]');
    if (r) r.checked = true;
    show(current());
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'kind') show(current()); });
  window.addEventListener('hashchange', fromHash);
  window.addEventListener('pageshow', function () { show(current()); });
  fromHash();

  var LABEL = {
    org: 'Organisation', name: 'Name', email: 'Email', size: 'How many companies', sectors: 'Sectors', when: 'When',
    what: 'In mind', website: 'Website', make: 'What we make', stage: 'Where we are with India', where: 'Where in India',
    open: 'What I can open up', more: 'Anything else'
  };
  var KIND = { programme: 'Programme enquiry', company: 'Company enquiry', india: 'India network enquiry' };
  function asText(data) {
    return Object.keys(LABEL).filter(function (k) { return data[k]; }).map(function (k) { return LABEL[k] + ': ' + data[k]; }).join('\n');
  }
  function forHandler(data) {
    var text = 'This is a website enquiry, not a farm application.\nReply to: ' + data.email + '\n\n' + asText(data);
    return {
      company: KIND[data.kind] + ': ' + data.org,
      name: data.name,
      email: MAIL,
      website: data.website || '',
      country: 'not asked',
      sector: KIND[data.kind],
      stage: 'not asked',
      interest: text.slice(0, 2990),
      use_case: text.slice(2990) || 'Everything is in the box above.'
    };
  }
  function mailto(data) {
    return 'mailto:' + MAIL + '?subject=' + encodeURIComponent(KIND[data.kind]) + '&body=' + encodeURIComponent(asText(data));
  }
  function fail(data) {
    failed.textContent = '';
    failed.appendChild(document.createTextNode('That did not send. Please try again, or '));
    var a = document.createElement('a');
    a.href = mailto(data);
    a.textContent = 'send it by email';
    failed.appendChild(a);
    failed.appendChild(document.createTextNode(' to ' + MAIL + '.'));
    failed.hidden = false;
  }

  var busy = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var data = {};
    new FormData(form).forEach(function (v, k) {
      v = String(v).trim();
      if (v) data[k] = data[k] ? data[k] + ', ' + v : v;
    });
    var done = function () {
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    };
    if (data.fax) return done();   /* a field people cannot see: only bots fill it in */
    var label = send.textContent;
    busy = true;
    failed.hidden = true;
    send.disabled = true;
    send.textContent = 'Sending…';
    var stop = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (stop) stop.abort(); }, 25000);
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(forHandler(data)),
      signal: stop ? stop.signal : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (r) {
        if (!res.ok || !r.ok) throw new Error('not sent');
      });
    }).then(function () {
      done();
      if (counting) gtag('event', 'generate_lead', { enquiry: data.kind });
    }).catch(function () {
      fail(data);
    }).then(function () {
      clearTimeout(timer);
      busy = false;
      send.disabled = false;
      send.textContent = label;
    });
  });
  document.getElementById('again').addEventListener('click', function () {
    var kind = current();
    form.reset();
    form.querySelector('[name=kind][value=' + kind + ']').checked = true;
    show(kind);
    sent.hidden = true;
    form.hidden = false;
    form.querySelector('[data-kind="' + kind + '"] input').focus();
  });
})();
