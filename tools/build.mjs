// 웹교안 암호화 빌드 스크립트
// 평문 원본(content.html, files/)은 저장소 밖에 두고, 이 스크립트로 암호화한 결과만 저장소에 올립니다.
//
// 사용법:
//   SITE_PASSWORD=... TEACHER_PASSWORD=... node tools/build.mjs <평문원본폴더> <저장소폴더>
//
// - content.html 안의 <!--T--> ... <!--/T--> 구간은 강사 암호로 한 번 더 암호화되어 teacher.enc 에 들어갑니다.
// - 나머지 본문은 사이트 비밀번호로 암호화되어 content.enc 에 들어갑니다.
// - 원본폴더/files/ 의 파일은 각각 files/<해시>.enc 로 암호화됩니다(사이트 비밀번호 키). 본문 링크는 files/<원래이름>.enc 로 쓰면 빌드 때 바뀝니다.
// 암호: AES-256-GCM, 키 유도: PBKDF2-SHA256 (반복 횟수 ITER)

import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { webcrypto as crypto, createHash } from 'node:crypto';

const ITER = 600000;
const [, , SRC, OUT] = process.argv;
const SITE_PW = process.env.SITE_PASSWORD;
const TEACHER_PW = process.env.TEACHER_PASSWORD;
if (!SRC || !OUT || !SITE_PW || !TEACHER_PW) {
  console.error('usage: SITE_PASSWORD=.. TEACHER_PASSWORD=.. node tools/build.mjs <src> <out>');
  process.exit(1);
}

const enc = new TextEncoder();
const b64 = (u8) => Buffer.from(u8).toString('base64');

async function deriveKey(password, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
}
async function seal(key, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes));
  return { iv, ct };
}

let html = readFileSync(join(SRC, 'content.html'), 'utf8');
const fragments = [];
html = html.replace(/<!--T-->([\s\S]*?)<!--\/T-->/g, (_, frag) => {
  fragments.push(frag);
  return `<div class="teacher-slot" data-slot="${fragments.length - 1}"></div>`;
});
if (html.includes('<!--T-->')) throw new Error('unbalanced teacher markers');

// 저장소에는 파일 이름도 드러나지 않게, 짧은 해시 이름으로 저장하고 본문 링크를 바꿉니다.
const srcFiles = join(SRC, 'files');
const names = existsSync(srcFiles) ? readdirSync(srcFiles) : [];
const hashed = (name) => createHash('sha256').update(name).digest('hex').slice(0, 16) + '.enc';
for (const name of names) html = html.split(`files/${name}.enc`).join(`files/${hashed(name)}`);
for (let i = 0; i < fragments.length; i++) for (const name of names) fragments[i] = fragments[i].split(`files/${name}.enc`).join(`files/${hashed(name)}`);

// 이전 빌드의 salt를 재사용해, 이미 비밀번호를 기억한 기기의 키가 다시 빌드해도 계속 맞도록 합니다.
const prevSalt = (f) => { try { return new Uint8Array(Buffer.from(JSON.parse(readFileSync(join(OUT, f), 'utf8')).salt, 'base64')); } catch (e) { return null; } };
const siteSalt = prevSalt('content.enc') || crypto.getRandomValues(new Uint8Array(16));
const siteKey = await deriveKey(SITE_PW, siteSalt);
const c = await seal(siteKey, enc.encode(html));
writeFileSync(join(OUT, 'content.enc'), JSON.stringify({ v: 1, iter: ITER, salt: b64(siteSalt), iv: b64(c.iv), ct: b64(c.ct) }));

const tSalt = prevSalt('teacher.enc') || crypto.getRandomValues(new Uint8Array(16));
const tKey = await deriveKey(TEACHER_PW, tSalt);
const t = await seal(tKey, enc.encode(JSON.stringify(fragments)));
writeFileSync(join(OUT, 'teacher.enc'), JSON.stringify({ v: 1, iter: ITER, salt: b64(tSalt), iv: b64(t.iv), ct: b64(t.ct) }));

const outFiles = join(OUT, 'files');
// tools/keep-files.txt 에 적힌 파일은 다시 빌드해도 지우지 않고 그대로 둡니다(다른 작업 대화가 쓰는 파일).
const keepList = existsSync(join(OUT, 'tools', 'keep-files.txt')) ? readFileSync(join(OUT, 'tools', 'keep-files.txt'), 'utf8').split(/\r?\n/).map((x) => x.trim()).filter(Boolean) : [];
const kept = keepList.filter((f) => existsSync(join(outFiles, f))).map((f) => [f, readFileSync(join(outFiles, f))]);
if (existsSync(outFiles)) rmSync(outFiles, { recursive: true });
mkdirSync(outFiles, { recursive: true });
for (const [f, buf] of kept) writeFileSync(join(outFiles, f), buf);
for (const name of names) {
  const f = await seal(siteKey, readFileSync(join(srcFiles, name)));
  const out = new Uint8Array(12 + f.ct.length);
  out.set(f.iv, 0); out.set(f.ct, 12);
  writeFileSync(join(outFiles, hashed(name)), out);
}
console.log(`content.enc (${html.length} chars), teacher.enc (${fragments.length} fragments), files: ${names.length}`);
