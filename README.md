# 교수 AI 실습 워크북 (웹교안)

연수 참여자 전용 웹교안입니다. 본문과 자료 파일은 **암호화된 상태로만** 저장소에 들어 있고, 브라우저에서 비밀번호를 입력해야 열립니다. (비밀번호는 이 저장소에 적지 않습니다.)

## 구성
- `index.html` — 비밀번호 입력 화면. 맞으면 본문을 풀어서 보여 줍니다.
- `content.enc` — 본문(1회차 · 2회차 자리 · 🎁 선물). AES-256-GCM, 키는 PBKDF2-SHA256(600,000회)로 비밀번호에서 만듭니다.
- `teacher.enc` — 강사 메모. 강사 암호로 한 번 더 따로 암호화되어 있습니다.
- `files/*.enc` — 실습 자료(zip·pdf). 같은 키로 암호화, 누르면 브라우저 안에서 풀어 내려받습니다. 파일 이름도 해시로 바꿔 두었습니다.
- `assets/style.css`, `assets/app.js` — 디자인과 잠금 해제·화면 동작(본문 없음)
- `fonts/` — Pretendard (SIL Open Font License 1.1)
- `tools/build.mjs` — 평문 원본을 암호화해 위 파일들을 만드는 스크립트

## 내용 고치는 법
평문 원본(`content.html`, `files/`)은 저장소 밖에 둡니다. 고친 뒤:

```
SITE_PASSWORD=... TEACHER_PASSWORD=... node tools/build.mjs <평문원본폴더> .
```

## 보호 범위
- 저장소를 열어도 본문·자료는 암호문만 보입니다.
- 다만 비밀번호가 짧으면, 암호화 파일을 내려받은 사람이 컴퓨터로 가능한 비밀번호를 하나씩 대입해 풀 수 있습니다. 민감한 개인정보는 넣지 마세요.

## 배포
Settings → Pages → Build and deployment: Deploy from a branch → `main` / `(root)`.
