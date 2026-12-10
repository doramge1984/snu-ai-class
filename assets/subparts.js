// 한 차시(섹션) 안의 작은 단계(깃발 달린 h3)를 색 띠가 있는 카드로 나눠, 어디까지가 한 덩어리인지 눈에 확 띄게 합니다.
(function () {
  var COLORS = ['#0F0F70', '#b8862b', '#137333', '#c0392b', '#1a73e8', '#7a5f2a', '#8e44ad', '#00838f'];
  var css = document.createElement('style');
  css.textContent =
    '.subpart{position:relative;margin:34px 0 0;padding:20px 22px 22px;border-radius:18px;border:1.5px solid #e3e6ef;border-left:10px solid var(--spc);background:#fff;box-shadow:0 6px 22px rgba(15,15,112,.07)}' +
    '.subpart.alt{background:#fbfaf6}' +
    '.subpart>.sp-chip{position:absolute;top:-15px;left:18px;display:inline-flex;align-items:center;gap:6px;background:var(--spc);color:#fff;font-weight:800;font-size:13px;line-height:1;padding:8px 14px;border-radius:999px;box-shadow:0 3px 10px rgba(0,0,0,.15)}' +
    '.subpart>.sp-chip b{font-size:15px;color:#fff !important;background:none !important}' +
    '.subpart>h3[data-flag]:first-of-type{margin-top:.6em !important;border-left:none !important;padding-left:0 !important;color:var(--spc)}' +
    '.subpart+.subpart{margin-top:46px}';
  document.head.appendChild(css);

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
      chip.innerHTML = (label ? label + ' · ' : '') + '<b>' + (i + 1) + '</b> / ' + heads.length;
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
