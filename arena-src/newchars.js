/* ===== 새 캐릭터 2명 (user spec 2026-12-03, mockup https://claude.ai/artifact/WEpzZ9DyE67e5z4pZ8xHJk): 현상금 사냥꾼 (bounty) + 흑기사 (nightknight).
   GAME ARTIFACT ONLY (no PR). Numbers the user gave are used as given; every number marked TEMP is a placeholder the user did not give.
   Display damage = units x 10 (melee) or x 12.5 (ranged, DMG_RANGED). ===== */
WEAPON_PERSONA_NAME.bounty = '현상금 사냥꾼'; WEAPON_PERSONA_NAME.nightknight = '흑기사';
WEAPONS.bounty = { id: 'bounty', name: '리볼버', kind: 'gun', dmg: 9, cd: .3, bulletSpeed: 1050, life: 1.1, shape: 'bhshot', desc: '6발 리볼버' };      // dmg 9 = 112 TEMP
WEAPONS.nightknight = { id: 'nightknight', name: '밤의 대검', kind: 'melee', dmg: 34, cd: .6, range: 118, kbMult: 2.2, shape: 'bkblade', desc: '보라색 대검' };      // dmg 40 = 400, cd .8 x .65 = .52 s (user 2026-12-03: shorter), range: TEMP
const BH = { ammo: 6, reload: 1.2, gap: 1.5, life: 1.5, mem: 1, memT: 4, markX: .25, perB: .1, spdB: .06, maxB: 10, lasso: 16, lassoAw: 40, lassoR: 8 * T, cowT: 1.5, cowHp: .2, exec: .18 };
   // TEMP: gap between hits that still counts as 'in a row' (1.5 s), 기억력 buff time 4 s, mark bonus +25 %, each bounty +5 % damage/hp & -5 % skill cd (+3 % speed), max 10 bounties, lasso 200 dmg, range 8 tiles
const BK = { heal: .05, d2: 3, d4: 2, blink: 3 * T, blinkDmg: 25, blinkR: 95, d4Dmg: 30, d4R: 115, bleed: 2.5, ultT: 5, ultX: 1.333, near: 2.5 * T, see: 6 * T };
   // TEMP: 은신처 250 dmg r 95 + slow 40 % 1.5 s, 날카로움 300 dmg r 115, 달빛 reveal radius 6 tiles (awakened: whole map), invisible unless a foe is within 2.5 tiles

/* ---------- 현상금 사냥꾼 ---------- */
const NS_HOOK = {};      // skin hooks (newskins.js)
const bhB = f => Math.min(BH.maxB, (f.st && f.st.bhB) || 0);
const bhMarked = (e, f) => !!(e && e.st && e.st.bhMk && e.st.bhMk.by === f && e.st.bhMk.t > time);
const bhLife = f => BH.life + (f.st.bhMem > time ? BH.mem : 0);
function bhMark(f, e) {      // put (or refresh) a mark on e
  if (!e || e.minion || e.dead) return;
  const had = bhMarked(e, f);
  e.st.bhMk = { by: f, t: time + bhLife(f), t0: time };
  if (!had) { awGain(f, 'bhmark', 1); ring(e.x, e.y + BODY, 40, '#ff4d4d', .3); if (f.awT > 0 && f.st.bhMem > time) buff(e, 'slow', 1, .8); }      // 각성 기억력: marked enemy -20 % speed for 1 s (user 2026-12-03)
}
function bhHit(f, e) {      // basic hit: 3 in a row on the same enemy -> mark; a marked enemy hit again keeps the mark
  if (!e || e.minion || e.dead) return;
  if (bhMarked(e, f)) { e.st.bhMk.t = time + bhLife(f); return; }
  const c = e.st.bhC && e.st.bhC.by === f && time - e.st.bhC.t <= BH.gap ? e.st.bhC : (e.st.bhC = { by: f, n: 0, t: time });
  c.n++; c.t = time; if (c.n >= 3) { c.n = 0; bhMark(f, e); }
}
hero('bounty', { p: ['현상금', '같은 상대를 일반 공격으로 3번 연속 맞히면 표식 · 표식이 있는 상대는 더 큰 피해를 받음 (마지막으로 맞힌 뒤 1.5초가 지나면 사라짐) · 표식이 있는 상대를 쓰러뜨리면 머리 위에 현상금이 하나씩 쌓임 · 현상금마다 공격 쿨타임 5% 감소, 공격력·체력·이동속도 증가, 스킬 쿨타임 감소 · 죽으면 현상금이 모두 사라짐'],
  spd: f => 1.175 * (1 + BH.spdB * bhB(f)),
  cdf: f => BH_CD * (1 - .05 * bhB(f)),
  cdMul: f => 1 - BH.perB * bhB(f),
  pre(f, o) {
    const big = f.st.bhLast; f.st.bhLast = 0;
    const base = f.h.dmg * (1 + BH.perB * bhB(f)), mx = big ? BH.markX * 2.5 : BH.markX;
    o.dmgAt = (b, e) => base * (bhMarked(e, f) ? 1 + mx : 1);
    o.shape = big ? 'bhbig' : 'bhshot';
    const old = o.onHit; o.onHit = (e, b, d) => { bhHit(f, e); if (big && f.awT > 0 && !e.minion && !e.dead && e.hp <= e.mhp * BH.exec) { say(f, '현상금 회수!', '#ffd34d'); damage(e, e.hp + 1, f, { px: 1, raw: 1 }); } if (old) old(e, b, d); };
    if (big) { o.r = 10; o.wb = 1; o.spd = f.h.bspd * 1.15; fx('skillring', f.x, f.y + BODY, { color: '#ffd34d', r: 50 }); }
    return o;
  },
  atk(f) {      // the 6-shot cylinder: the 6th shot starts a 1.2 s reload
    if (f.st.bhAm == null) f.st.bhAm = BH.ammo;
    if (f.st.bhAm <= 0) { f.fireCd = Math.max(f.fireCd, (f.st.bhRl || time) - time); return true; }
    f.st.bhAm--; if (f.st.bhAm <= 0) { f.st.bhRl = time + BH.reload; f.fireCd = BH.reload; }
  },
  tick(f) { if (f.st.bhAm != null && f.st.bhAm <= 0 && time >= (f.st.bhRl || 0)) f.st.bhAm = BH.ammo; if (f.bhMhp0 == null) f.bhMhp0 = f.mhp; },
  spawn(f) { if (f.bhMhp0 != null) { f.mhp = f.bhMhp0; f.hp = Math.min(f.hp, f.mhp); } },      // bounty gone on death: max hp back to normal
  onKill(f, e) {
    if (!bhMarked(e, f) || bhB(f) >= BH.maxB) return;
    if (f.bhMhp0 == null) f.bhMhp0 = f.mhp;
    f.st.bhB = bhB(f) + 1; const m = f.bhMhp0 * (1 + BH.perB * f.st.bhB); f.hp += m - f.mhp; f.mhp = m;
    say(f, '현상금 +1', '#ffd34d'); burst(f.x, f.y - 70, '#ffd34d', 10, 200);
  },
  ult: ['밧줄', '큰 올가미를 던짐 (벽을 부수며 날아감) · 맞은 상대에게 표식을 남기고 날아간 거리의 절반만큼 끌어당긴 뒤 1초 기절, 이어서 4초 동안 50% 느려짐', [0, 8 * T], (f, a) => {
    emit(f, a, { skill: 1, dmg: BH.lasso + (f.awT > 0 ? BH.lassoAw : 0), r: 16, range: BH.lassoR, spd: 900, shape: 'lasso', wb: 1,
      onHit: e => { if (e.minion) return; bhMark(f, e); const d = Math.hypot(e.x - f.x, e.y - f.y), pull = Math.max(0, d / 2 - 20);
        lunge(e, angTo(e, f), pull, .25, { fly: 1, skill: 0, onHit: () => {} }); buff(e, 'stun', 1); later(1, () => { if (!e.dead) buff(e, 'slow', 4, .5); }, f);
        f.st.bhRope = { e, t: time + .45 }; } });
  }],
  skills: [
    [1, '재장전', 'buff', '남은 탄을 바로 6발로 채움 (재장전 중이면 바로 끝남)', [0, 60], f => { f.st.bhAm = BH.ammo; f.st.bhRl = 0; f.fireCd = 0; say(f, '찰칵', '#ffe08a'); }],
    [2, '기억력', 'buff', '모든 표식이 1초 더 오래 남음 (4초 동안)', [0, 60], f => {
      f.st.bhMem = time + BH.memT;
      for (const e of fighters) if (bhMarked(e, f)) { e.st.bhMk.t += BH.mem; if (f.awT > 0) buff(e, 'slow', 1, .8); }
    }],
    [3, '소 몰기', 'buff', '1.5초 동안 무적 · 끝나면 체력 20% 잃음', [0, 60], f => {
      buff(f, 'inv', BH.cowT); f.st.bhCow = time + BH.cowT;
      later(BH.cowT, () => { if (f.dead) return; f.hp = Math.max(1, f.hp - f.mhp * BH.cowHp); f.lastHit = time; addText({ x: f.x, y: f.y - 70, txt: String(Math.round(f.mhp * BH.cowHp)), life: .7, color: '#ff5d5d' });
        if (f.awT > 0) { buff(f, 'stealth', 1); buff(f, 'haste', 1, 1.33); } }, f);
    }],
    [4, '마지막 한 발', 'buff', '다음 일반 공격이 2배 크기의 탄 · 표식 추가 피해 2.5배 · 벽을 부수며 날아감', [0, 60], f => { f.st.bhLast = 1; say(f, '마지막 한 발', '#ffd34d'); }]
  ]
});
const BH_CD = .3 / ATK_CD_MUL;      // so the real cooldown is 0.3 s
HEROES.bounty.name = '현상금 사냥꾼';
HEROES.bounty.hp = 840 * STAT_X;      // x HP_SCALE .5 = 4200 in game (the user's number)
ACTIVE_HEROES.push('bounty');
AW_COND.bounty = { kind: 'bhmark', need: 10 };
AW_BOOST.bounty = { shot(f, o) { if (!o.skill) o.pair = 1; return o; } };      // 각성 일반 공격: one more bullet beside each shot

/* ---------- 흑기사 ---------- */
const bkBleed = (f, e, t) => { if (!e || e.minion || e.dead) return; e.st.bkBl = time + t; seq(f, Math.round(t / .25), .25, () => { if (!e.dead && e.st.bkBl >= time - .01) withSrc('출혈', () => damage(e, BK.bleed, f, { quiet: 1, raw: 1 })); }); };
function bkSwing(f, r, dmg, o) {      // a full circle swing
  f.swing = .22; f.st.bkSw = time; f.st.bkSa = f.aim; f.st.bkSr = r;
  return arc(f, f.aim, r, Math.PI, dmg, Object.assign({ kb: 520 }, o));
}
function bkDashTo(f, len, end) {      // dash toward the nearest enemy in reach (otherwise where I aim)
  const e = nearest(f, len + 2 * T, null, 0), a = e ? angTo(f, e) : f.aim, d = e ? Math.min(len, Math.max(30, dist(f, e) - 40)) : len;
  f.st.bkDash = time; lunge(f, a, d, Math.max(.16, d / 1400), { onHit: () => 'stop', end: g => end && end(g) });
}
hero('nightknight', { p: ['밤사냥', '일반 공격이 맞을 때마다 대쉬 쿨타임이 바로 돌아오고 체력 5% 회복'],
  spd: f => 1.45 * (f.awT > 0 && bushAt(f.x, f.y) ? 1.5 : 1),
  atk(f, ang) {
    const aw = f.awT > 0;
    const hits = bkSwing(f, f.h.range, f.h.dmg * awDmgM(f), { basic: 1 });
    if (hits.some(e => !e.minion)) { if (f.dcd > 0) f.st.bkShort = 1; f.dcd = 0; heal(f, f.mhp * BK.heal / STAT_X); }
    if (aw) for (const e of hits) if (!e.minion) { buff(f, 'inv', .1); bkBleed(f, e, 1.5); }      // 각성: 0.1 s invincible per hit + 1.5 s bleed
    return true;
  },
  onDeal(f, e, d, o) {
    if (e.minion || o.quiet) return;
    const lust = f.st.bkLust > time;
    awGain(f, 'bkhit', lust ? 2 : 1);
    if (lust && f.awT > 0) f.awT += .5;      // 각성 밤의 갈망
    if (f.st.bkEx && f.st.bkEx.t > time) f.st.bkEx.hit = 1;
  },
  onKill(f, e) {
    const x = f.st.bkEx; if (!x || x.t <= time || e.minion) return;
    if (++x.k >= 2 && !x.done) { x.done = 1; f.hp = f.giant && curMode === 'giant' ? Math.min(f.mhp, f.hp + f.mhp / GI_X.hp) : f.mhp; fx('heal', f.x, f.y - 40, { v: 0 }); say(f, '처형 완료', '#e9d8ff'); if (!(f.awT > 0)) awStart(f); }
  },
  tick(f) {
    if (f.awT > 0) { const near = foes(f).some(e => !e.minion && Math.hypot(e.x - f.x, e.y - f.y) < BK.near); if (!near) buff(f, 'stealth', .15); else unbuff(f, 'stealth'); }      // 각성: invisible until an enemy is close
  },
  ult: ['처형', '5초 동안 이동속도·공격력 33.3% 증가 · 그 안에 상대 2명을 쓰러뜨리면 체력 전부 회복 + 각성 · 못 하면 체력 33.3% 잃음', [0, 60], f => {
    buff(f, 'haste', BK.ultT, BK.ultX); buff(f, 'dmg', BK.ultT, BK.ultX);
    const x = f.st.bkEx = { t: time + BK.ultT, k: 0 };
    later(BK.ultT, () => { if (f.dead || x.done || f.st.bkEx !== x) return; f.hp = Math.max(1, f.hp - f.mhp * .333); f.lastHit = time; addText({ x: f.x, y: f.y - 70, txt: String(Math.round(f.mhp * .333)), life: .7, color: '#ff5d5d' }); }, f);
  }],
  skills: [
    [1, '밤의 갈망', 'buff', '1.2초 동안 상대를 맞힐 때마다 각성 게이지가 2배로 참', [0, 60], f => { f.st.bkLust = time + 1.2; say(f, '갈망', '#b98cff'); }],
    [2, '달빛 내린 곳', 'move', '가장 가까운 상대 쪽으로 대쉬 3배 거리만큼 돌진 · 끝나면 2.5초 동안 수풀에 숨은 상대가 모두 드러남', [0, 60], f => {
      const aw = f.awT > 0;
      bkDashTo(f, DASH_D * BK.d2 * (aw ? 1.5 : 1), g => { fx('skillring', g.x, g.y + BODY, { color: '#e9d8ff', r: aw ? 200 : 140 });
        for (const e of fighters) if (!e.dead && e.team !== g.team && bushAt(e.x, e.y) && (aw || Math.hypot(e.x - g.x, e.y - g.y) < BK.see)) buff(e, 'reveal', 2.5); });
    }],
    [3, '어둠의 은신처', 'move', '앞으로 짧게 순간이동 (벽도 지나감) · 내린 자리 주변 상대에게 피해를 주고 느리게 만듦', [0, 60], (f, a) => {
      let x = f.x + Math.cos(a) * BK.blink, y = f.y + Math.sin(a) * BK.blink;
      for (let s = BK.blink; s > 0 && blockedAt(x, y); s -= T / 4) { x = f.x + Math.cos(a) * s; y = f.y + Math.sin(a) * s; }
      if (blockedAt(x, y)) for (let s = BK.blink; s < BK.blink + 2 * T; s += T / 4) { const nx = f.x + Math.cos(a) * s, ny = f.y + Math.sin(a) * s; if (!blockedAt(nx, ny)) { x = nx; y = ny; break; } }
      if (blockedAt(x, y)) { x = f.x; y = f.y; }
      blinkTo(f, x, y); boom(f, f.x, f.y, BK.blinkR, BK.blinkDmg, { col: '#8a4cff', kb: 0, slow: [.6, 1.5] });
      if (f.awT > 0) buff(f, 'stealth', 1);
    }],
    [4, '날카로움', 'move', '대쉬 2배 거리만큼 돌진한 뒤 크게 한 바퀴 베기 · 맞은 상대는 3초 동안 0.25초마다 25 출혈 피해', [0, 60], (f, a) => {
      const aw = f.awT > 0, d = DASH_D * BK.d4;
      f.st.bkDash = time;
      lunge(f, a, d, d / 1400, { onHit: () => 'stop', end: g => {
        for (const e of bkSwing(g, BK.d4R, BK.d4Dmg)) if (!e.minion) bkBleed(g, e, 3);
        if (aw) later(.12, () => { if (!g.dead) bkDashTo(g, DASH_D * BK.d4); }, g);      // 각성: one more dash to the nearest enemy
      } });
    }]
  ]
});
HEROES.nightknight.name = '흑기사';
{ const td = tryDash; tryDash = function (f) { const sh = f.h && f.h.id === 'nightknight' && f.st && f.st.bkShort; const r = td.apply(this, arguments); if (r && sh) { f.st.bkShort = 0; if (f.dash) f.dash.v /= 1.75; } return r; }; }      // a dash refilled by a hit goes 1.75x shorter (user 2026-12-03)
HEROES.nightknight.hp = 900 * STAT_X;      // = 4500 in game
ACTIVE_HEROES.push('nightknight');
AW_COND.nightknight = { kind: 'bkhit', need: 30 };
AW_BOOST.nightknight = {};
Object.assign(PVS, {
  'bounty:1': R('self', { r: 40 }), 'bounty:2': R('self', { r: 40 }), 'bounty:3': R('self', { r: 50 }), 'bounty:4': R('line', { len: 640, w: 30 }), 'bounty:u': R('line', { len: BH.lassoR, w: 40 }),
  'nightknight:1': R('self', { r: 40 }), 'nightknight:2': R('dash', { len: DASH_D * BK.d2, w: 44 }), 'nightknight:3': R('dashEnd', { len: BK.blink, r: BK.blinkR, over: 1 }), 'nightknight:4': R('dashEnd', { len: DASH_D * BK.d4, r: BK.d4R }), 'nightknight:u': R('self', { r: 60 })
});
{ const bs = basicSpec; basicSpec = function (f) { if (f.h && f.h.id === 'nightknight') return R('self', { r: f.h.range }); return bs.apply(this, arguments); }; }

/* ---------- art ---------- */
/* the revolver as a pixel picture (user: "비트맵으로"): 1 cell = 1 unit, drawn without smoothing. Muzzle to the right, hand at the grip. */
const BH_GUN = [
  '..kk....................',
  '.ksk..kkkkkkkkkkkkkkkkkk',
  '.kssk.kLLLLLLLLLLLLLLLLk',
  '..kssksssssssssssssssssk',
  '...kccccckkkkkkkkkkkkkk.',
  '..kcLcLcck..............',
  '..kcccccck..............',
  '.kkcLcLcbk..............',
  'kwWWkkkkk.k.............',
  'kwWWWk..k.k.............',
  'kwWWWWk..kk.............',
  '.kwWWWk.................',
  '.kwWWWWk................',
  '..kwWWWk................',
  '...kkkk.................'
];
const BH_PAL = { k: '#15171c', L: '#c9ced8', s: '#7d8490', c: '#4e535c', b: '#d9a640', w: '#b8773e', W: '#7a4a22' };
const bhPix = (rows, pal) => { const cv = document.createElement('canvas'); cv.width = rows[0].length; cv.height = rows.length; const g = cv.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } })); return cv; };
let BH_GUN_CV = null, BH_SHOT_CV = null, BH_BIG_CV = null;
const BH_SHOT = ['..kkkk..', '.kbbbbBk', 'kbYbbbBB', '.kbbbbBk', '..kkkk..'];      // a brass bullet with a copper nose
const BH_SHOT_PAL = { k: '#6b4a12', b: '#e0b34a', Y: '#fff1b0', B: '#c06a2c' };
function bhGun(c, flip) {      // revolver in the same flat style as the other guns (drawGunShape): wooden grip, steel frame, round cylinder, long barrel, hammer
  c.save(); if (flip) c.scale(1, -1); const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  c.fillStyle = '#8a5a2e'; c.beginPath(); c.moveTo(-1, -1); c.lineTo(3.5, -1); c.quadraticCurveTo(3, 4, 4.5, 8); c.lineTo(-.5, 8.5); c.quadraticCurveTo(-2.5, 4, -1, -1); c.closePath(); c.fill();
  R(-.2, 1, 1.2, 6, '#b07a46');
  R(-2, -3.8, 8, 4.4, '#4a4d55'); R(-2, -3.8, 8, 1.3, '#6b6f78');
  c.fillStyle = '#5a5e67'; c.beginPath(); c.roundRect(5, -4.6, 6.5, 6.2, 2.4); c.fill();
  c.fillStyle = '#2a2b30'; for (const y of [-3, -.6]) { c.beginPath(); c.arc(8.2, y + .5, .9, 0, 6.3); c.fill(); }
  R(5, -4.6, 6.5, 1.2, '#8a8f99');
  R(11, -3.4, 11, 2.6, '#3a3c43'); R(11, -3.4, 11, 1, '#6b6f78'); R(21, -4.4, 1.2, 1.2, '#2a2b30');
  c.fillStyle = '#2a2b30'; c.beginPath(); c.moveTo(-2.5, -3.8); c.lineTo(-4.5, -6); c.lineTo(-2.8, -6.3); c.lineTo(-.6, -3.8); c.closePath(); c.fill();
  c.strokeStyle = '#2a2b30'; c.lineWidth = 1; c.beginPath(); c.arc(5.5, 2, 2.2, 0, Math.PI); c.stroke();
  c.restore();
}
function bhHat(c, tint) {      // cowboy hat + red bandana
  c.fillStyle = tint || '#8a5a2b'; c.beginPath(); c.moveTo(-17, -57); c.quadraticCurveTo(0, -61, 17, -57); c.lineTo(13, -54); c.lineTo(-13, -54); c.closePath(); c.fill();
  c.fillStyle = '#6e4520'; c.beginPath(); c.roundRect(-9, -70, 18, 14, [6, 6, 1, 1]); c.fill(); c.fillStyle = '#3a2410'; c.fillRect(-9, -60, 18, 3);
  c.fillStyle = '#d63a2f'; c.beginPath(); c.moveTo(-7, -45); c.lineTo(7, -45); c.lineTo(0, -38); c.closePath(); c.fill();
}
function bkHelm(c) {
  c.fillStyle = '#2a1d3d'; c.beginPath(); c.arc(0, -53, 11, Math.PI, 0); c.fill(); c.fillRect(-11, -53, 22, 9);
  c.fillStyle = '#c48bff'; c.fillRect(PERSONA_FACE > 0 ? 0 : -10, -55, 10, 2.6);
  c.fillStyle = '#2a1d3d'; c.beginPath(); c.moveTo(-3, -64); c.lineTo(0, -76); c.lineTo(3, -64); c.fill();
  c.fillStyle = '#8a4cff'; c.beginPath(); c.moveTo(-1, -66); c.lineTo(0, -74); c.lineTo(1, -66); c.fill();
}
function bkCape(c, face, t) {
  const w = Math.sin(t * 4) * 2;
  c.save(); c.scale(face, 1);
  c.fillStyle = '#1a1230'; c.beginPath(); c.moveTo(-4, -38); c.lineTo(5, -38); c.lineTo(-6 + w, -4); c.lineTo(-24 + w, -2); c.closePath(); c.fill();
  c.fillStyle = '#5a2fa8'; c.beginPath(); c.moveTo(-3, -37); c.lineTo(4, -37); c.lineTo(-8 + w, -8); c.lineTo(-20 + w, -6); c.closePath(); c.fill();
  c.restore();
}
function bkScarf(c, face, t, part) {      // 목도리 (user 2026-12-03, idea 1 of https://claude.ai/artifact/E4H2S2GsUetbmUPbvfPvpY): starry scarf, knot at the neck, two wavy tails
  c.save(); c.scale(face, 1);
  if (part === 'back') {
    for (const [k, col, y0, len, wd] of [[0, '#2a1d5e', -43, 46, 4.5], [1, '#1c1440', -40, 36, 3.5]]) {
      const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = -4 - u * len, y = y0 + Math.sin(t * 7 - u * 5 + k * 1.3) * 3.2 * u + u * 3 * k; pts.push([x, y]); }
      c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y - wd / 2) : c.moveTo(x, y - wd / 2)); for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1] + wd / 2 * (1 - i / 20)); c.closePath(); c.fill();
      for (let i = 2; i <= 12; i += 2) { const [x, y] = pts[i]; c.fillStyle = (i + k) % 4 ? '#fff3b0' : '#b98cff'; c.fillRect(x - .7, y - .7, 1.4, 1.4); }
    }
    for (let i = 0; i < 2; i++) { const ph = (t * .8 + i * .5) % 1; c.globalAlpha = 1 - ph; c.fillStyle = '#b98cff'; c.fillRect(-48 - ph * 8, -46 - ph * 4 - i * 2, 1.6, 1.6); }
  } else {
    c.fillStyle = '#2a1d5e'; c.beginPath(); c.roundRect(-8, -45, 16, 5, 2.5); c.fill();
    c.fillStyle = '#1c1440'; c.beginPath(); c.roundRect(-9, -42, 6, 4, 2); c.fill();      // the knot
    c.fillStyle = '#fff3b0'; c.fillRect(2, -43.5, 1.3, 1.3); c.fillStyle = '#b98cff'; c.fillRect(-2, -43, 1.2, 1.2);
  }
  c.restore();
}
function bkBlade(c) {
  c.fillStyle = '#3a2a55'; c.fillRect(-8, -2, 10, 4); c.fillStyle = '#8a4cff'; c.fillRect(2, -7, 4, 14);
  c.fillStyle = '#b98cff'; c.beginPath(); c.moveTo(6, -5); c.lineTo(50, -3); c.lineTo(58, 0); c.lineTo(50, 3); c.lineTo(6, 5); c.closePath(); c.fill();
  c.fillStyle = '#e9d8ff'; c.fillRect(6, -1, 46, 2);
}
{ const dh = drawHeldWeapon; drawHeldWeapon = function (c, id, ax, ay, hx, hy, sw, cp) {
    if (id !== 'bounty' && id !== 'nightknight') return dh.apply(this, arguments);
    c.save(); c.translate(hx, hy); c.rotate(Math.atan2(ay, ax)); try { if (NS_HOOK.held && NS_HOOK.held(c, id, id === 'bounty' && ax < 0)) {} else if (id === 'bounty') bhGun(c, ax < 0); else bkBlade(c); } finally { c.restore(); }
  }; }
{ const dp = drawWeaponPersona; drawWeaponPersona = function (c, wid, hx, hy, r, shy, tint, cp) {
    if ((wid === 'bounty' || wid === 'nightknight') && NS_HOOK.persona && NS_HOOK.persona(c, wid)) return;
    if (wid === 'bounty') return bhHat(c);
    if (wid === 'nightknight') return;      // no helmet (user 2026-12-03: bare head)
    return dp.apply(this, arguments);
  }; }
let NK_F = null; const BK_SPIN = .3;      // the full-circle swing: the arm and blade turn once round the body in .3 s
const bkSpinA = f => { const k = (time - (f.st.bkSw || -9)) / BK_SPIN; return k >= 0 && k < 1 ? f.st.bkSa + k * k * (3 - 2 * k) * 6.2832 * (Math.cos(f.st.bkSa) >= 0 ? 1 : -1) : null; };
{ const ds = drawStick; drawStick = function (c, id, col, ang, walk, swing, t, cos) {
    if (id === 'nightknight' && NK_F && NK_F.st) { const a = bkSpinA(NK_F); if (a != null) { arguments[3] = a; arguments[5] = 0; ang = a; } }
    const nkF = Math.cos(ang) >= 0 ? 1 : -1, nkT = performance.now() / 1000;
    if (id === 'nightknight') { c.save(); try { if (!NS_HOOK.cape || !NS_HOOK.cape(c, nkF)) bkCape(c, nkF, nkT); if (!NS_HOOK.scarf || !NS_HOOK.scarf(c, nkF, 'back')) bkScarf(c, nkF, nkT, 'back'); } finally { c.restore(); } }
    ds.apply(this, arguments);
    if (id === 'nightknight') { c.save(); try { if (!NS_HOOK.scarf || !NS_HOOK.scarf(c, nkF, 'front')) bkScarf(c, nkF, nkT, 'front'); } finally { c.restore(); } }
    if (id === 'bounty' && !(NS_HOOK.poncho && NS_HOOK.poncho(c))) { c.save(); c.fillStyle = '#c9853a'; c.beginPath(); c.moveTo(-9, -41); c.lineTo(9, -41); c.lineTo(12, -28); c.lineTo(-12, -28); c.closePath(); c.fill(); c.fillStyle = '#e8b04a'; c.fillRect(-11, -32, 22, 2); c.restore(); }      // poncho
  }; }
SHAPE_WID.bhshot = 'pistol'; SHAPE_WID.bhbig = 'pistol';      // bullets drawn like the other guns' shots (user: not pixel art)
/* bullets: pixel brass bullet with a short smoke streak; the big one (마지막 한 발) glows; the lasso is a rope loop with the line back to the thrower */
{ const dsh = drawShot; drawShot = function (b) {
    if ((b.shape === 'bhshot' || b.shape === 'bhbig') && NS_HOOK.shot && NS_HOOK.shot(b)) return true;
    if (b.shape !== 'lasso') return dsh.apply(this, arguments);
    const a = b.vx != null ? Math.atan2(b.vy, b.vx) : b.ang, c = ctx;
    c.save(); c.translate(b.x, b.y);
    if (b.shape === 'lasso') {
      const o = b.owner && typeof b.owner === 'object' ? b.owner : null;
      c.restore();
      if (o) { c.save(); c.strokeStyle = '#a8693a'; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(o.x, o.y + BODY - 6); c.quadraticCurveTo((o.x + b.x) / 2, (o.y + b.y) / 2 - 30, b.x, b.y); c.stroke(); c.restore(); }
      c.save(); c.translate(b.x, b.y); c.rotate(a + time * 9);
      c.strokeStyle = '#7a4a22'; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 26, 14, 0, 0, 6.3); c.stroke();
      c.strokeStyle = '#d19a62'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(0, 0, 26, 14, 0, 0, 6.3); c.stroke();
      c.restore(); return true;
    }
    const big = b.shape === 'bhbig', k = (big ? 2 : 1) * (b.o && b.o.awr || 1);
    c.rotate(a);
    const tr = c.createLinearGradient(-34 * k, 0, 0, 0); tr.addColorStop(0, 'rgba(230,220,200,0)'); tr.addColorStop(1, b.gold ? 'rgba(255,211,77,.55)' : 'rgba(235,225,205,.5)');
    c.fillStyle = tr; c.fillRect(-34 * k, -1.5 * k, 32 * k, 3 * k);
    if (big) { c.globalAlpha = .45; c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(0, 0, 13, 0, 6.3); c.fill(); c.globalAlpha = 1; }
    if (!BH_SHOT_CV) BH_SHOT_CV = bhPix(BH_SHOT, BH_SHOT_PAL);
    c.imageSmoothingEnabled = false; c.drawImage(BH_SHOT_CV, -6 * k, -3.2 * k, 10 * k, 6.4 * k);
    c.restore(); return true;
  }; }
/* marks, bounties, cylinder; the knight's ultimate timer */
const bhStar = (c, x, y, r) => { c.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .45 : r, a = -1.5708 + k * .6283; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); };
{ const df = drawFighter; drawFighter = function (f) {
    NK_F = f.h && f.h.id === 'nightknight' ? f : null;
    if (NK_F && NK_F.st && NS_HOOK.swing && !f.dead) { const k = (time - (f.st.bkSw || -9)) / BK_SPIN; if (k >= 0 && k < 1.25) NS_HOOK.swing(f, Math.min(1, k), f.st.bkSa, Math.cos(f.st.bkSa) >= 0 ? 1 : -1); }
    try { df.apply(this, arguments); } finally { NK_F = null; }
    if (f.dead || f.minion || !f.st) return;
    if (!visibleTo(f, VIEW) && f !== player) return;
    const c = ctx;
    const mk = f.st.bhMk; if (mk && mk.t > time && mk.by && !mk.by.dead) {      // crosshair mark over the enemy, its ring = the time left
      const y = f.y - 118, left = clamp((mk.t - time) / Math.max(.1, mk.t - mk.t0), 0, 1); c.save(); c.translate(f.x, y);
      c.strokeStyle = '#ff4d4d'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 11, 0, 6.3); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.moveTo(-17, 0); c.lineTo(-6, 0); c.moveTo(6, 0); c.lineTo(17, 0); c.moveTo(0, -17); c.lineTo(0, -6); c.moveTo(0, 6); c.lineTo(0, 17); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(0, 0, 20, -1.5708, -1.5708 + left * 6.283); c.stroke(); c.restore();
    }
    if (f.h && f.h.id === 'bounty') {
      const n = bhB(f); if (n) { c.save(); c.fillStyle = '#ffd34d'; for (let i = 0; i < n; i++) bhStar(c, f.x + (i - (n - 1) / 2) * 15, f.y - 122, 7); c.restore(); }
      if (f === player || f === driven()) {      // the cylinder: 6 rounds under the feet (mine only)
        const am = f.st.bhAm == null ? BH.ammo : f.st.bhAm, rl = am <= 0 ? clamp(1 - ((f.st.bhRl || 0) - time) / BH.reload, 0, 1) : 0;
        c.save(); for (let i = 0; i < BH.ammo; i++) { c.fillStyle = i < am ? '#ffd34d' : (am <= 0 && i < Math.floor(rl * BH.ammo) ? 'rgba(255,211,77,.55)' : 'rgba(255,255,255,.2)'); c.beginPath(); c.roundRect(f.x - 33 + i * 11, f.y + 24, 8, 12, 3); c.fill(); } c.restore();
      }
    }
    if (f.st.bhCow > time) { c.save(); c.globalAlpha = .7; c.strokeStyle = '#ffe14d'; c.lineWidth = 4; c.beginPath(); c.arc(f.x, f.y - 30, 46, 0, 6.3); c.stroke(); c.restore(); }
    if (f.h && f.h.id === 'nightknight' && f.st.bkEx && f.st.bkEx.t > time && !f.st.bkEx.done) {      // 처형: skulls to fill
      c.save(); for (let i = 0; i < 2; i++) { const x = f.x - 13 + i * 26, y = f.y - 124; c.globalAlpha = i < f.st.bkEx.k ? 1 : .35; c.fillStyle = '#e8e2d0'; c.beginPath(); c.arc(x, y, 9, 0, 6.3); c.fill(); c.fillRect(x - 5, y + 5, 10, 6); c.fillStyle = '#16181f'; c.beginPath(); c.arc(x - 3.5, y - 1, 2.4, 0, 6.3); c.arc(x + 3.5, y - 1, 2.4, 0, 6.3); c.fill(); } c.restore();
    }
    if (f.st.bkBl > time) { c.save(); c.fillStyle = '#e8434a'; for (let i = 0; i < 3; i++) { const y = f.y - 60 + ((time * 60 + i * 14) % 40); c.beginPath(); c.moveTo(f.x + 16 + i * 4, y - 5); c.lineTo(f.x + 19 + i * 4, y + 2); c.lineTo(f.x + 13 + i * 4, y + 2); c.fill(); } c.restore(); }
  }; }
/* 흑기사 각성: the floor turns into a night sky (user 2026-12-03: 'do the night properly'): deep sky picture made once per screen size
   (gradient, milky band, 260 stars, crescent moon with glow and craters), then twinkling sparkles and shooting stars on top */
let BK_SKY = null;
function bkSkyPic(w, h) {
  if (BK_SKY && BK_SKY.width === w && BK_SKY.height === h) return BK_SKY;
  const cv = BK_SKY = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02031a'); gr.addColorStop(.55, '#0b0b33'); gr.addColorStop(1, '#231650'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w * .5, h * .5); g.rotate(-.5);      // a soft milky band across the sky
  const mb = g.createLinearGradient(0, -h * .18, 0, h * .18); mb.addColorStop(0, 'rgba(140,110,255,0)'); mb.addColorStop(.5, 'rgba(170,150,255,.16)'); mb.addColorStop(1, 'rgba(140,110,255,0)');
  g.fillStyle = mb; g.fillRect(-w, -h * .18, w * 2, h * .36);
  for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(230,220,255,' + (R() * .35).toFixed(2) + ')'; g.fillRect((R() - .5) * w * 1.6, (R() - .5) * h * .3 * (R() + .2), 1.2, 1.2); }
  g.restore();
  const sc = Math.max(1, Math.min(w, h) / 500);
  for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h, r = (R() < .85 ? .5 + R() * .9 : 1.4 + R() * 1.2) * sc, a = .35 + R() * .65; g.fillStyle = R() < .2 ? 'rgba(200,215,255,' + a + ')' : R() < .3 ? 'rgba(255,235,200,' + a + ')' : 'rgba(255,255,255,' + a + ')'; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  const mr = Math.min(w, h) * .085, mx = w * .82, my = h * .2;      // moon: glow, then a crescent cut from a lit disc
  const gl = g.createRadialGradient(mx, my, mr * .6, mx, my, mr * 3.2); gl.addColorStop(0, 'rgba(255,244,200,.22)'); gl.addColorStop(1, 'rgba(255,244,200,0)'); g.fillStyle = gl; g.beginPath(); g.arc(mx, my, mr * 3.2, 0, 6.3); g.fill();
  const mc = document.createElement('canvas'); mc.width = mc.height = Math.ceil(mr * 2 + 4); const m = mc.getContext('2d'), c0 = mc.width / 2;
  const dg = m.createRadialGradient(c0 - mr * .3, c0 - mr * .3, mr * .1, c0, c0, mr); dg.addColorStop(0, '#fffbe8'); dg.addColorStop(1, '#f0dc9a'); m.fillStyle = dg; m.beginPath(); m.arc(c0, c0, mr, 0, 6.3); m.fill();
  m.fillStyle = 'rgba(190,160,90,.35)'; for (const [x, y, r] of [[.35, -.3, .16], [.55, .15, .1], [.2, .4, .12], [.6, -.05, .07]]) { m.beginPath(); m.arc(c0 + x * mr, c0 + y * mr, r * mr, 0, 6.3); m.fill(); }
  m.globalCompositeOperation = 'destination-out'; m.beginPath(); m.arc(c0 - mr * .62, c0 - mr * .28, mr * .88, 0, 6.3); m.fill();
  g.drawImage(mc, mx - c0, my - c0);
  return cv;
}
{ const dz = drawBall; drawBall = function (c) {      // drawn right after the walls (not under them): the sky covers floor and walls, fighters stay on top
    dz.apply(this, arguments);
    const k = fighters.find(f => !f.dead && f.awT > 0 && f.h0 && f.h0.id === 'nightknight'); if (k) bkNightSky(c, k);
  }; }
function bkNightSky(c, k) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    const w = c.canvas.width, h = c.canvas.height, A = Math.max(0, Math.min(1, k.awT * 2, (AWAKE_SEC - k.awT) * 2.5)), now = performance.now() / 1000;
    c.globalAlpha = .82 * A; c.drawImage(bkSkyPic(w, h), 0, 0);
    c.globalAlpha = A; const sc = Math.max(1, Math.min(w, h) / 500);
    for (let i = 0; i < 18; i++) {      // big twinkling four-point stars
      const x = (i * 211.3 % 1) * 0 + ((i * 0.6180339 * w * 3.7) % w), y = (i * 0.38196 * h * 5.3) % (h * .75), tw = .5 + .5 * Math.sin(now * (1.3 + i % 5 * .4) + i), r = (3 + (i % 4) * 1.5) * sc * (.6 + .5 * tw);
      c.fillStyle = 'rgba(255,255,255,' + (.35 + .6 * tw).toFixed(2) + ')'; c.beginPath(); c.moveTo(x, y - r * 2.2); c.lineTo(x + r * .35, y - r * .35); c.lineTo(x + r * 2.2, y); c.lineTo(x + r * .35, y + r * .35); c.lineTo(x, y + r * 2.2); c.lineTo(x - r * .35, y + r * .35); c.lineTo(x - r * 2.2, y); c.lineTo(x - r * .35, y - r * .35); c.closePath(); c.fill();
    }
    for (let i = 0; i < 2; i++) {      // shooting stars
      const T0 = 2.6 + i * 1.3, ph = ((now + i * 1.7) % T0) / T0; if (ph > .3) continue; const q = ph / .3, sx = w * (.15 + i * .4) + q * w * .3, sy = h * (.08 + i * .1) + q * h * .18;
      const tg = c.createLinearGradient(sx, sy, sx - w * .08, sy - h * .05); tg.addColorStop(0, 'rgba(255,255,255,' + (1 - q).toFixed(2) + ')'); tg.addColorStop(1, 'rgba(255,255,255,0)');
      c.strokeStyle = tg; c.lineWidth = 2.5 * sc; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx - w * .08, sy - h * .05); c.stroke();
    }
    const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .75); vg.addColorStop(0, 'rgba(5,4,30,0)'); vg.addColorStop(1, 'rgba(5,4,30,.55)'); c.fillStyle = vg; c.fillRect(0, 0, w, h);
    c.restore();
}

/* ---------- locked: 부르트, 현상금 사냥꾼, 흑기사 (user 2026-12-03). Same lock as 셰프 (owned = COS.hu has the id). How to unlock is not decided yet,
   so there is no way to get them in the game; testing: localStorage seum_devunlock = '1' opens all three. ---------- */
const NEW_LOCKED = ['brute', 'bounty', 'nightknight'];
const newDevOpen = () => { try { return localStorage.getItem('seum_devunlock') === '1'; } catch (e) { return false; } };
{ const hl = heroLocked; heroLocked = id => NEW_LOCKED.includes(id) ? !newDevOpen() && !(Array.isArray(COS.hu) && COS.hu.includes(id)) : hl(id); }
{ const cl = chefLockUi; chefLockUi = function (id) {
    if (!NEW_LOCKED.includes(id)) return cl.apply(this, arguments);
    const btn = document.getElementById('weaponLockBtn'), d = document.getElementById('weaponDetail'); if (!btn || !d) return;
    btn.disabled = true; btn.textContent = '🔒 잠김';
    const box = document.createElement('div'); box.className = 'hLockBox'; box.textContent = '아직 얻을 수 없어요. 얻는 방법은 곧 열려요.'; d.prepend(box);
  }; }
/* 흑기사 각성 밤하늘: also over the bushes (user 2026-12-03), drawn on the bush tiles only, right after them */
{ const dt0 = drawTiles; drawTiles = function (c, c0, c1, r0, r1, pass) {
    const r = dt0.apply(this, arguments);
    if (pass !== 2) return r;
    const k = fighters.find(f => !f.dead && f.awT > 0 && f.h0 && f.h0.id === 'nightknight'); if (!k) return r;
    c.save(); c.beginPath(); let any = false;
    for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) if (bushAt((x + .5) * T, (y + .5) * T)) { c.rect(x * T - 4, y * T - T * .4, T + 8, T * 1.4); any = true; }
    if (any) { c.clip(); bkNightSky(c, k); }
    c.restore(); return r;
  }; }
