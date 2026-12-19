/* ===== 경기 시작 연출 (user 2026-12-12 "경기 시작 연출 적용", preview https://claude.ai/artifact/We1mUj9DH29XZLitVSN1Yg v2):
   when a match starts (startMatch, or guestStart for a guest), the match map is shown for IV_D (2 s, user 2026-12-12 "경기전 캐릭터 소개 지속시간 2초로"; it was 1 s) with both sides' characters standing on it:
   name, mastery shield + rank, nick. Duel shows each side's 3 picks with their order number. Then a flash and "전투 시작!".
   On the host / a local match the world waits during that time (step() returns at once until IV.until), so nobody moves before the fighters are shown.
   Mastery: mine is my real mastery of that character. Bots play at the band my mastery sets (aiLvFor), so a bot shows a rank inside that band
   (브론즈~골드 / 플래티넘~아메시스트 / 마스터 and up), the same rank every time for the same seat and character. Other players' mastery is not sent
   over the network, so they show their name only. The dedicated server draws nothing but waits the same time, so an online match does not run while the guests watch the intro. ===== */
const IV = { until: 0, on: false }, IV_D = 2000;
{ const st0 = step; step = function (dt) { if (IV.until && performance.now() < IV.until) return; return st0.apply(this, arguments); }; }
{ const sm0 = startMatch; startMatch = function () { const r = sm0.apply(this, arguments); if (!DED) { try { ivShow(true); } catch (e) { quietErr(e); IV.until = 0; } } else if (state === 'play') IV.until = performance.now() + IV_D; return r; }; }
{ const gs0 = guestStart; guestStart = function () { const r = gs0.apply(this, arguments); if (!DED) { try { ivWaitGuest(); } catch (e) { quietErr(e); } } return r; }; }
function ivWaitGuest() {      // a guest gets the fighters with the first snapshots: wait for them (at most 2 s), then show the intro without holding anything
  const t0 = performance.now();
  const go = () => { if (state !== 'play') return; if (fighters.some(f => !f.minion && f.h0) || performance.now() - t0 > 2000) { if (fighters.some(f => !f.minion && f.h0)) ivShow(false); return; } requestAnimationFrame(go); };
  requestAnimationFrame(go);
}
const IV_SPOTS = {
  team: { land: [[.40, .62], [.29, .41], [.29, .85], [.16, .56], [.16, .86]], port: [[.50, .70], [.24, .78], [.76, .78], [.13, .92], [.87, .92]] },
  duel: { land: [[.38, .66], [.24, .46], [.12, .76]], port: [[.50, .72], [.22, .84], [.78, .84]] }
};
const IV_TF = "'Black Han Sans','IBM Plex Sans KR',sans-serif", IV_BF = "'IBM Plex Sans KR',sans-serif";
let ivMapCache = { i: -1, cv: null };
function ivCss() {
  if (document.getElementById('ivCss')) return;
  const st = document.createElement('style'); st.id = 'ivCss';
  st.textContent = '#ivp{position:fixed;inset:0;z-index:2147480000;overflow:hidden;pointer-events:none;user-select:none;-webkit-user-select:none;color:#fff;font-family:' + IV_BF + '}'
    + '#ivp canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#ivp .ivStage{position:absolute;inset:0}'
    + '#ivp .ivTint{position:absolute;inset:0;opacity:0;background:linear-gradient(90deg,rgba(40,110,230,.42),rgba(40,110,230,0) 34%,rgba(0,0,0,0) 50%,rgba(230,50,60,0) 66%,rgba(230,50,60,.42)),radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 35%,rgba(0,0,0,.55))}'
    + '#ivp.port .ivTint{background:linear-gradient(0deg,rgba(40,110,230,.42),rgba(40,110,230,0) 34%,rgba(0,0,0,0) 50%,rgba(230,50,60,0) 66%,rgba(230,50,60,.42)),radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 35%,rgba(0,0,0,.55))}'
    + '#ivp .ivSlash{position:absolute;left:50%;top:50%;width:4px;height:150vmax;margin:-75vmax 0 0 -2px;background:linear-gradient(180deg,transparent,#fff 30%,#fff 70%,transparent);box-shadow:0 0 18px #fff,0 0 40px rgba(255,255,255,.6);opacity:0;transform:rotate(6.5deg) scaleY(0)}'
    + '#ivp .ivHead{position:absolute;top:46px;font-family:' + IV_TF + ';font-size:clamp(22px,4.2vmin,40px);letter-spacing:.06em;line-height:1;text-shadow:0 3px 0 rgba(0,0,0,.55),0 0 16px currentColor;display:flex;align-items:center;gap:10px;opacity:0;white-space:nowrap}'
    + '#ivp .ivHead small{font-family:' + IV_BF + ';font-weight:700;font-size:.42em;letter-spacing:0;padding:3px 8px;border-radius:99px;background:rgba(0,0,0,.45);color:#fff;text-shadow:none}'
    + '#ivp .ivHA{left:4%;color:#9cc8ff}#ivp .ivHE{right:4%;color:#ffb0b0}#ivp.port .ivHA{top:auto;bottom:66px;left:50%;transform:translateX(-50%)}#ivp.port .ivHE{right:auto;left:50%;transform:translateX(-50%)}'
    + '#ivp .ivVs{position:absolute;left:50%;top:50%;font-family:' + IV_TF + ';font-size:clamp(46px,9vmin,96px);line-height:1;transform:translate(-50%,-50%) scale(0);opacity:0;text-shadow:0 0 18px rgba(255,255,255,.8),4px 4px 0 #ff5d5d,-4px -4px 0 #4d9dff;font-style:italic}'
    + '#ivp .ivFlash{position:absolute;inset:0;background:#fff;opacity:0}'
    + '#ivp .ivGo{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);font-family:' + IV_TF + ';font-size:clamp(46px,12vmin,120px);white-space:nowrap;color:#ffd34d;text-shadow:0 5px 0 #6b3b00,0 0 30px rgba(255,211,77,.7);opacity:0}'
    + '@media (max-height:460px){#ivp .ivHead{top:34px}}';
  document.head.append(st);
}
function ivMap() {      // the match map, painted like the map pictures on the map screen (cached per map)
  const i = typeof curMap === 'number' ? curMap : -1;
  if (ivMapCache.i === i && ivMapCache.cv) return ivMapCache.cv;
  let cv = null;
  try { const m = MAPS[i]; if (m && m.grid && m.grid.length) { const cols = m.grid[0].length, rows = m.grid.length, k = Math.min(1, 1800 / (cols * T)); cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(cols * T * k)); cv.height = Math.max(1, Math.round(rows * T * k)); renderMapPreview(i, cv); } } catch (e) { quietErr(e); cv = null; }
  ivMapCache = { i, cv }; return cv;
}
function ivMs(f, id) {      // { i, name, col } or null (another player: not known)
  try {
    if (f === player || (f && f.isPlayer && !f.remote)) return masteryOf(id);
    if (f && f.human) return null;
    let lo = 0, hi = 8; const lv = f && f.ai && f.ai.lv;
    if (lv === AI_LV3) { lo = 18; hi = 28; } else if (lv === AI_LV2) { lo = 9; hi = 17; }
    hi = Math.min(hi, MASTERY.length - 1); lo = Math.min(lo, hi);
    let h = 7; const key = id + ':' + fighters.indexOf(f); for (let k = 0; k < key.length; k++) h = (h * 31 + key.charCodeAt(k)) >>> 0;
    const i = lo + h % (hi - lo + 1); return { i, name: MASTERY[i].name, col: MASTERY[i].col };
  } catch (e) { return null; }
}
/* bots (user 2026-12-18): every bot wears its own body colour (different from the other bots; the team is still told by the foot ring + name colour), and never a mastery skin above its shown rank */
{ const s1 = setup; setup = function () {
    const r = s1.apply(this, arguments);
    try {
      const cols = COS_IDS('bcol').filter(id => !COSMETICS[id].shine && COSMETICS[id].color), left = cols.slice();
      for (const f of fighters) {
        if (!f || f.human || f.minion || !f.h0 || !f.cos || f.isPlayer) continue;
        if (left.length) f.cos.col = left.splice(Math.floor(Math.random() * left.length), 1)[0]; else f.cos.col = pick(cols);
        const it = f.cos.skin && COSMETICS[f.cos.skin];
        if (it && it.mr) { const ms = ivMs(f, f.h0.id), need = [0, 18, 23, 28][it.mr]; if (!ms || ms.i < need) f.cos.skin = null; }
      }
    } catch (e) { quietErr(e); }
    return r;
  }; }
function ivCast() {      // who stands on each side: { A: [...], E: [...], duel, nA, nE }
  const me = player, myTeam = me ? me.team : VIEW, list = fighters.filter(f => f && !f.minion && f.h0 && f.h0.id);
  const ent = (f, id, no) => { const mine = f === me, cos = f.cos || null; let col = TC(f.team); try { col = bodyColor(cos, col); } catch (e) {}
    return { id, f, me: mine, cos, col, tc: TC(f.team), name: (HEROES[id] && HEROES[id].name) || '', nick: mine ? ((PROF && PROF.name) ? PROF.name + ' (나)' : '나') : (f.nick || ''), ms: ivMs(f, id), no, ph: Math.random() * 6 }; };
  const duel = !!(DUEL && DUEL.line && isDuelMode(curMode));
  if (duel) {
    const fA = list.find(f => f.team === myTeam), fE = list.find(f => f.team !== myTeam);
    const side = (f, t) => { const ids = (DUEL.line[t] || []).filter(id => id && HEROES[id]); return f ? (ids.length ? ids : [f.h0.id]).slice(0, 3).map((id, i) => ent(f, id, i + 1)) : []; };
    const A = side(fA, myTeam), E = fE ? side(fE, fE.team) : [];
    return { A, E, duel: true, nA: A.length ? A[0].nick || A[0].name : '', nE: E.length ? E[0].nick || E[0].name : '' };
  }
  const A = list.filter(f => f.team === myTeam).sort((a, b) => (b === me) - (a === me)).slice(0, 5).map(f => ent(f, f.h0.id, 0));
  const E = list.filter(f => f.team !== myTeam).slice(0, 5).map(f => ent(f, f.h0.id, 0));
  return { A, E, duel: false };
}
function ivShow(hold) {
  const cast = ivCast(); if (!cast.A.length && !cast.E.length) { IV.until = 0; return; }
  ivCss();
  { const old = document.getElementById('ivp'); if (old) old.remove(); }
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const root = mk('div'); root.id = 'ivp';
  const stage = mk('div', 'ivStage'), bg = mk('canvas'), fg = mk('canvas'), tint = mk('div', 'ivTint'), slash = mk('div', 'ivSlash');
  const headA = mk('div', 'ivHead ivHA'), headE = mk('div', 'ivHead ivHE'), vs = mk('div', 'ivVs', 'VS'), flash = mk('div', 'ivFlash'), goTxt = mk('div', 'ivGo', '전투 시작!');
  stage.append(bg, tint, slash, fg, headA, headE, vs, flash, goTxt); root.append(stage); document.body.append(root);
  if (cast.duel) { headA.append(cast.nA, mk('small', null, '캐릭터 ' + cast.A.length)); headE.append(cast.nE, mk('small', null, '캐릭터 ' + cast.E.length)); }
  else { headA.append('아군'); headE.append('적군'); }
  const W = innerWidth, H = innerHeight, port = H > W * 1.05, d = Math.min(2, devicePixelRatio || 1), mode = cast.duel ? 'duel' : 'team';
  root.classList.toggle('port', port);
  for (const c of [bg, fg]) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
  const mapImg = ivMap();
  const chars = [];
  const add = (e, dir, rank) => { let logo = null; if (e.ms) { logo = document.createElement('canvas'); try { drawMasteryLogo(logo, e.ms.i); } catch (er) { logo = null; } } chars.push({ e, logo, dir, rank, face: dir < 0 ? 1 : -1 }); };
  cast.A.forEach((e, i) => add(e, -1, i)); cast.E.forEach((e, i) => add(e, 1, i));
  const c01 = v => v < 0 ? 0 : v > 1 ? 1 : v, eOut = p => 1 - Math.pow(1 - p, 3), eIn = p => p * p * p, eBack = p => { const s = 1.9; p -= 1; return p * p * ((s + 1) * p + s) + 1; };
  const sp = IV_SPOTS[mode][port ? 'port' : 'land'];
  const figH = mode === 'team' ? (port ? Math.min(W * .15, H * .1) : H * .155) : (port ? Math.min(W * .22, H * .14) : H * .22), s = figH / 62;
  const placed = chars.map(ch => { const p = sp[ch.rank] || sp[0]; let fx = p[0], fy = p[1]; if (ch.dir > 0) { if (port) fy = 1 - fy + .1; else fx = 1 - fx; } return { ch, x: fx * W, y: fy * H }; }).sort((a, b) => a.y - b.y);
  const stick = (c, ch, x, y, k, now, alpha) => {
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(k, k);
    const br = Math.sin(now / 620 + ch.e.ph); c.scale(1 - .012 * br, 1 + .02 * br);
    c.strokeStyle = ch.e.col; c.fillStyle = ch.e.col; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
    try { drawStick(c, ch.e.id, ch.e.col, ch.face > 0 ? .3 : Math.PI - .3, 0, 0, now / 1000, ch.e.cos); } catch (er) { quietErr(er); }
    c.restore();
  };
  const label = (c, ch, x, top, pop, alpha) => {
    if (pop <= 0) return;
    const k = eBack(pop), fsN = Math.max(15, s * 14), fsR = Math.max(11, s * 8.4), fsK = Math.max(10, s * 7), lg = Math.max(22, s * 17), ms = ch.e.ms;
    c.save(); c.globalAlpha = alpha * c01(pop * 2); c.translate(x, top); c.scale(k, k); c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    let y = 0;
    if (ms) {
      c.font = '700 ' + fsR + 'px ' + IV_BF; const rw = c.measureText(ms.name).width, rowW = (ch.logo ? lg + 4 : 0) + rw, rx = -rowW / 2;
      if (ch.logo) c.drawImage(ch.logo, rx, -lg + fsR * .25, lg, lg);
      c.textAlign = 'left'; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.85)'; const tx = rx + (ch.logo ? lg + 4 : 0); c.strokeText(ms.name, tx, -lg * .28); c.fillStyle = ms.col; c.fillText(ms.name, tx, -lg * .28);
      y = -lg - 4;
    }
    c.textAlign = 'center'; c.font = fsN + 'px ' + IV_TF; c.lineWidth = 5; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(ch.e.name, 0, y); c.fillStyle = '#fff'; c.fillText(ch.e.name, 0, y);
    if (ch.e.no) {
      const nw = c.measureText(ch.e.name).width, bx = (ch.dir < 0 ? -1 : 1) * (nw / 2 + fsN * .62), by = y - fsN * .36, r = fsN * .46;
      c.fillStyle = ch.e.tc; c.beginPath(); c.arc(bx, by, r, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(0,0,0,.6)'; c.stroke();
      c.fillStyle = '#0b0d14'; c.font = (fsN * .7) + 'px ' + IV_TF; c.fillText(String(ch.e.no), bx, by + fsN * .25);
    } else if (ch.e.nick) {
      y -= fsN * 1.05; c.font = '700 ' + fsK + 'px ' + IV_BF; c.lineWidth = 4; c.strokeStyle = 'rgba(0,0,0,.85)';
      c.strokeText(ch.e.nick, 0, y); c.fillStyle = ch.e.me ? '#ffd34d' : 'rgba(255,255,255,.88)'; c.fillText(ch.e.nick, 0, y);
    }
    c.restore();
  };
  const D = IV_D, GO = 1100, t0 = performance.now();
  IV.on = true; if (hold) IV.until = t0 + D;
  const end = () => { IV.on = false; root.remove(); };
  const tick = now => {
    const t = now - t0;
    if (state !== 'play' && t > 60) { IV.until = 0; end(); return; }
    if (t >= D + GO) { end(); return; }
    const W2 = innerWidth, H2 = innerHeight; if (W2 !== W || H2 !== H) { /* a resize in the middle: keep drawing at the old size, the intro is over in a moment */ }
    if (t < D) {
      const bOut = c01((t - (D - 140)) / 140), exitK = c01((t - (D - 160)) / 160);      // the leave is timed from the end, so a longer D only adds standing time
      const bc = bg.getContext('2d'); bc.setTransform(d, 0, 0, d, 0, 0); bc.fillStyle = '#141824'; bc.fillRect(0, 0, W, H);
      if (mapImg) { const z = 1 + .05 * eOut(c01(t / D)), k = Math.max(W / mapImg.width, H / mapImg.height) * z, w = mapImg.width * k, h = mapImg.height * k; bc.drawImage(mapImg, (W - w) / 2, (H - h) / 2, w, h); }
      bc.fillStyle = 'rgba(6,8,14,' + (.28 * eOut(c01(t / 150))) + ')'; bc.fillRect(0, 0, W, H);
      const fc = fg.getContext('2d'); fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, fg.width, fg.height); fc.setTransform(d, 0, 0, d, 0, 0);
      let sx = 0, sy = 0; if (t > 330 && t < 470) { const a = 8 * (1 - (t - 330) / 140); sx = (Math.random() * 2 - 1) * a; sy = (Math.random() * 2 - 1) * a; }
      stage.style.transform = 'translate(' + sx + 'px,' + sy + 'px)';
      for (const { ch, x, y } of placed) {
        const d0 = 40 + ch.rank * 55, p = c01((t - d0) / 230); if (p <= 0) continue;
        const fade = 1 - exitK * .5, slide = q => port ? [0, (1 - eOut(q)) * H * .25 * (ch.dir < 0 ? 1 : -1)] : [(1 - eOut(q)) * W * .3 * ch.dir, -(1 - eOut(q)) * H * .05];
        const land = c01((t - d0 - 200) / 260);
        fc.save(); fc.globalAlpha = fade; fc.fillStyle = 'rgba(0,0,0,.4)'; fc.beginPath(); fc.ellipse(x, y + 2, s * 15, s * 5, 0, 0, 7); fc.fill();
        fc.strokeStyle = ch.e.me && mode === 'team' ? '#ffd34d' : ch.e.tc; fc.lineWidth = Math.max(2, s * 1.6); fc.globalAlpha = fade * (p >= 1 ? .9 : p);
        fc.beginPath(); fc.ellipse(x, y + 2, s * 17, s * 6, 0, 0, 7); fc.stroke();
        if (land > 0 && land < 1) { fc.globalAlpha = fade * (1 - land); fc.lineWidth = Math.max(2, s * 2.2); fc.beginPath(); fc.ellipse(x, y + 2, s * (17 + 30 * eOut(land)), s * (6 + 10 * eOut(land)), 0, 0, 7); fc.stroke(); }
        fc.restore();
        if (p < 1) for (let k = 3; k >= 1; k--) { const q = c01((t - d0 - k * 28) / 230); if (q <= 0) continue; const o = slide(q); stick(fc, ch, x + o[0], y + o[1], s, now, .14 * k / 3 * fade); }
        const o = slide(p); stick(fc, ch, x + o[0], y + o[1], s * (1 + eIn(exitK) * .08), now, c01(p * 2.5) * fade);
        label(fc, ch, x, y - figH - s * 4, c01((t - d0 - 190) / 180), fade);
      }
      tint.style.opacity = String(eOut(c01(t / 160)) * (1 - bOut * .6));
      const sl = c01((t - 140) / 120), so = t < 140 ? 0 : t < 420 ? 1 : 1 - c01((t - 420) / 300) * .6;
      slash.style.opacity = String(so * (1 - bOut)); slash.style.transform = 'rotate(' + (port ? 96.5 : 6.5) + 'deg) scaleY(' + eOut(sl) + ')';
      const v = c01((t - 170) / 170); vs.style.opacity = String(v > 0 ? c01(v * 2) * (1 - bOut) : 0); vs.style.transform = 'translate(-50%,-50%) scale(' + ((3 - 2 * eOut(v)) * (1 + bOut * .4)) + ') rotate(' + ((1 - eOut(v)) * -12) + 'deg)';
      for (const [hd, dir] of [[headA, -1], [headE, 1]]) { const p = eOut(c01((t - 60) / 240)), dd = (1 - p) * 120 * dir; hd.style.opacity = String(c01((t - 60) / 120) * (1 - bOut)); hd.style.translate = port ? '0 ' + (-dd) + 'px' : dd + 'px 0'; }
      flash.style.opacity = String(t < D - 150 ? 0 : c01((t - (D - 150)) / 120) * .95);
    } else {      // the match is on: the map and the cast go, a white flash fades and "전투 시작!" pops
      const u = t - D;
      if (bg.style.display !== 'none') { for (const e of [bg, fg, tint, slash, headA, headE, vs]) e.style.display = 'none'; stage.style.transform = ''; }
      flash.style.opacity = String(.95 * (1 - c01(u / 380)));
      goTxt.style.opacity = String(c01(u / 120) * (1 - c01((u - 650) / 400))); goTxt.style.transform = 'translate(-50%,-50%) scale(' + (1.5 - .5 * eBack(c01(u / 260))) + ')';
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
