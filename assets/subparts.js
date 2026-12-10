// 한 차시(섹션) 안의 작은 단계(깃발 달린 h3)를 색 띠가 있는 카드로 나눠, 어디까지가 한 덩어리인지 눈에 확 띄게 합니다.
(function () {
  var COLORS = ['#0F0F70', '#b8862b', '#137333', '#c0392b', '#1a73e8', '#7a5f2a', '#8e44ad', '#00838f'];
  var css = document.createElement('style');
  css.textContent =
    '[data-flag]{border-left:7px solid #f2b134;background:linear-gradient(90deg,#fff4cc,#fffdf5 70%);padding:10px 14px !important;border-radius:10px}' +
    '.subpart{position:relative;margin:34px 0 0;padding:20px 22px 22px;border-radius:0 18px 18px 18px;border:1.5px solid #e3e6ef;border-left:5px solid var(--spc);background:#fff;box-shadow:0 6px 22px rgba(15,15,112,.07)}' +
    '.subpart.alt{background:#fbfaf6}' +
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
