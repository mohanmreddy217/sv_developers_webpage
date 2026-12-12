/* SV Developers – "Book a site visit" popup + Google Sheet connection.
 *
 * Every booking (popup and the on-page forms on project pages) is sent to a
 * Google Apps Script web app that appends a row to the "Site Visits" Google
 * Sheet. Setup steps: apps-script/README.md
 *
 * >>> Paste the Apps Script web app URL (ends in /exec) below. <<<
 */
(function () {
  'use strict';

  var ENDPOINT = '';

  /* Until ENDPOINT is set, bookings fall back to the existing Google Form so no lead is lost. */
  var GFORM = 'https://docs.google.com/forms/d/e/1FAIpQLScg_7jh6YVXUs0s_xsHuhJMya6ZUBA1iX1S9spkUszuCTXx2g/formResponse';
  var GFORM_PROJECTS = ['Sri Nivasam', 'Sri City', 'Sri Vanam', 'Siri Vanam', 'SV Apartment'];

  var PHONE = '7799774169';
  var AUTO_OPEN_DELAY = 12000;   // ms after the intro finishes
  var AUTO_OPEN_SCROLL = 0.45;   // or once 45% of the page has been scrolled
  var PROJECTS = [
    ['Sri Nivasam', 'Sri Nivasam – Bhongir'],
    ['Sri City', 'Sri City – Aler'],
    ['Sri Vanam', 'Sri Vanam – farm house plots'],
    ['Siri Vanam', 'Siri Vanam – Aler'],
    ['SV Apartment', 'SV Apartment – Shamirpet'],
    ['Not sure yet', 'Not sure yet – help me choose']
  ];
  var PAGE_PROJECT = {
    '/sri-nivasam/': 'Sri Nivasam', '/sri-city/': 'Sri City', '/sri-vanam/': 'Sri Vanam',
    '/siri-vanam/': 'Siri Vanam', '/sv-apartment/': 'SV Apartment'
  };

  function store(kind) { try { return window[kind]; } catch (e) { return null; } }
  var ss = store('sessionStorage'), ls = store('localStorage');
  function get(s, k) { try { return s && s.getItem(k); } catch (e) { return null; } }
  function put(s, k, v) { try { s && s.setItem(k, v); } catch (e) {} }

  /* ---------- first-touch attribution (kept for the visit, across pages) ---------- */
  var ATTR_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'];
  var attr = {};
  try { attr = JSON.parse(get(ss, 'svAttr') || '{}') || {}; } catch (e) { attr = {}; }
  (function () {
    var q = new URLSearchParams(location.search), changed = false;
    ATTR_KEYS.forEach(function (k) { var v = q.get(k); if (v) { attr[k] = v.slice(0, 200); changed = true; } });
    if (!attr.landing_page) { attr.landing_page = location.pathname + location.search; changed = true; }
    if (!attr.referrer && document.referrer && document.referrer.indexOf(location.host) < 0) {
      attr.referrer = document.referrer.slice(0, 300); changed = true;
    }
    if (changed) put(ss, 'svAttr', JSON.stringify(attr));
  })();

  function pageProject() {
    var f = document.getElementById('svVisitForm');
    return (f && f.getAttribute('data-project')) || PAGE_PROJECT[location.pathname] || '';
  }

  function cleanPhone(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
    return d;
  }
  function validPhone(d) { return /^[6-9]\d{9}$/.test(d); }

  function isoDate(d) {
    var z = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
  }

  /* ---------- sending ---------- */
  function send(data) {
    var payload = {};
    Object.keys(data).forEach(function (k) { payload[k] = data[k]; });
    ATTR_KEYS.concat(['landing_page', 'referrer']).forEach(function (k) { payload[k] = attr[k] || ''; });
    payload.page = location.pathname;
    payload.page_title = document.title;
    payload.user_agent = navigator.userAgent.slice(0, 250);

    if (!ENDPOINT) {
      var body = new URLSearchParams();
      body.append('entry.715524698', payload.name);
      body.append('entry.495210300', payload.phone);
      if (GFORM_PROJECTS.indexOf(payload.project) >= 0) body.append('entry.1294354985', payload.project);
      return fetch(GFORM, { method: 'POST', mode: 'no-cors', body: body }).then(function () { return { ok: true }; });
    }
    /* text/plain keeps this a "simple" request, so the browser can read Apps Script's JSON reply */
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res || !res.ok) throw new Error((res && res.error) || 'not saved');
      return res;
    });
  }

  function track(data, res) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'site_visit_form_submit',
      project: data.project,
      form_location: data.form_location,
      visit_date: data.visit_date || '',
      booking_id: (res && res.id) || ''
    });
  }

  /* ---------- popup ---------- */
  var modal, card, form, done, msg, btn, lastFocus, opened = false;

  function build() {
    var today = new Date(), max = new Date();
    max.setDate(max.getDate() + 90);
    var opts = PROJECTS.map(function (p) { return '<option value="' + p[0] + '">' + p[1] + '</option>'; }).join('');
    modal = document.createElement('div');
    modal.className = 'svb';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="svb-bg" data-svb-close></div>' +
      '<div class="svb-card" role="dialog" aria-modal="true" aria-labelledby="svbTitle" aria-describedby="svbSub">' +
        '<div class="svb-head">' +
          '<h2 id="svbTitle">Book a free site visit</h2>' +
          '<p id="svbSub">Pick a project and a time. Our team will call you to confirm and arrange the visit.</p>' +
          '<button type="button" class="svb-x" data-svb-close aria-label="Close">&times;</button>' +
        '</div>' +
        '<form class="svb-form" novalidate>' +
          '<label>Full name<input type="text" name="name" autocomplete="name" required maxlength="80"></label>' +
          '<label>Mobile number<input type="tel" name="phone" autocomplete="tel" inputmode="numeric" required maxlength="15" placeholder="10-digit mobile"></label>' +
          '<label>Project<select name="project" required><option value="">Select a project</option>' + opts + '</select></label>' +
          '<div class="svb-row">' +
            '<label>Preferred date<input type="date" name="visit_date" required min="' + isoDate(today) + '" max="' + isoDate(max) + '"></label>' +
            '<label>Preferred time<select name="visit_time" required><option value="">Select</option>' +
              '<option>Morning 9–12</option><option>Afternoon 12–3</option><option>Evening 3–6</option></select></label>' +
          '</div>' +
          '<div class="svb-hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
          '<p class="svb-msg" role="alert" hidden></p>' +
          '<button type="submit" class="btn">Book my site visit</button>' +
          '<p class="svb-note">Prefer to talk? Call <a href="tel:' + PHONE + '">' + PHONE + '</a></p>' +
        '</form>' +
        '<div class="svb-done" hidden role="status">' +
          '<div class="tick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
          '<h3>Site visit requested</h3>' +
          '<p>Thank you! Our team will call you shortly to confirm your visit.</p>' +
          '<button type="button" class="btn" data-svb-close>Done</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
    card = modal.querySelector('.svb-card');
    form = modal.querySelector('form');
    done = modal.querySelector('.svb-done');
    msg = modal.querySelector('.svb-msg');
    btn = form.querySelector('button[type=submit]');

    modal.addEventListener('click', function (e) { if (e.target.closest('[data-svb-close]')) close(); });
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = [].filter.call(card.querySelectorAll('button,input,select,a[href]'), function (el) {
        return !el.disabled && el.offsetParent !== null && el.tabIndex >= 0;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); msg.hidden = true; });
    form.addEventListener('change', function (e) { e.target.removeAttribute('aria-invalid'); msg.hidden = true; });
    form.addEventListener('submit', submitPopup);
  }

  function showErr(el, text) {
    msg.textContent = text; msg.hidden = false;
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
  }

  function submitPopup(e) {
    e.preventDefault();
    var f = form.elements;
    msg.hidden = true;
    if (f.website.value) { finish(); return; }            // bot
    var name = f.name.value.trim(), phone = cleanPhone(f.phone.value);
    if (name.length < 2) return showErr(f.name, 'Please enter your name.');
    if (!validPhone(phone)) return showErr(f.phone, 'Please enter a valid 10-digit mobile number.');
    if (!f.project.value) return showErr(f.project, 'Please choose a project.');
    if (!f.visit_date.value) return showErr(f.visit_date, 'Please choose a date for your visit.');
    if (f.visit_date.value < f.visit_date.min) return showErr(f.visit_date, 'Please choose today or a later date.');
    if (!f.visit_time.value) return showErr(f.visit_time, 'Please choose a time.');
    var data = {
      name: name, phone: phone, project: f.project.value,
      visit_date: f.visit_date.value, visit_time: f.visit_time.value, form_location: 'popup'
    };
    btn.disabled = true; btn.textContent = 'Booking…';
    send(data).then(function (res) {
      track(data, res);
      put(ls, 'svVisitBooked', String(Date.now()));
      finish();
    }).catch(function () {
      showErr(null, 'Sorry, we could not book that just now. Please try again or call ' + PHONE + '.');
    }).then(function () { btn.disabled = false; btn.textContent = 'Book my site visit'; });
  }

  function finish() {
    form.hidden = true; done.hidden = false;
    done.querySelector('button').focus();
  }

  function open(project) {
    if (!modal) build();
    if (!modal.hidden) return;
    opened = true;
    put(ss, 'svVisitShown', '1');
    form.hidden = false; done.hidden = true; msg.hidden = true;
    var p = project || pageProject();
    if (p && !form.elements.project.value) form.elements.project.value = p;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.documentElement.classList.add('svb-open');
    void modal.offsetWidth;
    modal.classList.add('on');
    setTimeout(function () { var n = form.elements.name; (n.value ? form.elements.phone : n).focus({ preventScroll: true }); }, 60);
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'site_visit_popup_open', project: p || '' });
  }

  function close() {
    if (!modal || modal.hidden) return;
    modal.classList.remove('on');
    document.documentElement.classList.remove('svb-open');
    setTimeout(function () { modal.hidden = true; if (!done.hidden) form.reset(); }, 260);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  window.svOpenSiteVisit = open;

  /* every "Book a site visit" button opens the popup */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-book-visit],a[href*="forms.gle/voNhsHVfXTx7yNnv6"]');
    if (!a) return;
    e.preventDefault();
    open(a.getAttribute('data-project') || '');
  });

  /* ---------- automatic opening: once per visit, never after a booking ---------- */
  function canAutoOpen() {
    if (opened || get(ss, 'svVisitShown') || get(ls, 'svVisitBooked')) return false;
    if (location.pathname.indexOf('/careers') === 0) return false;
    if (document.getElementById('intro')) return false;
    var lb = document.getElementById('lb');
    if (lb && !lb.hidden) return false;
    var ae = document.activeElement;
    if (ae && ae.closest && ae.closest('form') && /INPUT|SELECT|TEXTAREA/.test(ae.tagName)) return false;
    return true;
  }
  function tryAuto() { if (canAutoOpen()) open(); }
  function armAuto() {
    var t0 = setInterval(function () {
      if (document.getElementById('intro')) return;
      clearInterval(t0);
      var timer = setInterval(function () { if (canAutoOpen()) { clearInterval(timer); open(); } else if (opened) clearInterval(timer); }, AUTO_OPEN_DELAY);
      function onScroll() {
        var h = document.documentElement.scrollHeight - innerHeight;
        if (h > 0 && scrollY / h >= AUTO_OPEN_SCROLL) { removeEventListener('scroll', onScroll); tryAuto(); }
      }
      addEventListener('scroll', onScroll, { passive: true });
    }, 300);
  }

  /* ---------- on-page booking forms on project pages ---------- */
  function wirePageForms() {
    document.querySelectorAll('#svVisitForm').forEach(function (f) {
      var m = f.querySelector('.sv-form-msg'), b = f.querySelector('button[type=submit]');
      function say(t, ok) { m.textContent = t; m.hidden = false; m.className = 'sv-form-msg ' + (ok ? 'ok' : 'err'); }
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var nameEl = f.elements.namedItem('name'), phoneEl = f.elements.namedItem('phone');
        var name = nameEl.value.trim(), phone = cleanPhone(phoneEl.value);
        if (name.length < 2) { say('Please enter your name.'); nameEl.focus(); return; }
        if (!validPhone(phone)) { say('Please enter a valid 10-digit mobile number.'); phoneEl.focus(); return; }
        var data = { name: name, phone: phone, project: f.getAttribute('data-project') || pageProject(), visit_date: '', visit_time: '', form_location: 'page' };
        b.disabled = true; say('Sending…', true);
        send(data).then(function (res) {
          track(data, res);
          put(ls, 'svVisitBooked', String(Date.now()));
          f.reset(); say('Thank you! Our team will call you shortly.', true);
        }).catch(function () {
          say('Could not send. Please try again or call ' + PHONE + '.');
        }).then(function () { b.disabled = false; });
      });
    });
  }

  function init() { wirePageForms(); armAuto(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
