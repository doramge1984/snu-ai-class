/* 교수 AI 실습 워크북 · 잠금 해제와 화면 동작
   본문(content.enc)·강사 메모(teacher.enc)·자료 파일(files/*.enc)은 AES-GCM으로 암호화되어 있고,
   비밀번호에서 PBKDF2-SHA256으로 만든 키로 브라우저 안에서만 풉니다. 이 파일에는 본문이 없습니다. */
(function () {
  'use strict';
  var KEY_STORE = 'snu_site_key', TKEY_STORE = 'snu_teacher_key', STEP_STORE = 'snu_mon_steps';
  var subtle = window.crypto && window.crypto.subtle;
  var siteKey = null, teacherFrags = null, contentMeta = null;

  function b64ToBytes(s) { var bin = atob(s), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  function bytesToB64(u) { var s = ''; u = new Uint8Array(u); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function store(kind, k, v) { try { var s = kind === 'local' ? localStorage : sessionStorage; if (v === null) s.removeItem(k); else s.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k) || sessionStorage.getItem(k); } catch (e) { return null; } }
  function forget(k) { store('local', k, null); store('session', k, null); }

  function derive(password, meta) {
    return subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return subtle.deriveKey({ name: 'PBKDF2', salt: b64ToBytes(meta.salt), iterations: meta.iter, hash: 'SHA-256' },
        base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
    });
  }
  function importRaw(b64) { return subtle.importKey('raw', b64ToBytes(b64), { name: 'AES-GCM' }, true, ['decrypt']); }
  function exportRaw(key) { return subtle.exportKey('raw', key).then(bytesToB64); }
  function open(key, iv, ct) { return subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, ct); }
  function getJSON(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('fetch ' + url); return r.json(); }); }

  /* ---------- 잠금 해제 ---------- */
  var gateForm = document.getElementById('gate-form'), msg = document.getElementById('gate-msg'), btn = document.getElementById('gate-btn');

  function unlockWith(key) {
    return open(key, b64ToBytes(contentMeta.iv), b64ToBytes(contentMeta.ct)).then(function (buf) {
      siteKey = key;
      var app = document.getElementById('app');
      app.innerHTML = new TextDecoder().decode(buf);
      document.getElementById('gate').hidden = true;
      app.hidden = false;
      initApp();
    });
  }

  function start() {
    if (!subtle) { msg.textContent = '이 브라우저에서는 열 수 없어요. 크롬·엣지·사파리 최신 버전으로 열어 주세요.'; btn.disabled = true; return; }
    msg.textContent = '자료를 받는 중이에요… (처음엔 1분쯤 걸릴 수 있어요)';
    var metaP = getJSON('content.enc').then(function (meta) { contentMeta = meta; if (msg.textContent.indexOf('받는 중') >= 0) msg.textContent = ''; return meta; });
    metaP.then(function (meta) {
      var saved = load(KEY_STORE);
      if (saved) return importRaw(saved).then(unlockWith).catch(function () { forget(KEY_STORE); });
    }).catch(function () { msg.textContent = '자료를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.'; });

    gateForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var pw = document.getElementById('pw').value.trim();
      if (!pw) return;
      btn.disabled = true; btn.textContent = '여는 중…';
      msg.textContent = contentMeta ? '' : '자료를 받는 중이에요… 잠시만 기다려 주세요';
      metaP.then(function () { msg.textContent = ''; return derive(pw, contentMeta); }).then(function (key) {
        return unlockWith(key).then(function () {
          var remember = document.getElementById('remember').checked;
          return exportRaw(key).then(function (raw) { store(remember ? 'local' : 'session', KEY_STORE, raw); });
        });
      }).catch(function () {
        msg.textContent = '비밀번호가 맞지 않아요.';
        btn.disabled = false; btn.textContent = '열기';
        document.getElementById('pw').select();
      });
    });
  }

  /* ---------- 화면 동작 (본문 안 onclick에서 부름) ---------- */
  window.toggleSection = function (h) { h.classList.toggle('open'); h.nextElementSibling.classList.toggle('open'); };
  function doCopy(text, b) {
    var done = function () { var o = b.textContent; b.textContent = '✅ 복사됨!'; b.classList.add('copied'); setTimeout(function () { b.textContent = o; b.classList.remove('copied'); }, 1800); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text, done); });
    else fallback(text, done);
  }
  function fallback(t, done) { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); done(); }
  window.copyPrompt = function (btn) {
    var text = '';
    btn.parentElement.childNodes.forEach(function (n) {
      if (n.nodeType === 3) text += n.textContent;
      else if (n.classList && (n.classList.contains('prompt-label') || n.classList.contains('copy-btn'))) return;
      else text += n.textContent || '';
    });
    doCopy(text.trim(), btn);
  };

  var noteTimer = null;
  function showPane(name, noScroll) {
    document.querySelectorAll('.pane').forEach(function (p) { p.hidden = p.dataset.pane !== name; });
    document.querySelectorAll('#tabbar .tab').forEach(function (t) { t.classList.toggle('active', t.dataset.pane === name); });
    if (!noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function lockedNote() {
    var n = document.getElementById('locked-note'); n.hidden = false;
    clearTimeout(noteTimer); noteTimer = setTimeout(function () { n.hidden = true; }, 2200);
  }
  function openSectionOf(el) {
    var sec = el.closest('.section');
    if (sec) { var h = sec.querySelector('.section-header'), b = sec.querySelector('.section-body'); if (h && !h.classList.contains('open')) { h.classList.add('open'); if (b) b.classList.add('open'); } }
  }
  function goTo(id) {
    var t = document.getElementById(id); if (!t) return false;
    var pane = t.closest('.pane'); if (pane && pane.hidden) showPane(pane.dataset.pane, true);
    openSectionOf(t);
    setTimeout(function () { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
    return true;
  }

  function buildOverview() {
    var grid = document.getElementById('ovgrid'); if (!grid) return;
    grid.innerHTML = '';
    document.querySelectorAll('#pane-mon .mon-step').forEach(function (s) {
      var h2 = s.querySelector('.section-header h2'), badge = s.querySelector('.step-badge'), chip = s.querySelector('.time-chip');
      var a = document.createElement('a'); a.className = 'ov'; a.href = '#' + s.id; a.dataset.step = s.id;
      var n = document.createElement('span'); n.className = 'n'; n.textContent = badge ? badge.textContent : '';
      var t = document.createElement('h4'); t.textContent = h2 ? h2.textContent.replace(/ ✓$/, '') : '';
      var p = document.createElement('p'); p.textContent = chip ? chip.textContent : '';
      a.appendChild(n); a.appendChild(t); a.appendChild(p); grid.appendChild(a);
    });
  }

  var monSteps = {};
  function paintMon() {
    var boxes = document.querySelectorAll('.mon-check input'), n = 0;
    boxes.forEach(function (b) {
      var d = !!monSteps[b.dataset.step]; b.checked = d; if (d) n++;
      var s = b.closest('.mon-step'); if (s) { s.classList.toggle('done', d); var ov = document.querySelector('.ov[data-step="' + s.id + '"]'); if (ov) ov.classList.toggle('done', d); }
    });
    var f = document.getElementById('mon-prog-fill'), t = document.getElementById('mon-prog-text');
    if (f) f.style.width = (boxes.length ? n / boxes.length * 100 : 0) + '%';
    if (t) t.textContent = n + ' / ' + boxes.length + ' 완료';
  }

  /* ---------- 암호화된 자료 받기 ---------- */
  var MIME = { pdf: 'application/pdf', zip: 'application/zip', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };

  /* ---------- 큰 그림 · 영상 · 음성은 화면에 가까워질 때만 받아서 풀기 ---------- */
  var mediaCache = {}, mDone = new WeakSet(), mSeen = new WeakSet();
  function loadMedia(el) {
    if (mDone.has(el)) return; mDone.add(el);
    var url = el.dataset.media;
    var p = mediaCache[url] || (mediaCache[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error('fetch'); return r.arrayBuffer(); }).then(function (buf) {
      var u = new Uint8Array(buf); return open(siteKey, u.slice(0, 12), u.slice(12));
    }).then(function (plain) { return URL.createObjectURL(new Blob([plain], { type: el.dataset.mime || '' })); }));
    p.then(function (href) {
      el.src = href;
      if (el.tagName === 'SOURCE' && el.parentElement && el.parentElement.load) el.parentElement.load();
    }).catch(function () { mDone.delete(el); delete mediaCache[url]; });
  }
  function loadNear(el) {
    loadMedia(el);
    var g = el.closest && el.closest('.bz-track, .bz-car');
    if (g) g.querySelectorAll('[data-media]').forEach(loadMedia);
  }
  var mio = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { mio.unobserve(e.target); var t = e.target; if (t.dataset && t.dataset.media) loadNear(t); if (t.__msrc) loadMedia(t.__msrc); } });
  }, { rootMargin: '900px 1600px' }) : null;
  function scanMedia(root) {
    (root || document).querySelectorAll('[data-media]').forEach(function (el) {
      if (mSeen.has(el)) return; mSeen.add(el);
      var t = el.tagName === 'SOURCE' ? el.parentElement : el;
      if (mio) mio.observe(t === el ? el : t); else loadMedia(el);
      if (t !== el) t.__msrc = el;
    });
  }
  document.addEventListener('play', function (e) { var v = e.target; if (v.querySelectorAll) v.querySelectorAll('source[data-media]').forEach(loadMedia); if (v.dataset && v.dataset.media) loadMedia(v); }, true);
  new MutationObserver(function () { if (siteKey) scanMedia(); }).observe(document.documentElement, { childList: true, subtree: true });

  function fetchFile(a) {
    var url = a.dataset.enc, name = a.dataset.name, ext = name.split('.').pop().toLowerCase();
    var view = a.dataset.view === '1', win = null;
    if (view) { try { win = window.open('', '_blank'); if (win) win.document.write('<p style="font-family:sans-serif;padding:20px">자료를 여는 중…</p>'); } catch (e) { win = null; } }
    a.classList.add('busy');
    return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('fetch'); return r.arrayBuffer(); }).then(function (buf) {
      var u = new Uint8Array(buf);
      return open(siteKey, u.slice(0, 12), u.slice(12));
    }).then(function (plain) {
      var blob = new Blob([plain], { type: MIME[ext] || 'application/octet-stream' });
      var href = URL.createObjectURL(blob);
      if (win) { try { win.location.replace(href); } catch (e) { win.close(); var d0 = document.createElement('a'); d0.href = href; d0.download = name; document.body.appendChild(d0); d0.click(); d0.remove(); } }
      else { var d = document.createElement('a'); d.href = href; d.download = name; document.body.appendChild(d); d.click(); d.remove(); }
      setTimeout(function () { URL.revokeObjectURL(href); }, view ? 600000 : 60000);
    }).catch(function () {
      if (win) win.close();
      // 기억해 둔 키가 예전 것이면 풀리지 않으므로, 키를 지우고 비밀번호를 다시 받습니다.
      forget(KEY_STORE);
      alert('자료를 열지 못했어요. 비밀번호를 한 번 더 입력해 주세요.');
      location.replace(location.pathname);
    }).then(function () { a.classList.remove('busy'); });
  }

  /* ---------- 강사 모드 (강사 암호로 강사 메모를 따로 풂) ---------- */
  function fillTeacher(frags) {
    teacherFrags = frags;
    document.querySelectorAll('.teacher-slot').forEach(function (s) { s.innerHTML = frags[+s.dataset.slot] || ''; });
    document.body.classList.add('teacher');
    var off = document.getElementById('teacher-off'); if (off) off.addEventListener('click', function () { setTeacher(false); });
    var link = document.getElementById('teacher-link'); if (link) { var lb = link.querySelector('.tl-label'); (lb || link).textContent = '강사 모드 끄기'; }
  }
  function setTeacher(on) {
    if (on) return;
    forget(TKEY_STORE); teacherFrags = null;
    document.querySelectorAll('.teacher-slot').forEach(function (s) { s.innerHTML = ''; });
    document.body.classList.remove('teacher');
    var link = document.getElementById('teacher-link'); if (link) { var lb = link.querySelector('.tl-label'); (lb || link).textContent = '강사 모드'; }
  }
  function teacherWithKey(meta, key) {
    return open(key, b64ToBytes(meta.iv), b64ToBytes(meta.ct)).then(function (buf) {
      fillTeacher(JSON.parse(new TextDecoder().decode(buf))); return key;
    });
  }
  function askTeacher() {
    if (teacherFrags) { setTeacher(false); return; }
    askCode(function (code) {
    getJSON('teacher.enc').then(function (meta) {
      return derive(code, meta).then(function (key) { return teacherWithKey(meta, key); });
    }).then(function (key) {
      return exportRaw(key).then(function (raw) { store('local', TKEY_STORE, raw); });
    }).then(function () { window.scrollTo({ top: 0, behavior: 'smooth' }); })
      .catch(function () { alert('암호가 맞지 않습니다.'); });
    });
  }
  // 암호 입력 창 (입력한 숫자가 ●로 가려짐)
  function askCode(done) {
    var ov = document.createElement('div');
    ov.setAttribute('style', 'position:fixed;inset:0;z-index:99999;background:rgba(15,15,40,.45);display:flex;align-items:center;justify-content:center');
    ov.innerHTML = '<form style="background:#fff;border-radius:16px;padding:24px 26px;width:300px;box-shadow:0 20px 50px rgba(0,0,0,.25);font-family:inherit">' +
      '<div style="font-weight:700;font-size:16px;margin-bottom:12px;color:#0F0F70">🔑 강사 모드 암호</div>' +
      '<input type="password" inputmode="numeric" autocomplete="off" style="width:100%;box-sizing:border-box;font-size:20px;letter-spacing:.3em;padding:10px 12px;border:1px solid #dadce0;border-radius:10px">' +
      '<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button type="button" data-x style="font:inherit;border:0;background:#f1f3f4;border-radius:999px;padding:8px 16px;cursor:pointer">취소</button>' +
      '<button type="submit" style="font:inherit;border:0;background:#0F0F70;color:#fff;font-weight:700;border-radius:999px;padding:8px 18px;cursor:pointer">확인</button></div></form>';
    document.body.appendChild(ov);
    var f = ov.querySelector('form'), inp = ov.querySelector('input');
    function close() { ov.remove(); }
    ov.querySelector('[data-x]').onclick = close;
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    ov.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    f.onsubmit = function (e) { e.preventDefault(); var v = inp.value.trim(); close(); if (v) done(v); };
    setTimeout(function () { inp.focus(); }, 30);
  }
  function restoreTeacher() {
    var saved = load(TKEY_STORE); if (!saved) return Promise.resolve(false);
    return getJSON('teacher.enc').then(function (meta) { return importRaw(saved).then(function (k) { return teacherWithKey(meta, k); }); })
      .then(function () { return true; }).catch(function () { forget(TKEY_STORE); return false; });
  }

  function initApp() {
    document.querySelectorAll('#tabbar .tab').forEach(function (t) {
      t.addEventListener('click', function () { if (t.classList.contains('locked') && !document.body.classList.contains('teacher')) { lockedNote(); return; } showPane(t.dataset.pane); });
    });
    buildOverview();
    scanMedia();
    try { monSteps = JSON.parse(localStorage.getItem(STEP_STORE) || '{}') || {}; } catch (e) { monSteps = {}; }
    paintMon();
    document.addEventListener('change', function (e) {
      var b = e.target.closest && e.target.closest('.mon-check input'); if (!b) return;
      monSteps[b.dataset.step] = b.checked; try { localStorage.setItem(STEP_STORE, JSON.stringify(monSteps)); } catch (err) {}
      paintMon();
    });
    document.addEventListener('click', function (e) {
      var enc = e.target.closest && e.target.closest('a[data-enc]');
      if (enc) { e.preventDefault(); if (!enc.classList.contains('busy')) fetchFile(enc); return; }
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('onclick')) return;
      var id = a.getAttribute('href').slice(1);
      if (a.id === 'teacher-link') { e.preventDefault(); askTeacher(); return; }
      if (a.id === 'lock-link') { e.preventDefault(); forget(KEY_STORE); forget(TKEY_STORE); location.replace(location.pathname); return; }
      if (!id) return;
      if (goTo(id)) e.preventDefault();
    });
    var mode = new URLSearchParams(location.search).get('mode');
    restoreTeacher().then(function (ok) {
      if (!ok && mode === 'teacher') askTeacher();
      var h = location.hash.slice(1); if (h) goTo(h);
    });
  }

  start();
})();
