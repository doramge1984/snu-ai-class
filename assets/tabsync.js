// 탭 실시간 열기/닫기 (Firebase Firestore)
// 연수생: tabs/state 문서를 구독해서 열린 탭의 잠금을 풉니다.
// 강사: 강사 모드에서 오른쪽 아래 패널로 구글 로그인 후 탭을 열고 닫습니다. (보안 규칙상 지정한 계정만 쓰기 가능)
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, doc, onSnapshot, setDoc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const app = initializeApp({
  apiKey: 'AIzaSyA7prBrR2KkLuTEWqPD86BYdIUBNLxteEg',
  authDomain: 'snu-ai-class.firebaseapp.com',
  projectId: 'snu-ai-class',
  storageBucket: 'snu-ai-class.firebasestorage.app',
  messagingSenderId: '373299664085',
  appId: '1:373299664085:web:62036b0f66c50e76a8be5c'
});
const db = getFirestore(app);
const auth = getAuth(app);
const ref = doc(db, 'tabs', 'state');
const TABS = [['ear', 'AI 받아쓰기 대결'], ['ppt', '논문→강의 PPT'], ['gsl', '구글 슬라이드 → Vids'], ['mon', '논평요약'], ['chulje', '출제'], ['thu', '중간고사 채점'], ['final', 'vs 노트북 채점실']];
let state = {};
let user = null;

function tabEl(k) { return document.querySelector('#tabbar .tab[data-pane="' + k + '"]'); }

function apply() {
  TABS.forEach(([k]) => {
    const t = tabEl(k); if (!t) return;
    const first = t.firstChild; // 라벨 텍스트 노드 ("🔒 논평요약")
    if (state[k]) {
      t.classList.remove('locked'); t.removeAttribute('aria-disabled');
      if (first && first.nodeType === 3) first.nodeValue = first.nodeValue.replace('🔒', '🔓');
    } else {
      t.classList.add('locked'); t.setAttribute('aria-disabled', 'true');
      if (first && first.nodeType === 3) first.nodeValue = first.nodeValue.replace('🔓', '🔒');
      if (t.classList.contains('active') && !document.body.classList.contains('teacher')) {
        const h = tabEl('home'); if (h) h.click();
      }
    }
  });
  paint();
}

/* ---------- 강사 패널 ---------- */
const css = document.createElement('style');
css.textContent = `
#ts-panel{position:fixed;right:16px;bottom:64px;z-index:9999;background:#fff;border:1px solid #dadce0;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.15);padding:12px 14px;width:250px;font-size:13px;display:none}
body.teacher #ts-panel{display:block}
#ts-panel.min .ts-body{display:none}
#ts-panel h4{margin:0;font-size:13px;color:#0F0F70;display:flex;justify-content:space-between;align-items:center;cursor:pointer}
#ts-panel .ts-row{display:flex;justify-content:space-between;align-items:center;margin:7px 0}
#ts-panel button{font:inherit;border:0;border-radius:999px;padding:4px 12px;cursor:pointer;font-weight:700}
#ts-panel .on{background:#e6f4ea;color:#137333}#ts-panel .off{background:#f1f3f4;color:#5f6368}
#ts-panel .ts-login{background:#1a73e8;color:#fff;width:100%;margin-top:6px}
#ts-panel .ts-note{color:#5f6368;font-size:11.5px;margin-top:6px;line-height:1.5}
`;
document.head.appendChild(css);
const panel = document.createElement('div');
panel.id = 'ts-panel'; panel.className = 'min';
panel.innerHTML = '<h4>🔑 탭 열기 관리 <span class="ts-tog">▲</span></h4><div class="ts-body"></div>';
document.body.appendChild(panel);
panel.querySelector('h4').addEventListener('click', () => { panel.classList.toggle('min'); panel.querySelector('.ts-tog').textContent = panel.classList.contains('min') ? '▲' : '▼'; });

function paint() {
  const body = panel.querySelector('.ts-body');
  if (!user) {
    body.innerHTML = '<div class="ts-note">탭을 열고 닫으려면 강사 구글 계정으로 한 번 로그인하세요.</div><button class="ts-login">구글로 로그인</button>';
    body.querySelector('.ts-login').onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert('로그인 실패: ' + e.code));
    return;
  }
  body.innerHTML = TABS.map(([k, n]) => '<div class="ts-row"><span>' + n + '</span><button data-k="' + k + '" class="' + (state[k] ? 'on' : 'off') + '">' + (state[k] ? '🔓 열림' : '🔒 닫힘') + '</button></div>').join('') +
    '<div class="ts-note">누르면 연수생 화면에 바로 반영돼요. · ' + user.email + ' <a href="#" class="ts-out">로그아웃</a></div>';
  body.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    setDoc(ref, { [k]: !state[k] }, { merge: true }).catch(e => alert('바꾸지 못했어요: ' + e.code + '\n(허용된 강사 계정인지 확인하세요)'));
  });
  body.querySelector('.ts-out').onclick = (e) => { e.preventDefault(); signOut(auth); };
}

onAuthStateChanged(auth, u => { user = u; paint(); });
onSnapshot(ref, snap => { state = snap.exists() ? snap.data() : {}; apply(); }, err => console.warn('tabsync', err.code));
paint();
// 본문(탭 바)은 비밀번호를 연 뒤에 그려지므로, 탭 바가 생기면 다시 적용
let seen = false;
new MutationObserver(() => { const has = !!document.querySelector('#tabbar'); if (has && !seen) { seen = true; apply(); } else if (!has) seen = false; })
  .observe(document.body, { childList: true, subtree: true });
