/* ===== 화성의 크리스마스 출석: 7 days in a row (14 until 2026-12-14) (user 2026-12-12, approved mockup https://claude.ai/artifact/Ji77WWwVHsDckyvYi5pSsu).
   One reward a day; a missed day keeps the count (user 2026-12-14); day 7 = 블롭 (its way to get it). Rewards TEMP. State COS.a14 = { n, last }. ===== */
const A14 = [['g', 300], ['cr', 20], ['box', 0], ['g', 500], ['cr', 40], ['ebox', 0], ['hero', 'blob']];      // 2026-12-14 (user): 7 days, day 7 = 블롭 (was 14)      // TEMP amounts
const a14Day = (d = new Date()) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
function a14St() {
  if (!COS.a14 || typeof COS.a14 !== 'object') COS.a14 = { n: 0, last: '' };
  const s = COS.a14, y = new Date(); y.setDate(y.getDate() - 1);
  if (s.n >= A14.length && !(typeof heroHas === 'function' && heroHas('blob')) && typeof heroGive === 'function') { heroGive('blob'); s.n = A14.length; saveCos(); }      // already past day 7 in the old 14-day run: 블롭 now, finished
  if (s.n > A14.length) s.n = A14.length;
  // a missed day keeps the count: the next visit gives the next day's reward (user 2026-12-14 "유지되게 해줘"; it used to start again from day 1)
  return s;
}
const a14Open = () => { const s = a14St(); return s.n < A14.length && s.last !== a14Day(); };
function a14Take() {
  if (!a14Open()) return null; const s = a14St(), r = A14[s.n]; let got;
  if (r[0] === 'hero') { if (typeof heroGive === 'function') heroGive(r[1]); got = { kind: 'hero', hero: r[1] }; }
  else got = giveReward(r[0], r[1]);
  s.n++; s.last = a14Day(); saveCos(); if (typeof goldUi === 'function') goldUi(); return got;
}
function a14Draw() {
  let w = document.getElementById('a14Win');
  if (!w) {
    w = document.createElement('div'); w.id = 'a14Win'; w.hidden = true;
    w.innerHTML = '<div class="a14S"><div class="a14Sky"></div><div class="a14Pl"></div><div class="a14Sn"></div><header><button class="a14X" type="button" aria-label="닫기">✕</button><h1>화성의 크리스마스 출석</h1><div class="a14P"></div></header><div class="a14G"></div><button class="a14Go" type="button"></button></div>';
    document.body.append(w);
    w.addEventListener('click', e => { if (e.target.closest('.a14X') || e.target === w) { if (!w.closest('#tkScreen')) w.hidden = true; return; } if (e.target.closest('.a14Go') && a14Open()) { const g = a14Take(); a14Draw(); if (g && typeof rewardFx === 'function') rewardFx(g); } });
    w.addEventListener('keydown', e => { if (w.closest('#tkScreen')) return; e.stopPropagation(); if (e.key === 'Escape') w.hidden = true; }, true);
  }
  const s = a14St(), open = a14Open(), G = w.querySelector('.a14G'); G.textContent = '';
  w.querySelector('.a14P').textContent = s.n + ' / ' + A14.length;
  A14.forEach((r, i) => {
    const d = document.createElement('div'), st = i < s.n ? 'got' : open && i === s.n ? 'now' : 'lock'; d.className = 'a14D ' + st + (i === A14.length - 1 ? ' big' : '');
    const em = document.createElement('em'); em.textContent = (i + 1) + '일'; d.append(em);
    if (r[0] === 'hero') { const c = document.createElement('canvas'); c.width = c.height = 240; c.className = 'a14H'; try { const g = c.getContext('2d'), o = ctx; ctx = g; g.translate(120, 168); g.scale(2.1, 2.1); try { drawStick(g, r[1], TEAM[0], 0, 0, 0, 0, null); } finally { ctx = o; } } catch (e) { quietErr(e); } d.append(c); }
    else { const ic = rewardIcon(r[0]); ic.classList.add('a14I'); d.append(ic); if (r[1]) { const b = document.createElement('b'); b.textContent = r[1].toLocaleString('en-US'); d.append(b); } }
    if (st === 'got') { const k = document.createElement('s'); k.textContent = '✓'; d.append(k); }
    G.append(d);
  });
  const go = w.querySelector('.a14Go'); go.disabled = !open; go.textContent = open ? '보상 받기' : s.n >= A14.length ? '완료' : '내일 다시'; go.classList.toggle('dim', !open);
  return w;
}
window.a14Open = () => { const w = a14Draw(); w.hidden = false; };
window.a14Dot = () => { try { return a14Open(); } catch (e) { return false; } };
/* 블롭: how to get it is now this event */
{ const cl = chefLockUi; chefLockUi = function (id) {
    if (id !== 'blob') return cl.apply(this, arguments);
    const btn = document.getElementById('weaponLockBtn'), d = document.getElementById('weaponDetail'); if (!btn || !d) return;
    btn.disabled = true; btn.textContent = '🔒 잠김'; const box = document.createElement('div'); box.className = 'hLockBox'; box.textContent = '화성의 크리스마스 출석을 7일 하면 얻을 수 있어요.'; d.prepend(box);
  }; }
{ const st = document.createElement('style'); st.textContent = `
#a14Win{position:fixed;inset:0;z-index:60;background:#000c;display:grid;place-items:center;padding:12px}
.a14S{position:relative;overflow:hidden;width:min(1180px,100%);max-height:100%;aspect-ratio:16/9;border-radius:14px;background:linear-gradient(#2a0f12,#6b2018 55%,#b4452a);padding:2.6% 3.6%;display:flex;flex-direction:column;color:#fff}
.a14Sky{position:absolute;inset:0;background:radial-gradient(circle at 15% 20%,#fff 0 1.5px,transparent 2px),radial-gradient(circle at 72% 12%,#fff 0 1.2px,transparent 2px),radial-gradient(circle at 40% 8%,#fff 0 1px,transparent 2px);opacity:.7}
.a14Pl{position:absolute;right:-8%;bottom:-38%;width:60%;aspect-ratio:1;border-radius:50%;background:#d9643a;box-shadow:inset -40px -30px 0 #b44a26}
.a14Sn{position:absolute;inset:0;background-image:radial-gradient(circle,#fff 0 2px,transparent 3px);background-size:70px 90px;opacity:.35}
.a14S header{position:relative;display:flex;align-items:center;gap:14px}.a14S h1{font-size:clamp(16px,3vw,36px);font-weight:900;margin:0}
.a14X{background:#0006;border:0;color:#fff;border-radius:10px;width:40px;height:40px;font-size:18px;cursor:pointer}
.a14P{background:#00000055;border-radius:99px;padding:5px 14px;font-weight:800}
.a14G{position:relative;flex:1;min-height:0;display:grid;grid-template-columns:repeat(7,1fr);grid-template-rows:1fr;gap:1.2%;margin:1.6% 0}
.a14D{position:relative;border-radius:12px;background:#1d2130;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4%;padding:4%;min-height:0}
.a14D em{position:absolute;top:6%;left:8%;font-style:normal;font-weight:800;font-size:clamp(10px,1.3vw,16px);color:#aab}
.a14D .a14I{font-size:clamp(22px,4.2vw,52px)}.a14D b{font-size:clamp(11px,1.6vw,21px)}
.a14D.got{background:#2d3a2a}.a14D.got>.a14I,.a14D.got>b,.a14D.got>canvas{opacity:.45}
.a14D s{position:absolute;inset:0;display:grid;place-items:center;text-decoration:none;font-size:clamp(24px,5vw,60px);font-weight:900;color:#7ef07a}
.a14D.now{background:#ffcf3a;color:#2a1a00;box-shadow:0 0 0 4px #fff}.a14D.now em{color:#6b4a00}
.a14D.big{background:linear-gradient(#3b8f3a,#1f5a24);box-shadow:0 0 0 4px #b8f59a}.a14D.big.now{background:linear-gradient(#ffe066,#f0a020)}
.a14H{width:100%;height:100%;object-fit:contain}
.a14Go{position:relative;align-self:center;border:0;border-radius:12px;background:#ffcf3a;color:#2a1a00;font-weight:900;font-size:clamp(14px,2vw,24px);padding:.8% 7%;cursor:pointer}
.a14Go.dim{background:#3a3e4c;color:#aab;cursor:default}`; document.head.append(st); }
