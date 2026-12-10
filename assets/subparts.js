// 한 차시(섹션) 안의 작은 단계(깃발 달린 h3)를 색 띠가 있는 카드로 나눠, 어디까지가 한 덩어리인지 눈에 확 띄게 합니다.
(function () {
  var COLORS = ['#0F0F70', '#b8862b', '#137333', '#c0392b', '#1a73e8', '#7a5f2a', '#8e44ad', '#00838f'];
  var css = document.createElement('style');
  css.textContent =
    '[data-flag]{border-left:7px solid #f2b134;background:linear-gradient(90deg,#fff4cc,#fffdf5 70%);padding:10px 14px !important;border-radius:10px}' +
    '.subpart{position:relative;margin:34px 0 0;padding:20px 22px 22px;border-radius:0 18px 18px 18px;border:1.5px solid #e3e6ef;border-left:5px solid var(--spc);background:#fff;box-shadow:0 6px 22px rgba(15,15,112,.07)}' +
    '.subpart.alt{background:#fbfaf6}' +
    '@keyframes greenShine{0%{background-position:-160% 0}100%{background-position:260% 0}}' +
    '.green-btn{background:linear-gradient(110deg,#0d5c3a 0%,#1e8a55 36%,#e9d39a 50%,#1e8a55 64%,#0d5c3a 100%) !important;background-size:220% 100% !important;animation:greenShine 2.8s linear infinite;color:#fff !important;font-weight:800 !important;border:1px solid #d4b25c !important;box-shadow:0 3px 12px rgba(19,115,51,.35),inset 0 1px 0 rgba(255,236,180,.6) !important;text-shadow:0 1px 1px rgba(0,0,0,.25)}' +
    '.blue-btn{background:linear-gradient(110deg,#0b2a6b 0%,#1a4fb3 36%,#e9d39a 50%,#1a4fb3 64%,#0b2a6b 100%) !important;background-size:220% 100% !important;animation:greenShine 2.8s linear infinite;color:#fff !important;font-weight:800 !important;border:1px solid #d4b25c !important;box-shadow:0 3px 12px rgba(26,79,179,.35),inset 0 1px 0 rgba(255,236,180,.6) !important;text-shadow:0 1px 1px rgba(0,0,0,.25)}' +
    '.blue-btn:hover{filter:brightness(1.08);transform:translateY(-1px)}' +
    '.green-btn:hover{filter:brightness(1.08);transform:translateY(-1px)}' +
    '#sp-menu{position:fixed;z-index:9990;min-width:260px;max-width:380px;background:#fff;border:1.5px solid #e3e6ef;border-radius:14px;box-shadow:0 12px 34px rgba(15,15,112,.18);padding:8px;display:none}' +
    '#sp-menu.show{display:block}' +
    '#sp-menu .spm-h{font-size:12px;font-weight:800;color:#667;padding:4px 8px 6px}' +
    '#sp-menu a{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;color:#1f2340;text-decoration:none;font-size:14px;font-weight:600;line-height:1.3;cursor:pointer}' +
    '#sp-menu a:hover{background:#f3f4fa}' +
    '#sp-menu a.cur{background:#fff4cc}' +
    '#sp-menu a i{flex:0 0 26px;height:26px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff;font-style:normal;font-weight:800;font-size:13px}' +
    '.subpart>.sp-chip{cursor:pointer}' +
    '.subpart>.sp-chip{position:absolute;top:18px;left:-92px;width:87px;height:62px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding-left:12px;box-sizing:border-box;color:#fff;font-weight:800;line-height:1;' +
      'background:var(--spc);' +
      'clip-path:polygon(22% 0,100% 0,100% 100%,22% 100%,0 50%);filter:drop-shadow(0 3px 6px rgba(0,0,0,.18))}' +
    '.subpart>.sp-chip i{font-style:normal;font-size:11px;opacity:.9}' +
    '.subpart>.sp-chip b{font-size:22px;color:#fff !important;background:none !important}' +
    '.subpart>.sp-chip small{font-size:10px;opacity:.85}' +
    '.subpart>h3[data-flag]:first-of-type{margin-top:.2em !important;border-left:none !important;padding-left:0 !important;color:var(--spc)}' +
    '.subpart+.subpart{margin-top:46px}' +
    '@media (max-width:1100px){.subpart{border-radius:18px}.subpart>.sp-chip{top:-16px;left:14px;width:auto;height:auto;flex-direction:row;gap:6px;padding:7px 14px;clip-path:none;border-radius:999px}.subpart>.sp-chip b{font-size:15px}}';
  document.head.appendChild(css);


  var menu = null, hideT = null;
  function getMenu() {
    if (menu) return menu;
    menu = document.createElement('div'); menu.id = 'sp-menu'; document.body.appendChild(menu);
    menu.addEventListener('mouseenter', function () { clearTimeout(hideT); });
    menu.addEventListener('mouseleave', hideSoon);
    return menu;
  }
  function hideSoon() { clearTimeout(hideT); hideT = setTimeout(function () { if (menu) menu.classList.remove('show'); }, 220); }
  function showMenu(chip) {
    clearTimeout(hideT);
    var box = chip.parentNode, body = box.parentNode, m = getMenu();
    var boxes = Array.prototype.filter.call(body.children, function (c) { return c.classList && c.classList.contains('subpart'); });
    var sec = body.closest('.section'), badge = sec && sec.querySelector('.section-header .step-badge');
    m.innerHTML = '<div class="spm-h">' + (badge ? badge.textContent.trim() + ' 안의 단계' : '단계') + ' — 눌러서 이동</div>';
    boxes.forEach(function (b, i) {
      var h = b.querySelector('h3'); var t = h ? h.cloneNode(true) : null;
      if (t) t.querySelectorAll('span').forEach(function (x) { if (/⏱/.test(x.textContent)) x.remove(); });
      var a = document.createElement('a'); if (b === box) a.className = 'cur';
      a.innerHTML = '<i style="background:' + getComputedStyle(b).getPropertyValue('--spc') + '">' + (i + 1) + '</i><span></span>';
      a.lastChild.textContent = t ? t.textContent.trim() : '';
      a.addEventListener('click', function () { m.classList.remove('show'); var y = b.getBoundingClientRect().top + window.pageYOffset - 110; window.scrollTo({ top: y, behavior: 'smooth' }); });
      m.appendChild(a);
    });
    var r = chip.getBoundingClientRect();
    m.classList.add('show');
    var top = Math.min(r.top, window.innerHeight - m.offsetHeight - 12);
    m.style.top = Math.max(80, top) + 'px';
    m.style.left = Math.max(8, r.right + 6) + 'px';
  }
  function wrap(body) {
    if (body.dataset.sp) return;
    var heads = Array.prototype.filter.call(body.children, function (c) { return c.tagName === 'H3' && c.hasAttribute('data-flag'); });
    body.dataset.sp = '1';
    if (heads.length < 2) return;
    var sec = body.closest('.section');
    var badge = sec && sec.querySelector('.section-header .step-badge');
    var label = badge ? badge.textContent.trim() : '';
    heads.forEach(function (h, i) {
      var box = document.createElement('div');
      box.className = 'subpart' + (i % 2 ? ' alt' : '');
      box.style.setProperty('--spc', COLORS[i % COLORS.length]);
      var chip = document.createElement('div');
      chip.className = 'sp-chip';
      chip.innerHTML = (label ? '<i>' + label + '</i>' : '') + '<b>' + (i + 1) + '</b><small>/ ' + heads.length + '</small>';
      chip.addEventListener('mouseenter', function () { showMenu(chip); });
      chip.addEventListener('mouseleave', hideSoon);
      chip.addEventListener('click', function (e) { e.stopPropagation(); if (menu && menu.classList.contains('show')) menu.classList.remove('show'); else showMenu(chip); });
      body.insertBefore(box, h);
      box.appendChild(chip);
      var n = h;
      while (n && !(n !== h && heads.indexOf(n) >= 0)) { var nx = n.nextSibling; box.appendChild(n); n = nx; }
    });
  }
  function scan() { document.querySelectorAll('.section-body').forEach(wrap); }
  new MutationObserver(function () { scan(); }).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
