/* SV Developers - brochure language chooser (shared by every project page).
 *
 * Any link with data-brochure="<project>" opens a small popup with two choices.
 * The PDFs are /assets/brochures/<project>-english.pdf and <project>-telugu.pdf.
 * Add data-brochure-save to make the choices download instead of open.
 * Without JavaScript the link simply opens its own href (the English PDF).
 * To replace a PDF later, overwrite it and raise VERSION so browsers fetch the new one.
 */
(function () {
  'use strict';

  var VERSION = '1';
  var NAMES = {
    'sri-nivasam': 'Sri Nivasam', 'sri-city': 'Sri City', 'sri-vanam': 'Sri Vanam',
    'siri-vanam': 'Siri Vanam', 'sv-apartment': 'SV Apartment'
  };
  var CSS =
    '.svbr{border:0;padding:0;margin:auto;width:min(380px,calc(100vw - 32px));max-width:none;border-radius:18px;overflow:hidden;background:#fff;color:#16221b;' +
      'box-shadow:0 28px 70px rgba(0,0,0,.4);font-family:"Poppins",system-ui,-apple-system,"Segoe UI",sans-serif}' +
    '.svbr::backdrop{background:rgba(0,0,0,.5)}' +
    '.svbr-head{position:relative;padding:22px 60px 18px 24px;background:linear-gradient(135deg,#0b3d2e,#0a4f2e 60%,#075b39);border-bottom:3px solid #d9b25f}' +
    '.svbr-head h2{margin:0;font-family:inherit;font-size:21px;line-height:1.25;font-weight:700;letter-spacing:0;color:#fff;-webkit-text-fill-color:#fff;background:none;text-shadow:none}' +
    '.svbr-head p{margin:5px 0 0;font-size:14px;line-height:1.45;color:#e3efe7}' +
    '.svbr-x{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.16);color:#fff;font-size:24px;line-height:1;cursor:pointer}' +
    '.svbr-x:hover{background:rgba(255,255,255,.3)}' +
    '.svbr-list{display:grid;gap:12px;padding:20px 24px 24px}' +
    '.svbr-list a{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:58px;padding:12px 18px;border:1.5px solid #0a4f2e;border-radius:12px;color:#0a4f2e;text-decoration:none;font-size:18px;font-weight:700;line-height:1.3}' +
    '.svbr-list a small{font-size:13px;font-weight:600}' +
    '.svbr-list a:hover{background:#0a4f2e;color:#fff}' +
    '.svbr a:focus-visible,.svbr-x:focus-visible{outline:3px solid #d9b25f;outline-offset:2px}';

  var dlg, title, sub, links;

  function build() {
    var s = document.createElement('style');
    s.textContent = CSS;
    document.head.appendChild(s);
    dlg = document.createElement('dialog');
    dlg.className = 'svbr';
    dlg.setAttribute('aria-labelledby', 'svbrTitle');
    dlg.innerHTML =
      '<div class="svbr-head"><h2 id="svbrTitle"></h2><p></p>' +
        '<button type="button" class="svbr-x" aria-label="Close">&times;</button></div>' +
      '<div class="svbr-list">' +
        '<a data-lang="english"><span>English</span><small></small></a>' +
        '<a data-lang="telugu"><span lang="te">తెలుగు</span><small></small></a>' +
      '</div>';
    document.body.appendChild(dlg);
    title = dlg.querySelector('h2');
    sub = dlg.querySelector('p');
    links = dlg.querySelectorAll('.svbr-list a');
    dlg.addEventListener('click', function (e) {
      /* a click on the dialog element itself is a click on the backdrop */
      if (e.target === dlg || e.target.closest('.svbr-x')) { dlg.close(); return; }
      if (e.target.closest('.svbr-list a')) setTimeout(function () { dlg.close(); }, 0);
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-brochure]');
    if (!a || !window.HTMLDialogElement || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (!dlg) build();
    var key = a.getAttribute('data-brochure'), save = a.hasAttribute('data-brochure-save');
    title.textContent = (NAMES[key] || 'Project') + ' brochure';
    sub.textContent = 'Choose your language';
    links.forEach(function (l) {
      var lang = l.getAttribute('data-lang');
      l.href = '/assets/brochures/' + key + '-' + lang + '.pdf?v=' + VERSION;
      l.querySelector('small').textContent = (lang === 'telugu' ? 'Telugu · ' : '') + (save ? 'Download' : 'Open PDF');
      if (save) { l.setAttribute('download', key + '-brochure-' + lang + '.pdf'); l.removeAttribute('target'); l.removeAttribute('rel'); }
      else { l.removeAttribute('download'); l.target = '_blank'; l.rel = 'noopener'; }
    });
    dlg.showModal();
  });
})();
