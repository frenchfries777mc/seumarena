/* ===== 크리스마스 이벤트 (user 2026-12-24, approved mockups):
   - 산타 무료 지급 창 = https://claude.ai/artifact/Rifsgic6HDxpHEvhvQqsor look 1 ("메리 크리스마스!" card, 받기). Shown once in the lobby; 받기 unlocks 산타 할아버지 (heroGive).
   - 선물 룰렛 = https://claude.ai/artifact/TVtDyqrmaV3w7ouVQN7h73 (source mockups/xmas-event/scenes.js scenes 31-33). Full-screen window drawn on one canvas, opened from the side tab row 크리스마스.
   Currency 양말 (COS.xs, cloud 'add') from every match. State: COS.xg = santa gift taken, COS.xh = last prizes (local list).
   ALL numbers TEMP (user gave none): odds, prices, socks per match, event end. ===== */
const XR = { end: Date.UTC(2026, 11, 31), one: 5, ten: 45, play: 1, win: 2, start: 10 };      // TEMP
const XR_L = [['santa', '황금 산타 스킨', .5, '#e8343a'], ['icy', '아이시', 1, '#3aa0e0'], ['blob', '블롭', 1, '#2fae5a'], ['skg', '장갑 산타 스킨', 2, '#c58cff'], ['skw', '마법사 산타 스킨', 2, '#e8343a'], ['title', '칭호 루돌프', 3, '#ffd34d'], ['ebox', '에픽 상자', 5, '#3aa0e0'], ['cr100', '크리스탈 100', 5, '#c58cff'],
  ['box', '상자', 8, '#2fae5a'], ['xpc', '고른 캐릭터 XP', 8, '#e8343a'], ['cr30', '크리스탈 30', 9, '#3aa0e0'], ['karma', '카르마 20', 9, '#ffd34d'], ['gc', '길드 코인 50', 10, '#2fae5a'], ['xpr', '랜덤 캐릭터 XP', 11, '#c58cff'], ['g1000', '골드 1000', 12, '#e8343a'], ['s', '양말 5', 13, '#ffd34d']];      // TEMP odds (%)
const xrOn = () => Date.now() < XR.end;
let xsGold = false;      // santa.js draws the gold coat while this is set (황금 산타 스킨)
/* skins: a santa hat over the character's own head gear (concept 'xs'); 황금 산타 = gold coat on 산타 할아버지 */
for (const [id, ch, nm] of [['skin_gloves_xs', 'gloves', '장갑 산타'], ['skin_wizard_xs', 'wizard', '마법사 산타'], ['skin_santa_xs', 'santa', '황금 산타']])
  COSMETICS[id] = { cat: 'skin', char: ch, name: nm, price: 0, tint: ch === 'santa' ? '#ffc21a' : '#e8343a', fx: 'sparkle', lux: 1, seasonOnly: true, concept: 'xs' };
function xsPersona(c, wid, hx, hy, r, shy, tint) {
  drawWeaponPersona(c, wid, hx, hy, r, shy, tint, null);      // the character's own head gear, then the hat over it
  const f = (typeof PERSONA_FACE !== 'undefined' && PERSONA_FACE) || 1, k = r / 9;
  c.save(); c.translate(hx, hy); c.scale(k * f, k);
  c.fillStyle = '#e8343a'; c.beginPath(); c.moveTo(-10, -6); c.quadraticCurveTo(-1, -28, 14, -21); c.quadraticCurveTo(7, -14, 10, -6); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-11, -10, 22, 6, 3); c.fill(); c.beginPath(); c.arc(14, -21, 4, 0, 7); c.fill();
  c.restore(); return true;
}
{ const dw = drawWeaponPersona; drawWeaponPersona = function (c, wid, hx, hy, r, shy, tint, concept) {
    if (concept === 'xs' && wid !== 'santa') { c.save(); try { xsPersona(c, wid, hx, hy, r, shy, tint); } finally { c.restore(); } return; }
    return dw.apply(this, arguments); }; }
{ const ds = drawStick; drawStick = function (c, id, col, ang, walk, swing, t, cos) {
    if (id !== 'santa' || !cos || cos.skin !== 'skin_santa_xs') return ds.apply(this, arguments);
    xsGold = true; try { return ds.apply(this, arguments); } finally { xsGold = false; } }; }
/* 양말 from every match */
{ const dm = dqMatch; dqMatch = function (m) {
    try { if (xrOn() && m) { COS.xs = (COS.xs | 0) + XR.play + (m.win ? XR.win : 0); } } catch (e) { quietErr(e); }
    return dm.apply(this, arguments); }; }
function xrSt() { if (typeof COS.xs !== 'number') COS.xs = XR.start; if (!Array.isArray(COS.xh)) COS.xh = []; return COS; }
/* one prize: what it is, given, and what to show */
function xrAvail(k) { if (k === 'santa') return !!HEROES.santa; if (k === 'icy' || k === 'blob') return !!HEROES[k]; return true; }
function xrPick() { const L = XR_L.filter(l => xrAvail(l[0])); let r = Math.random() * L.reduce((a, l) => a + l[2], 0); for (const l of L) if ((r -= l[2]) < 0) return XR_L.indexOf(l); return XR_L.indexOf(L[L.length - 1]); }
function xrGive(i) {
  const k = XR_L[i][0], skin = id => { if (skinOwned(id)) return giveReward('g', 1000); COS.own.push(id); return { kind: 'skin', skin: id, hero: COSMETICS[id].char }; };
  switch (k) {
    case 'santa': return skin('skin_santa_xs');
    case 'skg': return skin('skin_gloves_xs');
    case 'skw': return skin('skin_wizard_xs');
    case 'icy': case 'blob': if (heroHas(k)) return giveReward('cr', 100); heroGive(k); return { kind: 'hero', hero: k };
    case 'title': if (!Array.isArray(COS.mt)) COS.mt = []; if (COS.mt.includes('mt:xmas')) return giveReward('cr', 30); COS.mt.push('mt:xmas'); return { kind: 'title', name: '루돌프' };
    case 'ebox': return giveReward('ebox', 0);
    case 'box': return giveReward('box', 0);
    case 'cr100': return giveReward('cr', 100);
    case 'cr30': return giveReward('cr', 30);
    case 'karma': return giveReward('k', 20);
    case 'gc': { const n = typeof gcAdd === 'function' ? gcAdd(50) : 0; try { gcUi(); } catch (e) { quietErr(e); } return { kind: 'gc', n }; }
    case 'xpc': return giveReward('cx', 100);
    case 'xpr': return giveReward('rx', 100);
    case 'g1000': return giveReward('g', 1000);
    case 's': COS.xs = (COS.xs | 0) + 5; return { kind: 'xs', n: 5 };
  }
}
/* ---------- drawing (the mockup's own shapes) ---------- */
const XR_W = 1280, XR_H = 720;
let xrC = null, xrCv = null, xrTab = 0, xrBase = -Math.PI / 2 - Math.PI / 16, xrAnim = null, xrRes = null, xrHit = [], xrRaf = 0;
/* the game's own reward / currency pictures (user 2026-12-26 "진짜 재화 아이콘으로"): the same ones as the karma road and the lobby (CSS .ic-cr .ic-box .ic-ebox .ic-xpC .ic-xpR pictures, the #mi-karma symbol); gold coin and guild coin are drawn like their CSS */
const xrIm = {};
function xrPic(key) {
  if (key in xrIm) return xrIm[key];
  let src = null;
  try {
    if (key === 'karma') { const sy = document.getElementById('mi-karma'); if (sy) src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + sy.innerHTML + '</svg>'); }
    else { const el = document.createElement('i'); el.className = 'rwI ' + key; el.style.cssText = 'position:fixed;left:-99px;top:-99px;width:48px;height:48px'; document.body.append(el); const m = /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(el).backgroundImage); el.remove(); if (m) src = m[1]; }
  } catch (e) { quietErr(e); }
  if (!src) return (xrIm[key] = null);
  const im = new Image(); im.onload = () => { try { if (xrCv && xrCv.isConnected && xrCv.parentNode && !xrCv.parentNode.hidden) xrDraw(); } catch (e) { quietErr(e); } }; im.src = src; return (xrIm[key] = im);
}
function xrDraw() {
  const c = xrC; if (!c) return; const W = XR_W, H = XR_H;
  const C = (f, x, y, r) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const RR = (f, x, y, w, h, r) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const T = (s, x, y, sz, col, al, w) => { c.fillStyle = col; c.font = (w || 400) + ' ' + sz + "px 'Black Han Sans','IBM Plex Sans KR',sans-serif"; c.textAlign = al || 'center'; c.fillText(s, x, y); };
  const gift = (x, y, s, col, rb) => { RR(col, x - s / 2, y - s / 2, s, s, s * .12); c.fillStyle = rb; c.fillRect(x - s * .08, y - s / 2, s * .16, s); c.fillRect(x - s / 2, y - s * .08, s, s * .16); c.beginPath(); c.ellipse(x - s * .18, y - s * .58, s * .2, s * .11, -.5, 0, 7); c.ellipse(x + s * .18, y - s * .58, s * .2, s * .11, .5, 0, 7); c.fill(); };
  const sock = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s / 40, s / 40); c.fillStyle = '#e8343a'; c.beginPath(); c.moveTo(-8, -18); c.lineTo(8, -18); c.lineTo(8, 6); c.quadraticCurveTo(8, 18, -6, 18); c.lineTo(-14, 18); c.quadraticCurveTo(-20, 10, -12, 4); c.lineTo(-8, 4); c.fill(); RR('#fff', -11, -22, 22, 9, 4); C('#ffd24a', 2, 2, 3); c.restore(); };
  const fig = (h, x, y, sc, skin, col) => { if (!HEROES[h]) return; c.save(); c.translate(x, y); c.scale(sc, sc); const o = ctx; try { ctx = c; drawStick(c, h, col || '#4a9eff', .25, 0, 0, 0, skin ? { skin } : {}); } catch (e) { quietErr(e); } finally { ctx = o; } c.restore(); };
  const shade = h => { const v = parseInt(h.slice(1), 16), f = x => Math.max(0, Math.floor(x * .82)); return 'rgb(' + f(v >> 16) + ',' + f((v >> 8) & 255) + ',' + f(v & 255) + ')'; };
  const ic = (k, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s);
    if (k === 'santa') { c.beginPath(); c.arc(0, 0, 24, 0, 7); c.clip(); C('#ffd34d', 0, 0, 24); fig('santa', 0, 36, .6, 'skin_santa_xs', '#ffb020'); }
    else if (['icy', 'blob', 'skg', 'skw'].includes(k)) { c.beginPath(); c.arc(0, 0, 24, 0, 7); c.clip(); C('#1d3a2a', 0, 0, 24); const h = { icy: 'icy', blob: 'blob', skg: 'gloves', skw: 'wizard' }[k]; fig(h, 0, 36, .6, k === 'skg' ? 'skin_gloves_xs' : k === 'skw' ? 'skin_wizard_xs' : null); }
    else if (k === 'title') { RR('#ffd34d', -24, -12, 48, 24, 8); C('#ff3b3b', 0, 0, 7); }
    else if (k === 'g1000') { const gr = c.createRadialGradient(-6, -7, 0, 0, 0, 22); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(.18, '#fff3b0'); gr.addColorStop(.38, '#ffd34d'); gr.addColorStop(1, '#d99a1c'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 21, 0, 7); c.fill(); c.strokeStyle = '#a86e0c'; c.lineWidth = 3.4; c.beginPath(); c.arc(0, 0, 19.3, 0, 7); c.stroke(); }
    else if (k === 'gc') { C('#2a9d8f', 0, 0, 21); c.fillStyle = '#ffd34d'; c.beginPath(); const P = [[.5, 0], [1, .18], [.92, .62], [.5, 1], [.08, .62], [0, .18]]; P.forEach(([px, py], j) => { const X = -10.5 + px * 21, Y = -12.6 + py * 26; j ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.fill(); }
    else if (k !== 's') { const key = { ebox: 'ic-ebox', box: 'ic-box', cr100: 'ic-cr', cr30: 'ic-cr', xpc: 'ic-xpC', xpr: 'ic-xpR', karma: 'karma' }[k], im = key && xrPic(key); if (im && im.complete && im.naturalWidth) { const z = k === 'karma' ? 40 : k === 'ebox' || k === 'box' ? 46 : 42; c.drawImage(im, -z / 2, -z / 2, z, z); } }
    else if (k === 's') { C('rgba(0,0,0,.25)', 0, 0, 20); sock(0, 0, 32); }
    c.restore(); };
  xrSt(); xrHit = [];
  c.setTransform(xrCv.width / W, 0, 0, xrCv.height / H, 0, 0);
  // window
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a3a2c'); g.addColorStop(1, '#0f2419'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) C('rgba(255,255,255,' + (.15 + (i % 3) * .1) + ')', (i * 733) % W, (i * 397) % H, 1 + (i % 2));
  RR('#0b1a12', 0, 0, 260, H, 0); RR('#e8343a', 0, 0, 260, 96, 0); for (let i = 0; i < 6; i++) C('#fff', 20 + i * 44, 96, 12); T('크리스마스', 130, 62, 34, '#fff');
  ['선물 룰렛', '받은 선물'].forEach((t, i) => { const y = 140 + i * 86; RR(i === xrTab ? '#e8343a' : '#1d3a2a', 16, y, 228, 68, 18); T(t, 130, y + 44, 24, i === xrTab ? '#fff' : '#bfe6cf'); xrHit.push([16, y, 228, 68, () => { if (!xrAnim) { xrTab = i; xrRes = null; } }]); });
  RR('rgba(0,0,0,.35)', 16, H - 80, 228, 56, 18); sock(52, H - 52, 36); T((COS.xs | 0).toLocaleString('en-US'), 150, H - 40, 28, '#fff');
  RR('rgba(255,255,255,.1)', W - 64, 20, 44, 44, 22); T('✕', W - 42, 52, 24, '#fff'); xrHit.push([W - 70, 14, 56, 56, () => { if (!xrAnim) xrClose(); }]);
  const d = Math.max(0, Math.ceil((XR.end - Date.now()) / 86400000)); RR('#ffd34d', 290, 24, 140, 36, 18); T('D-' + d, 360, 50, 20, '#3a2400');
  if (xrTab === 1) {      // 받은 선물
    const L = COS.xh.slice(-40).reverse();
    L.forEach((i, n) => { const x = 290 + (n % 8) * 118, y = 90 + Math.floor(n / 8) * 120; if (!XR_L[i]) return; RR('rgba(0,0,0,.3)', x, y, 108, 108, 18); ic(XR_L[i][0], x + 54, y + 46, 1.2); T(XR_L[i][1], x + 54, y + 96, 12, '#fff', 'center', 800); });
    return;
  }
  const N = XR_L.length, cx = 560, cy = 390, rad = 280, step = Math.PI * 2 / N, base = xrBase;
  C('#0b1a12', cx, cy + 10, rad + 26); C('#ffd34d', cx, cy, rad + 20);
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; C(i % 2 ? '#fff' : '#ff4d5a', cx + Math.cos(a) * (rad + 10), cy + Math.sin(a) * (rad + 10), 6); }
  XR_L.forEach(([k, , , col], i) => { const a0 = base + i * step; c.fillStyle = i % 2 ? col : shade(col); c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, rad, a0, a0 + step); c.fill();
    const am = a0 + step / 2; ic(k, cx + Math.cos(am) * rad * .74, cy + Math.sin(am) * rad * .74, 1.25);
    if (!xrAvail(k)) { c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, rad, a0, a0 + step); c.fill(); } });
  if (xrAnim) { c.save(); c.globalAlpha = .35; for (let k = 1; k < 4; k++) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(cx, cy, rad * (.3 + k * .18), base * 2 + k, base * 2 + k + 1.1); c.stroke(); } c.restore(); }
  C('#e8343a', cx, cy, 48); C('#fff', cx, cy, 20);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(cx - 26, cy - rad - 40); c.lineTo(cx + 26, cy - rad - 40); c.lineTo(cx, cy - rad + 18); c.fill(); C('#e8343a', cx, cy - rad - 34, 12);
  RR('rgba(0,0,0,.3)', 880, 86, 380, 500, 22);
  const tot = XR_L.filter(l => xrAvail(l[0])).reduce((a, l) => a + l[2], 0);
  XR_L.forEach(([k, t, p], i) => { const col = i % 2, row = i >> 1, x = 892 + col * 184, y = 96 + row * 60, hi = xrRes && !xrAnim && xrRes.best === i;
    RR(hi ? '#ffd34d' : 'rgba(255,255,255,.06)', x, y, 176, 52, 12); ic(k, x + 26, y + 26, .85); T(t, x + 50, y + 24, 13, hi ? '#3a2400' : '#fff', 'left', 800);
    T(xrAvail(k) ? (Math.round(p / tot * 1000) / 10) + '%' : '-', x + 50, y + 43, 13, hi ? '#3a2400' : '#9fd6b4', 'left', 800); });
  const can1 = (COS.xs | 0) >= XR.one, can10 = (COS.xs | 0) >= XR.ten;
  RR(can1 ? '#2a8a5a' : '#2a3a30', 880, 604, 180, 86, 24); RR(can1 ? '#3fd18a' : '#3a4a40', 880, 598, 180, 82, 24); T('1번', 970, 632, 24, can1 ? '#0d3a24' : '#8a9a90'); sock(944, 660, 24); T('' + XR.one, 990, 668, 20, can1 ? '#0d3a24' : '#8a9a90');
  RR(can10 ? '#b8862a' : '#2a3a30', 1080, 604, 180, 86, 24); RR(can10 ? '#ffd34d' : '#3a4a40', 1080, 598, 180, 82, 24); T('10번', 1170, 632, 24, can10 ? '#3a2400' : '#8a9a90'); sock(1144, 660, 24); T('' + XR.ten, 1192, 668, 20, can10 ? '#3a2400' : '#8a9a90');
  xrHit.push([880, 598, 180, 88, () => xrSpin(1)], [1080, 598, 180, 88, () => xrSpin(10)]);
  if (xrRes && !xrAnim) {      // the result card over the wheel
    c.fillStyle = 'rgba(6,10,20,.55)'; c.fillRect(260, 0, 610, H); RR('#7a1a20', 330, 230, 460, 320, 30);
    const b = XR_L[xrRes.best];
    if (xrRes.list.length === 1) {
      C('rgba(255,210,80,.35)', 560, 380, 120);
      const k = b[0]; if (k === 'santa') fig('santa', 560, 470, 2.6, 'skin_santa_xs', '#ffb020'); else if (k === 'skg' || k === 'skw' || k === 'icy' || k === 'blob') fig({ skg: 'gloves', skw: 'wizard', icy: 'icy', blob: 'blob' }[k], 560, 470, 2.6, k === 'skg' ? 'skin_gloves_xs' : k === 'skw' ? 'skin_wizard_xs' : null); else ic(k, 560, 370, 3.2);
      RR('rgba(0,0,0,.35)', 380, 486, 360, 44, 22); T(b[1], 560, 518, 26, '#fff');
    } else {
      xrRes.list.forEach((i, n) => { const x = 380 + (n % 5) * 90, y = 260 + Math.floor(n / 5) * 130; RR(i === xrRes.best ? '#ffd34d' : 'rgba(0,0,0,.3)', x, y, 80, 110, 14); ic(XR_L[i][0], x + 40, y + 44, 1.1); T(XR_L[i][1], x + 40, y + 96, 10, i === xrRes.best ? '#3a2400' : '#fff', 'center', 800); });
    }
    xrHit.unshift([330, 230, 460, 320, () => { xrRes = null; }]);
  }
}
function xrSpin(n) {
  if (xrAnim || xrRes) { xrRes = null; return; }
  const price = n === 10 ? XR.ten : XR.one; if ((COS.xs | 0) < price) return;
  COS.xs -= price; const list = []; for (let i = 0; i < n; i++) list.push(xrPick());
  const best = list.reduce((a, i) => XR_L[i][2] < XR_L[a][2] ? i : a, list[0]);
  const gots = list.map(i => xrGive(i)); COS.xh.push(...list); if (COS.xh.length > 60) COS.xh.splice(0, COS.xh.length - 60);
  saveCos(); try { goldUi(); } catch (e) { quietErr(e); }
  const step = Math.PI * 2 / XR_L.length, to0 = -Math.PI / 2 - (best + .5) * step + (Math.random() - .5) * step * .6;
  let to = to0; while (to < xrBase + Math.PI * 2 * 5) to += Math.PI * 2;
  const from = xrBase, t0 = performance.now(), dur = 3200; let lastSl = -1;
  xrAnim = { done: false };
  const tick = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); xrBase = from + (to - from) * e;
    const sl = Math.floor(((-Math.PI / 2 - xrBase) / step % XR_L.length + XR_L.length * 100) % XR_L.length); if (sl !== lastSl) { lastSl = sl; try { sfx(900 + (sl % 3) * 80, .03, 'square', .025); } catch (e2) { quietErr(e2); } }
    if (k < 1) { xrDraw(); xrRaf = requestAnimationFrame(tick); return; }
    xrBase = to % (Math.PI * 2); xrAnim = null; xrRes = { best, list, gots };
    try { sfx(660, .16, 'triangle', .07); setTimeout(() => sfx(990, .2, 'triangle', .07), 110); if (XR_L[best][2] <= 3) setTimeout(() => sfx(1320, .25, 'triangle', .07), 230); } catch (e2) { quietErr(e2); }
    xrDraw();
  };
  xrRaf = requestAnimationFrame(tick);
}
function xrFit() { if (!xrCv) return; const s = Math.min(innerWidth / XR_W, innerHeight / XR_H), dpr = Math.min(2, devicePixelRatio || 1);
  xrCv.style.width = Math.round(XR_W * s) + 'px'; xrCv.style.height = Math.round(XR_H * s) + 'px'; xrCv.width = Math.round(XR_W * s * dpr); xrCv.height = Math.round(XR_H * s * dpr); xrDraw(); }
function xrClose() { const w = document.getElementById('xrWin'); if (w) w.hidden = true; cancelAnimationFrame(xrRaf); xrAnim = null; xrRes = null; }
window.xrOpen = () => {
  let w = document.getElementById('xrWin');
  if (!w) {
    w = document.createElement('div'); w.id = 'xrWin'; w.hidden = true; xrCv = document.createElement('canvas'); w.append(xrCv); document.body.append(w); xrC = xrCv.getContext('2d');
    xrCv.addEventListener('click', e => { const r = xrCv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * XR_W, y = (e.clientY - r.top) / r.height * XR_H;
      for (const [hx, hy, hw, hh, fn] of xrHit) if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) { fn(); xrDraw(); return; } if (xrRes && !xrAnim) { xrRes = null; xrDraw(); } });
    w.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' && !xrAnim) xrClose(); }, true);
    addEventListener('resize', () => { if (!w.hidden) xrFit(); });
    if (document.fonts && document.fonts.load) document.fonts.load("400 20px 'Black Han Sans'").then(() => { if (!w.hidden) xrDraw(); }, () => {});
  }
  xrTab = 0; xrRes = null; w.hidden = false; xrFit(); w.tabIndex = -1; w.focus();
};
window.xrDot = () => { try { return xrOn() && (xrSt().xs | 0) >= XR.one; } catch (e) { return false; } };
/* ---------- 산타 무료 지급 창 (look 1) ---------- */
function xgDraw(cv) {
  const c = cv.getContext('2d'), W = 620, H = 600; c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); c.clearRect(0, 0, W, H);
  const C = (f, x, y, r) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
  const RR = (f, x, y, w, h, r) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const T = (s, x, y, sz, col) => { c.fillStyle = col; c.font = '400 ' + sz + "px 'Black Han Sans','IBM Plex Sans KR',sans-serif"; c.textAlign = 'center'; c.fillText(s, x, y); };
  const gift = (x, y, s, col, rb) => { RR(col, x - s / 2, y - s / 2, s, s, s * .12); c.fillStyle = rb; c.fillRect(x - s * .08, y - s / 2, s * .16, s); c.fillRect(x - s / 2, y - s * .08, s, s * .16); c.beginPath(); c.ellipse(x - s * .18, y - s * .58, s * .2, s * .11, -.5, 0, 7); c.ellipse(x + s * .18, y - s * .58, s * .2, s * .11, .5, 0, 7); c.fill(); };
  const star = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); };
  RR('#7a1a20', 0, 0, W, H, 36); RR('#e8343a', 0, 0, W, 120, 36); c.fillStyle = '#e8343a'; c.fillRect(0, 80, W, 40);
  for (let i = 0; i < 9; i++) C('#fff', 20 + i * 72, 120, 14 + (i % 2) * 4);
  T('메리 크리스마스!', W / 2, 80, 48, '#fff');
  C('rgba(255,210,80,.25)', 310, 330, 150); C('rgba(255,210,80,.3)', 310, 330, 105);
  gift(140, 400, 56, '#3fe0c5', '#ff4d5a'); gift(490, 410, 46, '#ffd34d', '#e8343a'); gift(450, 230, 30, '#c58cff', '#fff');
  for (const [x, y, col] of [[90, 190, '#ffd34d'], [530, 180, '#3fe0c5'], [170, 260, '#ff7bd9'], [550, 320, '#9dff6a']]) star(x, y, 12, col);
  c.save(); c.translate(310, 430); c.scale(3.4, 3.4); const o = ctx; try { ctx = c; drawStick(c, 'santa', '#4a9eff', .25, 0, 0, 0, {}); } catch (e) { quietErr(e); } finally { ctx = o; } c.restore();
  RR('rgba(0,0,0,.35)', 140, 450, 340, 46, 23); T('산타 할아버지', 310, 483, 30, '#fff');
  RR('#ffd34d', 200, 508, 220, 30, 15); T('무료', 310, 530, 20, '#5a3a00');
}
function xgShow() {
  if (document.getElementById('xgWin')) return;
  const w = document.createElement('div'); w.id = 'xgWin';
  const box = document.createElement('div'); box.className = 'xgBox'; const cv = document.createElement('canvas'); cv.width = 1240; cv.height = 1200;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'xgGo'; b.textContent = '받기';
  box.append(cv, b); w.append(box); document.body.append(w); xgDraw(cv);
  if (document.fonts && document.fonts.load) document.fonts.load("400 20px 'Black Han Sans'").then(() => xgDraw(cv), () => {});
  b.onclick = () => { heroGive('santa'); COS.xg = 1; COS.xnew = 1; saveCos(); w.remove(); try { sfx(880, .18, 'triangle', .06); } catch (e) { quietErr(e); } xnTag(); };
  w.addEventListener('keydown', e => e.stopPropagation(), true);
}
function xgCheck() {
  try {
    if (!HEROES.santa || COS.xg || heroHas('santa')) return;
    if (!(typeof CL !== 'undefined' && CL && CL.uid && CL.ok)) return;      // account based (user 2026-12-24): only once this account's save has been read from the server, so COS.xg (cloud 'max') is the account's own
    const m = document.getElementById('menuScreen'); if (!m || !m.classList.contains('active')) return;
    if (window.__arena && window.__arena.state && window.__arena.state !== 'menu') return;
    if ([...document.querySelectorAll('[id$="Win"],[id$="Screen"]')].some(e => e.id !== 'menuScreen' && e.id !== 'xgWin' && !e.hidden && getComputedStyle(e).display !== 'none' && e.offsetParent !== null && e.getBoundingClientRect().width > innerWidth * .5)) return;
    xgShow();
  } catch (e) { quietErr(e); }
}
/* NEW tag on the santa card until it is picked */
function xnTag() {
  const card = document.getElementById('char-santa'); if (!card) return;
  let t = card.querySelector('.xnNew'); const on = !!COS.xnew;
  if (on && !t) { t = document.createElement('span'); t.className = 'xnNew'; t.textContent = 'NEW'; card.append(t); } else if (!on && t) t.remove();
  if (on && chosen === 'santa') { COS.xnew = 0; saveCos(); if (t) t.remove(); }
}
setInterval(() => { xgCheck(); xnTag(); }, 1000);
{ const st = document.createElement('style'); st.textContent = `
#xrWin{position:fixed;inset:0;z-index:65;background:#0b1a12;display:grid;place-items:center;outline:none}#xrWin[hidden]{display:none}
#xrWin canvas{display:block;touch-action:manipulation;cursor:pointer}
#xgWin{position:fixed;inset:0;z-index:66;background:rgba(6,10,20,.6);display:grid;place-items:center;padding:12px}
#xgWin .xgBox{position:relative;width:min(620px,92vw,calc((100vh - 24px) * 620 / 600));aspect-ratio:620/600}
#xgWin canvas{width:100%;height:100%;display:block}
#xgWin .xgGo{position:absolute;left:50%;bottom:-1.5%;transform:translateX(-50%);width:40%;height:11%;border:0;border-radius:26px;background:#3fd18a;box-shadow:0 6px 0 #2a8a5a;color:#0d3a24;font:400 clamp(18px,3.4vw,32px) 'Black Han Sans','IBM Plex Sans KR',sans-serif;cursor:pointer}
.xnNew{position:absolute;top:-6px;right:-6px;z-index:3;background:#e94d4d;color:#fff;border-radius:12px;padding:1px 8px;font:400 14px 'Black Han Sans',sans-serif;pointer-events:none}
.rwI.ic-xsock{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-20 -24 40 44'%3E%3Cpath d='M-8-18H8V6Q8 18-6 18H-14Q-20 10-12 4H-8Z' fill='%23e8343a'/%3E%3Crect x='-11' y='-22' width='22' height='9' rx='4' fill='%23fff'/%3E%3C/svg%3E") center/contain no-repeat}`; document.head.append(st); }
RW_ICON.xs = 'ic-xsock'; RW_ICON.gc = 'gcoin';
window.__xr = { cos: () => COS, has: id => heroHas(id), cl: v => { CL = v; } };      // test handle
