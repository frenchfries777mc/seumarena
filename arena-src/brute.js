/* ===== 부르트 (brute): added to the game 2026-12-02 (user, after the playable mockup).
   Every number marked TEMP is a placeholder; numbers the user gave: hp 10000 (game 5000), speed 0.6, shield 500 / 1.75 s,
   fort 2 s +10 % speed -10 % damage, guard 1.75 s + 50 % heal, soldiers 10 x (attack 200, hp 300, death blast 200), awakening 15 marks (duel 9). ===== */
WEAPONS.brute = { id: 'brute', name: '몸통', kind: 'melee', dmg: 35, cd: 1, range: 70, desc: '짧게 돌진하는 몸통 박치기' };
const BR = { dash: 1.6 * T, spd: 950, dmg: 35, stun: .5, kb: 420,      // TEMP: base dash length, dash speed, damage (350; user 2026-12-01: lower, faster), stun s, knockback
  arrow: 15, archT: 2, wall: 50, wallT: 1.75, wallBoom: 30, guardT: 1.75, solN: 10, solHp: 30, solDmg: 20, solBoom: 20, solT: 12 };
const brMark = (f, e, n) => {      // passive marks; 3 on one enemy -> clear them, reset basic cooldown, next dash x7, heal 15 %
  if (!e || e.minion || e.dead) return;
  const m = e.st.brMk && e.st.brMk.by === f ? e.st.brMk : (e.st.brMk = { by: f, n: 0 });
  m.n += n || 1; awGain(f, 'brmark', n || 1);
  if (m.n >= 3) { m.n = 0; f.fireCd = 0; f.st.brBig = 1; heal(f, f.mhp * .15 / STAT_X); say(f, '성벽 돌파!', '#cfd6e2'); }
};
hero('brute', { p: ['함락', '일반 공격이 맞으면 상대에게 표식 · 한 상대에게 표식 3개 -> 표식이 없어지고 일반 공격 쿨타임 초기화, 다음 일반 공격 돌진 거리 7배, 체력 15% 회복'],
  spd: () => .6,
  atk(f, ang) {
    const aw = f.awT > 0, roll = f.st.brRoll, big = f.st.brBig;
    let k = aw ? 4.5 : 1; if (big) k *= 7; if (roll) k *= aw ? 14 : 7;      // (roll and the passive both multiply; user did not say how they stack: TEMP)
    f.st.brRoll = 0; f.st.brBig = 0;
    const d = BR.dash * k; f.swing = .22; f.st.brDash = time;
    if (aw && f.st.brFort > time) f.lastFire = -9;      // 각성 튼튼한 성벽: attacking does not count as attacking (regen keeps going)
    lunge(f, ang, d, d / BR.spd, { skill: 0, trail: g => { const dd = g.dash; if (dd && blockedAt(g.x + dd.dx * 24, g.y + dd.dy * 24)) dd.t = 0; }, onHit: e => { damage(e, BR.dmg, f, { basic: 1 }); if (!roll) buff(e, 'stun', BR.stun); knock(e, f.x, f.y, BR.kb); brMark(f, e); return 'stop'; } });
    return true;
  },
  ult: ['전군 출격', '작은 병사 10마리 소환 (근접 공격 200, 체력 300, 죽으면 터져서 주변 상대에게 200 피해)', [0, 3 * T], f => {
    const aw = f.awT > 0;
    for (let i = 0; i < BR.solN; i++) {
      const a = i / BR.solN * 6.283, x = f.x + Math.cos(a) * 60, y = f.y + Math.sin(a) * 40;
      minion({ by: f, kind: 'bsol', x: blockedAt(x, y) ? f.x : x, y: blockedAt(x, y) ? f.y : y, hp: BR.solHp, max: BR.solHp * STAT_X, t: BR.solT, hit: true, cd: .3 + i * .05, aim: a, aw,
        onDmg: (m, dmg, by) => { const before = m.hp; m.hp -= dmg; if (m.hp <= 0 && !m.dead) brSolDie(m, before); return dmg; },
        upd: (m, dt) => {
          const e = nearest(m, 9 * T, null, 0); if (!e) return; m.aim = angTo(m, e);
          const d = Math.hypot(e.x - m.x, e.y - m.y);
          if (d > 34) { const s = 210 * dt, nx = m.x + Math.cos(m.aim) * s, ny = m.y + Math.sin(m.aim) * s; if (!blockedAt(nx, ny)) { m.x = nx; m.y = ny; } m.bob = (m.bob || 0) + dt * 12; }
          m.cd -= dt; if (m.cd > 0 || d > 40) return; m.cd = 1; m.sw = time; damage(e, BR.solDmg, m);
        } });
    }
  }],
  skills: [
    [1, '지원 사격', 'buff', '성 위에 궁수가 나와 2초 동안 가장 가까운 상대에게 자동으로 화살을 쏨', [0, 7 * T], f => {
      f.st.brArch = time + BR.archT;
      seq(f, 5, .4, () => { const e = nearest(f, 7 * T, null, 0); if (!e) return; const a = angTo(f, e); for (const s of f.awT > 0 ? [-.12, 0, .12] : [0]) emit(f, a + s, { skill: 1, count: 1, dmg: BR.arrow, range: 7 * T, spd: 900, shape: 'arrow' }); });
    }],
    [2, '수호', 'buff', '1.75초 동안 아군이 받는 피해를 모두 대신 받음 · 끝나면 대신 받은 피해의 50% 회복 + 모든 상대에게 표식 1개', [0, 6 * T], f => {
      f.st.brGuard = time + BR.guardT; f.st.awAbs = 0;
      for (const o of allies(f)) if (o !== f) o.st.awCv = { by: f, t: time + BR.guardT };
      later(BR.guardT, () => { if (f.dead) return; heal(f, (f.st.awAbs || 0) * .5 / STAT_X); f.st.awAbs = 0; for (const e of foes(f)) brMark(f, e); }, f);
    }],
    [3, '성벽 보강', 'buff', '1.75초 동안 500 피해를 막는 보호막 (몸 주변 푸른 원)', [0, 2 * T], f => {
      f.shield = BR.wall * STAT_X; f.st.brWall = time + BR.wallT;
      f.onShieldBreak = f.awT > 0 ? g => boom(g, g.x, g.y, 110, BR.wallBoom, { kb: 400, col: '#7cc4ff' }) : null;
      later(BR.wallT, () => { f.shield = 0; f.onShieldBreak = null; f.st.brWall = 0; }, f);
    }],
    [4, '구르기', 'buff', '다음 일반 공격의 돌진 길이 7배 (대신 기절 없음)', [0, 2 * T], f => { f.st.brRoll = 1; say(f, '구르기 준비', '#cfd6e2'); }],
    [5, '튼튼한 성벽', 'buff', '2초 동안 이동속도 10% 증가, 받는 피해 10% 감소', [0, 2 * T], f => { buff(f, 'haste', 2, 1.1); buff(f, 'dr', 2, .9); f.st.brFort = time + 2; }]
  ],
  onHurt(f, d) { if (f.awT > 0 && f.st.brGuard > time && d >= f.hp) return Math.max(.01, f.hp - 1); }      // 각성 수호: the damage taken for allies cannot kill him
});
function brSolDie(m, before) {
  m.dead = true; burst(m.x, m.y + BODY, '#ffb347', 14, 260); fx('bombexplode', m.x, m.y, { gy: m.y + 30 });
  circ(m.by, m.x, m.y, 70, BR.solBoom, {});
  if (m.aw && m.by && !m.by.dead) heal(m.by, Math.max(0, before) / STAT_X);      // 각성: heals what the soldier had left before it died
}
HEROES.brute.name = '부르트';
HEROES.brute.hp = 1000 * STAT_X;
HEROES.brute.range = 2 * T;      // bots start the dash from here (TEMP)
ACTIVE_HEROES.push('brute');
AW_COND.brute = { kind: 'brmark', need: 15 };
AW_BOOST.brute = {};
Object.assign(PVS, { 'brute:1': R('self', { r: 7 * T }), 'brute:2': R('self', { r: 60 }), 'brute:3': R('self', { r: 52 }), 'brute:4': R('self', { r: 40 }), 'brute:5': R('self', { r: 40 }), 'brute:u': R('self', { r: 90 }) });

/* ---------- art ---------- */
function bruteArt(c, col, face, f) {
  const P = f && f.dash && f.st && time - (f.st.brDash || -9) < .6 ? 'dash' : '', t = performance.now() / 1000;
  if (P === 'dash') c.rotate(.18 * face);
  c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round';
  const s = P === 'dash' ? 7 : Math.sin((f ? f.bob : 0) || 0) * 4;
  c.fillStyle = col; c.beginPath(); c.arc(-12 + s * .5, -8, 6.5, 0, 6.3); c.fill(); c.beginPath(); c.arc(12 - s * .5, -8, 6.5, 0, 6.3); c.fill();
  const G1 = '#8e949f', G2 = '#737985', G3 = '#a9afb9';
  c.fillStyle = G2; c.beginPath(); c.roundRect(-27, -24, 54, 11, 4); c.fill();
  c.fillStyle = G1; c.beginPath(); c.moveTo(-21, -22); c.lineTo(-18, -58); c.lineTo(18, -58); c.lineTo(21, -22); c.closePath(); c.fill();
  c.fillStyle = G2; c.beginPath(); c.roundRect(-25, -67, 50, 11, 3); c.fill();
  c.fillStyle = G1; for (const x of [-25, -7, 11]) { c.beginPath(); c.rect(x, -77, 14, 11); c.fill(); }
  c.fillStyle = G3; for (const x of [-25, -7, 11]) c.fillRect(x, -77, 14, 3);
  c.fillStyle = col; c.fillRect(-21, -28, 42, 5);
  c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(-15, -34, 12, 2); c.fillRect(4, -34, 12, 2); c.fillRect(-4, -55, 9, 2); c.fillRect(8, -50, 7, 2);
  const ex = face * 2;
  c.fillStyle = '#121418'; c.beginPath(); c.roundRect(-16, -51, 32, 15, 5); c.fill();
  const eye = (cx, sgn) => { const cy = -43; c.save(); c.beginPath(); c.moveTo(cx - sgn * 9, cy - 7); c.lineTo(cx + sgn * 6, cy + 1.5); c.lineTo(cx + sgn * 9, cy + 9); c.lineTo(cx - sgn * 9, cy + 9); c.closePath(); c.clip(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx, cy, 5.2, 0, 6.3); c.fill(); c.restore(); };
  eye(ex - 7, 1); eye(ex + 7, -1);
  c.strokeStyle = col; c.lineWidth = 7;
  const fist = (x, y) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, 7, 0, 6.3); c.fill(); };
  if (P === 'dash') { fist(-27, -46); fist(28, -45); }
  else { fist(-27, -33); fist(27, -33); }
  if (f && f.st && f.st.brArch > time) {      // the archer on the castle
    c.save(); c.translate(0, -76); c.scale(1.5, 1.5); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -13); c.stroke(); c.beginPath(); c.arc(0, -19, 5, 0, 7); c.fill();
    c.beginPath(); c.moveTo(0, -11); c.lineTo(10 * face, -12); c.stroke();
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 2.5; c.beginPath(); c.arc(10 * face, -12, 8, face > 0 ? -1.3 : 1.84, face > 0 ? 1.3 : 4.44); c.stroke(); c.restore();
  }
  if (f && f.shield > 0 && f.st && f.st.brWall > time) { c.save(); c.globalAlpha = .22; c.fillStyle = '#4da3ff'; c.beginPath(); c.arc(0, -38, 52, 0, 6.3); c.fill(); c.globalAlpha = .95; c.strokeStyle = '#7cc4ff'; c.lineWidth = 4; c.beginPath(); c.arc(0, -38, 52, 0, 6.3); c.stroke(); c.restore(); }
  if (f && f.st && f.st.brGuard > time) { c.save(); c.globalAlpha = .9; c.strokeStyle = '#9ecbff'; c.lineWidth = 3; c.setLineDash([8, 6]); c.lineDashOffset = -t * 40; c.beginPath(); c.arc(0, -38, 60, 0, 6.3); c.stroke(); c.restore(); }
}
let BR_F = null;
{ const ds = drawStick; drawStick = function (c, id, col, ang) { if (id !== 'brute') return ds.apply(this, arguments); c.save(); c.scale(.67, .67); try { bruteArt(c, col, Math.cos(ang) >= 0 ? 1 : -1, BR_F); } finally { c.restore(); } }; }
{ const df = drawFighter; drawFighter = function (f) {
    if (f.h && f.h.id === 'brute') { f.big = 1.3; BR_F = f; } else BR_F = null;
    try { df.apply(this, arguments); } finally { BR_F = null; }
    if (f.st && f.st.brMk && f.st.brMk.n > 0 && !f.dead) { ctx.save(); ctx.translate(f.x, f.y - 112); ctx.scale(.75, .75); ctx.translate(-f.x, -(f.y - 112)); const y = f.y - 112; ctx.fillStyle = 'rgba(12,14,19,.85)'; ctx.beginPath(); ctx.roundRect(f.x - 40, y - 18, 80, 30, 9); ctx.fill();
      for (let i = 0; i < 3; i++) { const x = f.x - 24 + i * 24, on = i < f.st.brMk.n; ctx.fillStyle = on ? '#e9edf3' : 'rgba(255,255,255,.18)'; ctx.fillRect(x - 8, y - 5, 16, 13); ctx.fillRect(x - 9, y - 12, 5, 7); ctx.fillRect(x - 2.5, y - 12, 5, 7); ctx.fillRect(x + 4, y - 12, 5, 7); if (on) { ctx.fillStyle = '#121418'; ctx.fillRect(x - 3, y + 1, 6, 7); } }
      ctx.restore(); }
  }; }
{ const dm = drawMinion; drawMinion = function (m) {
    if (m.kind !== 'bsol') return dm.apply(this, arguments);
    const col = TC(m.team), face = Math.cos(m.aim || 0) >= 0 ? 1 : -1, sw = m.sw && time - m.sw < .2;
    const c = ctx; c.save(); c.translate(m.x, m.y + 16); c.scale(.6, .6);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 1, 14, 5, 0, 0, 6.3); c.fill();
    const s = Math.sin(m.bob || 0) * 5;
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -20); c.lineTo(-6 + s, 0); c.moveTo(0, -20); c.lineTo(6 - s, 0); c.moveTo(0, -20); c.lineTo(0, -38); c.stroke();
    c.beginPath(); c.arc(0, -46, 8, 0, 7); c.fill();
    c.fillStyle = '#9aa3b2'; c.beginPath(); c.arc(0, -48, 9, Math.PI, 0); c.fill(); c.fillRect(-10, -49, 20, 3);
    const ra = sw ? .9 : .3; c.beginPath(); c.moveTo(0, -34); c.lineTo(14 * face, -30); c.stroke();
    c.strokeStyle = '#dfe4ee'; c.lineWidth = 3; c.beginPath(); c.moveTo(14 * face, -30); c.lineTo((14 + Math.cos(-ra) * 14) * face, -30 + Math.sin(-ra) * 14); c.stroke();
    c.restore();
    ctx.fillStyle = '#0c0e13'; ctx.fillRect(m.x - 12, m.y - 26, 24, 5); ctx.fillStyle = col; ctx.fillRect(m.x - 11, m.y - 25, 22 * clamp(m.hp / m.max, 0, 1), 3);
  }; }
/* aim preview: the basic attack shows the dash line at its real length right now (passive x7, 구르기, awakening) */
const brDashLen = f => { const aw = f.awT > 0; let k = aw ? 4.5 : 1; if (f.st && f.st.brBig) k *= 7; if (f.st && f.st.brRoll) k *= aw ? 14 : 7; return BR.dash * k; };
{ const bs = basicSpec; basicSpec = function (f) { if (f.h && f.h.id === 'brute') return R('dash', { len: brDashLen(f), w: 44 }); return bs.apply(this, arguments); }; }
PVS['brute:4'] = R('dash', { len: BR.dash * 7, w: 44 });
