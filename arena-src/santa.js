/* ===== 산타 할아버지 (user spec 2026-12-24; passive, skills, awaken condition picked by Claude, all numbers TEMP). TEST BUILD ONLY. ===== */
WEAPON_PERSONA_NAME.santa = '산타 할아버지';
WEAPONS.santa = { id: 'santa', name: '선물 꾸러미', kind: 'gun', dmg: 30, cd: 1.6, bulletSpeed: 620, life: 1.5, shape: 'sngift', desc: '선물 3개' };
const SN = { gD: 45, gR: 70, fuse: .6, fuseAw: .3, uD: 40, uR: 90, uGap: .8, uGapAw: .45, uT: 8, candy: .3, candyH: 60, need: 20,
  dashD: 20, chimR: 7, jingle: 4, coal: 36, coalT: 4, wrapT: 1, wrapD: 30, pops: [] };
const SN_GC = [['#e8343a', '#ffd24a'], ['#2fae5a', '#ffffff'], ['#4dd2ff', '#ff7bd9'], ['#ffc21a', '#e8343a'], ['#9a85ff', '#ffffff']];
const snMates = f => fighters.filter(e => !e.dead && !e.minion && teamOf(e) === teamOf(f));
const snDuel = () => typeof isDuelMode === 'function' && isDuelMode(curMode) ? SN.need * AW_DUEL_K / 15 : 1;      // duel: 15 hits
function snPop(f, x, y, dmg, r, big) {      // a gift bursts: random toy + confetti
  trSelfJump(f, x, y, r); const hh = circ(f, x, y, r, dmg, { kb: 90, col: '#ffd24a' }) || [];      // damage only: the big gold ring boom() draws covered walls and players, the gift's own confetti is the picture
  if (hh.length) awGain(f, 'sngift', hh.length * snDuel());
  zone({ by: f, x, y, r, t: .55, t0: .55, kind: 'snpop', fn: () => {} });      // the burst picture: a zone is sent to guests too (its radius = the blast radius)
  if (fxInView(x, y)) for (const c of ['#ff4d4d', '#ffc21a', '#4dd2ff', '#9dff6a', '#ff7bd9']) burst(x, y, c, big ? 3 : 1, 260);
  if (Math.random() < SN.candy) zone({ by: f, x: x + rnd(-14, 14), y: y + rnd(-10, 10), r: 16, t: 8, kind: 'sncandy', fn: z => { for (const a of snMates(f)) if (inZone(z, a) && a.hp < a.mhp) { heal(a, SN.candyH); z.dead = true; break; } } });
  return hh;
}
function snGift(f, x, y, fuse) {      // a gift on the ground, opens after the fuse
  const k = Math.floor(Math.random() * 5);
  zone({ by: f, x, y, r: 18, t: fuse, t0: fuse, kind: 'sngift', k, fn: z => { if (z.t <= 0 && !z.popd) { z.popd = 1; snPop(f, z.x, z.y, SN.gD, SN.gR); } } });
}
hero('santa', { p: ['사탕 선물', '터진 선물 상자에서 가끔 사탕이 떨어짐 · 아군이 주우면 체력 720 회복'],
  pre(f, o) { return Object.assign(o, { wp: true, pad: -9999, range: f.h.range * bombFrac(f), spd: Math.max(120, f.h.bspd * bombFrac(f)), full: 1, shape: 'sngift', onEnd: b => snGift(f, b.x, b.y, f.awT > 0 ? SN.fuseAw : SN.fuse) }); },
  tick(f, dt) {
    if (f.st.snU > time) { f.inv = Math.max(f.inv, .1); f.st.snD = (f.st.snD || 0) - dt; if (f.st.snD <= 0) { f.st.snD = f.awT > 0 ? SN.uGapAw : SN.uGap; const x = f.x + rnd(-20, 20), y = f.y + rnd(-10, 10); zone({ by: f, x, y, r: 18, t: .45, t0: .45, kind: 'sndrop', k: Math.floor(Math.random() * 5), fn: z => { if (z.t <= 0 && !z.popd) { z.popd = 1; snPop(f, z.x, z.y, SN.uD, SN.uR, 1); } } }); } }
    if (f.st.snSl && f.st.snSl.t > time) { const s = f.st.snSl, dx = f.x - s.x, dy = f.y - s.y; for (const a of s.on) if (!a.dead) { a.x += dx; a.y += dy; } s.x = f.x; s.y = f.y; }
  },
  ult: ['급강하 폭격', '썰매를 타고 8초 동안 하늘을 날며 지나가는 자리마다 선물 폭탄을 떨어뜨림 · 폭탄 하나당 600 피해', [0, 6 * T], f => { f.st.snU = time + SN.uT; f.st.snD = .2; buff(f, 'fly', SN.uT); buff(f, 'haste', SN.uT, 1.25); say(f, '호호호!', '#ffd24a'); }],
  skills: [
    [1, '썰매 질주', 'move', '썰매를 타고 앞으로 달려 나감 · 곁에 있던 아군도 함께 태워 가고, 부딪힌 적은 튕겨 내며 300 피해', [0, 6 * T], (f, a) => {
      const on = snMates(f).filter(e => e !== f && dist(e, f) < 70);
      f.st.snSl = { t: time + .5, x: f.x, y: f.y, on, aw: f.awT > 0 }; f.st.snSk = time + .5;
      lunge(f, a, 6 * T, .5, { onHit: e => { knock(e, f.x, f.y, 420); damage(e, SN.dashD, f); }, trail: g => { if (g.awT > 0 && (g.st.snCt = (g.st.snCt || 0) + 1) % 9 === 0) zone({ by: g, x: g.x, y: g.y, r: 16, t: 8, kind: 'sncandy', fn: z => { for (const m of snMates(g)) if (inZone(z, m) && m.hp < m.mhp) { heal(m, SN.candyH); z.dead = true; break; } } }); } });
    }],
    [2, '굴뚝 타기', 'move', '굴뚝으로 쏙 들어가 숨었다가 조준한 곳(최대 7칸)의 굴뚝으로 튀어나옴 · 들어간 굴뚝은 3초 동안 남아 아군 한 명이 같은 곳으로 따라 나올 수 있음', [0, 7 * T], (f, a) => {
      const p = aimPt(f, SN.chimR * T), x0 = f.x, y0 = f.y; f.inv = Math.max(f.inv, .55); buff(f, 'root', .5); buff(f, 'stealth', .5); f.atkLockT = time + .5; f.st.snHide = time + .5;
      zone({ by: f, x: x0, y: y0, r: 22, t: 3.5, kind: 'snchim', fn: z => { if (z.t > 3) return; for (const m of snMates(f)) if (m !== f && inZone(z, m)) { blinkTo(m, p.x + 30, p.y); z.dead = true; break; } } });
      zone({ by: f, x: p.x, y: p.y, r: 22, t: 1.2, kind: 'snchim' });
      later(.5, () => { if (f.dead) return; blinkTo(f, p.x, p.y); burst(f.x, f.y, '#3a3a44', 10, 260); if (f.awT > 0) for (let i = 0; i < 3; i++) { const g = i * 2.09 + rnd(0, .5); snGift(f, f.x + Math.cos(g) * 60, f.y + Math.sin(g) * 50, SN.fuseAw); } }, f);
    }],
    [3, '징글벨', 'buff', '방울을 4초 동안 울림 · 울릴 때마다 주변 아군의 공격 속도가 빨라지고 주변 적은 60 피해', [0, 3 * T], f => {
      f.st.snJ = time + SN.jingle;
      seq(f, 8, .5, () => { if (f.dead) return; const R = 3 * T * (f.awT > 0 ? 1.5 : 1); ring(f.x, f.y + BODY, R, '#ffd24a', .35);
        for (const m of snMates(f)) if (dist(m, f) < R) buff(m, 'rapid', .6, .75);
        circ(f, f.x, f.y, R, 4, { quiet: 1 }); });
    }],
    [4, '석탄 한 덩이', 'hit', '석탄을 던짐 · 맞은 적은 430 피해를 받고 4초 동안 체력을 회복할 수 없음', [0, 7 * T], (f, a) => {
      emit(f, a, { skill: 1, dmg: SN.coal, spd: 900, range: 7 * T, shape: 'sncoal', r: 7, onHit: e => { snCoal(e, f); if (f.awT > 0) { const n = foes(f).filter(o => o !== e && !o.dead && dist(o, e) < 3 * T).sort((p, q) => dist(p, e) - dist(q, e))[0]; if (n) snCoal(n, f); } } });
    }],
    [5, '선물 포장', 'hit', '앞의 적을 선물 상자에 1초 동안 가둠 · 갇힌 적은 아무것도 못 하고 피해도 받지 않음', [0, 6 * T], (f, a) => {
      emit(f, a, { skill: 1, dmg: 0, spd: 850, range: 6 * T, shape: 'snribbon', r: 8, onHit: e => { if (e.minion) return; buff(e, 'stun', SN.wrapT); e.inv = Math.max(e.inv, SN.wrapT); e.st.snWrap = time + SN.wrapT;
        if (f.awT > 0) later(SN.wrapT, () => { if (!e.dead) { e.inv = 0; snPop(f, e.x, e.y, SN.wrapD, SN.gR); } }, f); } });
    }]
  ] });
function snCoal(e, f) { if (e.minion) return; e.st.snCoal = time + SN.coalT; }
HEROES.santa.name = '산타 할아버지';
HEROES.santa.hp = 780 * STAT_X;
HEROES.santa.count = 3; HEROES.santa.fan = Math.PI / 3;      // 3 gifts, 30 degrees apart
ACTIVE_HEROES.push('santa'); NEW_LOCKED.push('santa');      // unlocked by the Christmas event (event code grants it)
AW_COND.santa = { kind: 'sngift', need: SN.need };
AW_BOOST.santa = { shot(f, o) { o.count = 5; o.fan = Math.PI * 2 / 3; return o; } };
{ const hl = heal; heal = function (f, n) { if (f && f.st && f.st.snCoal > time) return; return hl.apply(this, arguments); }; }
{ const uf = updateFighter; updateFighter = function (f, dt) { if (f.st && f.st.snCoal > time) f.lastHit = Math.max(f.lastHit, time - .5); return uf.apply(this, arguments); }; }
/* ---------- art ---------- */
const snC = (c, f, x, y, r) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
function snGiftArt(c, x, y, s, k, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(s, s); const [a, b] = SN_GC[Math.abs(Math.round(k) || 0) % 5];      // k is not sent to guests: undefined used to throw here and the whole frame vanished
  c.fillStyle = a; c.fillRect(-8, -8, 16, 16); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(-8, 2, 16, 6);
  c.fillStyle = b; c.fillRect(-1.8, -8, 3.6, 16); c.fillRect(-8, -1.8, 16, 3.6);
  c.beginPath(); c.ellipse(-3.5, -10, 3.5, 2.2, -.5, 0, 6.3); c.ellipse(3.5, -10, 3.5, 2.2, .5, 0, 6.3); c.fill(); c.restore(); }
function snPopArt(c, z) {      // a gift bursts: one thin shock ring that shows the blast size, a little confetti and a toy. Light, so walls and players stay readable
  const k = clamp(1 - z.t / z.t0, 0, 1), e = 1 - (1 - k) * (1 - k), R = z.r * (.2 + .8 * e), h = Math.abs(Math.round(z.x * 13 + z.y * 7));
  c.save(); c.globalAlpha = (1 - k) * .85; c.lineWidth = 2 + 5 * (1 - k); c.strokeStyle = '#ffd24a'; c.beginPath(); c.arc(z.x, z.y, R, 0, 6.3); c.stroke();
  c.globalAlpha = (1 - k) * .9; c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.beginPath(); c.arc(z.x, z.y, R * .94, 0, 6.3); c.stroke();
  c.globalAlpha = (1 - k) * (1 - k) * .16; c.fillStyle = '#fff0b4'; c.beginPath(); c.arc(z.x, z.y, R, 0, 6.3); c.fill();
  const cols = ['#ff4d4d', '#ffc21a', '#4dd2ff', '#9dff6a', '#ff7bd9', '#fff'];
  c.globalAlpha = 1 - k;
  for (let j = 0; j < 12; j++) { const a = j * 2.399 + h, d = z.r * (.2 + .6 * e) * (.6 + (j % 4) * .13); c.save(); c.translate(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d * .8 - k * 8); c.rotate(a * 3 + k * 6); c.fillStyle = cols[j % 6]; c.fillRect(-3, -1.4, 6, 2.8); c.restore(); }
  c.translate(z.x, z.y - 8 - k * 30); c.scale(.85, .85); const toy = h % 3;
  if (toy === 0) { c.fillStyle = '#e8343a'; c.beginPath(); c.roundRect(-14, -8, 28, 10, 4); c.fill(); c.fillStyle = '#ff8a8a'; c.beginPath(); c.roundRect(-7, -14, 14, 7, 3); c.fill(); snC(c, '#2b2b33', -8, 3, 4); snC(c, '#2b2b33', 8, 3, 4); }
  else if (toy === 1) { const b = '#b07a45'; snC(c, b, 0, 0, 9); snC(c, b, 0, -13, 7); snC(c, b, -6, -19, 3); snC(c, b, 6, -19, 3); snC(c, '#e9c79a', 0, -11, 3); snC(c, '#2b2b33', -2.5, -15, 1.2); snC(c, '#2b2b33', 2.5, -15, 1.2); }
  else { c.rotate(-.4); c.fillStyle = '#4dd2ff'; c.beginPath(); c.moveTo(0, -14); c.lineTo(6, 0); c.lineTo(6, 8); c.lineTo(-6, 8); c.lineTo(-6, 0); c.closePath(); c.fill(); c.fillStyle = '#ffc21a'; c.beginPath(); c.moveTo(-4, 8); c.lineTo(0, 16); c.lineTo(4, 8); c.fill(); }
  c.restore(); }
function snSleigh(c, x, y, s, dir) { c.save(); c.translate(x, y); c.scale(s * dir, s);
  snDeer(c, 74, -8, 1, 0); snDeer(c, 46, 0, 0, 1.6);
  c.strokeStyle = '#ffd24a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(20, -6); c.lineTo(42, 0); c.moveTo(20, -6); c.lineTo(62, -8); c.stroke();
  c.fillStyle = '#c22228'; c.beginPath(); c.moveTo(-30, -18); c.lineTo(18, -18); c.quadraticCurveTo(26, -18, 24, -6); c.lineTo(20, 4); c.lineTo(-26, 4); c.quadraticCurveTo(-34, -6, -30, -18); c.fill();
  c.fillStyle = '#ffd24a'; c.fillRect(-28, -2, 48, 3); c.strokeStyle = '#ffd24a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-30, 10); c.lineTo(22, 10); c.quadraticCurveTo(32, 10, 30, 2); c.stroke();
  c.beginPath(); c.moveTo(-18, 4); c.lineTo(-18, 10); c.moveTo(10, 4); c.lineTo(10, 10); c.stroke(); c.restore(); }
function snDeer(c, x, y, rudolph, ph) {      // one reindeer facing +x, running
  const t = time * 14 + ph, B = '#9a6334', D = '#7a4a24', L = '#f1dcc0';
  c.save(); c.translate(x, y + Math.abs(Math.sin(t)) * -2); c.lineCap = 'round';
  c.strokeStyle = D; c.lineWidth = 3;
  const leg = (lx, k) => { const s = Math.sin(t + k) * 5; c.beginPath(); c.moveTo(lx, 3); c.lineTo(lx + s, 9); c.lineTo(lx + s * 1.3, 14); c.stroke(); c.fillStyle = '#3a2614'; c.fillRect(lx + s * 1.3 - 2, 13, 4, 2.5); };
  leg(-8, 0); leg(6, 3.1);
  c.fillStyle = L; c.beginPath(); c.ellipse(-13, -2, 3.5, 2.6, -.5, 0, 6.3); c.fill();
  c.fillStyle = B; c.beginPath(); c.ellipse(0, 0, 13, 6.5, 0, 0, 6.3); c.fill();
  c.fillStyle = L; c.beginPath(); c.ellipse(1, 3, 9, 2.6, 0, 0, 6.3); c.fill();
  c.strokeStyle = B; c.lineWidth = 3; leg(-5, 3.1); leg(9, 0);
  c.fillStyle = B; c.beginPath(); c.moveTo(7, -4); c.quadraticCurveTo(12, -9, 13, -15); c.lineTo(18, -13); c.quadraticCurveTo(16, -6, 11, 0); c.fill();
  c.fillStyle = '#c22228'; c.beginPath(); c.roundRect(8, -8, 8, 3, 1.5); c.fill(); snC(c, '#ffc21a', 12, -4, 1.8);
  c.fillStyle = B; c.beginPath(); c.ellipse(16, -16, 5, 4, .3, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(21, -14, 3.6, 2.6, .2, 0, 6.3); c.fill();
  c.fillStyle = D; c.beginPath(); c.ellipse(12, -19, 3, 1.4, -.6, 0, 6.3); c.fill();
  snC(c, '#1d1d22', 17.5, -17, 1.1);
  c.strokeStyle = '#d9b98a'; c.lineWidth = 1.6;
  for (const [ox, dx] of [[14, -1], [17, 1]]) { c.beginPath(); c.moveTo(ox, -19); c.lineTo(ox + dx * 2, -26); c.lineTo(ox + dx * 1 - 3, -31); c.moveTo(ox + dx * 2, -26); c.lineTo(ox + dx * 2 + 4, -29); c.moveTo(ox + dx * 1.5 - 1, -23); c.lineTo(ox - 4, -25); c.stroke(); }
  if (rudolph) { c.save(); c.globalAlpha = .35 + Math.sin(time * 6) * .15; snC(c, '#ff5050', 24.5, -14, 5.5); c.restore(); snC(c, '#ff2a2a', 24.5, -14, 2.8); snC(c, '#ffb0b0', 24, -15, .9); }
  else snC(c, '#3a2614', 24.5, -14, 1.8);
  c.restore(); }
function snBell(c, x, y) { c.fillStyle = '#ffc21a'; c.beginPath(); c.moveTo(x - 5, y + 4); c.quadraticCurveTo(x - 5, y - 6, x, y - 6); c.quadraticCurveTo(x + 5, y - 6, x + 5, y + 4); c.closePath(); c.fill(); snC(c, '#d99a00', x, y + 5, 2); }
function snArt(c, col, ang, walk, t, f) { const face = Math.cos(ang) >= 0 ? 1 : -1, aw = f && f.awT > 0;
  const x = -face * 12, y = -38, sc = aw ? '#d9a63c' : '#a7703c', sd = aw ? '#b4842a' : '#8a5a2e';
  c.fillStyle = sd; c.beginPath(); c.ellipse(x, y + 2, 12, 14, 0, 0, 6.3); c.fill(); c.fillStyle = sc; c.beginPath(); c.ellipse(x, y, 11, 13, 0, 0, 6.3); c.fill();
  c.fillStyle = '#4dd2ff'; c.fillRect(x - 7, y - 21, 7, 7); c.fillStyle = '#ffd24a'; c.fillRect(x - 4.3, y - 21, 1.6, 7); c.fillStyle = '#ff7bd9'; c.fillRect(x + 1, y - 23, 6, 6); c.fillStyle = '#fff'; c.fillRect(x + 3.3, y - 23, 1.4, 6);
  SN_DS(c, 'plain', col, ang, walk, 0, t, null);
  const coat = aw || (typeof xsGold !== 'undefined' && xsGold) ? '#ffcf3a' : '#e8343a';      // xsGold = 황금 산타 스킨 (xmasev.js)
  c.fillStyle = coat; c.beginPath(); c.roundRect(-8, -44, 16, 18, 5); c.fill(); c.fillStyle = '#fff'; c.fillRect(-1.6, -44, 3.2, 18); c.beginPath(); c.roundRect(-9, -28, 18, 4, 2); c.fill();
  c.fillStyle = '#2b2224'; c.fillRect(-7, -31, 14, 4); c.fillStyle = '#ffd24a'; c.fillRect(-2.5, -31.5, 5, 5);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-9, -52); c.quadraticCurveTo(-11, -38, -3 + face * 2, -33); c.quadraticCurveTo(0, -30, 4 + face * 2, -33); c.quadraticCurveTo(11, -38, 9, -52); c.quadraticCurveTo(0, -45, -9, -52); c.fill();
  c.fillStyle = '#e9eef5'; c.beginPath(); c.ellipse(face * 2, -48, 6, 2.6, 0, 0, 6.3); c.fill(); snC(c, '#ffb0a0', face * 3, -51, 2.2);
  c.fillStyle = '#c22228'; c.beginPath(); c.moveTo(-10, -57); c.quadraticCurveTo(-2, -80, 14 * face, -74); c.quadraticCurveTo(8 * face, -66, 10, -57); c.closePath(); c.fill();
  c.fillStyle = '#e8343a'; c.beginPath(); c.moveTo(-9, -58); c.quadraticCurveTo(-1, -78, 13 * face, -73); c.quadraticCurveTo(6 * face, -66, 9, -58); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-11, -61, 22, 6, 3); c.fill(); snC(c, '#fff', 14 * face, -74, 4);
  const hx = Math.cos(Math.PI / 2 - .5 * face) * 18, hy = -36 + Math.sin(Math.PI / 2 - .5 * face) * 18;
  if (f && f.st.snJ > time) snBell(c, hx, hy + Math.sin(time * 30) * 2); else snGiftArt(c, hx + face * 2, hy + 2, .6, 0, 0);
}
const SN_DS = drawStick; let SN_F = null;
drawStick = function (c, id, col, ang, walk, swing, t, cos) { if (id !== 'santa') return SN_DS.apply(this, arguments); snArt(c, col, ang, walk, t, SN_F); };
{ const df = drawFighter; drawFighter = function (f) {
    if (f.st && f.st.snHide > time && !f.dead) return;      // inside the chimney
    const me = f.h && f.h.id === 'santa'; SN_F = me ? f : null;
    if (me && !f.dead && f.st.snU > time) { const up = 70 + Math.sin(time * 3) * 6, dir = Math.cos(f.aim) >= 0 ? 1 : -1;
      ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 34, 50, 13, 0, 0, 6.3); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(0, -up); snSleigh(ctx, f.x - dir * 10, f.y + 4, 1.1, dir);
      for (let k = 0; k < 6; k++) { ctx.globalAlpha = .5 - k * .07; ctx.fillStyle = k % 2 ? '#fff6c0' : '#ffd24a'; ctx.beginPath(); ctx.arc(f.x - dir * (45 + k * 16), f.y + 10 + Math.sin(time * 9 + k) * 4, 4 - k * .4, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1;
      try { df.apply(this, arguments); } finally { SN_F = null; ctx.restore(); } return; }
    if (me && !f.dead && f.st.snSk > time) { ctx.save(); ctx.globalAlpha = .28; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 34, 46, 12, 0, 0, 6.3); ctx.fill(); ctx.restore();
      snSleigh(ctx, f.x - Math.cos(f.aim) * 10, f.y + (f.st.snU > time ? -6 + Math.sin(time * 4) * 3 : 4), 1, Math.cos(f.aim) >= 0 ? 1 : -1); }
    try { df.apply(this, arguments); } finally { SN_F = null; }
    if (f.dead || !f.st) return;
    if (f.st.snWrap > time) snGiftArt(ctx, f.x, f.y - 26, 3.2, 0, 0);
    if (f.st.snCoal > time) { ctx.fillStyle = '#1d1d22'; ctx.beginPath(); ctx.arc(f.x, f.y - 104, 7, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ff5a1f'; ctx.fillRect(f.x - 2, f.y - 106, 3, 3); }
  }; }
SHAPE_WID.sngift = 'pistol'; SHAPE_WID.sncoal = 'pistol'; SHAPE_WID.snribbon = 'pistol';
{ const dsh = drawShot; drawShot = function (b) {
    if (b.shape === 'sngift') { const A = bombArc(b), sc = 1 + .45 * Math.sin(A.k * Math.PI), s0 = 1 - .5 * A.h / Math.max(1, A.H);      // same arc as the other thrown bombs (guests too): up from the hand, down onto the spot
      ctx.save(); ctx.globalAlpha = .22 + .2 * s0; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 12, 11 * s0, 4.5 * s0, 0, 0, 6.3); ctx.fill(); ctx.restore();
      snGiftArt(ctx, b.x, b.y - A.h, 1.1 * sc, (b.id || 0) % 5, A.k * 6); return true; }
    if (b.shape === 'sncoal') { snC(ctx, '#1d1d22', b.x, b.y, 8); snC(ctx, '#ff5a1f', b.x + 2, b.y - 2, 2.5); return true; }
    if (b.shape === 'snribbon') { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(time * 12); ctx.fillStyle = '#ff7bd9'; ctx.beginPath(); ctx.ellipse(-6, 0, 7, 4, 0, 0, 6.3); ctx.ellipse(6, 0, 7, 4, 0, 0, 6.3); ctx.fill(); snC(ctx, '#ffd24a', 0, 0, 3.5); ctx.restore(); return true; }
    return dsh.apply(this, arguments);
  }; }
{ const dz = drawZoneArt; drawZoneArt = function (z) {
    if (z && z.kind === 'sngift') { const k = 1 - z.t / z.t0, sh = k > .6 ? Math.sin(time * 50) * 3 * k : 0; snGiftArt(ctx, z.x + sh, z.y, 1.3 + (k > .8 ? (k - .8) * 2 : 0), z.k != null ? z.k : z.x * 7 + z.y, 0); return true; }
    if (z && z.kind === 'snpop') { snPopArt(ctx, z); return true; }
    if (z && z.kind === 'sndrop') { const k = z.t / z.t0; snGiftArt(ctx, z.x, z.y - k * 76, 1.4, z.k != null ? z.k : z.x * 7 + z.y, k * 3); return true; }
    if (z && z.kind === 'sncandy') { ctx.save(); ctx.translate(z.x, z.y); ctx.rotate(time * 2); snC(ctx, '#fff', 0, 0, 9); ctx.strokeStyle = '#e8343a'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 6, i * 2.1, i * 2.1 + 1); ctx.stroke(); }
      ctx.fillStyle = '#e8343a'; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-16, -5); ctx.lineTo(-16, 5); ctx.fill(); ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(16, -5); ctx.lineTo(16, 5); ctx.fill(); ctx.restore(); return true; }
    if (z && z.kind === 'snchim') { ctx.fillStyle = '#7a2e22'; ctx.fillRect(z.x - 16, z.y - 26, 32, 30); ctx.fillStyle = '#9b4030'; for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) ctx.fillRect(z.x - 15 + q * 16 + (r % 2) * 8 - (r % 2 && q ? 16 : 0), z.y - 25 + r * 10, 14, 8);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(z.x - 19, z.y - 31, 38, 7, 3); ctx.fill(); ctx.fillStyle = '#1d1d22'; ctx.fillRect(z.x - 12, z.y - 29, 24, 3); return true; }
    return dz.apply(this, arguments);
  }; }
{ const bs = basicSpec; basicSpec = function (f) { if (f && f.h && f.h.id === 'santa') return R('lobfan', { len: f.h.range * bombFrac(f), r: SN.gR, n: f.awT > 0 ? 5 : 3, fan: f.awT > 0 ? Math.PI * 2 / 3 : Math.PI / 3 }); return bs.apply(this, arguments); }; }
/* result screen (win / lose pose): hat + beard on the head, coat in front, sack behind */
function snHead(c) {      // head centre (0,-52)
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-9, -52); c.quadraticCurveTo(-11, -38, -1, -33); c.quadraticCurveTo(0, -30, 6, -33); c.quadraticCurveTo(11, -38, 9, -52); c.quadraticCurveTo(0, -45, -9, -52); c.fill();
  c.fillStyle = '#e9eef5'; c.beginPath(); c.ellipse(2, -48, 6, 2.6, 0, 0, 6.3); c.fill(); snC(c, '#ffb0a0', 3, -51, 2.2);
  c.fillStyle = '#e8343a'; c.beginPath(); c.moveTo(-9, -58); c.quadraticCurveTo(-1, -78, 13, -73); c.quadraticCurveTo(6, -66, 9, -58); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-11, -61, 22, 6, 3); c.fill(); snC(c, '#fff', 14, -74, 4);
}
{ const dp = drawWeaponPersona; drawWeaponPersona = function (c, wid, hx, hy) { if (wid !== 'santa') return dp.apply(this, arguments); c.save(); c.translate(hx, hy + 52); try { snHead(c); } finally { c.restore(); } }; }
{ const wl = wpLayers; wpLayers = function (c, wid, cos, part, lose, t) { if (wid !== 'santa') return wl.apply(this, arguments);
    c.save(); if (lose) LOSE_TF(c);
    if (part === 'back') { c.fillStyle = '#8a5a2e'; c.beginPath(); c.ellipse(-12, -36, 12, 14, 0, 0, 6.3); c.fill(); c.fillStyle = '#a7703c'; c.beginPath(); c.ellipse(-12, -38, 11, 13, 0, 0, 6.3); c.fill(); }
    else { c.fillStyle = '#e8343a'; c.beginPath(); c.roundRect(-8, -44, 16, 18, 5); c.fill(); c.fillStyle = '#fff'; c.fillRect(-1.6, -44, 3.2, 18); c.beginPath(); c.roundRect(-9, -28, 18, 4, 2); c.fill(); c.fillStyle = '#2b2224'; c.fillRect(-7, -31, 14, 4); c.fillStyle = '#ffd24a'; c.fillRect(-2.5, -31.5, 5, 5); }
    c.restore(); }; }
