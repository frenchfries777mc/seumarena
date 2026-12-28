/* ===== 아이시 · 눈 (user spec 2026-12-11, mockup https://claude.ai/artifact/Sv5JBgVRZc5oJM52Di4qHm, approved "그렇게 적용").
   Body = three stacked snowballs, each 2,500 health (shown). The top ball takes the hits; when it is gone the one below is the top.
   Top ball decides speed and damage: 3 balls x0.8 speed / +25 % dmg, 2 balls x1.05 / +5 %, 1 ball x1.32 / -10 %.
   빙결 (frost) stacks: 5 on one enemy -> that enemy 33 % slower for 1 s, stacks reset (one 'fill' counts for awakening).
   Numbers marked TEMP were not in the spec. Skill 4/5, 용법, 의도: empty in the spec (user decides). Unlock: not decided (locked, TEMP). ===== */
WEAPON_PERSONA_NAME.icy = '아이시';
WEAPONS.icy = { id: 'icy', name: '눈덩이', kind: 'gun', dmg: 16, cd: 1.4, bulletSpeed: 900, life: 1, shape: 'icysnow', desc: '눈덩이 5개' };      // TEMP: 200 dmg per ball, .9 s, ~7 tiles (중장거리)
const IC = { seg: 3, spd: [1.32, 1.05, .8], dmgX: [.9, 1.05, 1.25], fill: 5, slowT: 1, slow: .67, regen: 1, roll: 100 / 3125, rollAw: 10 / 3125, awPer: 6,      /* 75 shown = 6 units (x12.5) */
  wind: 2.6 * T, windT: 1.25, windAw: 1.25, icDiv: 8, icDivAw: 7, icR: 46, icDmg: 16, ultN: 15, ultArea: 4 * T, ultRange: 10 * T, icHit: 2, icHitAw: 3 };      // TEMP: 겨울바람 radius 2.6 tiles, icicle radius 46 px, icicle dmg 200
function icBars(f, x, y, w, col) {      // the health bar over the head in three slots, bottom ball on the left, top ball (the one hit first) on the right (user 2026-12-17): each slot is that ball's own health, with its own white trail
  const seg = f.mhp / IC.seg, gap = 3, sw = (w - gap * 2) / 3, now = performance.now(), b = f.st.ib;
  const g = f._igh || (f._igh = [1, 1, 1]), t = f._igt || (f._igt = [0, 0, 0]), lv = f._igl || (f._igl = [1, 1, 1]), dt = Math.min(.05, (now - (f._igd || now)) / 1000); f._igd = now;
  for (let i = 0; i < 3; i++) {
    const bx = x + i * (sw + gap), v = Math.max(0, Math.min(1, (b[i] || 0) / seg));
    if (lv[i] !== v) { lv[i] = v; t[i] = now; }
    if (g[i] <= v || f.dead) g[i] = v; else if (now - t[i] > 380) g[i] = Math.max(v, g[i] - .9 * dt * 3);
    ctx.fillStyle = '#1d2433'; ctx.beginPath(); ctx.roundRect(bx, y, sw, 7, 3); ctx.fill();
    if (g[i] > v) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.roundRect(bx, y, Math.max(0, sw * g[i]), 7, 3); ctx.fill(); }
    if (v > 0) { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(bx, y, Math.max(0, sw * v), 7, 3); ctx.fill(); }
  }
}
const icN = f => (f.st.ib ? f.st.ib.length : 3);
const icX = (f, a) => a[Math.max(0, Math.min(2, icN(f) - 1))];
function icFrost(f, e, k) {      // add k frost on e (by f)
  if (!e || e.minion || e.dead || e.team === f.team) return;
  const s = e.st.icF && e.st.icF.by === f ? e.st.icF : (e.st.icF = { by: f, n: 0 });
  s.n += k; s.t = time;
  if (s.n >= IC.fill) { s.n = 0; buff(e, 'slow', IC.slowT, IC.slow); ring(e.x, e.y + BODY, 44, '#9fe0ff', .35); awGain(f, 'icfill', 1); }
}
const icStacks = (f, e) => (e && e.st && e.st.icF && e.st.icF.by === f ? e.st.icF.n : 0);
function icBalls(f) {      // keep the per-ball health in step with f.hp (damage comes off the top, healing fills from the bottom)
  const seg = f.mhp / IC.seg; if (!f.st.ib) f.st.ib = [seg, seg, seg];
  const b = f.st.ib; let sum = b.reduce((a, v) => a + v, 0), d = f.hp - sum;
  if (d < -0.001) { while (d < 0 && b.length) { const top = b.length - 1, take = Math.min(b[top], -d); b[top] -= take; d += take; if (b[top] <= 0.001) { b.pop(); f.st.icFull = null; } } if (!b.length) b.push(Math.max(1, f.hp)); }
  else if (d > 0.001) { for (let i = 0; i < b.length && d > 0; i++) { const add = Math.min(seg - b[i], d); b[i] += add; d -= add; } }
  sum = b.reduce((a, v) => a + v, 0); f.hp = Math.max(f.dead ? f.hp : 1, sum);
  const full = b[b.length - 1] >= seg - 0.01; if (full && f.st.icFull == null) f.st.icFull = time; if (!full) f.st.icFull = null;
}
function icStack(f, hp) { const b = f.st.ib; if (!b || b.length >= 3) return false; b.push(Math.max(1, hp)); f.hp = b.reduce((a, v) => a + v, 0); f.st.icFull = null; burst(f.x, f.y - 60, '#ffffff', 10, 160); return true; }
hero('icy', { p: ['눈사람', '눈덩이 3개로 된 몸 (눈덩이마다 체력 3,125) · 맨 위 눈덩이부터 깎임 · 맨 위 눈덩이에 따라 이동속도와 피해가 달라짐 (3개: 이동속도 0.8 피해 +25% · 2개: 1.05 +5% · 1개: 1.32 -10%) · 일반 공격이 맞으면 빙결 +1, 한 상대에게 빙결 5개 -> 1초 동안 33% 느려지고 빙결 초기화 · 맨 위 눈덩이 체력이 다 찬 뒤 1초 동안 공격도 피격도 없으면 눈덩이 하나가 다시 생김'],
  spd: f => icX(f, IC.spd),
  pre(f, o) {
    const base = f.h.dmg * icX(f, IC.dmgX);
    o.dmgAt = (b, e) => base + (f.awT > 0 ? IC.awPer * icStacks(f, e) : 0);
    const old = o.onHit; o.onHit = (e, b, d) => { icFrost(f, e, 1); if (old) old(e, b, d); };
    return o;
  },
  atk(f, ang) {      // 연발: the next attack throws its balls in one straight line, one after another
    if (!f.st.icLine) return;
    f.st.icLine = 0; const n = f.awT > 0 ? 10 : 5;
    seq(f, n, .07, () => { if (!f.dead) emit(f, ang, { count: 1, fan: 0 }); });
    return true;
  },
  tick(f) {
    if (f.dead) return; icBalls(f);
    const b = f.st.ib, quiet = Math.min(time - (f.lastFire == null ? -9 : f.lastFire), time - (f.lastHit == null ? -9 : f.lastHit));
    if (b.length < 3 && f.st.icFull != null && time - f.st.icFull >= IC.regen && quiet >= IC.regen) { icStack(f, f.mhp / IC.seg); say(f, '눈덩이 +1', '#dff4ff'); }
  },
  ult: ['고드름', '조준한 아주 넓은 범위에 고드름 15개가 떨어짐 · 맞은 상대 빙결 +2', [IC.ultArea, IC.ultRange], f => {      /* user 2026-12-12: aimed wide area, 15 icicles (was: whole map, map tiles / 8) */
    const aw = f.awT > 0, p = aimPt(f, IC.ultRange);
    fx('skillring', p.x, p.y, { color: '#9fe0ff', r: IC.ultArea });
    for (let i = 0; i < IC.ultN; i++) { const a = rnd(0, 6.283), d = IC.ultArea * Math.sqrt(Math.random()), x = clamp(p.x + Math.cos(a) * d, T * .5, WW - T * .5), y = clamp(p.y + Math.sin(a) * d, T * .5, WH - T * .5);
      strike(f, x, y, IC.icR, .5 + i * .06 + rnd(0, .2), s => { const hit = circ(f, s.x, s.y, IC.icR, IC.icDmg, { quiet: 1 }) || []; for (const e of hit) icFrost(f, e, aw ? IC.icHitAw : IC.icHit); { const k = trk(f); if (k && k.fx === 'ultHeal' && !f.dead && Math.hypot(f.x - s.x, f.y - s.y) <= IC.icR + 20) { heal(f, f.mhp * k.a[0] / 100 / STAT_X); f.st.trT = time; burst(f.x, f.y, "#8dff7c", 8, 120); } }      /* 특성 얼음 샘 */ burst(s.x, s.y, '#dff4ff', 6, 140); }, '#9fe0ff'); }
  }],
  skills: [
    [1, '연발', 'buff', '다음 일반 공격의 눈덩이 5개가 부채꼴이 아니라 일직선으로 일정한 간격을 두고 날아감 (빙결 효과는 같음)', [0, 6 * T], f => { f.st.icLine = 1; f.fireCd = 0; say(f, '연발', '#dff4ff'); }],
    [2, '겨울바람', 'hit', '자신 주변에 1.25초 동안 넓은 얼음 장판 · 들어온 상대 빙결 +1 (상대마다 한 번)', [0, 0], f => {
      const r = IC.wind * (f.awT > 0 ? IC.windAw : 1), got = new Set();
      zone({ by: f, x: f.x, y: f.y, r, t: IC.windT, t0: IC.windT, col: '#bfe8ff', op: .45, kind: 'icewind', fn: z => { for (const e of foes(f)) if (!e.dead && !got.has(e) && inZone(z, e)) { got.add(e); icFrost(f, e, 1); } } });
    }],
    [3, '눈 굴리기', 'buff', '위에 체력 100짜리 눈덩이 하나를 바로 세움 (아래 눈덩이 체력은 그대로, 회복될 때는 둘 다 회복) · 눈덩이가 3개면 쓰이지 않음', [0, 0], (f, a, i) => {
      if (!f.st.ib || f.st.ib.length >= 3) { f.scd[i] = 0; return false; }
      const seg = f.mhp / IC.seg;
      if (f.awT > 0) { f.st.ib[f.st.ib.length - 1] = seg; icStack(f, seg * IC.rollAw); } else icStack(f, seg * IC.roll);
    }]
  ]
});
HEROES.icy.name = '아이시';
HEROES.icy.count = 5; HEROES.icy.fan = .9;      // TEMP fan width (넓은 부채꼴)
HEROES.icy.hp = 1875 * STAT_X;      // 3 x 3,125 shown (2026-12-11 health up ~25%, was 3 x 2,500)
HEROES.icy.spec4 = HEROES.icy.spec5 = '(정해지지 않음)';      // spec: 스킬 4, 5, 용법, 의도 empty
ACTIVE_HEROES.push('icy');
AW_COND.icy = { kind: 'icfill', need: 4 };      // fill an enemy's frost 4 times (duel: 4 x AW_DUEL_K .6 = 2)
AW_BOOST.icy = {};
NEW_LOCKED.push('icy');
/* ---------- art: the snowman (no hands or feet, user 2026-12-11) ---------- */
function icyArt(c, face, n, aw) {
  const R = [15, 12, 9], col = aw ? '#e2f4ff' : '#f2f6fa'; let cy = 0; const ys = [];
  for (let i = 0; i < n; i++) { cy -= R[i]; ys.push(cy); cy -= R[i] * .75; }
  c.fillStyle = col; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(0, ys[i], R[i], 0, 6.3); c.fill(); }
  const mid = n >= 2 ? 1 : 0, my = ys[mid], mr = R[mid];
  c.strokeStyle = '#6b4423'; c.lineCap = 'round';
  const br = (p, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
  br([-mr + 1, my, -mr - 11, my - 7], 1.6); br([-mr - 6, my - 4, -mr - 8, my - 10], 1.2); br([mr - 1, my, mr + 12, my - 5], 1.6); br([mr + 6, my - 2, mr + 9, my - 8], 1.2);
  c.fillStyle = '#16181f'; for (let i = 0; i < n - 1; i++) for (const d of [-3, 3]) { c.beginPath(); c.arc(0, ys[i] + d, 1, 0, 6.3); c.fill(); }
  const hy = ys[n - 1], hr = R[n - 1];
  c.save(); c.scale(face, 1);
  for (const sx of [-.35, .35]) { c.beginPath(); c.arc(sx * hr, hy - hr * .2, 1.3, 0, 6.3); c.fill(); }
  for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(k * hr * .18, hy + hr * .42 - Math.abs(k) * .9, .8, 0, 6.3); c.fill(); }
  c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(0, hy - 1.5); c.lineTo(hr + 7, hy + .5); c.lineTo(0, hy + 1.5); c.closePath(); c.fill();
  c.restore();
  c.fillStyle = '#16181f'; c.beginPath(); c.roundRect(-hr * 1.05, hy - hr - 2, hr * 2.1, 3, 1.5); c.fill(); c.beginPath(); c.roundRect(-hr * .65, hy - hr - 14, hr * 1.3, 13, 1.5); c.fill();
  c.fillStyle = aw ? '#7fd8ff' : '#c8202c'; c.fillRect(-hr * .65, hy - hr - 5, hr * 1.3, 2.4);
  if (aw) { c.strokeStyle = 'rgba(200,240,255,.9)'; c.lineWidth = .8; for (let k = 0; k < 6; k++) { const a = k * 1.047; c.beginPath(); c.moveTo(Math.cos(a) * 21, ys[0] + Math.sin(a) * 10.5); c.lineTo(Math.cos(a) * 26, ys[0] + Math.sin(a) * 13); c.stroke(); } }
}
let IC_F = null;
{ const ds = drawStick; drawStick = function (c, id, col, ang, walk, swing, t, cos) { if (id !== 'icy') return ds.apply(this, arguments);
    c.save(); c.scale(.85, .85); try { icyArt(c, Math.cos(ang) >= 0 ? 1 : -1, IC_F ? icN(IC_F) : 3, IC_F ? IC_F.awT > 0 : (typeof TK_AW !== 'undefined' && TK_AW)); } catch (e) { quietErr(e); } finally { c.restore(); } }; }
{ const df = drawFighter; drawFighter = function (f) { IC_F = f.h && f.h.id === 'icy' ? f : null; try { df.apply(this, arguments); } finally { IC_F = null; }
    if (f.dead || !f.st || !f.st.icF || !f.st.icF.n) return; if (!visibleTo(f, VIEW) && f !== player) return;      // frost stacks over the enemy's head: 5 hexagons
    const s = f.st.icF, c = ctx; c.save(); for (let i = 0; i < IC.fill; i++) { const x = f.x + (i - 2) * 13, y = f.y - 128; c.fillStyle = i < s.n ? '#7fd8ff' : 'rgba(255,255,255,.2)'; c.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047 - .52; c.lineTo(x + Math.cos(a) * 5.5, y + Math.sin(a) * 5.5); } c.fill(); } c.restore(); }; }
{ const dsh = drawShot; drawShot = function (b) { if (b.shape !== 'icysnow') return dsh.apply(this, arguments);
    const c = ctx, a = b.vx != null ? Math.atan2(b.vy, b.vx) : b.ang, r = 8 * (b.o && b.o.awr || 1); c.save(); c.translate(b.x, b.y); c.rotate(a);
    c.globalAlpha = .35; c.fillStyle = '#dff2ff'; for (let k = 1; k < 4; k++) { c.beginPath(); c.arc(-r * 1.6 * k, 0, r * (1 - k * .22), 0, 6.3); c.fill(); }
    c.globalAlpha = 1; c.fillStyle = '#f2f6fa'; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.fill(); c.restore(); return true; }; }
/* lock box: tail.js says it comes from the season draw */
{ const dz = drawBall; drawBall = function (c) {      // falling icicles over their landing spots (고드름)
    dz.apply(this, arguments);
    for (const s of strikes) { if (s.col !== '#9fe0ff' || !s.by || !s.by.h || s.by.h.id !== 'icy') continue;
      const k = Math.max(0, s.t / s.max), y = s.y - 20 - k * 260; c.save(); c.globalAlpha = Math.min(1, (1 - k) * 3);
      c.fillStyle = '#bfe8ff'; c.beginPath(); c.moveTo(s.x - 11, y - 70); c.lineTo(s.x + 11, y - 70); c.lineTo(s.x, y + 14); c.closePath(); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(s.x - 5, y - 70); c.lineTo(s.x + 1, y - 70); c.lineTo(s.x - 1, y - 10); c.closePath(); c.fill(); c.restore(); }
  }; }
/* 연발 공격 미리보기: while 연발 is ready the normal attack preview is one straight line with the balls on it (user 2026-12-11) */
{ const bs = basicSpec; basicSpec = function (f) { if (f && f.h && f.h.id === 'icy' && f.st && f.st.icLine) return R('line', { len: f.h.range, w: 26, dots: f.awT > 0 ? 10 : 5 }); return bs.apply(this, arguments); }; }
/* 겨울바람 장판: flat ice floor with cracked ice plates, frost spikes on the rim, snowflakes and swirling wind streaks (user: "원만 있다") */
function drawIceWind(z) {
  const c = ctx, a = Math.min(1, z.t / .25) * Math.min(1, ((z.t0 || 1.25) - z.t) / .12), now = performance.now() / 1000, r = z.r, sd = z.x * .13 + z.y * .07;
  if (!(a > 0)) return;
  c.save(); c.translate(z.x, z.y);
  c.globalAlpha = a * .5; c.fillStyle = '#9fd8ff'; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.fill();
  c.globalAlpha = a * .55; c.fillStyle = '#d8f1ff';      // ice plates
  for (let i = 0; i < 7; i++) { const an = sd + i * 2.39996, d = r * (.2 + .5 * ((i * 37) % 10) / 10), pr = r * .2;
    c.beginPath(); for (let k = 0; k < 6; k++) { const q = an + k * 1.047, w = pr * (.75 + .25 * Math.sin(i * 3 + k)); c.lineTo(Math.cos(an) * d + Math.cos(q) * w, Math.sin(an) * d * .85 + Math.sin(q) * w); } c.fill(); }
  c.globalAlpha = a * .9; c.fillStyle = '#ffffff';      // frost spikes on the rim
  const n = 22; for (let i = 0; i < n; i++) { const an = i / n * 6.283 + sd, h = r * (.1 + .07 * ((i * 7) % 3)), w = .1;
    c.beginPath(); c.moveTo(Math.cos(an - w) * r, Math.sin(an - w) * r); c.lineTo(Math.cos(an) * (r - h), Math.sin(an) * (r - h)); c.lineTo(Math.cos(an + w) * r, Math.sin(an + w) * r); c.fill(); }
  c.strokeStyle = '#ffffff'; c.lineCap = 'round';      // wind streaks circling
  for (let i = 0; i < 4; i++) { const st = now * 2.2 + i * 1.57, rr = r * (.45 + .12 * (i % 2)); c.globalAlpha = a * .7; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, rr, st, st + .9); c.stroke(); }
  c.fillStyle = '#ffffff';      // snowflakes (six-arm, flat)
  for (let i = 0; i < 6; i++) { const an = sd * 2 + i * 1.047 + now * .6, d = r * .7, x = Math.cos(an) * d, y = Math.sin(an) * d * .85, s = 9;
    c.globalAlpha = a; c.save(); c.translate(x, y); c.rotate(now + i);
    for (let k = 0; k < 6; k++) { c.rotate(1.047); c.fillRect(-1.5, 0, 3, s); c.fillRect(-4, s * .55, 8, 2.4); }
    c.beginPath(); c.arc(0, 0, 3, 0, 6.3); c.fill(); c.restore(); }
  c.restore();
}
{ const dz = drawZoneArt; drawZoneArt = function (z) { if (z && z.kind === 'icewind') { drawIceWind(z); return true; } return dz.apply(this, arguments); }; }

/* online guests (user 2026-12-25: the ball count did not change): the host now sends how many body balls are left and the frost stacks, the guest draws them */
{ const sf = snapFighter; snapFighter = function (f) { const s = sf.apply(this, arguments); if (f.st && f.st.ib) s.ib = f.st.ib.length; if (f.st && f.st.icF && f.st.icF.n) s.icf = f.st.icF.n; return s; }; }
{ const ap = applySnap; applySnap = function (snap) { const r = ap.apply(this, arguments);
    try { snap.f.forEach((d, i) => { const f = fighters[i]; if (!f || !f.st) return; if (d.ib) { const seg = f.mhp / IC.seg, n = d.ib; f.st.ib = Array.from({ length: n }, (_, k) => k < n - 1 ? seg : Math.max(1, Math.min(seg, f.hp - (n - 1) * seg))); /* 2026-12-28 (user: the bar did not go down online): lower balls full, the top one holds what is left of f.hp */ } if (d.icf) f.st.icF = { n: d.icf }; }); } catch (e) { quietErr(e); }
    return r; }; }
