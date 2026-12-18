/* ===== Christmas on Mars 시즌 창 (user 2026-12-17: "이런느낌으로 출석이벤트와 시즌 이벤트 즐길거리들 모두 Christmas on Mars에 넣어줘", picture = the full-screen 과제 창).
   #tkScreen becomes a full screen: left tabs (시즌 뽑기 · 출석 · 트리 꾸미기 · 선물 빙고 · 우주 썰매), right the tab's content.
   The three fun tabs follow the mockup https://claude.ai/artifact/J2R2MtTdxowGh4EF9rRXjj (source mockups/season-fun/scenes.js).
   State COS.mx = { o: ornaments by colour x6, t: tree slots (colour or -1) x11, tr: tree rewards taken, b: { ids x16, d x16, r rows taken x4, f }, s: { best, r: sled rewards taken } }.
   ALL reward amounts below are TEMP (user gave none). ===== */
const MX_COLS = ['#ff4d5a', '#4dc3ff', '#ffd34d', '#c58cff', '#ff9a3d', '#3fe0c5'];
const MX_SLOTS = [[580, 540], [700, 555], [540, 450], [640, 470], [740, 440], [600, 370], [690, 360], [640, 290], [500, 560], [790, 560], [590, 520]];
const MX_TREE_RW = [[3, 'g', 300], [6, 'cr', 30], [9, 'box', 0], [11, 'ebox', 0]];      // TEMP: [slots filled, reward]
const MX_BINGO_RW = [['g', 200], ['g', 200], ['g', 200], ['g', 200]], MX_BINGO_ALL = ['cr', 100];      // TEMP: each row, whole board
const MX_SLED_RW = [[10, 'g', 300], [25, 'cr', 30], [50, 'ebox', 0]];      // TEMP: best gifts in one run
const MX_ORN = { play: 1, win: 1 };      // TEMP: ornaments per match (+1 for a win)
function mxSt() {
  if (!COS.mx || typeof COS.mx !== 'object') COS.mx = {};
  const s = COS.mx;
  if (!Array.isArray(s.o) || s.o.length !== 6) s.o = [1, 1, 1, 0, 0, 0];      // a few to start with
  if (!Array.isArray(s.t) || s.t.length !== MX_SLOTS.length) s.t = MX_SLOTS.map(() => -1);
  if (!Array.isArray(s.tr)) s.tr = [];
  if (!s.b || !Array.isArray(s.b.ids) || s.b.ids.length !== 16) {
    let own = (typeof ROSTER !== 'undefined' ? ROSTER : Object.keys(HEROES)).filter(id => HEROES[id] && !(typeof heroLocked === 'function' && heroLocked(id)));
    if (!own.length) own = ['sword'];
    own = own.slice().sort(() => Math.random() - .5); const ids = []; for (let i = 0; i < 16; i++) ids.push(own[i % own.length]);
    s.b = { ids, d: ids.map(() => 0), r: [0, 0, 0, 0], f: 0 };
  }
  if (!s.s || typeof s.s !== 'object') s.s = { best: 0, r: [] };
  return s;
}
const mxFilled = s => s.t.filter(v => v >= 0).length;
const mxRowDone = (b, r) => [0, 1, 2, 3].every(k => b.d[r * 4 + k]);
function mxGive(kind, n) { const g = giveReward(kind, n); try { goldUi(); } catch (e) { quietErr(e); } if (g && typeof rewardFx === 'function') rewardFx(g); return g; }
function mxCheck() {      // gives what has been reached (tree road, bingo rows / board, sled best)
  const s = mxSt(), f = mxFilled(s);
  MX_TREE_RW.forEach(([n, k, a], i) => { if (f >= n && !s.tr.includes(i)) { s.tr.push(i); mxGive(k, a); } });
  for (let r = 0; r < 4; r++) if (!s.b.r[r] && mxRowDone(s.b, r)) { s.b.r[r] = 1; mxGive(MX_BINGO_RW[r][0], MX_BINGO_RW[r][1]); }
  if (!s.b.f && s.b.d.every(Boolean)) { s.b.f = 1; mxGive(MX_BINGO_ALL[0], MX_BINGO_ALL[1]); }
  MX_SLED_RW.forEach(([n, k, a], i) => { if (s.s.best >= n && !s.s.r.includes(i)) { s.s.r.push(i); mxGive(k, a); } });
  saveCos();
}
/* a finished match: ornaments for the tree, the bingo square of that character */
{ const dm = dqMatch; dqMatch = function (m) {
    try { if (typeof knOn !== 'function' || knOn()) {
      const s = mxSt(), n = MX_ORN.play + (m && m.win ? MX_ORN.win : 0);
      for (let i = 0; i < n; i++) s.o[Math.floor(Math.random() * 6)]++;
      const j = s.b.ids.findIndex((id, k) => id === (m && m.hero) && !s.b.d[k]); if (j >= 0) s.b.d[j] = 1;
    } } catch (e) { quietErr(e); }
    return dm.apply(this, arguments);
  }; }
const mxDots = () => { try { const s = mxSt(); return { att: !!(window.a14Dot && window.a14Dot()), tree: s.o.some(v => v > 0) && s.t.some(v => v < 0) }; } catch (e) { return {}; } };
{ const tu = tkUi; tkUi = function () { const r = tu.apply(this, arguments); try { const d = document.getElementById('seasonDot'), x = mxDots(); if (d && (x.att || x.tree)) d.hidden = false; mxTabsUi(); } catch (e) { quietErr(e); } return r; }; }

/* ---------- drawing (mockup scenes) ---------- */
const MX = { tab: 'draw', sel: 0, bingoMsg: '', sled: null };
function mxStick(c, id, col, x, y, sc, skin) { const o = ctx; ctx = c; c.save(); c.translate(x, y); c.scale(sc, sc); try { drawStick(c, id, col, .3, 0, 0, 0, skin && typeof skinOwned === 'function' ? { skin } : null); } catch (e) { quietErr(e); } finally { c.restore(); ctx = o; } }
function mxGift(c, x, y, s, col, rb) { c.fillStyle = col; c.beginPath(); c.roundRect(x - s / 2, y - s / 2, s, s, s * .12); c.fill(); c.fillStyle = rb; c.fillRect(x - s * .08, y - s / 2, s * .16, s); c.fillRect(x - s / 2, y - s * .08, s, s * .16); c.beginPath(); c.ellipse(x - s * .18, y - s * .58, s * .2, s * .11, -.5, 0, 7); c.ellipse(x + s * .18, y - s * .58, s * .2, s * .11, .5, 0, 7); c.fill(); }
function mxsStar(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
const mxC = (c, f, x, y, r) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const mxRR = (c, f, x, y, w, h, r) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
function mxBg(c) { const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, '#2a0c12'); g.addColorStop(1, '#6b2018'); c.fillStyle = g; c.fillRect(0, 0, 1280, 720); for (let i = 0; i < 90; i++) mxC(c, 'rgba(255,233,214,.6)', (i * 733) % 1280, (i * 397) % 520, i % 5 ? 1.2 : 2); }
function mxTree(c) {
  const s = mxSt(); mxBg(c);
  mxC(c, 'rgba(160,230,255,.14)', 640, 640, 330); c.fillStyle = '#5b2a2a'; c.fillRect(300, 630, 680, 24);
  const tr = (y, w, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(640, y - 150); c.lineTo(640 + w, y); c.lineTo(640 - w, y); c.fill(); };
  c.fillStyle = '#6b3b1e'; c.fillRect(622, 580, 36, 52); tr(590, 230, '#1f7a4a'); tr(480, 185, '#26965a'); tr(370, 140, '#2fb36a');
  mxsStar(c, 640, 215, 34, mxFilled(s) >= MX_SLOTS.length ? '#ffd34d' : '#8a7a50');
  const lit = mxFilled(s) / MX_SLOTS.length; for (let i = 0; i <= 20; i++) { const t = i / 20, x = 470 + 340 * t, y = 500 + Math.sin(t * Math.PI) * 40 - t * 10; mxC(c, i / 20 <= lit ? MX_COLS[i % 6] : 'rgba(255,255,255,.18)', x, y, 4); }
  MX_SLOTS.forEach(([x, y], i) => { const v = s.t[i];
    if (v >= 0) { mxC(c, 'rgba(0,0,0,.25)', x + 2, y + 4, 17); mxC(c, MX_COLS[v], x, y, 17); mxC(c, 'rgba(255,255,255,.55)', x - 6, y - 6, 5); c.fillStyle = '#e8c060'; c.fillRect(x - 4, y - 22, 8, 6); }
    else { c.strokeStyle = s.o[MX.sel] > 0 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.setLineDash([5, 5]); c.beginPath(); c.arc(x, y, 17, 0, 7); c.stroke(); c.setLineDash([]); } });
  mxStick(c, 'gloves', '#4a9eff', 330, 620, 3.2, 'skin_gloves_mx'); mxStick(c, 'wizard', '#4a9eff', 950, 620, 3.2, 'skin_wizard_mx');
  mxGift(c, 220, 610, 60, '#ff4d5a', '#ffd34d'); mxGift(c, 1060, 615, 50, '#3fe0c5', '#ff4d5a'); mxGift(c, 1110, 630, 34, '#c58cff', '#fff');
  mxRR(c, 'rgba(20,8,10,.8)', 340, 20, 600, 90, 22);
  MX_COLS.forEach((col, i) => { const x = 400 + i * 96; if (i === MX.sel) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(x, 64, 29, 0, 7); c.stroke(); }
    c.globalAlpha = s.o[i] > 0 ? 1 : .35; mxC(c, col, x, 64, 22); mxC(c, 'rgba(255,255,255,.55)', x - 7, 57, 6); c.globalAlpha = 1;
    mxRR(c, '#ffe0d4', x + 10, 74, 30, 22, 8); c.fillStyle = '#3a1014'; c.font = "800 15px 'IBM Plex Sans KR',sans-serif"; c.textAlign = 'center'; c.fillText('' + s.o[i], x + 25, 91); });
  mxRR(c, 'rgba(20,8,10,.8)', 300, 668, 680, 40, 20); mxRR(c, '#ff5d5d', 308, 676, Math.max(24, 664 * lit), 24, 12);
  MX_TREE_RW.forEach(([n], i) => { const got = s.tr.includes(i), x = 308 + 664 * n / MX_SLOTS.length - (i === 3 ? 20 : 0); mxGift(c, x, 688, 26, got ? '#ffd34d' : '#5a3a3a', got ? '#ff4d5a' : '#8a6a6a'); });
}
function mxBingo(c) {
  const s = mxSt(), b = s.b; mxBg(c); c.fillStyle = 'rgba(20,6,8,.35)'; c.fillRect(0, 0, 1280, 720);
  mxRR(c, '#3a1216', 330, 60, 620, 620, 34);
  for (let i = 0; i < 16; i++) { const gx = i % 4, gy = i >> 2, x = 360 + gx * 148, y = 90 + gy * 148, on = b.d[i];
    mxRR(c, on ? '#7a2420' : '#240a0c', x, y, 132, 132, 20);
    c.save(); c.beginPath(); c.roundRect(x, y, 132, 132, 20); c.clip(); mxStick(c, b.ids[i], on ? '#ff8a7a' : '#4a9eff', x + 66, y + 120, 1.9); c.restore();
    if (on) { c.save(); c.translate(x + 66, y + 66); c.rotate(-.25); c.strokeStyle = 'rgba(255,77,90,.9)'; c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 46, 0, 7); c.stroke(); mxGift(c, 0, 4, 40, '#ff4d5a', '#ffd34d'); c.restore(); } }
  c.strokeStyle = '#ffd34d'; c.lineWidth = 10; c.lineCap = 'round';
  const ln = (a, z) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(z[0], z[1]); c.stroke(); };
  for (let r = 0; r < 4; r++) { if (mxRowDone(b, r)) ln([370, 156 + r * 148], [910, 156 + r * 148]); if ([0, 1, 2, 3].every(k => b.d[k * 4 + r])) ln([426 + r * 148, 100], [426 + r * 148, 640]); }
  if ([0, 5, 10, 15].every(k => b.d[k])) ln([370, 100], [910, 640]); if ([3, 6, 9, 12].every(k => b.d[k])) ln([910, 100], [370, 640]);
  for (let r = 0; r < 4; r++) { const got = b.r[r], ready = mxRowDone(b, r); mxGift(c, 1000, 156 + r * 148, ready ? 64 : 46, got || ready ? '#ffd34d' : '#5a2a2a', got || ready ? '#ff4d5a' : '#7a4a4a'); }
  mxsStar(c, 1000, 680, 26, b.f ? '#ffd34d' : '#6a4a3a');
  mxStick(c, 'magiccard', '#4a9eff', 190, 640, 3.4, 'skin_magiccard_mx');
}
function mxSledDraw(c, g) {
  const gr = c.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#0a0618'); gr.addColorStop(1, '#3a1020'); c.fillStyle = gr; c.fillRect(0, 0, 1280, 720);
  const sh = g ? g.dist * .15 : 0; for (let i = 0; i < 220; i++) mxC(c, i % 7 ? '#ffe9d6' : '#c98a8a', (((i * 733) - sh * (i % 3 + 1)) % 1280 + 1280) % 1280, (i * 397) % 720, i % 5 ? 1 : 1.8);
  mxC(c, '#e0552e', 1060, 900, 520); mxC(c, '#b8402a', 900, 560, 40); mxC(c, '#b8402a', 1180, 520, 26); mxC(c, '#3d7fd6', 170, 140, 40);
  const rocks = g ? g.rocks : [[760, 170, 46], [980, 330, 30], [560, 520, 38], [1120, 120, 22], [880, 600, 26]].map(([x, y, r]) => ({ x, y, r }));
  for (const o of rocks) { const { x, y, r } = o; mxC(c, '#6b5a52', x, y, r); mxC(c, '#8a7a70', x - r * .25, y - r * .25, r * .5); mxC(c, '#4a3c36', x + r * .3, y + r * .2, r * .22); }
  const gifts = g ? g.gifts : [[640, 260, 0], [820, 420, 1], [1040, 250, 2], [700, 620, 3]].map(([x, y, k]) => ({ x, y, k }));
  const gc = ['#ff4d5a', '#3fe0c5', '#ffd34d', '#c58cff']; for (const o of gifts) mxGift(c, o.x, o.y, 44, gc[o.k % 4], '#fff');
  const sy = g ? g.y : 380, blink = g && g.inv > 0 && Math.floor(g.inv * 10) % 2;
  if (!blink) { for (let i = 0; i < 30; i++) { const t = i / 30; mxC(c, 'rgba(255,' + (140 + i * 3) + ',80,' + (.6 - t * .5) + ')', 380 - i * 14, sy + Math.sin(i * .5 + (g ? g.dist * .02 : 0)) * 8 + i * 4, 14 - i * .35); }
    c.save(); c.translate(430, sy); c.rotate(g ? Math.max(-.35, Math.min(.35, g.vy * .0012)) - .12 : -.12); mxRR(c, '#d8323e', -90, 10, 200, 40, 18); mxRR(c, '#ffd34d', -96, 44, 212, 10, 5); c.fillStyle = '#e8e4ea'; c.beginPath(); c.moveTo(110, 14); c.lineTo(150, 30); c.lineTo(110, 48); c.fill();
    mxStick(c, typeof chosen !== 'undefined' && HEROES[chosen] ? chosen : 'grenade', '#4a9eff', 0, 14, 2.6); c.restore(); }
  mxRR(c, 'rgba(20,8,10,.75)', 540, 24, 200, 64, 20); mxGift(c, 580, 56, 34, '#ff4d5a', '#ffd34d'); c.fillStyle = '#fff'; c.font = "900 34px 'IBM Plex Sans KR',sans-serif"; c.textAlign = 'left'; c.fillText(String(g ? g.n : 0), 612, 68);
  for (let i = 0; i < 3; i++) mxC(c, i < (g ? g.lives : 3) ? '#ff5d5d' : 'rgba(255,255,255,.25)', 60 + i * 44, 54, 16);
}
/* ---------- 우주 썰매: hold / drag to steer, 3 lives, gifts score ---------- */
function mxSledStart() {
  MX.sled = { y: 380, ty: 380, vy: 0, lives: 3, n: 0, inv: 0, dist: 0, t: 0, rocks: [], gifts: [], nr: .6, ng: .9, last: performance.now() };
  mxPane('sled'); const go = document.getElementById('mxSledGo'); if (go) go.hidden = true;
  const step = now => { const g = MX.sled; if (!g || g.over) return;
    const cv = document.getElementById('mxSledCv'); if (!cv || !cv.isConnected || MX.tab !== 'sled' || !document.getElementById('tkScreen').classList.contains('active')) { g.over = true; mxSledEnd(); return; }
    const dt = Math.min(.05, (now - g.last) / 1000); g.last = now; g.t += dt;
    const sp = 380 + Math.min(320, g.t * 9); g.dist += sp * dt;
    const ny = Math.max(70, Math.min(660, g.ty)); g.vy = (ny - g.y) * 8; g.y += g.vy * dt; g.inv = Math.max(0, g.inv - dt);
    if ((g.nr -= dt) <= 0) { g.nr = Math.max(.38, .95 - g.t * .012) * (.7 + Math.random() * .6); g.rocks.push({ x: 1330, y: 60 + Math.random() * 600, r: 22 + Math.random() * 26 }); }
    if ((g.ng -= dt) <= 0) { g.ng = .8 + Math.random() * .7; g.gifts.push({ x: 1330, y: 70 + Math.random() * 580, k: Math.floor(Math.random() * 4) }); }
    for (const o of g.rocks) o.x -= sp * dt * 1.1; for (const o of g.gifts) o.x -= sp * dt;
    g.rocks = g.rocks.filter(o => { if (g.inv <= 0 && Math.hypot(o.x - 450, o.y - (g.y + 20)) < o.r + 34) { g.lives--; g.inv = 1.3; try { sfx(160, .2, 'sawtooth', .05); } catch (e) {} return false; } return o.x > -60; });
    g.gifts = g.gifts.filter(o => { if (Math.hypot(o.x - 450, o.y - (g.y + 10)) < 62) { g.n++; try { sfx(880 + g.n * 10, .08, 'triangle', .04); } catch (e) {} return false; } return o.x > -60; });
    mxSledDraw(cv.getContext('2d'), g);
    if (g.lives <= 0) { g.over = true; mxSledEnd(); return; }
    requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function mxSledEnd() { const g = MX.sled; if (!g) return; const s = mxSt(); if (g.n > s.s.best) s.s.best = g.n; saveCos(); mxCheck(); const go = document.getElementById('mxSledGo'); if (go) { go.hidden = false; go.textContent = '다시 하기'; } mxBanner(); }

/* ---------- the screen ---------- */
const MX_TABS = [['draw', '시즌 뽑기', '#ffd34d'], ['att', '출석', '#ff6b4a'], ['tree', '트리 꾸미기', '#3fe0a0'], ['bingo', '선물 빙고', '#ff4d8a'], ['sled', '우주 썰매', '#6fb8ff']];
function mxBuild() {
  const sc = document.getElementById('tkScreen'); if (!sc || sc.classList.contains('mxw')) return;
  sc.classList.add('mxw');
  const tabs = document.createElement('div'); tabs.className = 'mxTabs';
  for (const [k, lab, col] of MX_TABS) { const b = document.createElement('button'); b.type = 'button'; b.dataset.t = k; b.style.setProperty('--tc', col); b.textContent = lab; const i = document.createElement('i'); i.className = 'mxDot'; i.hidden = true; b.append(i); tabs.append(b); }
  const main = document.createElement('div'); main.className = 'mxMain';
  main.innerHTML = '<div class="mxBan"><canvas width="260" height="280"></canvas><div><b></b><small></small><div class="mxBar"><i></i></div></div></div>'
    + '<div class="mxPane" data-p="draw"></div><div class="mxPane" data-p="att"></div>'
    + '<div class="mxPane mxCvP" data-p="tree"><div class="mxCvW"><canvas id="mxTreeCv" width="1280" height="720"></canvas></div></div>'
    + '<div class="mxPane mxCvP" data-p="bingo"><div class="mxCvW"><canvas id="mxBingoCv" width="1280" height="720"></canvas></div></div>'
    + '<div class="mxPane mxCvP" data-p="sled"><div class="mxCvW"><canvas id="mxSledCv" width="1280" height="720"></canvas><button id="mxSledGo" type="button">시작</button></div></div>';
  const grid = sc.querySelector('.tkGrid'); main.querySelector('[data-p="draw"]').append(grid);
  sc.append(tabs, main);
  tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) mxPane(b.dataset.t); });
  const pt = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1280 / r.width, (e.clientY - r.top) * 720 / r.height]; };
  main.querySelector('#mxTreeCv').addEventListener('pointerdown', e => { const [x, y] = pt(e.currentTarget, e), s = mxSt();
    for (let i = 0; i < 6; i++) if (Math.hypot(x - (400 + i * 96), y - 64) < 34) { MX.sel = i; mxDraw(); return; }
    let bi = -1, bd = 28; MX_SLOTS.forEach(([sx, sy], i) => { const d = Math.hypot(x - sx, y - sy); if (d < bd && s.t[i] < 0) { bd = d; bi = i; } });
    MX_SLOTS.forEach(([sx, sy], i) => { if (i === bi && s.o[MX.sel] > 0) { s.o[MX.sel]--; s.t[i] = MX.sel; try { sfx(990, .1, 'triangle', .05); } catch (er) {} if (s.o[MX.sel] <= 0) { const k = s.o.findIndex(v => v > 0); if (k >= 0) MX.sel = k; } saveCos(); mxCheck(); mxPane('tree'); } }); });
  main.querySelector('#mxBingoCv').addEventListener('pointerdown', e => { const [x, y] = pt(e.currentTarget, e), b = mxSt().b;
    for (let i = 0; i < 16; i++) { const cx = 360 + (i % 4) * 148, cy = 90 + (i >> 2) * 148; if (x >= cx && x <= cx + 132 && y >= cy && y <= cy + 132) { const h = HEROES[b.ids[i]]; MX.bingoMsg = b.d[i] ? '✓ ' + (h ? h.name : '') : (h ? h.name : '') + (h && /[가-힣]$/.test(h.name) && [0, 8].indexOf((h.name.charCodeAt(h.name.length - 1) - 0xAC00) % 28) < 0 ? '으로 한 판 하기' : '로 한 판 하기'); mxBanner(); } } });
  const sled = main.querySelector('#mxSledCv'), steer = e => { if (MX.sled && !MX.sled.over) MX.sled.ty = pt(sled, e)[1]; };
  sled.addEventListener('pointerdown', e => { try { sled.setPointerCapture(e.pointerId); } catch (er) {} steer(e); }); sled.addEventListener('pointermove', steer);
  document.addEventListener('keydown', e => { const g = MX.sled; if (MX.tab !== 'sled' || !g || g.over) return; if (/^(ArrowUp|w|W)$/.test(e.key)) { g.ty = g.y - 120; e.preventDefault(); } if (/^(ArrowDown|s|S)$/.test(e.key)) { g.ty = g.y + 120; e.preventDefault(); } });
  main.querySelector('#mxSledGo').addEventListener('click', mxSledStart);
  try { new ResizeObserver(mxFit).observe(main); } catch (e) { addEventListener('resize', mxFit); }
}
function mxFit() { for (const w of document.querySelectorAll('#tkScreen .mxCvW')) { const cv = w.querySelector('canvas'), W = w.clientWidth, H = w.clientHeight; if (!W || !H) continue; const k = Math.min(W / 1280, H / 720); cv.style.width = Math.floor(1280 * k) + 'px'; cv.style.height = Math.floor(720 * k) + 'px'; } }
function mxBanner() {
  const sc = document.getElementById('tkScreen'), ban = sc && sc.querySelector('.mxBan'); if (!ban) return;
  const s = mxSt(), t = MX.tab; ban.hidden = t === 'draw';
  let ttl = '', sub = '', p = 0;
  if (t === 'att') { const a = a14St(); ttl = '화성의 크리스마스 출석 ' + a.n + ' / ' + A14.length; sub = '매일 한 번 보상을 받아요'; p = a.n / A14.length; }
  if (t === 'tree') { const f = mxFilled(s); ttl = '트리 꾸미기 ' + f + ' / ' + MX_SLOTS.length; sub = '경기를 하면 장식을 받아요'; p = f / MX_SLOTS.length; }
  if (t === 'bingo') { const n = s.b.d.filter(Boolean).length; ttl = '선물 빙고 ' + n + ' / 16'; sub = MX.bingoMsg || '칸의 캐릭터로 한 판 하면 칸이 열려요'; p = n / 16; }
  if (t === 'sled') { ttl = '우주 썰매 최고 ' + s.s.best; sub = '선물을 모으고 운석을 피하세요'; const nx = MX_SLED_RW.find(r => s.s.best < r[0]); p = nx ? s.s.best / nx[0] : 1; }
  ban.querySelector('b').textContent = ttl; ban.querySelector('small').textContent = sub; ban.querySelector('.mxBar i').style.width = Math.round(Math.min(1, p) * 100) + '%';
  const cv = ban.querySelector('canvas'), g = cv.getContext('2d'); g.clearRect(0, 0, 260, 280); mxStick(g, typeof chosen !== 'undefined' && HEROES[chosen] ? chosen : 'magiccard', TEAM[0], 130, 250, 3.4);
}
function mxTabsUi() { const sc = document.getElementById('tkScreen'); if (!sc || !sc.classList.contains('mxw')) return; const x = mxDots(), d = document.getElementById('seasonDot');
  for (const b of sc.querySelectorAll('.mxTabs button')) { b.classList.toggle('on', b.dataset.t === MX.tab); const i = b.querySelector('.mxDot'); i.hidden = !(b.dataset.t === 'att' ? x.att : b.dataset.t === 'tree' ? x.tree : b.dataset.t === 'draw' ? !!(d && !d.hidden && !x.att && !x.tree) : false); } }
function mxDraw() { const t = MX.tab; if (t === 'tree') mxTree(document.getElementById('mxTreeCv').getContext('2d')); if (t === 'bingo') mxBingo(document.getElementById('mxBingoCv').getContext('2d')); if (t === 'sled' && !(MX.sled && !MX.sled.over)) mxSledDraw(document.getElementById('mxSledCv').getContext('2d'), MX.sled && MX.sled.over ? MX.sled : null); }
function mxPane(t) {
  mxBuild(); const sc = document.getElementById('tkScreen'); if (t !== MX.tab) MX.bingoMsg = ''; MX.tab = t;
  for (const p of sc.querySelectorAll('.mxPane')) p.hidden = p.dataset.p !== t;
  if (t === 'att') { const w = a14Draw(), host = sc.querySelector('[data-p="att"]'); if (w.parentNode !== host) host.append(w); w.hidden = false; }
  mxSt(); mxBanner(); mxTabsUi(); mxFit(); mxDraw();
}
{ const to = tkOpen; tkOpen = function () { const r = to.apply(this, arguments); try { mxBuild(); mxPane(MX.tab || 'draw'); mxCheck(); } catch (e) { quietErr(e); } return r; }; }
/* the attendance window now lives in the season screen: its close button / outside click do nothing there; the lobby entry (side tab row) is gone */
window.a14Open = () => { try { tkOpen(); mxPane('att'); } catch (e) { const w = a14Draw(); w.hidden = false; } };
{ const st = document.createElement('style'); st.textContent = `
#tkScreen.mxw.active{position:fixed;inset:0;z-index:30;width:auto;max-width:none;max-height:none;margin:0;border:0!important;border-radius:0;box-shadow:none;display:grid;
 grid-template-columns:var(--qs) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);--qs:230px;--qp:24px;--qg:14px;overflow:hidden;
 padding:calc(env(safe-area-inset-top,0px) + 14px) max(var(--qp),env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + var(--qp)) max(var(--qp),env(safe-area-inset-left,0px));
 background:radial-gradient(120% 90% at 20% 10%,#5a1a1e 0,#2a0c10 55%,#140507 100%)!important}
#tkScreen.mxw .tkHead{grid-column:1/-1;margin-bottom:var(--qg)}
#tkScreen.mxw .mxTabs{grid-column:1;grid-row:2;display:flex;flex-direction:column;gap:var(--qg);align-self:start;min-height:0;overflow-y:auto}
#tkScreen.mxw .mxTabs button{position:relative;display:flex;align-items:center;gap:12px;height:72px;padding:0 16px;border:0;border-radius:16px 0 0 16px;background:#2a0c10;color:#c8908a;font:400 22px 'Black Han Sans','IBM Plex Sans KR',sans-serif;white-space:nowrap;text-align:left;cursor:pointer}
#tkScreen.mxw .mxTabs button::before{content:'';width:36px;height:36px;border-radius:10px;flex:none;background:var(--tc)}
#tkScreen.mxw .mxTabs button.on{background:#4a161a;color:#fff;box-shadow:inset -6px 0 0 #ffd34d}
#tkScreen.mxw .mxDot{position:absolute;top:8px;right:14px;width:12px;height:12px;border-radius:50%;background:#ff3b3b;box-shadow:0 0 0 2px #2a0c10}
#tkScreen.mxw .mxMain{grid-column:2;grid-row:2;min-height:0;background:#4a161a;border-radius:0 22px 22px 22px;padding:var(--qp);display:flex;flex-direction:column;gap:var(--qg);overflow-y:auto}
#tkScreen.mxw .mxBan{display:flex;align-items:center;gap:var(--qp);min-height:130px;border-radius:18px;padding:0 var(--qp);background:linear-gradient(90deg,#8a2a24,#5a1a1e);flex:none;overflow:hidden}
#tkScreen.mxw .mxBan[hidden]{display:none}
#tkScreen.mxw .mxBan canvas{width:120px;height:130px;flex:none}
#tkScreen.mxw .mxBan b{display:block;font:400 30px 'Black Han Sans','IBM Plex Sans KR',sans-serif;color:#fff}
#tkScreen.mxw .mxBan small{display:block;margin-top:6px;color:#ffc4b4;font:600 16px 'IBM Plex Sans KR',sans-serif}
#tkScreen.mxw .mxBar{height:18px;width:min(420px,40vw);margin-top:10px;border-radius:999px;background:#2a0c10;overflow:hidden}
#tkScreen.mxw .mxBar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#ffd34d,#ffb020)}
#tkScreen.mxw .mxPane[hidden]{display:none}
#tkScreen.mxw .mxPane .tkGrid{margin-top:0}
#tkScreen.mxw .mxCvP{flex:1;min-height:0;display:flex}
#tkScreen.mxw .mxCvW{position:relative;flex:1;min-height:0;display:grid;place-items:center}
#tkScreen.mxw .mxCvW canvas{display:block;border-radius:16px;touch-action:none;cursor:pointer}
#mxSledGo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border:0;border-radius:14px;padding:14px 46px;background:linear-gradient(180deg,#ff7a5c,#c8382c);box-shadow:0 4px 0 #5a1618;color:#fff;font:400 28px 'Black Han Sans','IBM Plex Sans KR',sans-serif;cursor:pointer}
#mxSledGo[hidden]{display:none}
#tkScreen.mxw [data-p="att"]{flex:1;min-height:0;display:flex}
#tkScreen.mxw [data-p="att"][hidden]{display:none}
#tkScreen.mxw #a14Win{position:static;inset:auto;z-index:auto;background:none;padding:0;display:flex;flex:1;min-height:0}
#tkScreen.mxw #a14Win .a14S{width:100%;aspect-ratio:auto;max-height:none;flex:1;border-radius:16px;padding:20px}
#tkScreen.mxw #a14Win header{display:none}
#tkScreen.mxw #a14Win .a14G{min-height:160px}
@media (max-height:520px){
 #tkScreen.mxw.active{--qs:150px;--qp:12px;--qg:8px}
 #tkScreen.mxw .mxTabs button{height:46px;font-size:15px;padding:0 10px;gap:8px;border-radius:12px 0 0 12px}
 #tkScreen.mxw .mxTabs button::before{width:22px;height:22px;border-radius:7px}
 #tkScreen.mxw .mxBan{min-height:62px;border-radius:12px}
 #tkScreen.mxw .mxBan canvas{width:52px;height:56px}
 #tkScreen.mxw .mxBan b{font-size:19px}#tkScreen.mxw .mxBan small{font-size:12px;margin-top:2px}#tkScreen.mxw .mxBar{height:10px;margin-top:5px}
 #tkScreen.mxw .mxMain{border-radius:0 14px 14px 14px}
 #tkScreen.mxw #a14Win .a14S{padding:10px}#tkScreen.mxw #a14Win .a14G{min-height:90px}
 #mxSledGo{font-size:20px;padding:10px 30px}
 #tkScreen.mxw .tkHead{margin-bottom:6px}#tkScreen.mxw .tkHead h2{font-size:24px!important;line-height:1.1}#tkScreen.mxw .tkHead .msBack{width:40px;height:40px}
}`; document.head.append(st); }
