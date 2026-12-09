// 깃발 레일: 왼쪽에 늘 떠 있는 단계 깃발. 지금 보고 있는 단계가 금색으로 빛나고, 누르면 그 자리로 이동.
(function () {
  var css = document.createElement('style');
  css.textContent =
    '#flag-rail{position:fixed;left:10px;top:50%;transform:translateY(-50%);z-index:9989;display:flex;flex-direction:column;gap:6px;max-height:84vh;overflow:visible}' +
    '#flag-rail .fr-sec{font:800 10.5px/1.2 inherit;color:#fff;background:#0F0F70;border-radius:8px;padding:4px 0;width:46px;text-align:center;margin-top:6px;cursor:pointer}' +
    '#flag-rail .fr-f{position:relative;width:46px;height:40px;border-radius:12px;border:2px solid #e6d7a8;background:#fffaf0;color:#7a5200;font:800 15px/1 inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 10px rgba(15,15,112,.12);transition:all .15s}' +
    '#flag-rail .fr-f:hover{transform:translateX(3px);border-color:#f2b134}' +
    '#flag-rail .fr-f.on{background:linear-gradient(135deg,#f6d77d,#e9b949);border-color:#b8862b;color:#3b2a06;box-shadow:0 0 0 4px rgba(242,177,52,.28),0 4px 14px rgba(184,134,43,.45);transform:translateX(4px) scale(1.06)}' +
    '#flag-rail .fr-f .fr-tip{position:absolute;left:54px;top:50%;transform:translateY(-50%);white-space:nowrap;background:#0F0F70;color:#fff;font:700 13px/1 inherit;padding:8px 12px;border-radius:10px;opacity:0;pointer-events:none;transition:opacity .12s;box-shadow:0 4px 14px rgba(0,0,0,.2)}' +
    '#flag-rail .fr-f:hover .fr-tip{opacity:1}' +
    '#flag-rail .fr-f.on .fr-tip{background:#b8862b}' +
    '@media (max-width:900px){#flag-rail{left:4px}#flag-rail .fr-f{width:38px;height:34px;font-size:13px}#flag-rail .fr-sec{width:38px}#flag-rail .fr-f.on .fr-tip{opacity:0}}' +
    '[data-flag]{border-left:7px solid #f2b134;background:linear-gradient(90deg,#fff4cc,#fffdf5 70%);padding:10px 14px !important;border-radius:10px}' +
    '@media print{#flag-rail{display:none}}';
  document.head.appendChild(css);
  var rail = document.createElement('nav'); rail.id = 'flag-rail'; rail.setAttribute('aria-label', '단계 깃발'); rail.hidden = true;
  document.body.appendChild(rail);
  var items = [], sig = '';

  function vis(el) { return !!(el && el.getClientRects().length); }
  function openSec(sec) {
    var hd = sec.querySelector('.section-header'), body = sec.querySelector('.section-body');
    if (hd && !hd.classList.contains('open')) { hd.classList.add('open'); if (body) body.classList.add('open'); }
  }
  function go(el, sec) {
    if (sec) openSec(sec);
    setTimeout(function () { window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 84, behavior: 'smooth' }); }, 60);
  }
  function mark(label) {
    var m = label.trim().split(/\s+/)[0];
    return m.length <= 3 ? m : label.trim().charAt(0);
  }
  function build() {
    var pane = document.querySelector('.pane:not([hidden])');
    var secs = pane ? [].filter.call(pane.querySelectorAll('.section'), function (sec) {
      return sec.querySelector('.section-header') && !sec.closest('details:not([open])') && vis(sec);
    }) : [];
    var s = (pane ? pane.id : '') + '|' + secs.map(function (x) { return x.id; }).join(',') + '|' + document.body.classList.contains('teacher');
    if (s === sig) return; sig = s;
    rail.innerHTML = ''; items = [];
    if (!secs.length || !pane.querySelector('[data-flag]')) { rail.hidden = true; return; }
    secs.forEach(function (sec) {
      var badge = sec.querySelector('.section-header .step-badge');
      var h = document.createElement('div'); h.className = 'fr-sec';
      h.textContent = badge ? badge.textContent.trim() : '·';
      h.title = (sec.querySelector('.section-header h2') || {}).textContent || '';
      h.onclick = function () { go(sec, sec); };
      rail.appendChild(h);
      sec.querySelectorAll('[data-flag]').forEach(function (fl) {
        var label = fl.getAttribute('data-flag');
        var b = document.createElement('button'); b.type = 'button'; b.className = 'fr-f';
        b.innerHTML = '<span class="fr-m"></span><span class="fr-tip"></span>';
        b.firstChild.textContent = mark(label);
        b.lastChild.textContent = '🚩 ' + label;
        b.setAttribute('aria-label', label);
        b.onclick = function () { go(fl, sec); };
        rail.appendChild(b); items.push({ b: b, el: fl, sec: sec });
      });
    });
    rail.hidden = false; spy();
  }
  function spy() {
    var cur = null, line = window.innerHeight * 0.35;
    items.forEach(function (it) { if (vis(it.el) && it.el.getBoundingClientRect().top <= line) cur = it; });
    items.forEach(function (it) { it.b.classList.toggle('on', it === cur); });
  }
  window.addEventListener('scroll', function () { if (!rail.hidden) spy(); }, { passive: true });
  setInterval(function () {
    var app = document.getElementById('app');
    if (!(app && !app.hidden)) { rail.hidden = true; sig = ''; return; }
    build();
  }, 700);
})();
