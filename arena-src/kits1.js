/* ===== characters: passives, skill pools, ultimates (Stickseum kits, adapted to the top-down arena) ===== */
const HEROES = {}, ROSTER = [];
const px = n => n * U;
const fwd = (f, d, a) => ({ x: f.x + Math.cos(a === undefined ? f.aim : a) * d, y: f.y + Math.sin(a === undefined ? f.aim : a) * d });
function hero(id, k) {
  const w = WEAPONS[id];
  const h = { id, w, name: WEAPON_PERSONA_NAME[id] || w.name, wname: w.name, hp: MAX_HP, count: 1, burst: w.burst || 1, bdelay: w.burstDelay || 0, fan: 0, spread: w.spread || 0, dmg: w.dmg, cd: Math.max(.25, w.cd) };
  if (w.kind === 'melee') { h.type = 'melee'; h.range = w.range * .95 + 12; h.half = w.thrust ? .42 : .95; h.kb = 240 * (w.kbMult || 1); }
  else {
    h.type = 'shot'; h.bspd = (w.bulletSpeed || 800) * .9; h.range = clamp((w.bulletSpeed || 800) * (w.life || 1.2) * .5, 4.5 * T, 11 * T);      // 2026-11-14: bspd .8 -> .9 (faster shots)
    if (w.kind === 'shotgun') { h.count = 5; h.fan = .5; h.range = 5.5 * T; }
    if (w.kind === 'cards') { h.count = 3; h.fan = .3; }
    if (w.kind === 'explosive') h.splash = w.splash * U;
  }
  const u = k.ult; k.ult = { name: u[0], d: u[1], r: u[2], f: u[3], ok: u[4] };
  k.skills = k.skills.map(s => Object.assign({ n: s[0], name: s[1], k: s[2], d: s[3], r: s[4], f: s[5] }, s[6]));
  HEROES[id] = Object.assign(h, k); h.hp *= STAT_X; ROSTER.push(id);
}
const smoke = (by, x, y, r, t) => zone({ by, x, y, r, t, t0: t, kind: 'smoke', col: '#9aa3b8', op: .55, fn: z => { for (const e of fighters) if (!e.dead && inZone(z, e)) { buff(e, 'slow', .2, .5); buff(e, 'blind', .25); } } });
const fire3 = (by, x, y, r, t, dps) => zone({ by, x, y, r, t, col: '#ff7a1a', kind: 'fire', fn: (z, dt) => { z.acc += dt; if (z.acc >= .5) { z.acc -= .5; circ(by, z.x, z.y, z.r, dps * .5, { quiet: 1, el: 1, burn: [3, 1] }); } } });
const trap = (by, x, y, t, max, key, fn, col, hidden) => { const mine = zones.filter(z => z.key === key && z.by === by); if (mine.length >= max) mine[0].dead = true;
  return zone({ by, x, y, r: key === 'mine' ? 16 : 26, t, col: col || '#c9a463', key, hidden, op: .7, kind: key === 'mine' ? 'gmine' : 'gtrap', fn: z => { if (z.armed === undefined) z.armed = time + .4; if (time < z.armed) return; for (const e of foes(by)) if (!e.minion && inZone(z, e)) { z.dead = true; fn(e, z); fx(key === 'mine' ? 'minepop' : 'snare', z.x, z.y, { hit: true }); break; } } }); };
const taken3 = f => f.recent.reduce((s, r) => s + r[1], 0);

const skyStrike = (f, x, y) => { const cp = conceptOfSkin(skinOf(f.cos, 'sword')); fx('swordfall', x, y, { dur: .6, gold: cp === 'gold', thor: cp === 'thor' }); strike(f, x, y, 80, .6, s => { fx('swordhit', s.x, s.y, { gold: cp === 'gold' }); const hit = circ(f, s.x, s.y, 80, 59, { kb: 160 });      /* 2026-12-12 one-hit trim (was 80: one sword took 87-100 % of a 3000-health character) */ awGain(f, 'sky', hit.filter(e => !e.minion).length); }, '#dfe6f0'); };      // 천검: one sword falls (awaken.js also counts the enemies it hit for the 기사 awakening)
hero('sword', { p: ['기사도', '상대에게 피해를 줄 때마다 5% 확률로 120 추가 피해'],
  spd: () => .9,      // 2026-12-25 (user: 기사 이동속도 더더 느리게; TEMP x0.9 on top of the base x0.9)
  onDeal(f, e, d, o) { if (!o.extra && Math.random() < .05) damage(e, 10, f, { extra: 1, raw: 1 }); },
  ult: ['천검', '가장 가까운 상대(없으면 조준한 곳) 머리 위에서 대형 검이 떨어져 범위 안의 적에게 708 피해', [0, 9 * T], f => { const p = nearest(f, 9 * T, null, 0, false) || aimPt(f, 6 * T); f.st.awP = { x: p.x, y: p.y }; skyStrike(f, p.x, p.y); }],
  skills: [
    [1, '돌진 베기', 'move', '앞으로 돌진하며(돌진하는 동안 피해를 받지 않음) 칼을 빙글빙글 휘둘러, 처음 닿은 적에게 540 피해를 주고 그 자리에서 멈춤', [60, 10.5 * T], (f, a) => { const k = f.awT > 0 ? 2 : 1.5; f.spin = .6 * k; lunge(f, a, 7 * T * k, .6 * k, { inv: 1, onHit: e => { damage(e, 45, f); return 'stop'; } }); }],      // 2026-11-24 (user): reach x1.5 all the time (TEMP, same speed: 10.5 tiles in .9 s) and x2 while awakened (14 tiles in 1.2 s). The dash speed stays the same, so the time grows with the reach
    [2, '강타', 'move', '앞으로 도약해(벽도 뛰어넘음) 떨어지며 검을 찍음 · 맞은 상대 0.5초 기절 + 피해 540', [60, 4 * T], (f, a) => { lunge(f, a, 4 * T, .34, { fly: 2, end: g => boom(g, g.x, g.y, 70, 45, { stun: .5, col: '#dfe6f0', kb: 0 }) }); }],
    [3, '칼 회전', 'hit', '제자리에서 칼을 1.2초 동안 빙글빙글 돌림 · 0.2초마다 주변 적에게 84 피해 (도는 동안 움직일 수 없음)', [0, 110], f => { buff(f, 'root', 1.2); f.spin = 1.2; seq(f, 6, .2, () => circ(f, f.x, f.y, f.h.range * 1.1, 7)); }],
    [4, '기사 수여', 'buff', '1초 동안 이동속도·데미지 20% 증가 · 즉시 한 번 이 스킬을 뺀 모든 쿨타임(다른 스킬·궁극기·대쉬)이 1초씩 참', [0, 6 * T], (f, a, i) => { buff(f, 'haste', 1, 1.2); buff(f, 'dmg', 1, 1.2); f.scd[1 - i] -= 1; f.ucd -= 1; f.dcd -= 1; }],
    [5, '처형', 'hit', '앞쪽 가까운 상대(4칸 안)에게 순간이동해 내려벰 · 600 피해 + 0.4초 기절 · 상대 체력이 30% 이하면 피해 2배 (상대가 없으면 쓰이지 않고 쿨타임도 돌지 않음)', [0, 4 * T], (f, a, i) => {
      const e = nearest(f, 4 * T, a, .7); if (!e) { f.scd[i] = 0; return false; }      // no foe in reach: nothing is used and the cooldown stays ready (developer 2026-11-13)
      const low = !e.minion && e.hp <= e.mhp * .3;
      blinkTo(f, e.x - Math.cos(angTo(f, e)) * 34, e.y - Math.sin(angTo(f, e)) * 34); f.swing = .22; f.aim = angTo(f, e);
      damage(e, low ? 100 : 50, f); buff(e, 'stun', .4); if (low) say(f, '처형!', '#ffd34d');
    }]
  ] });

function akimboFx(f) {      // 양손 권총: pale-blue frost breath at both muzzles and two brass casings tossed onto the floor
  const a = f.aim, c = Math.cos(a), s = Math.sin(a);
  for (const sd of [-1, 1]) { const mx = f.x + c * 30 - s * 7 * sd, my = f.y + BODY + s * 30 + c * 7 * sd;
    for (let k = 0; k < 2; k++) addPart({ x: mx, y: my, vx: c * rnd(20, 60) + rnd(-25, 25), vy: s * rnd(20, 60) - rnd(10, 35), life: .45, max: .45, color: k ? '#d8f4ff' : '#9fdcff', r: rnd(3, 5) });
    addPart({ x: f.x - s * 9 * sd, y: f.y + BODY, vx: -s * sd * rnd(90, 140) - c * 30, vy: c * sd * rnd(90, 140) - s * 30 + rnd(20, 60), life: .7, max: .7, color: '#d9a640', r: 1.8 }); }
}
hero('pistol', { p: ['붉은 탄환', '5번째 발사마다 탄환이 붉게 변하고 피해와 크기가 1.25배'],
  pre(f, o) { const gap = f.tr === 1 ? time - (f.st.lastShot != null ? f.st.lastShot : -99) : 0; f.st.lastShot = time;      // 제임스 특성 숨 고르기 (user 2026-12-17): 3 s without a shot -> the next basic shot x1.25 damage, bullet x1.4
    if (f.st.big) { f.st.big = 0; return Object.assign(o, { dmg: 66, r: 12, pierce: 99, wb: 1, spd: f.h.bspd * 1.5, range: 11 * T, shape: 'redshot' }); }
    f.st.n = (f.st.n || 0) + 1; if (f.st.n % 5 === 0) { o.dmg = f.h.dmg * 1.25; o.r = 7; o.shape = 'redshot'; } if (B(f, 'auto')) { o.homing = true; o.turn = 2.5; }
    if (gap >= 3) { o.dmg = (o.dmg != null ? o.dmg : f.h.dmg) * 1.25; o.r = (o.r || 5) * 1.4; f.st.trT = time; }
    if (B(f, 'akimbo')) { o.dmg = (o.dmg != null ? o.dmg : f.h.dmg) * .7; o.pair = 1; akimboFx(f); }      // 양손 권총: two bullets side by side, x0.7 each (TEMP)
    return o; },
  tick(f) { if (B(f, 'auto')) { const e = nearest(f, f.h.range, null, 0); if (e) f.aim = angTo(f, e); } },
  ult: ['강화탄', '다음 발사 때 데미지 924의 크고 빠른 탄환 1발 (플레이어와 벽을 뚫고 나아감)', [0, 9 * T], f => { f.st.big = 1; f.fireCd = 0; }],
  skills: [
    [1, '속사', 'buff', '2.2초 동안 연사 속도 2배', [0, 8 * T], f => buff(f, 'rapid', 2.2, .5)],
    [2, '정확한 발사', 'hit', '유도 총알 발사 · 0.75초 동안 상대를 따라가고 그 뒤로는 마지막 방향으로 일직선', [100, 9 * T], (f, a) => emit(f, a, { skill: 1, dmg: 17, homing: true, homeT: .75, turn: 7, range: 10 * T, r: 6 })],
    [3, '양손 권총', 'buff', '1.5초 동안 양손에 권총 · 기본공격이 2발씩 나란히 나감(각 0.7배 피해)', [0, 8 * T], f => buff(f, 'akimbo', 1.5, 1)],
    [4, '자동 조준', 'buff', '1.5초 동안 권총이 가장 가까운 상대를 자동 조준(커서 무시) · 발사한 탄은 약간 유도됨', [0, 8 * T], f => buff(f, 'auto', 1.5)],
    [5, '마지막 한 발', 'hit', '지난 3초 동안 자신이 받은 피해의 절반만큼 피해를 주는 대형 탄 1발 (최대 2000 · 받은 피해가 없으면 발동 안 됨)', [0, 9 * T], (f, a) => { const k = DMG_RANGED * (BAL_DMG.pistol || 1) * (f.h.xm || 1), d = Math.min(taken3(f) * .5, 200) / k;      /* real damage = half of what was taken, max 2000 (user 2026-12-12 nerf) */ if (d < 1) return false; emit(f, a, { skill: 1, dmg: d, r: 13, range: 11 * T, shape: 'redshot' }); }, { ok: f => taken3(f) > 30 }]
  ] });

hero('bow', { p: ['원거리 사격', '화살이 멀리 날아갈수록 피해가 커짐 (가까울수록 작고 멀수록 큼, 최소 125 ~ 최대 450)'],
  pb: 1,
  pre(f, o) { o.dmgAt = (b, e) => clamp(10 + 26 * Math.hypot(e.x - b.x0, e.y - b.y0) / (f.h.range * .85), 10, 36); return o; },
  ult: ['불화살', '불화살 3발 동시 발사, 맞으면 지속 피해', [100, 9 * T], (f, a) => emit(f, a, { skill: 1, count: 3, fan: .3, dmg: 30, burn: [4, 3], el: 1, shape: 'arrow' })],
  skills: [
    [1, '갈고리 화살', 'move', '조준한 방향으로 갈고리 화살을 쏨 · 벽에 맞으면 줄이 이어져 그 자리까지 빠르게 끌려감 · 상대에게 맞으면 그 상대에게 끌려간 뒤 250 피해와 함께 밀치고 0.8초 기절시킴 · 빗나가도 쿨타임은 똑같이 돌아감', [100, 8 * T], (f, a) => emit(f, a, { skill: 1, dmg: 0, range: 8 * T,
      onHit: e => { const ang = angTo(f, e); lunge(f, ang, Math.max(20, dist(f, e) - 30), .22, { fly: 1, end: g => { if (!e.dead) { damage(e, 20, g); knock(e, g.x, g.y, 420); buff(e, 'stun', .8); } } }); },
      onEnd: b => { if (b.wall && !b.target) lunge(f, Math.atan2(b.y - f.y - BODY, b.x - f.x), Math.max(20, Math.hypot(b.x - f.x, b.y - f.y - BODY) - 30), .25, { fly: 1 }); } })],
    [2, '화살비', 'hit', '조준한 곳에 화살 8발이 쏟아짐 (발당 피해 88)', [100, 8 * T], f => { const p = aimPt(f, 8 * T); fx('arrowwarn', p.x, p.y); seq(f, 8, .1, () => { const x = p.x + rnd(-70, 70), y = p.y + rnd(-70, 70); strike(f, x, y, 40, .25, () => { circ(f, x, y, 40, 7); burst(x, y, '#c9a463', 4, 120); }, '#c9a463'); }); }],
    [3, '폭발 화살', 'hit', '맞은 자리에서 폭발하는 화살을 쏨 · 폭발 범위 안 상대에게 163 피해 + 넉백', [100, 9 * T], (f, a) => emit(f, a, { skill: 1, dmg: 13, splash: 70, kb: 380 })],
    [4, '덫 화살', 'hit', '화살이 멈춘 자리에 덫이 깔림 · 덫을 밟은 상대를 3초 동안 속박 (덫은 15초 유지, 최대 3개)', [100, 8 * T], (f, a) => emit(f, a, { skill: 1, dmg: 0, range: Math.min(8 * T, Math.max(2 * T, Math.hypot(f.tx - f.x, f.ty - f.y))), onEnd: b => trap(f, clamp(b.x - Math.cos(b.ang) * 20, T * 1.3, WW - T * 1.3), clamp(b.y - Math.sin(b.ang) * 20 - BODY, T * 1.3, WH - T * 1.3), 15, 3, 'bowtrap', e => buff(e, 'root', 3)) })],
    [5, '연속 사격', 'hit', '조준 방향으로 화살 3발을 빠르게 연속으로 쏨 (발당 113 피해)', [100, 9 * T], f => seq(f, 3, .12, () => emit(f, f.aim, { skill: 1, dmg: 9, shape: 'arrow' }))]
  ] });


hero('shuriken', { p: ['치고 빠지기', '대쉬 후 1초 안에 표창을 맞히면 대쉬 쿨타임 0.3초 감소'],
  onShot(f, e, b) { if (time - (f.lastDash || -9) < 1) f.dcd -= .3; if (f.st.crit) { f.st.crit = 0; damage(e, b.dmg, f, { raw: 1 }); blink(f, f.aim + Math.PI, 90); } },
  /* 2026-11-24: the user did not like 회심의 일격 ("진짜 쓰레기") and picked candidate 1 of the mockup https://claude.ai/artifact/Avng6nGWRyQdd1XGptGPP8 . ALL NUMBERS ARE TEMP PLACEHOLDERS (not given by the user):
     range 5 tiles, 1.2 s invulnerable, 4 passes of 200 + a final X of 200 (damage numbers shown on screen), EACH PASS'S DAMAGE IS SPLIT AMONG THE ENEMIES IT CUTS (user), clones ring 110 px, .25 s apart. One target only, so it also works in a duel. */
  ult: ['분신 난무', '가장 가까운 적(5칸 안)을 분신 4명이 둘러싸 차례로 베고 지나간 뒤(각 160 피해) 마지막에 큰 X자로 마무리 (160 피해, 밀쳐냄) · 한 번에 여러 적을 베면 그 피해를 베인 적 수로 나눠 가짐 · 약 1.2초 동안 무적이고 기본 공격은 나가지 않음 · 끝나면 적 뒤에 나타남', [0, 5 * T], f => {
    const e = nearest(f, 5 * T, null, 0, true); if (!e) return false;
    f.inv = Math.max(f.inv, 1.25); f.atkLockT = time + 1.25; buff(f, 'stealth', 1.2); fx('blink', f.x, f.y + BODY, { color: '#a58cff', gy: f.y + 16 }); burst(f.x, f.y + BODY, '#a58cff', 14, 260);
    const a0 = angTo(e, f), R = 110, P = (a, d) => [clamp(e.x + Math.cos(a) * d, T * 1.4, WW - T * 1.4), clamp(e.y + Math.sin(a) * d, T * 1.4, WH - T * 1.4)];
    for (let k = 0; k < 4; k++) later(.1 + k * .25, () => { if (f.dead || e.dead || B(f, 'stun')) return; const a = a0 + k * Math.PI / 2 + .35, p0 = P(a, R), p1 = P(a + Math.PI, R);
      blinkTo(f, p0[0], p0[1]); f.swing = .2; fxLine('iai', p0[0], p0[1] + BODY, p1[0], p1[1] + BODY, { wid: 'shuriken', cos: f.cos, gy: p0[1] + 16 }); const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l2 = dx * dx + dy * dy || 1, n = Math.max(1, foes(f).filter(x => { const t = clamp(((x.x - p0[0]) * dx + (x.y - p0[1]) * dy) / l2, 0, 1); return Math.hypot(x.x - (p0[0] + dx * t), x.y - (p0[1] + dy * t)) <= 34 + 18; }).length);      // the damage of one pass is shared by everybody it cuts (user 2026-11-24: so the ultimate is not stronger just because more enemies stand there)
      pathHit(f, p0[0], p0[1], p1[0], p1[1], 34, 10 / n); blinkTo(f, p1[0], p1[1]); }, f);
    later(1.05, () => { if (f.dead) return; const x = e.dead ? f.x : e.x, y = e.dead ? f.y : e.y; fx('samcut', x, y + BODY, { ang: 0, gy: y + 16 }); circ(f, x, y, 90, 10 / Math.max(1, foes(f).filter(q => Math.hypot(q.x - x, q.y - y) <= 90 + 18).length), { kb: 350 }); if (!e.dead) { const g = angTo(f, e); blinkTo(f, e.x + Math.cos(g) * 60, e.y + Math.sin(g) * 60); } }, f);
  }],
  skills: [
    [1, '그림자 이동', 'move', '조준 방향으로 짧게 순간이동하고 1초 은신', [0, 6 * T], (f, a) => { blink(f, a, 3 * T); buff(f, 'stealth', 1); }],
    [2, '수리검 부채', 'hit', '조준 방향으로 수리검 5발을 부채꼴로 발사 (발당 피해 112)', [0, 6 * T], (f, a) => emit(f, a, { skill: 1, count: 5, fan: .5, dmg: 7 })],
    [3, '부채꼴 표창', 'hit', '표창 다섯 발을 넓은 부채꼴로 던짐 (발당 피해 144)', [0, 5 * T], (f, a) => emit(f, a, { skill: 1, count: 5, fan: 1.1, dmg: 9 })],
    [4, '연속 던지기', 'hit', '표창 세 발을 같은 방향 일직선으로 연속해서 던짐 (발당 일반 공격 피해)', [0, 8 * T], (f, a) => seq(f, 3, .1, () => emit(f, a, { skill: 1, dmg: 12 }))],      // 2026-12-12 skill nerf (was 14)
    [5, '담장 넘기', 'buff', '4초 동안 이동속도 7.5% 증가, 물과 용암 위를 넘어 다닐 수 있음', [0, 7 * T], f => { buff(f, 'haste', 4, 1.075); buff(f, 'fly', 4); }]
  ] });

hero('shotgun', { p: ['명사수의 위협', '알갱이를 모두 맞히면 상대 이동속도 20% 감소 (3초)'],
  onShot(f, e, b) { const k = 'v' + b.born; if (f.st.vk !== k) { f.st.vk = k; f.st.vn = 0; } if (++f.st.vn >= 5) buff(e, 'slow', 3, .8); },
  ult: ['삼연발', '산탄을 0.2초 간격으로 3연속 발사', [0, 5 * T], (f, a) => seq(f, 3, .2, () => emit(f, f.aim, { ult: 1 }))],
  skills: [
    [1, '충격파', 'hit', '주변 적에게 144 피해 + 강하게 밀쳐냄', [0, 110], f => { ring(f.x, f.y, 120, '#ffe27a'); circ(f, f.x, f.y, 120, 18, { kb: 620 }); }],
    [2, '올가미 줄', 'hit', '올가미를 던져 맞은 적을 내 앞으로 끌어당기고 0.4초 기절', [100, 6 * T], (f, a) => emit(f, a, { skill: 1, count: 1, dmg: 0, range: 6 * T, spd: 700, r: 9, shape: 'boomerang', rope: 1, onHit: e => { const sd = f.awT > 0 ? .5 : .4; if (e.minion) { const p = fwd(f, 46, angTo(f, e)); buff(e, 'stun', sd); return; } const d = Math.max(0, dist(f, e) - 46); lunge(e, angTo(e, f), d, .3, {}); f.st.rope = { e, t: time + .3 }; buff(e, 'stun', .3 + sd); } })],      // 2026-11-24: the target is pulled smoothly (.3 s) along a visible rope; the stun counts from arrival
    [3, '집속 발사', 'hit', '산탄이 45% 좁게 모이고 사거리 20% 늘어난 샷건을 즉시 발사', [0, 6 * T], (f, a) => emit(f, a, { fan: .5 * .55, range: 5.5 * T * 1.2 })],
    [4, '분노의 질주', 'buff', '지난 3초 동안 받은 피해만큼 이동속도 증가(받은 피해 10당 이속 +1%, 최대 40%) · 3초 지속', [0, 7 * T], f => buff(f, 'haste', 3, 1 + Math.min(.4, taken3(f) / 100)), { ok: f => taken3(f) > 15 }],
    [5, '무법자', 'buff', '2초 동안 받는 피해 16% 감소', [0, 6 * T], f => buff(f, 'dr', 2, .8)]
  ] });

hero('rifle', { p: ['지뢰밭', '지뢰를 밟은 상대는 3초 동안 이동속도 10% 감소'],
  pre(f, o) { o.pad = 10; return o; },      // basic shots: hit radius 25 -> 35 (the user found the rifle too fussy to land)
  ult: ['미사일 폭격', '조준한 곳 주변에 미사일 3발이 떨어짐 (발당 570 피해, 벽 통과, 나는 피해 없음)', [100, 12 * T], f => { const p = aimPt(f, 12 * T); if (f.awT > 0) return awStorm(f, p); seq(f, 3, .3, i => { const a = i * 2.1 + rnd(-.3, .3), d = i ? 55 : 0; const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; fx('warn', x, y, { dur: .8 }); strike(f, x, y, 75, .8, () => boom(f, x, y, 75, 60)); }); }],
  skills: [
    [1, '지뢰 설치', 'hit', '바닥에 지뢰 2개를 설치 (최대 2개, 25초) · 밟은 적은 190 피해와 0.5초 기절 · 지뢰는 상대에게도 보임 (1스킬 칸에서는 쿨타임 2배)', [0, 6 * T], f => { for (const s of [-1, 1]) { const p = fwd(f, 44, f.aim + s * 1.2); trap(f, p.x, p.y, 25, 2, 'mine', e => { damage(e, 20, f); buff(e, 'stun', .5); buff(e, 'slow', 3, .9); }, '#ff5d5d'); } }, { cd1: 10 }],
    [2, '수류탄 투척', 'hit', '수류탄을 던져 떨어진 곳에서 폭발 (380 피해)', [100, 7 * T], f => { const p = aimPt(f, 7 * T); strike(f, p.x, p.y, 80, .5, () => boom(f, p.x, p.y, 80, 40)); }],
    [3, '돌격', 'buff', '2초 동안 받는 데미지 20% 감소, 이동속도 20% 증가', [0, 7 * T], f => { buff(f, 'dr', 2, .8); buff(f, 'haste', 2, 1.2); }],
    [4, '지원', 'hit', '조준한 곳에 하늘에서 미사일 한 발이 떨어짐 (피해 665, 벽 통과, 나는 피해 없음)', [100, 9 * T], f => { const p = aimPt(f, 9 * T); fx('warn', p.x, p.y, { dur: .8 }); strike(f, p.x, p.y, px(110), .8, () => boom(f, p.x, p.y, px(110), 70)); }],
    [5, '방탄 방어막', 'buff', '몸 주변에 초록색 원이 생겨 최대 500 피해를 막아줌 (최대 2.5초) · 다 막으면 폭발해 주변 적에게 380 피해와 넉백 (나는 피해 없음)', [0, 6 * T], f => { f.shield = 50 * STAT_X; const s = SRC; f.onShieldBreak = g => withSrc(s, () => boom(g, g.x, g.y, 110, 40, { kb: 500, col: '#7ef0a8' }));      /* the burst is this skill's damage, whatever broke the shield (it used to take the attacker's source multiplier) */ later(2.5, () => { f.shield = 0; f.onShieldBreak = null; }, f); }]
  ] });

hero('smg', { p: ['일제사격', '연발을 8발 이상 맞히면 주위 상대를 밀치고 3초 동안 이동속도 1.75배'],
  onShot(f, e) { if (time - (f.st.vt || 0) > 1.2) { f.st.vt = time; f.st.vn = 0; } if (++f.st.vn === 8) { circ(f, f.x, f.y, 110, 0, { kb: 420 }); buff(f, 'haste', 3, 1.75); } },
  ult: ['방벽', '조준 방향 앞에 4초간 플레이어와 탄환을 막는 벽을 세움', [0, 6 * T], (f, a) => { const p = fwd(f, 1.6 * T, a); const aw = f.awT > 0; for (let i = aw ? -2.5 : -1; i <= (aw ? 2.5 : 1); i++) { const c = Math.floor((p.x - Math.sin(a) * i * T) / T), r = Math.floor((p.y + Math.cos(a) * i * T) / T); if (c < 1 || r < 1 || c >= COLS - 1 || r >= ROWS - 1 || blocked(c, r)) continue; if (fighters.some(e => !e.dead && Math.floor(e.x / T) === c && Math.floor(e.y / T) === r)) continue; tempWalls.set(c + r * COLS, time + (aw ? 5.5 : 4)); if (aw) awGoldWalls.set(c + r * COLS, time + 5.5); } }],
  skills: [
    [1, '연막탄', 'hit', '조준한 곳으로 연막탄을 던짐 · 떨어진 자리에 2.5초 동안 짙은 연기 · 안에 있는 사람은 이동 속도가 절반으로 느려지고 시야가 가려짐', [100, 7 * T], f => { const p = aimPt(f, 7 * T); strike(f, p.x, p.y, 100, .4, () => (fx('smokeland', p.x, p.y), smoke(f, p.x, p.y, 100, 2.5)), '#9aa3b8'); }],
    [2, '섬광탄', 'hit', '던진 곳에서 0.5초 뒤 터져 범위 안 적을 1.2초 동안 실명', [100, 7 * T], f => { const p = aimPt(f, 7 * T); strike(f, p.x, p.y, 120, .5, () => { fx('flashbang', p.x, p.y); circ(f, p.x, p.y, 120, 0, { fn: e => buff(e, 'blind', 1.2) }); }, '#ffffff'); }],
    [3, '전술 구르기', 'move', '0.5초 동안 무적 상태로 짧게 구름', [0, 6 * T], (f, a) => { const m = a; f.inv = Math.max(f.inv, .5); lunge(f, m, 2.2 * T, .3, {}); }],
    [4, '집중 사격', 'buff', '2.5초 동안 연사 속도 1.5배', [0, 7 * T], f => buff(f, 'rapid', 2.5, .67)],
    [5, '파편 수류탄', 'hit', '조준한 곳으로 수류탄을 던짐 · 0.6초 뒤 터져 범위 안 상대에게 220 피해', [100, 7 * T], f => { const p = aimPt(f, 7 * T); strike(f, p.x, p.y, 90, .6, () => boom(f, p.x, p.y, 90, 20, { kb: 200 }), '#ffb347'); }]
  ] });

hero('gloves', { p: ['맷집', '피격마다 받는 피해가 1%씩 줄고, 10%가 되면 초기화되며 2.5초 동안 이동속도 1.5배와 공격 피해 1.25배'],
  onHurt(f, d, by, o) { if (B(f, 'guard')) { if (f.awT > 0 && !o.quiet && by && by !== f) awCounter(f, time - f.st.gt < .25 && !f.st.perf ? d : d * .5); if (time - f.st.gt < .25 && !f.st.perf) { f.st.perf = 1; buff(f, 'haste', 2, 1.2); say(f, '완벽한 가드'); return 0; } d *= .5; }
    if (o.quiet) return d; f.st.tough = (f.st.tough || 0) + 1; const r = d * (1 - f.st.tough / 100); if (f.st.tough >= 10) { f.st.tough = 0; buff(f, 'haste', 2.5, 1.5); buff(f, 'dmg', 2.5, 1.25); } return r; },
  ult: ['연타 러시', '4초 동안 공격 속도 2배 · 이동속도 1.35배 · 받는 피해 25% 감소 · 끝나는 순간 앞의 상대에게 KO 펀치 (375 피해, 크게 밀치고 0.6초 기절)', [0, 4 * T], f => { fxPlay('trail', fighters.indexOf(f), 4, '#ff3d3d', 'haste'); const D = f.awT > 0 ? 6 : 4; buff(f, 'rapid', D, f.awT > 0 ? .33 : .5); buff(f, 'haste', D, 1.35); buff(f, 'dr', D, .75); later(D, () => { if (f.dead) return; f.swing = .25; fxPlay('bxko', fighters.indexOf(f), +f.aim.toFixed(2)); arc(f, f.aim, 110, .9, 30, { kb: 900, stun: .6 }); }, f); }],
  skills: [
    [1, '어퍼컷', 'hit', '가까운 적에게 213 피해를 주고 공중으로 띄움 (0.6초 기절)', [0, 90], (f, a) => { const e = nearest(f, 90, a, 1.2); if (!e) return false; f.swing = .22; damage(e, 17, f); buff(e, 'stun', .6); }],
    [2, '가드', 'buff', '1초 동안 가드를 올려 받는 피해 50% 감소 · 올린 직후 0.25초 안에 맞으면 100% 막고 이동속도 20% 증가', [0, 5 * T], f => { buff(f, 'guard', 1); f.st.gt = time; f.st.perf = 0; }],
    [3, '잽 연타', 'hit', '앞으로 살짝 파고들며 3연타 (각 75 피해)', [0, 130], (f, a) => { lunge(f, a, 50, .1, {}); seq(f, 3, .1, () => { f.swing = .12; arc(f, f.aim, 80, 1, 6); }); }],
    [4, '클린치', 'hit', '가까운 적을 붙잡아 1초 동안 서로 고정 · 붙잡는 순간 100 피해, 1초 뒤 100 피해', [0, 90], (f, a) => { const e = nearest(f, 90, a, 1.4); if (!e) return false; buff(e, 'root', 1); buff(f, 'root', 1); damage(e, 8, f); later(1, () => { if (!e.dead) damage(e, 8, f); }, f); }],
    [5, '훅 돌진', 'move', '조준 방향으로 3칸 파고들며 훅 · 부딪힌 상대에게 188 피해 + 밀쳐냄', [0, 3 * T], (f, a) => lunge(f, a, 3 * T, .25, { dmg: 15, onHit: e => knock(e, f.x, f.y, 520) })]
  ] });

hero('grenade', { p: ['폭발광', '폭발 점프(특성)로 피해를 주면 착지 때 근처 상대를 밀치고 0.4초 기절'],
  ult: ['집속탄', '소형 수류탄 5개를 부채꼴로 투척', [100, 6 * T], (f, a) => emit(f, a, f.awT > 0 ? { skill: 1, count: 7, fan: 1.4, dmg: 30, splash: 60, shape: 'bomb', onBoom: (x, y) => awFirework(x, y) } : { skill: 1, count: 5, fan: 1, dmg: 30, splash: 60, shape: 'bomb' })],
  skills: [
    [2, '폭격', 'hit', '내 앞과 뒤로 폭탄을 2개씩 바로 발사', [0, 5 * T], (f, a) => { for (const s of [0, Math.PI]) emit(f, a + s, { count: 2, fan: .35, full: 1 }); }],
    [3, '끈끈이 폭탄', 'hit', '조준 방향으로 끈끈한 폭탄을 쏨 · 맞은 상대에게 달라붙어(90 피해) 1.5초 뒤 그 상대 자리에서 크게 터짐 (주변 420 피해, 넉백) · 붙은 동안 상대 위에 빨간 고리가 깜빡임', [0, 6 * T], (f, a) => emit(f, a, { skill: 1, dmg: 15, spd: 620, range: 6 * T, r: 9, shape: 'potion', onHit: e => { seq(f, 3, .5, () => { if (!e.dead) ring(e.x, e.y, 46, '#ff5d5d', .25); }); later(1.5, () => { const x = e.x, y = e.y; boom(f, x, y, 90, 70, { kb: 300 }); }); } })],
    [4, '강력한 폭탄', 'hit', '조준한 곳으로 큰 폭탄을 던짐 (일반 공격처럼 날아가 떨어진 곳에서 터짐, 336 피해) · 터지면 근처 벽과 덤불이 경기가 끝날 때까지 사라짐 (테두리 벽은 그대로)', [100, 7 * T], (f, a) => { const p = aimPt(f, 7 * T); emit(f, Math.atan2(p.y - f.y, p.x - f.x), { skill: 1, shape: 'bomb', wp: true, r: 9, dmg: 56, splash: f.awT > 0 ? 200 : 100, range: Math.max(T, Math.hypot(p.x - f.x, p.y - f.y)), onBoom: (x, y) => { const R = f.awT > 0 ? 200 : 100; let bz = 0; for (let r = Math.floor((y - R) / T); r <= Math.floor((y + R) / T); r++) for (let c = Math.floor((x - R) / T); c <= Math.floor((x + R) / T); c++) { if (c <= 0 || r <= 0 || c >= COLS - 1 || r >= ROWS - 1 || Math.hypot((c + .5) * T - x, (r + .5) * T - y) > R) continue; const t = MAP[r][c]; if (t === 'G' && typeof GD !== 'undefined') { const e = GD.plants.get(c + ',' + r); if (e) e.until = time; } else if (t === 'g') { MAP[r][c] = '.'; bz = 1; burst((c + .5) * T, (r + .5) * T, '#4f8a3a', 10, 200); } } if (bz) NET.mapVer++;      // the blast burns away bushes too (the map's own for the rest of the match, planted ones wither)
      const c0 = Math.floor(x / T), r0 = Math.floor(y / T); for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) if (c > 0 && r > 0 && c < COLS - 1 && r < ROWS - 1 && MAP[r][c] === '#' && Math.hypot((c + .5) * T - x, (r + .5) * T - y) < 1.3 * T) { MAP[r][c] = '.'; NET.mapVer++; burst((c + .5) * T, (r + .5) * T, TH.wt, 14, 260); } } }); }],
    [5, '화염병', 'hit', '조준한 곳에 화염병을 던짐 · 3초 동안 불길이 남아 안에 있는 상대는 초당 120 피해', [100, 7 * T], f => { const p = aimPt(f, 7 * T); strike(f, p.x, p.y, 90, .4, () => { burst(p.x, p.y, '#ff7a2a', 14, 220); zone({ by: f, x: p.x, y: p.y, r: 90, t: 3, col: '#ff7a2a', op: .3, fn: (z, dt) => { z.acc += dt; if (z.acc >= .5) { z.acc -= .5; circ(f, z.x, z.y, z.r, 10, { quiet: 1 }); } } }); }, '#ff7a2a'); }]
  ] });

hero('bazooka', { p: ['화력 집중', '일반 공격 로켓이 3번 맞을 때마다 3번째로 맞은 자리에 3초 동안 화염 (닿으면 초당 21 피해)'], pb: 1, spd: () => .92,
  onDeal(f, e, d, o) { if (!(o.basic || SRC === '기본 공격') || o.quiet || e.minion || f.st.bzT === time) return; f.st.bzT = time; f.st.bzN = (f.st.bzN || 0) + 1; if (f.st.bzN >= 3) { f.st.bzN = 0; fire3(f, e.x, e.y, 70, 3, 3); } },
  pre(f, o) { if (f.st.homing) { f.st.homing = 0; o.homing = true; o.turn = 6; o.range = 12 * T; } return o; },
  ult: ['유도탄', '다음 공격이 적을 추적하는 유도탄', [0, 10 * T], f => { f.st.homing = 1; f.fireCd = Math.min(f.fireCd, .2); }],
  skills: [
    [1, '3연발', 'hit', '조준 방향으로 로켓을 연속 3발 발사 (발당 피해 210)', [100, 8 * T], (f, a) => { seq(f, 3, .18, () => emit(f, f.aim, { skill: 1, dmg: 30, splash: 55, shape: 'rocket' })); }],
    [2, '연막 로켓', 'hit', '로켓을 쏴 맞은 자리에 연기 폭발 · 연기 안의 적은 시야가 가려지고 느려짐', [100, 8 * T], (f, a) => emit(f, a, { skill: 1, dmg: 10, shape: 'rocket', splash: 40, onEnd: b => smoke(f, b.x, b.y, 110, 2.5) })],
    [3, '화염 로켓', 'hit', '로켓을 쏴 화염 피해(280) · 터진 자리에 3초 동안 화염 지대가 생김', [100, 8 * T], (f, a) => emit(f, a, { skill: 1, dmg: 40, el: 1, shape: 'rocket', splash: 80, onEnd: b => fire3(f, b.x, b.y, 80, 3, 8) })],
    [4, '전기 로켓', 'hit', '로켓을 쏴 전기 피해(245) · 폭발에 맞은 적은 0.95초 동안 기절', [100, 8 * T], (f, a) => emit(f, a, { skill: 1, dmg: 35, el: 1, shape: 'rocket', splash: 80, stun: .95, col: '#7df0ff' })]
  ] });



hero('wizard', { p: ['마법진의 파동', '마법진 안에서는 스킬 밀쳐내는 힘 2배 · 일반 공격과 스킬 탄은 상대와 벽을 관통'], pierce: 99, wallPass: 1,
  tick(f, dt) { const o = f.st.orb; if (o && o.n > 0) { o.t -= dt; if (o.t <= 0) { o.n = 0; return; } for (let i = 0; i < o.n; i++) { const a = time * 3 + i * 6.283 / (o.m || 5), x = f.x + Math.cos(a) * 54, y = f.y + Math.sin(a) * 54; const e = foes(f).find(e => Math.hypot(e.x - x, e.y - y) < 30); if (e) { withSrc(o.src, () => damage(e, 14, f)); o.n--; break; } } } },
  ult: ['마법진', '자신의 위치에 거대한 마법진 소환(10초): 나와 아군은 공격력 30% 증가 + 초당 120 회복, 안에 들어온 적은 초당 113 피해', [0, 6 * T], f => (fx('magiccircle', f.x, f.y), zone)({ by: f, x: f.x, y: f.y, r: px(330), t: 10, col: '#b98cff', kind: 'circle', dr: conceptOfSkin(skinOf(f.cos, 'wizard')) === 'dragon' ? 1 : 0, fn: (z, dt) => { z.acc += dt; const tk = z.acc >= .5; if (tk) z.acc -= .5; for (const a of allies(f)) if (inZone(z, a)) { buff(a, 'dmg', .2, 1.3); if (tk) heal(a, 6); } if (tk) circ(f, z.x, z.y, z.r, 4.5, { quiet: 1 }); } })],
  skills: [
    [1, '충격파', 'hit', '주변 상대를 아주 크게 밀쳐내는 충격파 (125 피해)', [0, 120], f => { const inC = zones.some(z => z.kind === 'circle' && z.by === f && inZone(z, f)); ring(f.x, f.y, 130, '#b98cff'); circ(f, f.x, f.y, 130, 10, { kb: inC ? 1800 : 900 }); }],
    [2, '마력 압축', 'hit', '기존 탄환보다 2배 큰 탄환을 발사 · 무한정 관통 · 관통과 상관없이 피해 250', [100, 8 * T], (f, a) => emit(f, a, { skill: 1, dmg: 20, r: 10, pierce: 99 })],
    [3, '마력 연사', 'hit', '조준 방향으로 마법 탄환을 세 발 연속으로 쏨 (발당 일반 공격 피해)', [100, 8 * T], f => seq(f, 3, .15, () => emit(f, f.aim, { skill: 1, dmg: 14, pierce: 99 }))],
    [4, '파동 쏘기', 'hit', '마법 탄환 2개가 엇갈린 파동 궤적을 그리며 날아감 (각 일반 공격 피해) · 두 발 다 같은 상대에게 맞으면 추가 피해 +188', [100, 8 * T], (f, a) => { const got = new Set(); for (const s of [-1, 1]) emit(f, a, { skill: 1, dmg: 14, wave: s, onHit: e => { if (got.has(e)) damage(e, 15, f); got.add(e); } }); }],
    [5, '마력 보호', 'buff', '자기 주위에 마력 탄환 5개가 8초 동안 빙글빙글 돎 · 상대에 닿으면 사라지며 일반 공격 피해', [0, 5 * T], f => { f.st.orb = { n: 5, t: 8, src: SRC }; }]
  ] });

hero('magiccard', { p: ['카드 마술', '기본 공격은 맞은 상대를 느리게 하고 스킬 카드 5장이 모두 한 상대에게 맞으면 기절'],
  pre(f, o) { if (f.st.flower) { f.st.flower = 0; return Object.assign(o, { count: 1, fan: 0, dmg: 5, mute: 1, shape: 'cleonorb', r: 8 }); } o.slow = [.75, 1.2]; return o; },
  tick(f) { if (f.st.flower && time > f.st.flower) f.st.flower = 0; },
  ult: ['장미 폭죽', '조준한 곳으로 빨간 공을 포물선으로 던짐 (벽을 넘어감) · 공이 바닥에 떨어지면 큰 장미처럼 터지며 근처 상대에게 576 피해를 주고 2초 동안 이동속도 20% 감소', [100, 7 * T], (f, a) => { const p = aimPt(f, 7 * T); emit(f, Math.atan2(p.y - f.y, p.x - f.x), { skill: 1, count: 1, fan: 0, shape: 'redball', wp: true, r: 10, spd: 600, dmg: 48, splash: 155, kb: 0, slow: [.8, 2], col: '#ff5d8f', onBoom: (x, y) => fxPlay('rose', Math.round(x), Math.round(y), 155), range: Math.max(T, Math.hypot(p.x - f.x, p.y - f.y)) }); }],      // 2026-11-22 user design: 720 real damage = 48 x10 x1.2 x1.25 (the text says 576 because ranged numbers are shown x1.25); user picked mockup 5 장미 폭죽 (radius 155) on 2026-11-23; range 7 tiles / slow 2 s are placeholders (user gave only 720 and 20%)
  skills: [
    [1, '카드 일렬 발사', 'hit', '조준 방향으로 카드 5장을 일렬로 연달아 발사 (장당 96 피해)', [100, 7 * T], f => { const got = new Map(); seq(f, 5, .08, () => emit(f, f.aim, { skill: 1, skin: 1, count: 1, fan: 0, dmg: 8, onHit: e => { const n = (got.get(e) || 0) + 1; got.set(e, n); if (n === 5) { buff(e, 'stun', .8); fxAt(e, 'combo'); } } })); }],
    [2, '비둘기 변신', 'move', '1.5초 동안 모자 쓴 비둘기로 변해 물 위를 지나 상대에게 날아감 · 돌진 중 상대에게 닿으면 바로 변신이 풀리고 상대 0.9초 기절', [100, 8 * T], f => { f.form = 'dove'; buff(f, 'fly', 1.5); buff(f, 'haste', 1.5, 2.1); f.b.fly.end = g => { if (g.form === 'dove') g.form = null; unstick(g); }; f.st.dove = 1; }],
    [3, '모자 던지기', 'move', '모자를 던지고 사라짐 · 모자는 조준 방향으로 일직선으로 빠르게 날아가고(벽과 물 앞에서 멈춤), 모자가 멈추면 그 자리에 마술사가 다시 나타남 (이동기)', [0, 7 * T], (f, a) => {
      f.form = 'gone'; f.ghost = true; const x0 = f.x, y0 = f.y, p = { x: x0, y: y0 }, max = 5.5 * T, side = [0, 12, -12]; f.st.hat = p;
      let L = 0; for (let s = 8; s <= max; s += 8) { const cx = x0 + Math.cos(a) * (s + 20), cy = y0 + Math.sin(a) * (s + 20); if (side.some(o => blockedAt(cx - Math.sin(a) * o, cy + Math.cos(a) * o))) break; L = s; }      // the whole hat (not just its middle) has to fit
      const spd = max / .5, tt = L / spd;      // full range in 0.5 s (was 1 s): the magician is out of the fight for less time
      for (let s = 8; s <= L; s += 8) later(s / spd, () => { p.x = x0 + Math.cos(a) * s; p.y = y0 + Math.sin(a) * s; });
      later(Math.max(.25, tt + .1), () => { if (f.form !== 'gone') return; f.form = null; f.ghost = false; f.st.hat = null; blinkTo(f, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); });
    }],
    [4, '꽃 마술', 'buff', '손에서 꽃을 만들어 냄 · 다음 공격으로 꽃을 던져, 맞은 상대는 1초 동안 공격 불가 (10초 안에 던지지 않으면 사라짐)', [0, 7 * T], f => { f.st.flower = time + 10; }],
    [5, '카드 날리기', 'hit', '일반 공격(카드 3장 부채꼴)을 0.25초 간격으로 세 번 연속 발사', [0, 7 * T], f => seq(f, 3, .25, () => emit(f, f.aim))]
  ] });
HEROES.magiccard.skMul = 1.1;      // 2026-11-15 user: 마술사 skill cooldowns a little longer (5→5.5 s, 10→11 s); ult unchanged
HEROES.magiccard.tick = (o => function (f, dt) { o(f, dt); if (f.form === 'dove') { const e = nearest(f, 9 * T, null, 0, false); if (e) { f.kx = 0; const a = angTo(f, e); f.x += 0; moveFighter(f, Math.cos(a) * 240 * dt, Math.sin(a) * 240 * dt); if (dist(f, e) < 40) { buff(e, 'stun', .9); if (f.awT > 0) { const ab = awBoost(f); if (ab && ab.dove) ab.dove(f, e); } f.form = null; unbuff(f, 'fly'); unbuff(f, 'haste'); unstick(f); } } } })(HEROES.magiccard.tick);

const draw = (n, jokers) => { const d = []; for (let i = 0; i < 52 + (jokers ? 2 : 0); i++) d.push(i); mix(d); return d.slice(0, n); };



