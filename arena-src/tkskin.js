/* ===== 칠면조 스킨 in the match (season "The key of Turkey", user 2026-11-25). The pictures are art/tkart.js. While a fighter in a turkey skin
   attacks or uses a skill or ultimate (engine.js awOwn sets tkCur), every effect colour it makes turns to the turkey colours (awakened: the gold
   roast ones) and its effects throw a few feathers (skills: autumn leaves too). The host sends the recoloured effects, so guests see the same. ===== */
function tkOf(f) {
  if (!f || !f.h || !f.cos) return false;
  if (f._tkCos === f.cos && f._tkId === f.h.id) return f._tk;
  f._tkCos = f.cos; f._tkId = f.h.id; const sk = skinOf(f.cos, f.h.id), cp = sk ? conceptOfSkin(sk) : ''; return f._tk = (cp === 'tk' || cp === 'nt') ? cp : false;      // ('nt' = 밤 스킨: same machinery, night colours)
}
const TK_RECOL = ['#e8892e', '#c0582a', '#f2c14e', '#d9541e', '#ffb35a'], TK_RECOLA = ['#ffd34d', '#ffb02e', '#fff3b0', '#ff9a1e', '#ffe27a'];
function tkCol(c, aw) { if (typeof c !== 'string' || c[0] !== '#') return c; { const ni = typeof tkCur !== 'undefined' && tkCur ? ntIdx(tkCur) : (typeof NT_CUR !== 'undefined' ? NT_CUR : -1); if (ni >= 0) return ntColI(c, aw, ni); } if (/^#f{3,6}$/i.test(c)) return aw ? '#fff8d8' : '#fff3d0'; let h = 0; for (let i = 0; i < c.length; i++) h = (h * 31 + c.charCodeAt(i)) | 0; return (aw ? TK_RECOLA : TK_RECOL)[Math.abs(h) % 5]; }
let tkFxT = 0;
function tkFx(type, x, y, ex) {
  const aw = !!awCur; ex = Object.assign({}, ex || {});
  if (ex.color) ex.color = tkCol(ex.color, aw); if (ex.col) ex.col = tkCol(ex.col, aw);
  if (time - tkFxT > .06 && ntIdx(tkCur) >= 0) { tkFxT = time; const s = String(SRC || ''); fxPlay('ntf', Math.round(x), Math.round(y), /^궁극기/.test(s) ? 2 : /^\d스킬/.test(s) ? 1 : 0, aw ? 1 : 0, ntIdx(tkCur)); }
  else if (time - tkFxT > .06) { tkFxT = time; const s = String(SRC || ''); fxPlay('tkf', Math.round(x), Math.round(y), /^궁극기/.test(s) ? 2 : /^\d스킬/.test(s) ? 1 : 0, aw ? 1 : 0); }
  return ex;
}
FXF.tkf = (x, y, k, aw) => {      // a puff of feathers (skill: and maple leaves; ultimate: a ring of them and a flash; awakened: gold, with steam)
  if (typeof addP !== 'function' || (typeof visibleAt === 'function' && !visibleAt(x, y))) return;
  const n = (k === 2 ? 16 : k === 1 ? 9 : 5) * ((typeof lowFx === 'function' && lowFx()) ? .5 : 1), C = aw ? TK_RECOLA : TK_RECOL;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, sp = RND(80, k === 2 ? 340 : 200), leaf = k === 1 && i % 2; addP({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: RND(.6, 1.1), size: RND(5, 9), color: C[i % 5], shape: leaf ? 'tkleaf' : 'tkfeather', rot: a, vr: RND(-6, 6), grav: 90, drag: 1.8, add: false }); }
  if (k === 2) { addP({ x, y, life: .5, color: aw ? '#ffd34d' : '#e8892e', shape: 'ring', r0: 10, r1: 170, lw: 6 }); addP({ x, y, life: .25, color: aw ? '#fff3b0' : '#f2c14e', shape: 'flash', size: 150 }); }
  if (aw) for (let i = 0; i < 4; i++) addP({ x: x + RND(-12, 12), y: y + RND(-8, 8), vx: RND(-15, 15), vy: RND(-70, -30), life: RND(.6, 1), size: RND(5, 8), color: '#ffffff', shape: 'smoke', add: false });
};
/* tkon(aw) / tkon(-1): every particle made in between (fxengine.js addP -> tkPartOf) takes the turkey colours, and the little pictures that fly out
   (ultimate emoji, 사무라이's 斬, 네온's ghosts) become turkey ones. Sent round every effect a turkey-skinned fighter starts (social.js fxPlay). */
let FX_TK = 0;
FXF.tkon = aw => { if (aw >= 10) { NT_CUR = (aw - 10) >> 1; aw = aw & 1; } else NT_CUR = -1; FX_TK = aw < 0 ? 0 : aw ? 2 : 1; };
const TK_PICS = ['🦃', '🍗', '🍂', '🌽', '🥧'];
function tkPartOf(o) {
  const aw = FX_TK === 2; o = Object.assign({}, o);
  if (o.color) o.color = tkCol(o.color, aw); if (o.colors) o.colors = o.colors.map(c => tkCol(c, aw));
  if ((o.shape === 'text' || o.shape === 'ktext') && typeof o.text === 'string' && /^[^\x00-\x7F가-힣ㄱ-ㅎ]{1,4}$/u.test(o.text)) { const PICS = NT_CUR >= 0 ? NT_PICS : TK_PICS; o.text = PICS[Math.floor(Math.random() * PICS.length)]; if (o.shape === 'ktext') { o.shape = 'text'; o.outline = 'rgba(0,0,0,.35)'; } }
  return o;
}
/* 밤 스킨 in the match (season 1.1, user 2026-12-03 "탄환이나 공격 이펙트도 다 바뀌지? 각성도 다 변종있고"): rides on the turkey skin machinery (tkCur / tkon):
   while a night-skinned fighter attacks or uses a skill or ultimate, every effect colour turns to that skin's night colours (awakened: a brighter set),
   its shots and swings get their own pictures (ntShot) and its effects throw stars instead of feathers. tkon carries 10 + skin*2 + awakened, so guests see the same. */
const NT_IDS = { sword: 0, bow: 1, shuriken: 2, pistol: 3, rifle: 4 };
const NT_PAL = [      // [normal, awakened] five colours each
  [['#e8ecff', '#c9b8ff', '#fff4c8', '#9aa8ff', '#ffffff'], ['#fff4c8', '#ffe39a', '#ffffff', '#ffd34d', '#e8ecff']],      // 월광: moonlight silver (awakened: full-moon gold)
  [['#bfe8ff', '#dff4ff', '#5aa8d8', '#8fcfee', '#ffffff'], ['#ffe39a', '#ffffff', '#bfe8ff', '#fff3b0', '#ffd34d']],      // 별자리: star blue (awakened: golden stars)
  [['#6a6f8c', '#2d3140', '#9aa0c0', '#14141e', '#c9cfe0'], ['#b28cff', '#5a2fa8', '#e0d2ff', '#2a1450', '#ffffff']],      // 그림자: smoke grey (awakened: violet shadow)
  [['#e9ff8a', '#a5d65a', '#dcff78', '#5a8a3a', '#fffbd0'], ['#fff3b0', '#e9ff8a', '#ffffff', '#ffd34d', '#c8ff5a']],      // 반딧불: firefly green (awakened: bright glow)
  [['#50ffbe', '#8c78ff', '#ff78c8', '#7fe0ff', '#c9b8ff'], ['#ffffff', '#50ffbe', '#ff9ae0', '#b8a8ff', '#fff3b0']]       // 오로라: aurora (awakened: pale aurora)
];
const NT_PICS = ['🌙', '⭐', '✨', '🌟', '💫'];
let NT_CUR = -1;      // the night skin whose effect is playing (set by tkon), -1 = none
function ntIdx(f) { return f && f._tk === 'nt' && f.h ? (NT_IDS[f.h.id] ?? 0) : -1; }
function ntColI(c, aw, i) { if (typeof c !== 'string' || c[0] !== '#') return c; let h = 0; for (let k = 0; k < c.length; k++) h = (h * 31 + c.charCodeAt(k)) | 0; return NT_PAL[i][aw ? 1 : 0][Math.abs(h) % 5]; }
FXF.ntf = (x, y, k, aw, i) => {      // a puff of little stars in that skin's colours (skill: more; ultimate: a ring and a flash)
  if (typeof addP !== 'function' || (typeof visibleAt === 'function' && !visibleAt(x, y))) return;
  const C = NT_PAL[i] ? NT_PAL[i][aw ? 1 : 0] : NT_PAL[0][0], n = (k === 2 ? 14 : k === 1 ? 8 : 4) * ((typeof lowFx === 'function' && lowFx()) ? .5 : 1);
  for (let j = 0; j < n; j++) { const a = Math.random() * 6.283, sp = RND(60, k === 2 ? 300 : 170); addP({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: RND(.5, 1), size: RND(3, 6), color: C[j % 5], drag: 2 }); }
  if (k === 2) { addP({ x, y, life: .5, color: C[0], shape: 'ring', r0: 10, r1: 170, lw: 6 }); addP({ x, y, life: .25, color: C[2], shape: 'flash', size: 150 }); }
};
function ntShot(b) {
  const swing = b.swingAngle !== undefined, k = tkKind(b), aw = !!b.aw, t = performance.now() / 1000, i = NT_IDS[b.wid] ?? 0, C = NT_PAL[i][aw ? 1 : 0];
  if (swing) {      // 월광 기사's swing: a crescent-moon arc with a trail of small moons
    const a = b.swingAngle, cx = b.x - Math.cos(a) * 30, cy = b.y - Math.sin(a) * 30, q = b.life0 ? clamp(b.life / b.life0, 0, 1) : 1, R = 62 * (k === 2 ? 1.25 : 1);
    ctx.save(); ctx.globalAlpha = Math.min(1, q * 1.6); ctx.fillStyle = C[0]; ctx.beginPath(); ctx.arc(cx, cy, R * 1.05, a - .9, a + .9); ctx.arc(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, R * .9, a + .9, a - .9, true); ctx.closePath(); ctx.fill();
    for (let j = 0; j < 3; j++) { const qa = a - .7 + j * .7; ntCres(ctx, cx + Math.cos(qa) * R * 1.25, cy + Math.sin(qa) * R * 1.25, 5, C[2], qa); }
    ctx.restore(); return true;
  }
  if (b.dmgless) return false;
  const a = Math.atan2(b.vy || 0, b.vx || 1), sc = (k === 2 ? 1.7 : k === 1 ? 1.3 : 1) * Math.min(2.2, b.scale || 1), sp = Math.hypot(b.vx || 0, b.vy || 0);
  if (sp > 50) { const ux = Math.cos(a), uy = Math.sin(a); ctx.save(); for (let j = 1; j <= 4; j++) { ctx.globalAlpha = .7 - j * .14; ctx.fillStyle = C[j % 5]; ctx.beginPath(); ctx.arc(b.x - ux * j * 8 * sc, b.y - uy * j * 8 * sc, (3.2 - j * .5) * sc, 0, 7); ctx.fill(); } ctx.restore(); }
  ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.scale(sc, sc);
  switch (b.wid) {
    case 'bow': ctx.fillStyle = C[1]; ctx.fillRect(-12, -.8, 16, 1.6); ntStar4(ctx, 6, 0, 6, C[0]); ntStar4(ctx, 6, 0, 2.5, '#ffffff'); break;      // a star-tipped arrow
    case 'shuriken': ctx.rotate(t * 18); ntStar4(ctx, 0, 0, 8, aw ? C[1] : '#0d0f14'); ctx.fillStyle = C[0]; ctx.beginPath(); ctx.arc(0, 0, 2, 0, 7); ctx.fill(); break;      // a spinning shadow star
    case 'pistol': ctx.fillStyle = hexA(C[0], .3); ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.fill(); ctx.fillStyle = C[0]; ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-1, -1, 1.2, 0, 7); ctx.fill(); break;      // a firefly
    case 'rifle': { ctx.scale(1.5, 1.5); const g = ctx.createLinearGradient(-22, 0, 6, 0); g.addColorStop(0, hexA(C[0], 0)); g.addColorStop(.5, C[1]); g.addColorStop(1, C[2]); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(6, 0); ctx.quadraticCurveTo(-8, -5, -22, -2); ctx.lineTo(-22, 2); ctx.quadraticCurveTo(-8, 5, 6, 0); ctx.fill(); break; }      // an aurora streak
    default: ntStar4(ctx, 0, 0, 6, C[0]);
  }
  if (k === 2 || aw) { ctx.rotate(t * 4); for (let j = 0; j < 4; j++) { const q = j * Math.PI / 2; ntStar4(ctx, Math.cos(q) * 13, Math.sin(q) * 13, 2.4, aw ? '#ffffff' : C[2]); } }
  ctx.restore(); return true;
}
