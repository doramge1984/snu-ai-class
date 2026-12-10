// 사이드 목차: 왼쪽 작은 버튼 → 열면 지금 탭의 섹션 목록 + 탭 바로가기
(function () {
  var css = document.createElement('style');
  css.textContent =
    '#toc-btn{position:fixed;left:0;top:42%;z-index:9990;background:#0F0F70;color:#fff;border:0;border-radius:0 12px 12px 0;padding:12px 8px;font:700 13px/1.25 inherit;writing-mode:vertical-rl;letter-spacing:.12em;cursor:pointer;box-shadow:0 6px 16px rgba(15,15,112,.25)}' +
    '#toc-btn:hover{padding-left:12px}' +
    '#toc-panel{position:fixed;left:0;top:0;bottom:0;width:300px;max-width:84vw;z-index:9992;background:#fff;box-shadow:6px 0 24px rgba(0,0,0,.18);transform:translateX(-105%);transition:transform .22s ease;display:flex;flex-direction:column}' +
    '#toc-panel.open{transform:none}' +
    '#toc-dim{position:fixed;inset:0;z-index:9991;background:rgba(0,0,0,.25);display:none}#toc-dim.open{display:block}' +
    '#toc-panel .toc-hd{background:#0F0F70;color:#fff;padding:14px 16px;font-weight:800;display:flex;justify-content:space-between;align-items:center}' +
    '#toc-panel .toc-hd button{background:none;border:0;color:#fff;font-size:20px;cursor:pointer}' +
    '#toc-panel .toc-bd{overflow:auto;padding:10px 0 20px;flex:1}' +
    '#toc-panel .toc-cap{font-size:12px;color:#7a7e99;font-weight:700;padding:10px 16px 4px}' +
    '#toc-panel a{display:block;padding:8px 16px;color:#1f2340;text-decoration:none;font-size:14px;line-height:1.45;border-left:3px solid transparent}' +
    '#toc-panel a:hover{background:#f4f5fb;border-left-color:#0F0F70}' +
    '#toc-panel a .n{display:inline-block;min-width:22px;font-weight:800;color:#0F0F70}' +
    '#toc-panel a.tab-a{font-size:13px;color:#4a4f6a;padding:6px 16px}#toc-panel a.tab-a.cur{color:#0F0F70;font-weight:800;background:#eef0fa}' +
    '@media print{#toc-btn,#toc-panel,#toc-dim{display:none}}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'toc-btn'; btn.type = 'button'; btn.textContent = '📑 목차'; btn.hidden = true;
  var dim = document.createElement('div'); dim.id = 'toc-dim';
  var panel = document.createElement('nav'); panel.id = 'toc-panel'; panel.setAttribute('aria-label', '목차');
  panel.innerHTML = '<div class="toc-hd">📑 목차<button type="button" aria-label="닫기">×</button></div><div class="toc-bd"></div>';
  document.body.appendChild(btn); document.body.appendChild(dim); document.body.appendChild(panel);
  var bd = panel.querySelector('.toc-bd');

  function close() { panel.classList.remove('open'); dim.classList.remove('open'); }
  function visible(el) { return !!(el && el.getClientRects().length); }

  function build() {
    bd.innerHTML = '';
    var pane = document.querySelector('.pane:not([hidden])');
    var cap = document.createElement('div'); cap.className = 'toc-cap'; cap.textContent = '이 탭의 순서'; bd.appendChild(cap);
    var n = 0;
    if (pane) pane.querySelectorAll('.section').forEach(function (sec) {
      if (!visible(sec) || sec.closest('details.more-box')) return;
      var h = sec.querySelector('.section-header h2'); if (!h) return;
      var badge = sec.querySelector('.section-header .step-badge');
      var a = document.createElement('a'); a.href = '#';
      a.innerHTML = '<span class="n"></span>';
      a.firstChild.textContent = badge ? badge.textContent.trim() : '·';
      a.appendChild(document.createTextNode(' ' + h.textContent.trim()));
      a.onclick = function (e) {
        e.preventDefault(); close();
        var hd = sec.querySelector('.section-header'), body = sec.querySelector('.section-body');
        if (hd && !hd.classList.contains('open')) { hd.classList.add('open'); if (body) body.classList.add('open'); }
        var y = sec.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top: y, behavior: 'smooth' });
      };
      bd.appendChild(a); n++;
    });
    if (!n) { var e = document.createElement('div'); e.className = 'toc-cap'; e.style.fontWeight = '400'; e.textContent = '이 탭에는 섹션 목록이 없어요.'; bd.appendChild(e); }
    var cap2 = document.createElement('div'); cap2.className = 'toc-cap'; cap2.style.marginTop = '10px'; cap2.textContent = '다른 탭으로'; bd.appendChild(cap2);
    var teacher = document.body.classList.contains('teacher');
    document.querySelectorAll('#tabbar .tab').forEach(function (t) {
      if (!visible(t)) return;
      if (t.classList.contains('locked') && !teacher) return;
      var a = document.createElement('a'); a.href = '#'; a.className = 'tab-a' + (t.classList.contains('active') ? ' cur' : '');
      var label = (t.firstChild && t.firstChild.nodeType === 3 ? t.firstChild.nodeValue : t.textContent).trim();
      a.textContent = label;
      a.onclick = function (e) { e.preventDefault(); close(); t.click(); };
      bd.appendChild(a);
    });
  }

  btn.onclick = function () { build(); panel.classList.add('open'); dim.classList.add('open'); };
  dim.onclick = close; panel.querySelector('.toc-hd button').onclick = close;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

  // 잠금 화면에서는 숨기고, 본문이 열리면 보이기
  setInterval(function () {
    var app = document.getElementById('app');
    btn.hidden = !(app && !app.hidden && document.getElementById('tabbar'));
  }, 700);
})();
