/* SV Developers - New Year popup
   Load it once, just before the closing body tag, with a script tag whose src is /assets/newyear-popup.js
   Test any day by opening the site with ?newyear=preview at the end of the address. */
(function () {
  'use strict';

  var CONFIG = {
    start: '2026-12-31T00:00:00+05:30', // first moment it can show
    end: '2027-01-04T00:00:00+05:30',   // stops showing by itself from here
    year: '2027',
    company: 'SV Developers',
    flySeconds: 5,                      // time for the plane to arrive
    staySeconds: 9                      // time it waits before leaving by itself
  };

  var preview = /[?&]newyear=preview\b/.test(location.search);
  var KEY = 'sv-newyear-' + CONFIG.year;

  function seen() { try { return sessionStorage.getItem(KEY); } catch (e) { return null; } }
  function markSeen() { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }

  var CSS = `
  :host{all:initial}
  *{box-sizing:border-box}
  .wrap{position:fixed;inset:0;z-index:2147483000;overflow:hidden;opacity:0;transition:opacity .5s;
    background:linear-gradient(180deg,rgba(8,12,38,.95),rgba(24,22,66,.92) 60%,rgba(84,34,62,.9));
    font-family:"Trebuchet MS","Segoe UI",system-ui,sans-serif}
  .wrap.on{opacity:1}
  canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .craft{position:absolute;left:50%;top:44%;width:min(96vw,980px);will-change:transform;transform:translate(-300vw,0)}
  .craft svg{display:block;width:100%;height:auto;overflow:visible}
  .prop{transform-box:fill-box;transform-origin:center;animation:spin .12s linear infinite alternate}
  .bulb{animation:blink 1s steps(1) infinite}
  .bulb.b{animation-delay:-.5s}
  @keyframes spin{from{transform:scaleY(1)}to{transform:scaleY(.25)}}
  @keyframes blink{0%{fill:#ffe9a3}50%{fill:#c98a2b}}
  button{font:600 16px/1 "Trebuchet MS","Segoe UI",system-ui,sans-serif;cursor:pointer;min-height:44px;border-radius:8px}
  button:focus-visible{outline:3px solid #fff;outline-offset:3px}
  .bar{position:absolute;left:0;right:0;bottom:max(7vh,28px);display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:0 16px}
  .go{background:#ffd166;color:#3a1010;border:0;padding:0 24px}
  .snd{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.55);padding:0 18px}
  .x{position:absolute;top:14px;right:14px;width:44px;height:44px;background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.4);font-size:24px}
  @media (prefers-reduced-motion:reduce){.prop,.bulb{animation:none}.wrap{transition:none}}`;

  function art() {
    var i, bulbs = '', crackers = '', n = 0;
    function bulb(x, y) { bulbs += '<circle class="bulb' + (n++ % 2 ? ' b' : '') + '" cx="' + x + '" cy="' + y + '" r="5.5" fill="#ffe9a3"/>'; }
    for (i = 0; i <= 18; i++) bulb(22 + i * 30, 22);
    for (i = 1; i <= 8; i++) bulb(562, 22 + i * 30);
    for (i = 17; i >= 0; i--) bulb(22 + i * 30, 262);
    for (i = 7; i >= 1; i--) bulb(22, 22 + i * 30);
    // string of crackers hanging under the board
    for (i = 0; i < 14; i++) {
      var x = 40 + i * 38.6, y = 284 + Math.sin(i / 13 * Math.PI) * 26;
      crackers += '<g class="ck" data-x="' + x + '" data-y="' + (y + 18) + '" transform="translate(' + x + ' ' + y + ') rotate(' + (i % 2 ? 14 : -14) + ')">' +
        '<path d="M0-6V4" stroke="#d9c08a" stroke-width="2"/><rect x="-6" y="4" width="12" height="28" rx="2" fill="#e0262f"/><path d="M-6 10h12M-6 26h12" stroke="#ffd166" stroke-width="3"/></g>';
    }
    return '<svg viewBox="0 0 900 345" aria-hidden="true">' +
      '<path d="M574 40L668 132M574 244L668 150" stroke="#e8dcc0" stroke-width="3" fill="none"/>' +
      '<path d="M40 278Q292 334 542 278" stroke="#d9c08a" stroke-width="2.5" fill="none"/>' + crackers +
      '<rect x="6" y="6" width="572" height="272" rx="10" fill="#7a4a12"/>' +
      '<rect x="38" y="38" width="508" height="208" rx="4" fill="#a3121f"/>' + bulbs +
      '<g text-anchor="middle" font-family="Trebuchet MS,Segoe UI,sans-serif" font-weight="700">' +
      '<text x="292" y="78" font-size="32" fill="#ffe9c7">Wishing you a</text>' +
      '<text x="292" y="136" font-size="60" fill="#fff" textLength="470" lengthAdjust="spacingAndGlyphs">HAPPY NEW YEAR</text>' +
      '<text x="292" y="191" font-size="54" fill="#ffd166" textLength="170" lengthAdjust="spacingAndGlyphs">' + CONFIG.year + '</text>' +
      '<text x="292" y="232" font-size="34" fill="#ffe9c7">from ' + CONFIG.company + '</text></g>' +
      // plane, nose to the right
      '<path d="M676 134L656 70Q654 62 664 62H684Q692 62 697 69L734 118Z" fill="#e0262f"/>' +
      '<path d="M666 140Q700 112 770 108Q850 104 868 134Q874 150 862 162Q840 182 770 180Q706 176 666 148Z" fill="#f7f4ee"/>' +
      '<path d="M668 146Q760 156 869 148Q868 156 862 162Q840 182 770 180Q706 176 668 149Z" fill="#e0262f"/>' +
      '<path d="M764 109Q770 82 796 82Q820 83 830 110Z" fill="#9fd4ee"/><path d="M796 82V108" stroke="#f7f4ee" stroke-width="4"/>' +
      '<path d="M662 134H708L700 146H664Z" fill="#c9c3b6"/>' +
      '<path d="M752 146H822L796 168Q790 172 780 172H718Q708 172 716 165Z" fill="#d8d2c5"/>' +
      '<path d="M790 178L782 200M824 174L832 200" stroke="#c9c3b6" stroke-width="5"/><circle cx="782" cy="203" r="10" fill="#22222c"/><circle cx="833" cy="203" r="10" fill="#22222c"/>' +
      '<path d="M866 134Q886 138 886 147Q886 155 864 160Z" fill="#ffd166"/>' +
      '<ellipse class="prop" cx="886" cy="147" rx="5" ry="50" fill="#fff" opacity=".7"/></svg>';
  }

  function open() {
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var before = document.activeElement;
    var host = document.createElement('div');
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style><div class="wrap" role="dialog" aria-modal="true" aria-label="Wishing you a Happy New Year ' +
      CONFIG.year + ' from ' + CONFIG.company + '"><canvas></canvas><div class="craft">' + art() + '</div>' +
      '<button class="x" aria-label="Close">&times;</button><div class="bar"><button class="go">Continue to website</button>' +
      '<button class="snd" aria-pressed="false">Turn sound on</button></div></div>';
    document.body.appendChild(host);

    var $ = function (s) { return root.querySelector(s); };
    var wrap = $('.wrap'), craft = $('.craft'), cv = $('canvas'), ctx = cv.getContext('2d');
    var cks = [].slice.call(root.querySelectorAll('.ck'));
    var W, H, sparks = [], t = 0, last = 0, leaving = 0, nextBurst = .3, popped = 0, raf = 0, done = false, audio = null;
    var COLORS = ['#ffd166', '#ff5a5f', '#ffffff', '#6be3c1', '#ff9f43', '#8fb8ff'];

    function size() {
      var d = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    function bang(v) {
      if (!audio || audio.state !== 'running') return;
      var len = audio.sampleRate * .18 | 0, b = audio.createBuffer(1, len, audio.sampleRate), a = b.getChannelData(0);
      for (var i = 0; i < len; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 5);
      var s = audio.createBufferSource(), g = audio.createGain();
      s.buffer = b; s.playbackRate.value = .5 + Math.random() * .7; g.gain.value = v;
      s.connect(g); g.connect(audio.destination); s.start();
    }
    function burst(x, y, count, speed, color) {
      for (var i = 0; i < count; i++) {
        var a = Math.random() * 6.283, v = speed * (.35 + Math.random() * .65);
        sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, fade: .7 + Math.random() * .6,
          c: Math.random() < .75 ? color : '#fff' });
      }
    }
    function pick() { return COLORS[Math.random() * COLORS.length | 0]; }

    function frame(now) {
      var dt = Math.min((now - (last || now)) / 1000, .05); last = now; t += dt;
      var w = craft.offsetWidth, h = craft.offsetHeight, far = W / 2 + w / 2 + 60;
      var p = Math.min(t / CONFIG.flySeconds, 1), x = -far * Math.pow(1 - p, 2.2);
      if (leaving) { leaving += dt; x += far * Math.pow(leaving / 1.5, 2); }
      var y = Math.sin(t * 1.7) * 9 - (1 - p) * H * .08;
      craft.style.transform = 'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) rotate(' + (Math.sin(t * 1.3) * 1.1) + 'deg)';
      var left = W / 2 + x - w / 2, top = H * .44 + y - h / 2, k = w / 900;

      // the string goes off one by one while the plane is coming in
      var due = Math.floor((t - CONFIG.flySeconds * .22) / (CONFIG.flySeconds * .85) * cks.length);
      while (popped < cks.length && popped < due) {
        var c = cks[cks.length - 1 - popped++];
        c.style.display = 'none';
        burst(left + c.dataset.x * k, top + c.dataset.y * k, 26, 190, '#ffd166'); bang(.5);
      }
      if (t > nextBurst && !leaving) {
        nextBurst = t + (p < 1 ? .28 : .75) + Math.random() * .25;
        var above = Math.random() < .62;
        burst(W * (.06 + Math.random() * .88), above ? H * (.05 + Math.random() * .2) : H * (.68 + Math.random() * .12),
          W < 600 ? 45 : 75, Math.min(W, 900) * .32, pick()); bang(.28);
      }

      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineWidth = 2.4;
      sparks = sparks.filter(function (s) {
        s.life -= s.fade * dt; if (s.life <= 0) return false;
        var d = Math.pow(.14, dt); s.vx *= d; s.vy = s.vy * d + 110 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
        ctx.globalAlpha = s.life; ctx.strokeStyle = s.c; ctx.beginPath(); ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * .07, s.y - s.vy * .07); ctx.stroke(); return true;
      });
      ctx.globalAlpha = 1;

      if (!leaving && t > CONFIG.flySeconds + CONFIG.staySeconds) leave();
      if (leaving > 1.5) return remove();
      raf = requestAnimationFrame(frame);
    }
    function leave() { if (!leaving) leaving = .001; }
    function remove() {
      if (done) return; done = true;
      cancelAnimationFrame(raf); removeEventListener('resize', size); document.removeEventListener('keydown', keys, true);
      wrap.classList.remove('on'); wrap.style.pointerEvents = 'none';
      if (audio) audio.close();
      if (before && before.focus) before.focus({ preventScroll: true });
      setTimeout(function () { host.remove(); }, 500);
    }
    function keys(e) {
      if (e.key === 'Escape') return remove();
      if (e.key !== 'Tab') return;
      var b = [].slice.call(root.querySelectorAll('button')).filter(function (n) { return n.offsetParent; });
      e.preventDefault();
      b[(b.indexOf(root.activeElement) + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
    }

    $('.x').onclick = $('.go').onclick = remove;
    $('.snd').onclick = function () {
      var on = this.getAttribute('aria-pressed') !== 'true';
      if (on) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); }
      else if (audio) audio.suspend();
      this.setAttribute('aria-pressed', on); this.textContent = on ? 'Turn sound off' : 'Turn sound on';
    };
    document.addEventListener('keydown', keys, true);
    addEventListener('resize', size); size();
    $('.go').focus({ preventScroll: true });
    requestAnimationFrame(function () { wrap.classList.add('on'); });
    if (still) { craft.style.transform = 'translate(-50%,-50%)'; $('.snd').style.display = 'none'; }
    else raf = requestAnimationFrame(frame);
  }

  window.svNewYearPopup = open; // call svNewYearPopup() to replay it

  function init() {
    var now = Date.now();
    if (!preview && (now < Date.parse(CONFIG.start) || now >= Date.parse(CONFIG.end) || seen())) return;
    markSeen(); open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
