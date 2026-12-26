/* ===== 블롭 (blob): user spec from the dev tool (2026-12-11), mockup https://claude.ai/artifact/MLmTrpkmt8kymGTUR4pfzU (look approved), user said 적용.
   Numbers the user gave: hp 5000, speed 0.9, slime 7.5 s (was 5, user 2026-12-11), chain damage 1/4, 12 globs at 30 deg steps, poison slow 20 % 1.5 s, ult heal 125 and +1 s slime,
   awakening 12 slimes (duel 6), awakened push heal 110 per slimed enemy, awakened poison +1.25 s slime, awakened burst x3.
   Every number marked TEMP is a placeholder the user did not give. Display damage = units x 12.5 (ranged). ===== */
WEAPON_PERSONA_NAME.blob = '블롭';
WEAPONS.blob = { id: 'blob', name: '점액 덩어리', kind: 'gun', dmg: 20, cd: .9, bulletSpeed: 760, life: 2.4, shape: 'goo', desc: '아주 멀리 날아가는 점액 덩어리' };      // dmg 12 (user 2026-12-12 asked higher; was 8), cd .9 s, speed: TEMP (user: weak damage, very long range)
const BG = { slT: 7.5, share: .25, linkMin: 2 * T, bigX: 2, bigDmg: 1.5, bigRange: 1.4, push: 20, pushR: 95, pushKb: 1100, n12: 12, poT: 1.5, poSlow: .8, poMark: 3, poAw: 1.25,
  ultDmg: 26, ultHeal: 12.5, ultR: 9 * T, waveR: 170, waveDmg: 16, pushHeal: 11 };
   // TEMP: push 150 dmg r 95, poison mark/expose 3 s, ult 200 dmg per dash, ult reach 9 tiles, awakened end shockwave r 170 / 200 dmg, big glob range x1.4

const bgKey = (a, b) => { const i = fighters.indexOf(a), j = fighters.indexOf(b); return i < j ? i + '|' + j : j + '|' + i; };
const bgSlimed = (e, f) => !!(e && !e.dead && e.st && e.st.bgSl && e.st.bgSl.by === f && (e.st.bgSl.t > time || (f.awT > 0)));      // 각성: the slime does not wear off
const bgFoes = f => fighters.filter(e => e.team !== f.team && bgSlimed(e, f));
function bgSlime(f, e, t) {      // put (or refresh) slime on e; slimed enemies made by the same blob are tied together (passive)
  if (!e || e.minion || e.dead || e.team === f.team) return;
  const had = bgSlimed(e, f);
  e.st.bgSl = { by: f, t: Math.max(time + (t || BG.slT), had ? e.st.bgSl.t : 0) };
  if (!had) {
    awGain(f, 'bgsl', isDuelMode(curMode) ? 7 / 6 : 1);      // 각성 조건: 12 slimes (듀얼 6)
    f.st.bgLk = f.st.bgLk || {};
    for (const g of bgFoes(f)) if (g !== e) { const k = bgKey(g, e); f.st.bgLk[k] = Math.max(BG.linkMin, dist(g, e)); }
  }
}
const bgLinkLen = (f, a, b) => { const k = bgKey(a, b); return (f.st.bgLk && f.st.bgLk[k]) || Math.max(BG.linkMin, dist(a, b)); };
/* the chain: a slimed enemy cannot get further from another one (of the same blob) than when they were tied; damage to one also hits the others by 1/4 */
{ const d0 = damage; damage = function (e, dmg, by, o) {
    const r = d0.apply(this, arguments);
    if (r > 0 && e && !e.minion && !(o && o.bgCh) && e.st && e.st.bgSl) {
      const f = e.st.bgSl.by;
      if (f && bgSlimed(e, f)) for (const g of bgFoes(f)) if (g !== e) d0(g, r * BG.share, by, { px: 1, raw: 1, quiet: 1, bgCh: 1, src: '점액 사슬' });
    }
    return r;
  }; }
function bgTether(f) {
  const L = bgFoes(f);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], len = bgLinkLen(f, a, b), d = dist(a, b);
    if (d <= len) continue;
    const ex = (d - len) / 2, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
    if (!blockedAt(a.x + ux * ex, a.y + uy * ex)) { a.x += ux * ex; a.y += uy * ex; }
    if (!blockedAt(b.x - ux * ex, b.y - uy * ex)) { b.x -= ux * ex; b.y -= uy * ex; }
  }
}
function bgUltNext(f, left, aw) {      // 점액 돌진: dash to the nearest slimed enemy, then the next nearest, until none is left
  const e = left.filter(g => !g.dead).sort((a, b) => dist(f, a) - dist(f, b))[0];
  if (!e) { if (aw) boom(f, f.x, f.y, BG.waveR, BG.waveDmg, { col: '#7be35a', kb: 520 }); return; }      // 각성: a big shockwave where the dashes end
  left.splice(left.indexOf(e), 1);
  const a = angTo(f, e), d = Math.max(20, dist(f, e) - 34);
  lunge(f, a, d, Math.max(.12, d / 1500), { onHit: x => x === e ? 'stop' : undefined, end: g => {      /* 2026-12-12 fix: brushing the enemy just hit stopped every later dash short (user: only one hit) */
    if (!e.dead && dist(g, e) < 90) { damage(e, BG.ultDmg, g, { skill: 1 }); heal(g, BG.ultHeal); if (e.st.bgSl && e.st.bgSl.by === g) e.st.bgSl.t += 1; burst(e.x, e.y + BODY, '#7be35a', 10, 220); }
    later(.06, () => { if (!g.dead) bgUltNext(g, left, aw); }, g);
  } });
}
hero('blob', { p: ['점액 사슬', '내가 점액을 묻힌 상대끼리 점액 사슬로 묶임 · 묶였을 때보다 서로 더 멀어질 수 없음 · 한 쪽이 피해를 받으면 다른 쪽도 그 1/4만큼 받음'],
  spd: () => .9,
  pre(f, o) {
    const big = f.st.bgBig; f.st.bgBig = 0;
    o.shape = big ? 'goobig' : 'goo'; o.r = big ? 22 : 12;      /* user 2026-12-12: bigger (was 14 / 8) */
    if (big) { o.dmg = f.h.dmg * BG.bigDmg; o.range = f.h.range * BG.bigRange; o.wb = 1; o.pierce = 9; fx('skillring', f.x, f.y + BODY, { color: '#7be35a', r: 50 }); }
    const aw = f.awT > 0, old = o.onHit;
    o.onHit = (e, b, d) => {
      bgSlime(f, e);
      if (big && aw && !e.minion && !e.dead && !e.giant) { const rest = Math.max(0, b.life); if (rest > 10) lunge(e, b.ang, rest, rest / (b.spd || 700), { fly: 1, skill: 0, onHit: () => {} }); }      // 각성 거대 점액: pushed along until the glob is gone
      if (old) old(e, b, d);
    };
    return o;
  },
  tick(f) { bgTether(f); },
  ult: ['점액 돌진', '점액이 묻은 상대에게 가까운 순서대로 하나씩 돌진 · 부딪칠 때마다 체력 125 회복, 그 상대에게 피해를 주고 점액 지속시간 1초 증가', [0, BG.ultR], f => {
    const left = bgFoes(f).filter(e => dist(f, e) < BG.ultR * 1.5);
    if (!left.length) { say(f, '점액 묻은 상대 없음', '#b8f59a'); return; }
    bgUltNext(f, left, f.awT > 0);
  }, f => bgFoes(f).some(e => dist(f, e) < BG.ultR * 1.5)],
  skills: [
    [1, '거대 점액', 'buff', '다음 공격의 점액 덩어리가 2배 크기 · 벽을 부수며 날아감 · 더 멀리 · 피해 1.5배 · 관통', [0, 60], f => { f.st.bgBig = 1; say(f, '거대 점액', '#b8f59a'); }],
    [2, '밀어내기', 'hit', '짧은 범위에서 팔을 휘두름 · 맞은 상대는 크게 밀려나고 점액 7.5초 + 피해', [0, BG.pushR], (f, a) => {
      f.swing = .22; f.st.bgSw = time;
      const hits = arc(f, a, BG.pushR, 1.1, BG.push, { kb: BG.pushKb });
      for (const e of hits) bgSlime(f, e);
      if (f.awT > 0) { const n = bgFoes(f).length; if (n) heal(f, BG.pushHeal * n); }      // 각성: heal 110 per slimed enemy
    }],
    [3, '덩어리 폭발', 'buff', '점액 덩어리 12개를 사방으로 던짐 (30도마다 하나씩)', [0, 60], f => {
      const fire = () => { for (let i = 1; i <= BG.n12; i++) emit(f, i * Math.PI / 6, { skill: 1, dmg: f.h.dmg, shape: 'goo', r: 12, onHit: e => bgSlime(f, e) }); };
      if (f.awT > 0) seq(f, 3, .25, fire); else fire();      // 각성: three times in a row
    }],
    [4, '맹독', 'buff', '점액이 묻은 모든 상대가 1.5초 동안 20% 느려지고 머리 위에 표식 · 받는 피해 증가', [0, 60], f => {
      for (const e of bgFoes(f)) {
        buff(e, 'slow', BG.poT, BG.poSlow); buff(e, 'expose', BG.poMark); e.st.bgPo = time + BG.poMark;
        if (f.awT > 0 && e.st.bgSl) e.st.bgSl.t += BG.poAw;      // 각성: slime lasts 1.25 s longer
      }
      fx('skillring', f.x, f.y + BODY, { color: '#a6ff3d', r: 70 });
    }, { ok: f => bgFoes(f).length > 0 }]
  ]
});
HEROES.blob.name = '블롭';
HEROES.blob.hp = 1250 * STAT_X;      // = 6250 in game (user 2026-12-11: everyone's health up ~25%, was 1000)
ACTIVE_HEROES.push('blob');
NEW_LOCKED.push('blob');      // locked like the other new characters (user 2026-12-11); how to get it is not decided yet
AW_COND.blob = { kind: 'bgsl', need: 12 };
AW_BOOST.blob = { shot(f, o) { if (!o.skill) { o.count = 3; o.fan = .45; } return o; } };      // 각성 일반 공격: three globs in a fan (spread TEMP)
Object.assign(PVS, { 'blob:1': R('line', { len: 11 * T * BG.bigRange, w: 30 }), 'blob:2': R('self', { r: BG.pushR }), 'blob:3': R('self', { r: 200 }), 'blob:4': R('self', { r: 60 }), 'blob:u': R('self', { r: BG.ultR }) });
/* ---------- art: the approved look (one green slime body, orange space suit on the lower half, 3 eyes, floppy team-colour arms and feet) ---------- */
const BG_C = { sl: '#7be35a', sld: '#55bf3a', sll: '#b8f59a', suit: '#ff8a2a', suitd: '#e06c14' };
function bgLimb(c, x0, y0, x1, y1, bend, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + bend, y0 + bend * .2, x1 - bend * .6, y1 - bend * .5, x1, y1); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(x1, y1, w * .95, 0, 6.3); c.fill(); }
function blobArt(c, col, face, f) {
  const t = performance.now() / 1000, wob = Math.sin(t * 5 + ((f && f.bob) || 0)) * 2, sw = f && f.st && time - (f.st.bgSw || -9) < .25;
  const C = (fill, x, y, r) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
  c.save(); c.scale(face, 1);
  C(col, -11, -2, 6); C(col, 11, -2, 6);
  bgLimb(c, -22, -30, -36, -6 + wob, -16, 7, col);
  c.fillStyle = BG_C.sld; c.beginPath(); c.moveTo(0, -70); c.bezierCurveTo(22, -70, 30, -40, 30, -22); c.bezierCurveTo(30, -6, 18, -2, 0, -2); c.bezierCurveTo(-18, -2, -30, -6, -30, -22); c.bezierCurveTo(-30, -40, -22, -70, 0, -70); c.fill();
  c.fillStyle = BG_C.sl; c.beginPath(); c.moveTo(0, -68); c.bezierCurveTo(20, -68, 28, -40, 28, -24); c.bezierCurveTo(28, -10, 16, -5, 0, -5); c.bezierCurveTo(-16, -5, -28, -10, -28, -24); c.bezierCurveTo(-28, -40, -20, -68, 0, -68); c.fill();
  C(BG_C.sll, -12, -52, 4.5); C(BG_C.sll, -7, -60, 2.5);
  c.fillStyle = BG_C.suitd; c.beginPath(); c.moveTo(-29, -26); c.lineTo(29, -26); c.bezierCurveTo(30, -8, 18, -3, 0, -3); c.bezierCurveTo(-18, -3, -30, -8, -29, -26); c.fill();
  c.fillStyle = BG_C.suit; c.beginPath(); c.moveTo(-28, -28); c.lineTo(28, -28); c.bezierCurveTo(28, -11, 16, -6, 0, -6); c.bezierCurveTo(-16, -6, -28, -11, -28, -28); c.fill();
  c.fillStyle = col; c.fillRect(-28, -28, 56, 5); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-6, -20, 12, 7, 2); c.fill();
  for (const [ex, ey, r] of [[-10, -42, 5], [1, -50, 5.6], [11, -41, 4.6]]) { C('#fff', ex, ey, r); C('#16181f', ex + 1.3, ey + .3, r * .52); }
  C(BG_C.sl, -24, -27 + wob * .5, 3.5);
  if (sw) bgLimb(c, 22, -30, 62, -30, 12, 7, col); else bgLimb(c, 22, -30, 38, -8 - wob, 16, 7, col);
  c.restore();
}
let BG_F = null;
{ const ds = drawStick; drawStick = function (c, id, col, ang, walk, swing, t, cos) { if (id !== 'blob') return ds.apply(this, arguments); c.save(); c.scale(.72, .72); try { blobArt(c, col, Math.cos(ang) >= 0 ? 1 : -1, BG_F); } finally { c.restore(); } }; }
{ const df = drawFighter; drawFighter = function (f) {
    if (f.h && f.h.id === 'blob') BG_F = f; else BG_F = null;
    { const o = f.st && f.st.bgSl && f.st.bgSl.by; if (o && bgSlimed(f, o) && bgFoes(o)[0] === f) bgDrawChains(o); }      // 2026-12-26 (user: chain not seen): drawn with the first slimed enemy, so it shows even when the blob itself is hidden in a bush or dead
    try { df.apply(this, arguments); } finally { BG_F = null; }
    if (f.dead || !f.st || !f.st.bgSl) return;
    const o = f.st.bgSl.by; if (!o || !bgSlimed(f, o)) return;
    const c = ctx; c.save(); c.globalAlpha = .8; c.fillStyle = BG_C.sl;      // slime on the body
    for (const [x, y, r] of [[-6, -34, 7], [7, -22, 6], [0, -50, 6], [4, -8, 5]]) { c.beginPath(); c.arc(f.x + x, f.y + y, r, 0, 6.3); c.fill(); }
    c.restore();
    if (f.st.bgPo > time) { c.save(); c.translate(f.x, f.y - 100); c.fillStyle = '#a6ff3d'; c.beginPath(); c.moveTo(0, -14); c.bezierCurveTo(10, -3, 10, 9, 0, 11); c.bezierCurveTo(-10, 9, -10, -3, 0, -14); c.fill(); c.fillStyle = '#2b6b10'; c.beginPath(); c.arc(0, 4, 3, 0, 6.3); c.fill(); c.restore(); }      // 맹독 표식
  }; }
function bgDrawChains(f) {      // user 2026-12-11: the chain must be easy to see: glow, thick dark outline, bright slime rope, moving shine, beads
  const L = bgFoes(f); if (L.length < 2) return;
  const c = ctx, t = performance.now() / 1000; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], d = dist(a, b), sag = Math.min(36, d * .14), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 30 + sag * 2;
    const path = () => { c.beginPath(); c.moveTo(a.x, a.y - 30); c.quadraticCurveTo(mx, my, b.x, b.y - 30); };
    c.globalAlpha = .35; c.strokeStyle = '#a6ff3d'; c.lineWidth = 26; path(); c.stroke();
    c.globalAlpha = 1; c.strokeStyle = '#163a0c'; c.lineWidth = 15; path(); c.stroke();
    c.strokeStyle = BG_C.sl; c.lineWidth = 10; path(); c.stroke();
    c.strokeStyle = BG_C.sll; c.lineWidth = 3; c.setLineDash([10, 14]); c.lineDashOffset = -t * 30; path(); c.stroke(); c.setLineDash([]);
    const n = Math.max(3, Math.round(d / 60));
    for (let k = 0; k <= n; k++) { const u = k / n, x = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * mx + u * u * b.x, y = (1 - u) * (1 - u) * (a.y - 30) + 2 * (1 - u) * u * my + u * u * (b.y - 30);
      c.fillStyle = '#163a0c'; c.beginPath(); c.arc(x, y, 9, 0, 6.3); c.fill(); c.fillStyle = BG_C.sl; c.beginPath(); c.arc(x, y, 7, 0, 6.3); c.fill(); c.fillStyle = BG_C.sll; c.beginPath(); c.arc(x - 2, y - 2, 2.5, 0, 6.3); c.fill(); }
  }
  c.restore();
}
const BG_EYE = [[.15, -.2, .2], [.5, -.38, .22], [.62, .05, .17]];
SHAPE_WID.goo = 'pistol'; SHAPE_WID.goobig = 'pistol';
{ const dsh = drawShot; drawShot = function (b) {
    if (b.shape !== 'goo' && b.shape !== 'goobig') return dsh.apply(this, arguments);
    const c = ctx, r = (b.r || 8) * 1.3, a = b.vx != null ? Math.atan2(b.vy, b.vx) : b.ang, g = b.gold;
    /* user 2026-12-12: shot = mini blob (mockup L): squashed baby slime with 3 eyes, speed lines behind */
    const D = g ? '#e0a020' : BG_C.sld, L = g ? '#ffd34d' : BG_C.sl;
    c.save(); c.translate(b.x, b.y); c.rotate(a);
    c.fillStyle = D; for (let k = 1; k <= 3; k++) c.fillRect(-r * (1.4 + k * .5), -r * .8 + k * r * .25, r * .7, r * .12);
    c.scale(1.25, Math.cos(a) < 0 ? -.82 : .82);      /* keep eyes on top when flying left */
    c.beginPath(); c.moveTo(r, r * .1); c.bezierCurveTo(r, r * .9, -r, r * .9, -r * 1.1, r * .2); c.bezierCurveTo(-r * 1.2, -r * .7, -r * .1, -r, r * .2, -r * .95); c.bezierCurveTo(r * .8, -r * .9, r, -r * .5, r, r * .1); c.fill();
    c.fillStyle = L; c.beginPath(); c.moveTo(r * .94, 0); c.bezierCurveTo(r * .94, r * .75, -r * .95, r * .75, -r * 1.02, r * .1); c.bezierCurveTo(-r * 1.1, -r * .7, -r * .1, -r * .92, r * .2, -r * .88); c.bezierCurveTo(r * .75, -r * .84, r * .94, -r * .5, r * .94, 0); c.fill();
    c.fillStyle = BG_C.sll; c.beginPath(); c.arc(-r * .55, -r * .45, r * .15, 0, 6.3); c.fill();
    for (const e of BG_EYE) { c.fillStyle = '#fff'; c.beginPath(); c.arc(e[0] * r, e[1] * r, e[2] * r, 0, 6.3); c.fill(); c.fillStyle = '#16181f'; c.beginPath(); c.arc(e[0] * r + e[2] * r * .35, e[1] * r, e[2] * r * .5, 0, 6.3); c.fill(); }
    c.restore(); return true;
  }; }

