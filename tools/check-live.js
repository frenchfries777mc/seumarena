// 판 실시간 알림(live.js)이 빌드 목록과 만들어진 파일에 들어 있는지 확인한다. 실행: node tools/check-live.js
// (12/10 에 build.js 를 통째로 바꾸다 live.js 가 빠져서 SeumArena 가 한동안 판 기록을 못 보낸 적이 있어서 만든 검사)
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const fails = [];
if (!/'live\.js'/.test(read('arena-src/build.js'))) fails.push("arena-src/build.js 의 파일 목록에 'live.js' 가 없어요");
if (!/FFLive\.watch\(\{ game: 'seumarena'/.test(read('arena-src/live.js'))) fails.push("arena-src/live.js 에 FFLive.watch({ game: 'seumarena' ... }) 가 없어요");
for (const f of ['seumarena.html', 'index.html']) {
  if (!/FFLive\.watch\(\{ game: 'seumarena'/.test(read(f))) fails.push(f + " 에 FFLive.watch 호출이 없어요 (node arena-src/build.js 로 다시 만들어요)");
}
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('live check ok');
