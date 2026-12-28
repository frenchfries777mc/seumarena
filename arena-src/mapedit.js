/* ---------- 맵 만들기 (player map editor; mockup approved 2026-12-07/08: https://claude.ai/artifact/SZqZKGdMHh6Y2vwMk4zSCD, drawn exactly like it) ----------
   Opened from the lobby side tab row "맵 만들기" (window.mapEditOpen). The whole screen is the map grid; buttons float at the bottom with no panel behind them.
   Paint by dragging (one finger / left mouse). Two fingers, the right mouse button or the wheel move the view (the grid covers the screen, like the mockup,
   so its top and bottom rows can be off screen). Border tiles stay wall. Tools: floor, wall, bush, water, start spot (blue; red is the left-right mirror).
   Bottom left: undo, left-right mirror, up-down mirror. Bottom right: 해 보기 (a match with bots on this map, nothing paid or recorded), 저장 (checked first).
   Top: back, mode chip (팀 아웃 3v3 / 듀얼 배틀 1v1), code button (my maps, new map, copy / paste map code).
   A saved map: localStorage 'seumMyMaps' = [{ id, name, mode, rows (full 25 x 17), sp: [[c, r], ...] blue start spots }]. The map being edited: 'seumMapEdit'.
   In a match the map is a MAPS entry with full: 1 and sp (engine.js spawnPos reads sp for two-team modes). */
const ME_W = 25, ME_H = 17, ME_TH = { f1: '#2a2850', f2: '#2f2d5b', wt: '#f4b942', ws: '#c98a1b', b1: '#1f9d78', b2: '#2fc797', wa: '#3a7fc4', wa2: '#63a4e0' };
const ME_MODES = [{ id: 'team', label: '팀 아웃 3v3', n: 3 }, { id: 'duel', label: '듀얼 배틀 1v1', n: 1 }];
const ME_TOOLS = ['floor', 'wall', 'bush', 'water', 'spawn'], ME_CH = { floor: '.', wall: '#', bush: 'g', water: 'w' };
const ME = { on: false, cv: null, g: null, map: null, tool: 'bush', mx: true, my: false, undo: [], view: { x: 0, y: 0 }, ptrs: new Map(), stroke: null, hits: [], dirty: true, tryOn: false, raf: 0, sheet: null };
const meMode = () => ME_MODES.find(m => m.id === ME.map.mode) || ME_MODES[0];
function meBlank() {
  const rows = []; for (let r = 0; r < ME_H; r++) { let s = ''; for (let c = 0; c < ME_W; c++) s += r === 0 || r === ME_H - 1 || c === 0 || c === ME_W - 1 ? '#' : '.'; rows.push(s); }
  return { id: 'm' + Date.now().toString(36), name: '', mode: 'team', rows, sp: [[2, 7], [2, 8], [2, 9]] };
}
function meLoadAll() { try { const a = JSON.parse(localStorage.getItem('seumMyMaps') || '[]'); return Array.isArray(a) ? a.filter(meValidShape) : []; } catch (e) { return []; } }
function meSaveAll(a) { try { localStorage.setItem('seumMyMaps', JSON.stringify(a)); } catch (e) { quietErr(e); } }
function meKeep() { try { localStorage.setItem('seumMapEdit', JSON.stringify(ME.map)); } catch (e) { quietErr(e); } }
function meValidShape(m) {
  return m && typeof m === 'object' && Array.isArray(m.rows) && m.rows.length === ME_H && m.rows.every(r => typeof r === 'string' && r.length === ME_W && /^[.#gw]+$/.test(r)) &&
    Array.isArray(m.sp) && m.sp.every(p => Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] > 0 && p[0] < ME_W / 2 && p[1] > 0 && p[1] < ME_H - 1) && ME_MODES.some(x => x.id === m.mode);
}
function meClean(m) {      // borders wall, start spots on floor
  const g = m.rows.map(r => r.split(''));
  for (let r = 0; r < ME_H; r++) for (let c = 0; c < ME_W; c++) if (r === 0 || r === ME_H - 1 || c === 0 || c === ME_W - 1) g[r][c] = '#';
  for (const [c, r] of m.sp) { g[r][c] = '.'; g[r][ME_W - 1 - c] = '.'; }
  m.rows = g.map(r => r.join('')); m.name = String(m.name || '').slice(0, 20); return m;
}
/* ---------- code: a short text to share (base64 of the map) ---------- */
function meCode(m) { const s = JSON.stringify({ v: 1, n: m.name, m: m.mode, r: m.rows.join(''), s: m.sp }); return 'SAM1' + btoa(unescape(encodeURIComponent(s))).replace(/=+$/, ''); }
function meDecode(t) {
  try {
    t = String(t || '').trim(); if (!t.startsWith('SAM1')) return null;
    const o = JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))), rows = [];
    if (!o || typeof o.r !== 'string' || o.r.length !== ME_W * ME_H) return null;
    for (let r = 0; r < ME_H; r++) rows.push(o.r.slice(r * ME_W, (r + 1) * ME_W));
    const m = { id: 'm' + Date.now().toString(36), name: typeof o.n === 'string' ? o.n : '', mode: o.m, rows, sp: o.s };
    return meValidShape(m) ? meClean(m) : null;
  } catch (e) { return null; }
}
/* ---------- checks before saving / trying ---------- */
function meCheck(m) {
  const need = (ME_MODES.find(x => x.id === m.mode) || ME_MODES[0]).n;
  if (m.sp.length < need) return '시작 자리를 ' + need + '개 놓아 주세요';
  const walk = (c, r) => r >= 0 && r < ME_H && c >= 0 && c < ME_W && (m.rows[r][c] === '.' || m.rows[r][c] === 'g');
  let open = 0; for (let r = 1; r < ME_H - 1; r++) for (let c = 1; c < ME_W - 1; c++) if (walk(c, r)) open++;
  if (open < (ME_W - 2) * (ME_H - 2) * .25) return '맵이 너무 막혀 있어요';      // 2026-12-12: was 45 % (user: 갈 수 있는 공간 적다고 막힘); 25 % still leaves room to fight
  const seen = new Uint8Array(ME_W * ME_H), q = [m.sp[0]]; seen[m.sp[0][0] + m.sp[0][1] * ME_W] = 1; let reach = 0;
  while (q.length) { const [c, r] = q.pop(); reach++; for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dc, nr = r + dr; if (walk(nc, nr) && !seen[nc + nr * ME_W]) { seen[nc + nr * ME_W] = 1; q.push([nc, nr]); } } }
  for (const [c, r] of m.sp.slice(0, need)) if (!seen[c + r * ME_W] || !seen[ME_W - 1 - c + r * ME_W]) return '시작 자리끼리 길이 이어져야 해요';
      // (2026-12-12: the 'reach 80 % of open floor' rule is gone: closed-off pockets are only decoration; start spots must still connect, above)
  return '';
}
/* ---------- drawing (the mockup's own code) ---------- */
function meRR(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function meIcon(c, kind, x, y, s) {
  const TH = ME_TH;
  if (kind === 'wall') { c.fillStyle = TH.ws; c.fillRect(x - s * .4, y - s * .15, s * .8, s * .5); c.fillStyle = TH.wt; c.fillRect(x - s * .4, y - s * .4, s * .8, s * .45); }
  if (kind === 'bush') { c.fillStyle = TH.b1; meRR(c, x - s * .4, y - s * .4, s * .8, s * .8, s * .25); c.fillStyle = TH.b2; c.beginPath(); c.arc(x - s * .12, y - s * .08, s * .17, 0, 7); c.arc(x + s * .15, y + s * .1, s * .15, 0, 7); c.fill(); }
  if (kind === 'water') { c.fillStyle = TH.wa; meRR(c, x - s * .4, y - s * .4, s * .8, s * .8, s * .12); c.fillStyle = TH.wa2; c.fillRect(x - s * .25, y - s * .1, s * .3, s * .07); c.fillRect(x - s * .02, y + s * .12, s * .27, s * .07); }
  if (kind === 'floor') { c.fillStyle = TH.f2; meRR(c, x - s * .4, y - s * .4, s * .8, s * .8, s * .12); c.fillStyle = TH.f1; c.fillRect(x - s * .4, y - s * .4, s * .4, s * .4); c.fillRect(x, y, s * .4, s * .4); }
  if (kind === 'spawn') { c.fillStyle = '#4d9dff'; c.beginPath(); c.arc(x - s * .13, y, s * .2, 0, 7); c.fill(); c.fillStyle = '#ff5d5d'; c.beginPath(); c.arc(x + s * .17, y, s * .2, 0, 7); c.fill(); }
  if (kind === 'mirror') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - s * .05, y - s * .35); c.lineTo(x - s * .38, y); c.lineTo(x - s * .05, y + s * .35); c.fill(); c.globalAlpha = .45; c.beginPath(); c.moveTo(x + s * .05, y - s * .35); c.lineTo(x + s * .38, y); c.lineTo(x + s * .05, y + s * .35); c.fill(); c.globalAlpha = 1; }
  if (kind === 'vmirror') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - s * .35, y - s * .05); c.lineTo(x, y - s * .38); c.lineTo(x + s * .35, y - s * .05); c.fill(); c.globalAlpha = .45; c.beginPath(); c.moveTo(x - s * .35, y + s * .05); c.lineTo(x, y + s * .38); c.lineTo(x + s * .35, y + s * .05); c.fill(); c.globalAlpha = 1; }
  if (kind === 'undo') { c.strokeStyle = '#fff'; c.lineWidth = s * .11; c.lineCap = 'round'; c.beginPath(); c.arc(x + s * .03, y + s * .05, s * .25, Math.PI * 1.1, Math.PI * .55); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - s * .36, y - s * .02); c.lineTo(x - s * .12, y - s * .02); c.lineTo(x - s * .24, y - s * .24); c.fill(); }
  if (kind === 'play') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - s * .18, y - s * .28); c.lineTo(x + s * .3, y); c.lineTo(x - s * .18, y + s * .28); c.fill(); }
  if (kind === 'save') { c.fillStyle = '#0b2a25'; meRR(c, x - s * .3, y - s * .3, s * .6, s * .6, s * .08); c.fillStyle = '#3fe0c5'; c.fillRect(x - s * .17, y - s * .3, s * .34, s * .2); c.fillRect(x - s * .2, y + s * .06, s * .4, s * .18); }
  if (kind === 'code') { c.strokeStyle = '#fff'; c.lineWidth = s * .09; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - s * .12, y - s * .25); c.lineTo(x - s * .35, y); c.lineTo(x - s * .12, y + s * .25); c.moveTo(x + s * .12, y - s * .25); c.lineTo(x + s * .35, y); c.lineTo(x + s * .12, y + s * .25); c.stroke(); }
  if (kind === 'back') { c.strokeStyle = '#fff'; c.lineWidth = s * .12; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + s * .08, y - s * .26); c.lineTo(x - s * .18, y); c.lineTo(x + s * .08, y + s * .26); c.stroke(); }
}
function meBtn(c, x, y, s, kind, on, act) {
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(x, y + s * .06, s * .5, 0, 7); c.fill();
  c.fillStyle = on ? '#ffd34d' : '#1c2230'; c.beginPath(); c.arc(x, y, s * .5, 0, 7); c.fill();
  if (on) { c.fillStyle = '#1c2230'; c.beginPath(); c.arc(x, y, s * .43, 0, 7); c.fill(); }
  meIcon(c, kind, x, y, s * .72); ME.hits.push({ x, y, r: s * .55, act });
}
function mePill(c, x, y, w, h, col, kind, txt, act) {
  c.fillStyle = 'rgba(0,0,0,.35)'; meRR(c, x, y + h * .1, w, h, h / 2); c.fillStyle = col; meRR(c, x, y, w, h, h / 2); meIcon(c, kind, x + h * .62, y + h / 2, h * .62);
  c.fillStyle = kind === 'save' ? '#062824' : '#fff'; c.font = `700 ${h * .42}px "Black Han Sans","IBM Plex Sans KR",sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(txt, x + h * 1.1, y + h / 2 + 1);
  ME.hits.push({ x: x + w / 2, y: y + h / 2, w, h, act });
}
function meChip(c, x, y, h, txt, col, act) {
  c.font = `700 ${h * .5}px "IBM Plex Sans KR",sans-serif`; const w = c.measureText(txt).width + h * .9; c.fillStyle = 'rgba(12,14,19,.7)'; meRR(c, x, y, w, h, h / 2);
  c.fillStyle = col; c.beginPath(); c.arc(x + h * .45, y + h / 2, h * .16, 0, 7); c.fill(); c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText(txt, x + h * .72, y + h / 2 + 1);
  ME.hits.push({ x: x + w / 2, y: y + h / 2, w, h, act });
}
function meLayout() {
  const W = innerWidth, H = innerHeight, C = ME_W, R = ME_H, T = Math.max(W / C, H / R);
  const touch = (typeof touchUi === 'function' && touchUi()) || document.body.classList.contains('mob');
  const bs = Math.min(H * (touch ? 150 : 118) / 1080, W / 14.2);      // also fit the width: the bottom row (undo, mirrors, 5 tools, 해 보기 / 저장) is about 14 buttons wide and overlapped on narrow screens (user 2026-12-12)
  const sx = Math.max(0, (C * T - W) / 2 + bs * 1.3), sy = Math.max(0, (R * T - H) / 2 + bs * 1.3);      // how far the view may move to show the cut-off edges clear of the buttons
  ME.view.x = Math.max(-sx, Math.min(sx, ME.view.x)); ME.view.y = Math.max(-sy, Math.min(sy, ME.view.y));
  return { W, H, C, R, T, bs, ox: (W - C * T) / 2 + ME.view.x, oy: (H - R * T) / 2 + ME.view.y };
}
function meDraw() {
  const cv = ME.cv, dpr = Math.min(2, devicePixelRatio || 1), L = meLayout(), { W, H, C, R, T, bs, ox, oy } = L;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = ME.g, TH = ME_TH, rows = ME.map.rows; c.setTransform(dpr, 0, 0, dpr, 0, 0); ME.hits = [];
  c.fillStyle = '#0c0e13'; c.fillRect(0, 0, W, H);
  for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) {
    const x = ox + k * T, y = oy + r * T, t = rows[r][k];
    c.fillStyle = (r + k) % 2 ? TH.f1 : TH.f2; c.fillRect(x, y, T + 1, T + 1);
    if (t === 'w') { c.fillStyle = TH.wa; c.fillRect(x, y, T + 1, T + 1); c.fillStyle = TH.wa2; c.fillRect(x + T * .2, y + T * .3, T * .35, T * .08); c.fillRect(x + T * .5, y + T * .62, T * .3, T * .08); }
    if (t === 'g') { c.fillStyle = TH.b1; meRR(c, x + 2, y + 2, T - 4, T - 4, T * .3); c.fillStyle = TH.b2; for (const [a, b] of [[.3, .35], [.65, .4], [.45, .7]]) { c.beginPath(); c.arc(x + T * a, y + T * b, T * .17, 0, 7); c.fill(); } }
  }
  for (let r = 0; r < R; r++) for (let k = 0; k < C; k++) if (rows[r][k] === '#') { const x = ox + k * T, y = oy + r * T; c.fillStyle = TH.ws; c.fillRect(x, y + T * .25, T + 1, T * .75 + 1); c.fillStyle = TH.wt; c.fillRect(x, y - T * .05, T + 1, T * .8); }
  c.fillStyle = 'rgba(255,255,255,.18)';
  if (ME.mx) for (let y = oy; y < oy + R * T; y += T * .5) c.fillRect(ox + C * T / 2 - 2, y, 4, T * .28);
  if (ME.my) for (let x = ox; x < ox + C * T; x += T * .5) c.fillRect(x, oy + R * T / 2 - 2, T * .28, 4);
  const need = meMode().n;
  for (const [k, r] of ME.map.sp.slice(0, need)) for (const [kk, col] of [[k, '#4d9dff'], [C - 1 - k, '#ff5d5d']]) {
    const x = ox + (kk + .5) * T, y = oy + (r + .5) * T; c.fillStyle = col; c.globalAlpha = .35; c.beginPath(); c.arc(x, y, T * .42, 0, 7); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(x, y, T * .24, 0, 7); c.fill();
  }
  const pad = bs * .35, by = H - bs * .62 - pad * .5;
  meBtn(c, pad + bs * .45, pad + bs * .45, bs * .9, 'back', false, meClose);
  meChip(c, pad + bs * 1.1, pad + bs * .17, bs * .56, meMode().label, '#3fe0c5', meNextMode);
  meBtn(c, W - pad - bs * .45, pad + bs * .45, bs * .9, 'code', false, meSheet);
  const x0 = W / 2 - (ME_TOOLS.length - 1) * bs * .62;
  ME_TOOLS.forEach((k, i) => meBtn(c, x0 + i * bs * 1.24, by, bs, k, ME.tool === k, () => { ME.tool = k; ME.dirty = true; }));
  meBtn(c, pad + bs * .55, by, bs * .9, 'undo', false, meUndo);
  meBtn(c, pad + bs * 1.75, by, bs * .9, 'mirror', ME.mx, () => { ME.mx = !ME.mx; ME.dirty = true; });
  meBtn(c, pad + bs * 2.95, by, bs * .9, 'vmirror', ME.my, () => { ME.my = !ME.my; ME.dirty = true; });
  const pw = bs * 2.35, ph = bs * .82;
  mePill(c, W - pad - pw, by - ph - bs * .28, pw, ph, '#8a5cf0', 'play', '해 보기', meTry);
  mePill(c, W - pad - pw, by - ph / 2 + bs * .1, pw, ph, '#3fe0c5', 'save', '저장', meSave);
  ME.L = L; ME.dirty = false;
}
function meLoop() { if (!ME.on) return; if (ME.dirty) meDraw(); ME.raf = requestAnimationFrame(meLoop); }
/* ---------- editing ---------- */
function meSnap() { ME.undo.push(JSON.stringify({ rows: ME.map.rows, sp: ME.map.sp })); if (ME.undo.length > 60) ME.undo.shift(); }
function meUndo() { const s = ME.undo.pop(); if (!s) return; const o = JSON.parse(s); ME.map.rows = o.rows; ME.map.sp = o.sp; ME.dirty = true; meKeep(); }
function meNextMode() { const i = ME_MODES.findIndex(m => m.id === ME.map.mode); ME.map.mode = ME_MODES[(i + 1) % ME_MODES.length].id; ME.dirty = true; meKeep(); }
function meTile(px, py) { const L = ME.L; if (!L) return null; const c = Math.floor((px - L.ox) / L.T), r = Math.floor((py - L.oy) / L.T); return c >= 0 && c < ME_W && r >= 0 && r < ME_H ? [c, r] : null; }
function mePaint(c, r) {
  if (ME.tool === 'spawn') {
    if (c === 0 || c === ME_W - 1 || r === 0 || r === ME_H - 1) return;
    if (c > (ME_W - 1) / 2) c = ME_W - 1 - c; if (c === (ME_W - 1) / 2) return;      // the right half is red's: a tap there places the blue spot it mirrors
    const need = meMode().n, sp = ME.map.sp.slice(0, need), i = sp.findIndex(p => p[0] === c && p[1] === r);
    if (i >= 0) sp.splice(i, 1); else { if (sp.length >= need) sp.shift(); sp.push([c, r]); }
    ME.map.sp = sp; const g = ME.map.rows.map(s => s.split('')); g[r][c] = '.'; g[r][ME_W - 1 - c] = '.'; ME.map.rows = g.map(s => s.join(''));
    ME.dirty = true; return;
  }
  const ch = ME_CH[ME.tool], g = ME.map.rows.map(s => s.split('')), pts = [[c, r]];
  if (ME.mx) pts.push([ME_W - 1 - c, r]); if (ME.my) for (const [a, b] of pts.slice()) pts.push([a, ME_H - 1 - b]);
  let ch2 = false;
  for (const [a, b] of pts) { if (a <= 0 || a >= ME_W - 1 || b <= 0 || b >= ME_H - 1) continue; if (ch !== '.' && ME.map.sp.some(p => p[1] === b && (p[0] === a || ME_W - 1 - p[0] === a))) continue; if (g[b][a] !== ch) { g[b][a] = ch; ch2 = true; } }
  if (ch2) { ME.map.rows = g.map(s => s.join('')); ME.dirty = true; }
}
function meHit(x, y) { for (let i = ME.hits.length - 1; i >= 0; i--) { const h = ME.hits[i]; if (h.r ? Math.hypot(x - h.x, y - h.y) < h.r : Math.abs(x - h.x) < h.w / 2 && Math.abs(y - h.y) < h.h / 2) return h; } return null; }
function meDown(e) {
  if (ME.sheet) return; e.preventDefault(); ME.cv.setPointerCapture && ME.cv.setPointerCapture(e.pointerId);
  ME.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (ME.ptrs.size === 1) {
    const h = meHit(e.clientX, e.clientY); if (h) { ME.stroke = { btn: h }; return; }
    if (e.button === 2 || e.button === 1) { ME.stroke = { pan: true }; return; }
    meSnap(); ME.stroke = { paint: true, last: null }; meStrokeAt(e.clientX, e.clientY);
  } else { if (ME.stroke && ME.stroke.paint && !ME.stroke.moved) meUndo(); ME.stroke = { pan: true }; }      // a second finger: move the view (the first finger's dab is taken back)
}
function meStrokeAt(x, y) { const t = meTile(x, y); if (!t) return; const k = t[0] + ',' + t[1]; if (ME.stroke.last === k) return; if (ME.stroke.last) ME.stroke.moved = true; ME.stroke.last = k; if (ME.tool === 'spawn' && ME.stroke.moved) return; mePaint(t[0], t[1]); }
function meMove(e) {
  const p = ME.ptrs.get(e.pointerId); if (!p || !ME.stroke) return; e.preventDefault();
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (ME.stroke.pan) { ME.view.x += dx / ME.ptrs.size; ME.view.y += dy / ME.ptrs.size; ME.dirty = true; }
  else if (ME.stroke.paint) meStrokeAt(e.clientX, e.clientY);
}
function meUp(e) {
  ME.ptrs.delete(e.pointerId); if (!ME.stroke) return;
  if (ME.stroke.btn && !ME.ptrs.size) { const h = meHit(e.clientX, e.clientY); if (h === ME.stroke.btn || (h && h.act === ME.stroke.btn.act)) ME.stroke.btn.act(); }
  if (ME.stroke.paint) meKeep();
  if (!ME.ptrs.size) ME.stroke = null;
}
/* ---------- save / try / sheet ---------- */
function meToast(t) { if (typeof leaveNote !== 'function') return; leaveNote(t, 2200); const ns = document.querySelectorAll('.leaveNote'), e = ns[ns.length - 1]; if (e) e.style.zIndex = 95; }      // 2026-12-12: the note (z 60) was hidden under the editor (#meCv z 80), so 저장 / 해 보기 / check errors looked like nothing happened (user)
function meSave() {
  meClean(ME.map); meFixSpots(ME.map); const err = meCheck(ME.map); if (err) { meToast(err); return false; }
  const all = meLoadAll(), i = all.findIndex(m => m.id === ME.map.id);
  if (!ME.map.name) ME.map.name = '내 맵 ' + (all.length + (i < 0 ? 1 : 0));
  if (i >= 0) all[i] = ME.map; else all.unshift(ME.map);
  meSaveAll(all.slice(0, 30)); meKeep(); meToast('저장했어요'); ME.dirty = true; return true;
}
/* the map as a MAPS entry (try, and later online rooms): appended once per map id and reused */
/* 2026-12-17 (user: 해 보기 characters stuck and blinking): start spots go on distinct open floor tiles with open floor beside them; a spot on a wall,
   on another spot or boxed in moves to the nearest such tile (left half). */
function meFixSpots(m) {
  const ok = (c, r) => r > 0 && r < ME_H - 1 && c > 0 && c < ME_W - 1 && (m.rows[r][c] === '.' || m.rows[r][c] === 'g');
  const roomy = (c, r) => ok(c, r) && [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => ok(c + a, r + b)).length >= 2;
  const used = new Set(), out = [];
  for (const [c0, r0] of m.sp) {
    const seen = new Set([c0 + ',' + r0]), q = [[c0, r0]]; let got = null;
    while (q.length && !got) { const [c, r] = q.shift(); if (c < ME_W / 2 - 1 && roomy(c, r) && !used.has(c + ',' + r)) { got = [c, r]; break; }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (c + a) + ',' + (r + b); if (!seen.has(k) && c + a >= 0 && c + a < ME_W && r + b >= 0 && r + b < ME_H) { seen.add(k); q.push([c + a, r + b]); } } }
    if (got) { used.add(got.join(',')); out.push(got); }
  }
  m.sp = out; return m;
}
function meMapsEntry(m) {
  const id = 'my_' + m.id; let i = MAPS.findIndex(x => x.id === id);
  const e = { id, name: m.name || '내 맵', desc: '', th: ME_TH, rows: m.rows.slice(), full: 1, grid: m.rows.slice(), sp: m.sp.slice(0, (ME_MODES.find(x => x.id === m.mode) || ME_MODES[0]).n), my: 1 };
  if (i < 0) { MAPS.push(e); i = MAPS.length - 1; } else MAPS[i] = e;
  if (typeof MA === 'object' && MA && MA.cache && MA.cache.delete) try { MA.cache.delete(i); } catch (er) { quietErr(er); }
  return i;
}
function meTry() {
  meClean(ME.map); meFixSpots(ME.map); const err = meCheck(ME.map); if (err) { meToast(err); return; }
  if (state !== 'menu' || NET.role) return;
  meKeep(); const idx = meMapsEntry(ME.map), mode = ME.map.mode;
  meShow(false); ME.tryOn = true;
  const keep = [modeChoice, mapChoice]; modeChoice = mode; mapChoice = idx;
  const md = modeOf(mode), had = md.maps.includes(idx); if (!had) md.maps.push(idx);
  try { startMatch(); } finally { if (!had) { const j = md.maps.indexOf(idx); if (j >= 0) md.maps.splice(j, 1); } modeChoice = keep[0]; mapChoice = keep[1]; }
  meTryUi();
  meToast('해 보기 · 결과는 기록되지 않아요');
}
/* 2026-12-28 (user: 해 보기 stuck and blinking, and no way out before the match ends): a 해 보기 match starts right away (no start intro, whose hold
   froze the world), always shows the play buttons, and has a 나가기 button at the top left that goes back to the editor at any time. */
function meTryUi() {
  try { if (typeof IV === 'object' && IV) { IV.until = 0; IV.on = false; } const iv = document.getElementById('ivp'); if (iv) iv.remove(); } catch (e) { quietErr(e); }
  try { if (typeof newsOpen === 'function') newsOpen(false); } catch (e) { quietErr(e); }      // a window left open under the editor (the news pop-up) would sit over the match and take every touch
  if (state === 'play') { try { showPlayUi(true); } catch (e) { quietErr(e); } }
  meTryBar(state === 'play');
}
function meTryBar(on) {
  let b = document.getElementById('meTryX');
  if (!on) { if (b) b.remove(); return; }
  if (b) return;
  b = document.createElement('button'); b.type = 'button'; b.id = 'meTryX';
  b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>나가기';
  b.addEventListener('click', e => { e.stopPropagation(); if (ME.tryOn) toMenu(); else b.remove(); });
  b.addEventListener('pointerdown', e => e.stopPropagation());
  document.body.append(b);
}
{ const eg = endGame; endGame = function () { if (ME.tryOn) { ME.tryOn = false; meTryBar(false); state = 'over'; setTimeout(() => { toMenu(); window.mapEditOpen(); }, 1200); return; } return eg.apply(this, arguments); }; }
{ const lm = leaveMark; leaveMark = function (on) { return lm.call(this, ME.tryOn ? false : on); }; }
{ const tm = toMenu; toMenu = function () { const back = ME.tryOn; ME.tryOn = false; meTryBar(false); const r = tm.apply(this, arguments); if (back) setTimeout(() => window.mapEditOpen(), 0); return r; }; }
function meSheet() {
  if (ME.sheet) return;
  const d = document.createElement('div'); d.id = 'meSheet'; ME.sheet = d;
  const all = meLoadAll();
  d.innerHTML = '<div class="meCard"><div class="meHd"><b>내 맵</b><button type="button" data-a="x" aria-label="닫기">✕</button></div>' +
    '<div class="meRow"><button type="button" class="meB" data-a="new">새 맵</button><button type="button" class="meB" data-a="copy">코드 복사</button></div>' +
    '<div class="meRow"><input id="meCodeIn" placeholder="맵 코드 붙여넣기" autocomplete="off" spellcheck="false"><button type="button" class="meB g" data-a="paste">불러오기</button></div>' +
    '<div class="meList">' + (all.length ? all.map(m => '<div class="meIt' + (m.id === ME.map.id ? ' on' : '') + '" data-id="' + m.id + '"><button type="button" class="meNm" data-a="load"></button><span>' + (ME_MODES.find(x => x.id === m.mode) || ME_MODES[0]).label + '</span><button type="button" class="meDel" data-a="del" aria-label="지우기">✕</button></div>').join('') : '<p class="meEmpty">아직 저장한 맵이 없어요</p>') + '</div></div>';
  d.querySelectorAll('.meIt').forEach(it => { const m = all.find(x => x.id === it.dataset.id); it.querySelector('.meNm').textContent = m.name || '내 맵'; });
  const close = () => { d.remove(); ME.sheet = null; ME.dirty = true; };
  d.addEventListener('keydown', e => e.stopPropagation());
  d.addEventListener('click', e => {
    if (e.target === d) { close(); return; }
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, it = b.closest('.meIt');
    if (a === 'x') close();
    else if (a === 'new') { meSnap(); ME.map = meBlank(); meKeep(); close(); }
    else if (a === 'copy') { const t = meCode(meClean(ME.map)); try { navigator.clipboard.writeText(t).then(() => meToast('맵 코드를 복사했어요'), () => { d.querySelector('#meCodeIn').value = t; meToast('코드를 길게 눌러 복사해 주세요'); }); } catch (er) { d.querySelector('#meCodeIn').value = t; } }
    else if (a === 'paste') { const m = meDecode(d.querySelector('#meCodeIn').value); if (!m) { meToast('맵 코드가 맞지 않아요'); return; } meSnap(); ME.map = m; meKeep(); close(); meToast('맵을 불러왔어요'); }
    else if (a === 'load' && it) { const m = all.find(x => x.id === it.dataset.id); if (m) { meSnap(); ME.map = JSON.parse(JSON.stringify(m)); meKeep(); close(); } }
    else if (a === 'del' && it) { const rest = all.filter(x => x.id !== it.dataset.id); meSaveAll(rest); it.remove(); if (!rest.length) d.querySelector('.meList').innerHTML = '<p class="meEmpty">아직 저장한 맵이 없어요</p>'; }
  });
  document.body.append(d);
}
function meShow(on) { if (ME.cv) ME.cv.hidden = !on; ME.on = on; cancelAnimationFrame(ME.raf); if (on) { ME.dirty = true; meLoop(); } }
function meClose() { meKeep(); meShow(false); if (ME.sheet) { ME.sheet.remove(); ME.sheet = null; } }
(function meInit() {
  if (DED) return;
  const css = document.createElement('style');
  css.textContent = `#meCv{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;z-index:80;touch-action:none;background:#0c0e13}#meCv[hidden]{display:none}
#meSheet{position:fixed;inset:0;z-index:81;background:rgba(5,4,14,.6);display:flex;align-items:center;justify-content:center;font-family:'IBM Plex Sans KR',sans-serif;color:#e8eaf0}
#meSheet .meCard{width:min(560px,calc(100vw - 32px));max-height:calc(100dvh - 32px);display:flex;flex-direction:column;gap:12px;background:#151a26;border-radius:18px;padding:20px 22px}
#meSheet .meHd{display:flex;align-items:center;justify-content:space-between}#meSheet .meHd b{font:400 26px 'Black Han Sans','IBM Plex Sans KR',sans-serif;color:#cffff5}
#meSheet .meHd button{border:0;background:none;color:#9aa3b5;font:700 22px sans-serif;width:44px;height:44px;cursor:pointer}
#meSheet .meRow{display:flex;gap:10px}#meSheet .meB{flex:1;height:50px;border:0;border-radius:12px;background:#1c2230;color:#fff;font:700 16px 'IBM Plex Sans KR',sans-serif;cursor:pointer}#meSheet .meB.g{flex:0 0 110px;background:#3fe0c5;color:#062824}
#meCodeIn{flex:1;min-width:0;height:50px;border:0;border-radius:12px;background:#0c0f17;color:#fff;padding:0 14px;font:16px 'IBM Plex Sans KR',sans-serif}
#meSheet .meList{overflow-y:auto;display:flex;flex-direction:column;gap:8px;min-height:0}#meSheet .meIt{display:flex;align-items:center;gap:10px;background:#1c2230;border-radius:12px;padding:6px 8px 6px 14px}
#meSheet .meIt.on{box-shadow:inset 0 0 0 2px #ffd34d}#meSheet .meNm{flex:1;text-align:left;border:0;background:none;color:#fff;font:700 16px 'IBM Plex Sans KR',sans-serif;height:40px;cursor:pointer}
#meTryX{position:fixed;z-index:60;left:max(16px,env(safe-area-inset-left,0px));top:calc(env(safe-area-inset-top,0px) + 12px);height:40px;border-radius:12px;border:1px solid #7a3a3a;background:rgba(20,22,28,.85);color:#ff9a9a;font:700 14px 'IBM Plex Sans KR',sans-serif;display:flex;align-items:center;gap:6px;padding:0 12px;cursor:pointer}
@media (max-height:520px){#meTryX{top:calc(env(safe-area-inset-top,0px) + 8px);height:34px;font-size:13px;padding:0 9px}}
#meSheet .meIt span{color:#9aa3b5;font-size:13px}#meSheet .meDel{border:0;background:none;color:#ff8a8a;font:700 18px sans-serif;width:40px;height:40px;cursor:pointer}#meSheet .meEmpty{color:#9aa3b5;margin:6px 0}`;
  document.head.append(css);
  const cv = document.createElement('canvas'); cv.id = 'meCv'; cv.hidden = true; document.body.append(cv); ME.cv = cv; ME.g = cv.getContext('2d');
  cv.addEventListener('pointerdown', meDown); cv.addEventListener('pointermove', meMove); cv.addEventListener('pointerup', meUp); cv.addEventListener('pointercancel', meUp);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); ME.view.x -= e.shiftKey ? e.deltaY : e.deltaX; ME.view.y -= e.shiftKey ? 0 : e.deltaY; ME.dirty = true; }, { passive: false });
  addEventListener('resize', () => { if (ME.on) ME.dirty = true; });
  addEventListener('keydown', e => { if (!ME.on || ME.sheet) return; if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') { e.preventDefault(); meUndo(); } else if (e.code === 'Escape') meClose(); }, true);
  window.mapEditOpen = () => {
    if (state !== 'menu') return;
    if (!ME.map) { let m = null; try { m = JSON.parse(localStorage.getItem('seumMapEdit') || 'null'); } catch (e) { quietErr(e); } ME.map = meValidShape(m) ? meClean(m) : meBlank(); }
    ME.undo = []; ME.view = { x: 0, y: 0 }; meShow(true);
  };
})();
/* 비공개 게임: the room's host can pick one of their saved maps (party.js PVR.my = its map code). The code goes to the server in the host's hello (pvm),
   and the server sends it to everyone in 'start' (my), so every screen builds the same MAPS entry from it. */
const meMyFor = mode => meLoadAll().filter(m => m.mode === mode);
function meUseCode(code, mode) {
  const m = meDecode(code); if (!m || (mode && m.mode !== mode)) return -1;
  let h = 0; for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) | 0; m.id = 'c' + (h >>> 0).toString(36);      // same code -> same entry
  return meMapsEntry(m);
}
window.__me = { ME, meCheck, meCode, meDecode, meTry, meUseCode, get curMap() { return curMap; }, get T() { return T; } };
