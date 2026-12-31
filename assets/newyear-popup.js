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
    logo: '/assets/img/sv-logo-round.webp', // shown on the tail
    flySeconds: 5,                      // time for the plane to arrive
    staySeconds: 4                      // time it waits before flying off; the website then opens
  };

  var preview = /[?&]newyear=preview\b/.test(location.search);
  var KEY = 'sv-newyear-' + CONFIG.year;

  function seen() { try { return sessionStorage.getItem(KEY); } catch (e) { return null; } }
  function markSeen() { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }

  var CSS = `
  :host{all:initial}
  *{box-sizing:border-box}
  .wrap{position:fixed;inset:0;z-index:2147483000;overflow:hidden;opacity:0;transition:opacity .5s;
    background:linear-gradient(180deg,rgba(3,20,22,.96),rgba(5,46,36,.93) 58%,rgba(104,84,32,.9));
    font-family:"Trebuchet MS","Segoe UI",system-ui,sans-serif}
  .wrap{outline:0}.wrap.on{opacity:1}
  canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .craft{position:absolute;left:50%;top:44%;width:min(97vw,1120px);will-change:transform;transform:translate(-300vw,0)}
  .craft svg{display:block;width:100%;height:auto;overflow:visible}
  .cloud{position:absolute;left:100%;width:46vw;min-width:280px;height:120px;pointer-events:none;filter:blur(14px);opacity:.2;
    background:radial-gradient(closest-side,#fff,transparent) 0 60%/55% 60% no-repeat,radial-gradient(closest-side,#fff,transparent) 45% 20%/50% 85% no-repeat,radial-gradient(closest-side,#fff,transparent) 100% 70%/50% 55% no-repeat;
    animation:drift 9s linear infinite}
  .strobe{animation:strobe 1.3s linear infinite}
  .bulb{animation:blink 1s steps(1) infinite}
  .bulb.b{animation-delay:-.5s}
  @keyframes drift{to{transform:translateX(calc(-100vw - 100% - 60px))}}
  @keyframes strobe{0%,8%{opacity:1}12%,100%{opacity:0}}
  @keyframes blink{0%{fill:#fffbe0}50%{fill:#a8780f}}
  button{font:600 16px/1 "Trebuchet MS","Segoe UI",system-ui,sans-serif;cursor:pointer;min-height:44px;border-radius:8px}
  button:focus-visible{outline:3px solid #fff;outline-offset:3px}
  .bar{position:absolute;left:0;right:0;bottom:max(7vh,28px);display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:0 16px}
  .snd{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.55);padding:0 18px}
  .x{position:absolute;top:14px;right:14px;width:44px;height:44px;background:rgba(0,0,0,.35);color:#fff;border:1px solid rgba(255,255,255,.4);font-size:24px}
  @media (prefers-reduced-motion:reduce){.strobe,.bulb,.cloud{animation:none}.cloud{display:none}.wrap{transition:none}}`;

  function art() {
    var i, bulbs = '', crackers = '', n = 0;
    function bulb(x, y) { bulbs += '<circle class="bulb' + (n++ % 2 ? ' b' : '') + '" cx="' + x + '" cy="' + y + '" r="5.5" fill="#fffbe0"/>'; }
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
    return '<svg viewBox="0 0 1010 345" aria-hidden="true">' +
      '<defs><linearGradient id="frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset="0.25" stop-color="#e8b52a"/><stop offset="0.55" stop-color="#a87512"/><stop offset="0.8" stop-color="#f0c544"/><stop offset="1" stop-color="#8a5c0b"/></linearGradient><linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b6b45"/><stop offset="0.5" stop-color="#065135"/><stop offset="1" stop-color="#043322"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="0.5" stop-color="#ffd23f"/><stop offset="1" stop-color="#dc9a12"/></linearGradient><linearGradient id="hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.35" stop-color="#f6f8f8"/><stop offset="0.7" stop-color="#c9d3d6"/><stop offset="1" stop-color="#7f8f95"/></linearGradient><linearGradient id="belly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a7a4d"/><stop offset="0.6" stop-color="#06513a"/><stop offset="1" stop-color="#032a1d"/></linearGradient><linearGradient id="fin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d8a58"/><stop offset="1" stop-color="#043a28"/></linearGradient><linearGradient id="wing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef2f3"/><stop offset="0.6" stop-color="#b4c0c5"/><stop offset="1" stop-color="#7d8b91"/></linearGradient><linearGradient id="eng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f8c5a"/><stop offset="0.35" stop-color="#2cae7a"/><stop offset="0.6" stop-color="#06513a"/><stop offset="1" stop-color="#02261a"/></linearGradient><linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff6c8" stop-opacity=".45"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="red"><stop offset="0" stop-color="#ffd9d0"/><stop offset=".3" stop-color="#ff3b30"/><stop offset="1" stop-color="#ff3b30" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="M574 44L612 146M574 240L612 148" stroke="#f0dfa6" stroke-width="2.500" fill="none"/>' +
      '<path d="M40 278Q292 334 542 278" stroke="#e8c766" stroke-width="2.5" fill="none"/>' + crackers +
      '<rect x="6" y="6" width="572" height="272" rx="10" fill="url(#frame)"/><rect x="34" y="34" width="516" height="216" rx="6" fill="#7a5209"/>' +
      '<rect x="38" y="38" width="508" height="208" rx="4" fill="url(#panel)"/>' + bulbs +
      '<g text-anchor="middle" font-family="Trebuchet MS,Segoe UI,sans-serif" font-weight="700">' +
      '<text x="292" y="78" font-size="35" fill="#fff8dc">Wishing you a</text>' +
      '<text x="292" y="136" font-size="60" fill="url(#gold)" textLength="470" lengthAdjust="spacingAndGlyphs">HAPPY NEW YEAR</text>' +
      '<text x="292" y="190" font-size="54" fill="#fff" textLength="170" lengthAdjust="spacingAndGlyphs">' + CONFIG.year + '</text>' +
      '<text x="292" y="232" font-size="37" fill="#ffd95a">from ' + CONFIG.company + '</text></g>' +
      // passenger jet in SV Developers green and gold, nose to the right
      '<g transform="translate(608 55)">' +
      '<path d="M246 86L188 54L174 53L196 86Z" fill="#8c9aa0"/>' +
      '<path d="M22 88L-4 0Q-6 -8 2 -8H36Q43 -8 48 -2L108 83Z" fill="url(#fin)"/>' +
      '<path d="M46 -5L107 82" stroke="url(#gold)" stroke-width="3" stroke-linecap="round"/>' +
      '<clipPath id="lc"><circle cx="39" cy="36" r="25"/></clipPath><image href="' + CONFIG.logo + '" x="13" y="10" width="52" height="52" clip-path="url(#lc)"/>' +
      '<path d="M399 107C394 93 374 82 346 81H92C60 81 30 84 5 89Q0 91 4 95C40 111 72 130 112 131H344C376 131 397 122 399 107Z" fill="url(#hull)"/>' +
      '<clipPath id="hc"><path d="M399 107C394 93 374 82 346 81H92C60 81 30 84 5 89Q0 91 4 95C40 111 72 130 112 131H344C376 131 397 122 399 107Z"/></clipPath><g clip-path="url(#hc)"><path d="M0 84H70C104 100 150 118 230 121C300 123 360 122 400 116V140H0Z" fill="url(#belly)"/><path d="M66 81C104 99 150 116 230 119C300 121 360 120 400 114" stroke="url(#gold)" stroke-width="3.6" fill="none"/><path d="M90 84.500H350Q376 86 390 97" stroke="#fff" stroke-width="3" opacity=".85" fill="none"/><path d="M150 81V131M286 81V131" stroke="#5e7078" stroke-width=".6" opacity=".45"/><path d="M0 131H400V123Q250 131 100 123Z" fill="#021a12" opacity=".35"/></g>' +
      '<g fill="none" stroke="#60727a" stroke-width=".9"><rect x="333" y="94" width="11" height="22" rx="2.500"/><rect x="90" y="93" width="9" height="19" rx="2.500"/></g>' +
      '<g fill="#1d3440"><rect x="104" y="100" width="4.4" height="6.6" rx="2"/><rect x="113" y="100" width="4.4" height="6.6" rx="2"/><rect x="122" y="100" width="4.4" height="6.6" rx="2"/><rect x="131" y="100" width="4.4" height="6.6" rx="2"/><rect x="140" y="100" width="4.4" height="6.6" rx="2"/><rect x="149" y="100" width="4.4" height="6.6" rx="2"/><rect x="158" y="100" width="4.4" height="6.6" rx="2"/><rect x="167" y="100" width="4.4" height="6.6" rx="2"/><rect x="176" y="100" width="4.4" height="6.6" rx="2"/><rect x="185" y="100" width="4.4" height="6.6" rx="2"/><rect x="194" y="100" width="4.4" height="6.6" rx="2"/><rect x="203" y="100" width="4.4" height="6.6" rx="2"/><rect x="212" y="100" width="4.4" height="6.6" rx="2"/><rect x="221" y="100" width="4.4" height="6.6" rx="2"/><rect x="230" y="100" width="4.4" height="6.6" rx="2"/><rect x="239" y="100" width="4.4" height="6.6" rx="2"/><rect x="248" y="100" width="4.4" height="6.6" rx="2"/><rect x="257" y="100" width="4.4" height="6.6" rx="2"/><rect x="266" y="100" width="4.4" height="6.6" rx="2"/><rect x="275" y="100" width="4.4" height="6.6" rx="2"/><rect x="284" y="100" width="4.4" height="6.6" rx="2"/><rect x="293" y="100" width="4.4" height="6.6" rx="2"/><rect x="302" y="100" width="4.4" height="6.6" rx="2"/><rect x="311" y="100" width="4.4" height="6.6" rx="2"/><rect x="320" y="100" width="4.4" height="6.6" rx="2"/></g>' +
      '<path d="M362 90L375 91.500L384 98H364Z" fill="#10222c"/><path d="M369 90.800V98M377 93V98" stroke="#dfe6e8" stroke-width="1.300"/><path d="M364 91.500L372 92L366 96Z" fill="#8fb9cc" opacity=".7"/>' +
      '<text x="222" y="96" text-anchor="middle" font-family="Trebuchet MS,Segoe UI,sans-serif" font-weight="700" font-size="12" fill="#064a2e" textLength="150">SV DEVELOPERS</text>' +
      '<path d="M34 95L84 94L24 114L2 114Z" fill="url(#wing)"/><path d="M84 94L24 114" stroke="#fff" stroke-width="1.200"/>' +
      '<path d="M206 128L238 126L236 144L204 146Z" fill="#8e9ca2"/>' +
      '<path d="M184 150L200 145V163L184 158Z" fill="#4c565b"/>' +
      '<path d="M196 144C210 137 236 135 250 139V169C236 173 210 171 196 164Z" fill="url(#eng)"/>' +
      '<path d="M206 140.500V167.500" stroke="url(#gold)" stroke-width="4"/>' +
      '<ellipse cx="250" cy="154" rx="5.500" ry="15" fill="#e9eef0"/><ellipse cx="251" cy="154" rx="3.800" ry="12.500" fill="#10181c"/><ellipse cx="251" cy="154" rx="1.500" ry="4" fill="#9aa7ad"/>' +
      '<path d="M262 121Q214 128 168 122L92 173Q90 177 96 177L118 176Z" fill="url(#wing)"/>' +
      '<path d="M262 121L118 176" stroke="#fff" stroke-width="2"/><path d="M182 126L104 174M150 140L166 143M128 154L142 157" stroke="#67777e" stroke-width=".9" fill="none"/>' +
      '<path d="M118 176L94 177Q86 166 82 148L89 147Q98 166 118 176Z" fill="url(#fin)"/><path d="M82 148L89 147L91 153L84 155Z" fill="url(#gold)"/>' +
      '<circle cx="104" cy="176" r="9" fill="url(#glow)" class="strobe"/><circle cx="196" cy="80" r="11" fill="url(#red)" class="strobe" style="animation-delay:-.6s"/>' +
      '<path d="M262 122L420 104V152Z" fill="url(#beam)"/><circle cx="262" cy="122" r="6" fill="url(#glow)"/>' +
      '</g></svg>';
  }

  function open() {
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var before = document.activeElement;
    var host = document.createElement('div');
    var root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<style>' + CSS + '</style><div class="wrap" tabindex="-1" role="dialog" aria-modal="true" aria-label="Wishing you a Happy New Year ' +
      CONFIG.year + ' from ' + CONFIG.company + '"><i class="cloud" style="top:12%"></i><i class="cloud" style="top:58%;animation-duration:6s;animation-delay:-3s"></i><i class="cloud" style="top:34%;animation-duration:13s;animation-delay:-8s"></i><canvas></canvas><div class="craft">' + art() + '</div>' +
      '<button class="x" aria-label="Close">&times;</button><div class="bar">' +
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
      var left = W / 2 + x - w / 2, top = H * .44 + y - h / 2, k = w / 1010;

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

    $('.x').onclick = remove;
    $('.snd').onclick = function () {
      var on = this.getAttribute('aria-pressed') !== 'true';
      if (on) { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); }
      else if (audio) audio.suspend();
      this.setAttribute('aria-pressed', on); this.textContent = on ? 'Turn sound off' : 'Turn sound on';
    };
    document.addEventListener('keydown', keys, true);
    addEventListener('resize', size); size();
    wrap.focus({ preventScroll: true });
    requestAnimationFrame(function () { wrap.classList.add('on'); });
    if (still) { craft.style.transform = 'translate(-50%,-50%)'; $('.snd').style.display = 'none'; setTimeout(remove, (CONFIG.flySeconds + CONFIG.staySeconds) * 1000); }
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
