/* Old versions (versions/v<ver>/index.html) give no mastery points, karma, crystals, guild coins or event currency (칠면조 다리, 별 조각), and show a small
   band at the bottom: "이전 버전 v<ver> · 재화를 얻을 수 없어요" (user 2026-12-11, mockup approved). Gold and XP still come as before.
   version-snapshot.js calls this for every new snapshot; to redo the existing ones:  node tools/version-lock.js   (safe to run again). */
const fs = require('fs'), path = require('path');
const MARK = '<!--seum-old-lock-->';
const CUTS = [      // [the line that gives the currency, what it becomes]
  ['COS.cr = (COS.cr | 0) + WIN_CR;', 'COS.cr = COS.cr | 0;'],
  ['COS.cr = (COS.cr | 0) + n;', 'COS.cr = COS.cr | 0;'],
  ['COS.karma += n;', 'COS.karma += 0;'],
  ['COS.karma += pay.karma;', 'COS.karma += 0;'],
  ['COS.mp[h] = mpOf(h) + Math.max(0, Math.round(n));', 'COS.mp[h] = mpOf(h);'],
  ['COS.tl = (COS.tl | 0) + (player.tk | 0);', 'COS.tl = COS.tl | 0;'],
  ['COS.tl = (COS.tl | 0) + n;', 'COS.tl = COS.tl | 0;'],
  ['COS.gc = Math.min(gcCap(), before + n);', 'COS.gc = before;'],
  ['COS.sp = (COS.sp | 0) + n;', 'COS.sp = COS.sp | 0;'],
  ['COS.sp = (COS.sp | 0) + player.spG;', 'COS.sp = COS.sp | 0;'],
];
function lockOld(html, ver) {
  if (html.includes(MARK)) return { html, cut: 0 };
  let cut = 0;
  for (const [a, b] of CUTS) { const n = html.split(a).length - 1; if (n) { html = html.split(a).join(b); cut += n; } }
  if (!/COS\.cr = COS\.cr \| 0;/.test(html) || !/COS\.karma \+= 0;/.test(html)) throw new Error('v' + ver + ': the currency lines were not found, check CUTS against this build');
  const band = MARK + `<script>addEventListener('DOMContentLoaded',function(){var d=document.createElement('div');d.textContent='이전 버전 v${ver} · 재화를 얻을 수 없어요';d.setAttribute('translate','no');
d.style.cssText="position:fixed;left:50%;bottom:max(10px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:90;background:#3a2710;color:#ffd34d;font:700 "+(innerWidth<900?12:15)+"px 'IBM Plex Sans KR',sans-serif;padding:"+(innerWidth<900?'5px 14px':'7px 18px')+";border-radius:999px;pointer-events:none;white-space:nowrap";document.body.append(d);});</script>`;
  html = html.replace('<!doctype html><meta charset="utf-8">', m => m + band);
  if (!html.includes(MARK)) throw new Error('v' + ver + ': no place for the band');
  return { html, cut };
}
module.exports = { lockOld };
if (require.main === module) {
  const dir = path.join(__dirname, '..', 'versions');
  for (const d of fs.readdirSync(dir)) { const f = path.join(dir, d, 'index.html'); if (!fs.existsSync(f)) continue;
    const r = lockOld(fs.readFileSync(f, 'utf8'), d.replace(/^v/, '')); fs.writeFileSync(f, r.html); console.log(d, r.cut ? r.cut + ' lines cut' : 'already locked'); }
}
