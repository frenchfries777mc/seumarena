/* ---------- 길드 코인 · 길드 레벨 · 길드 상점 (user 2026-11-30, mockup https://claude.ai/artifact/WipiBPnSjYkKTNzBU9SDsm)
   길드 코인: 내 지갑 (COS.gc). 길드에 있을 때 이긴 경기마다 +5~10, 보유 상한 2,500 (+ 레벨 보상). 길드를 나가도 남음.
   길드 XP: 길드 공동 (서버 seumarena_guild_xp: 길드원 승리 +3~5, 부길드장 +3~7, 길드장 +5~10, 상점 구매 +10).
   레벨 보상은 시즌패스처럼 레벨마다 하나. 1티어 스킨은 처음부터 열림. 숫자는 모두 임시값. */
const GC_CAP0 = 2500, GC_WIN = [5, 10];
const GL_XP = [0, 800, 2000, 3600, 6000, 9000, 13000, 18000, 24000, 32000];      // 레벨 n 이 되는 데 필요한 누적 XP (Lv 1 = 0)
const GL_REW = [['pct', 5], ['pct', 5], ['cap', 500], ['slot', 1], ['tier', 2], ['pct', 5], ['cap', 500], ['pct', 5], ['tier', 3], ['cap', 500]];
const GS_DISC0 = 10, GS_SLOTS0 = 3, GS_SK = 300;      // 할인 스킬: 기본 할인율 %, 기본 칸 수, 원래 값 (길드 코인)
const GS_PRICE = { 1: [600, 700], 2: [1500, 1800], 3: [3000, 3500] };
const GS_SKINS = {
  1: [['gs1_sword', 'sword', '길드 투구'], ['gs1_pistol', 'pistol', '길드 정장'], ['gs1_samurai', 'samurai', '길드 머리띠'], ['gs1_bow', 'bow', '길드 후드']],
  2: [['gs2_sword', 'sword', '길드 기수 기사', 'halo'], ['gs2_pistol', 'pistol', '길드 기수 제임스', 'electric'], ['gs2_samurai', 'samurai', '길드 기수 무사', 'sparkle'], ['gs2_bow', 'bow', '길드 기수 궁수', 'frost']],
  3: [['gs3_sword', 'sword', '길드 군주 기사'], ['gs3_pistol', 'pistol', '길드 군주 제임스'], ['gs3_samurai', 'samurai', '길드 군주 무사'], ['gs3_bow', 'bow', '길드 군주 궁수']]
};
for (const t in GS_SKINS) GS_SKINS[t].forEach(([id, ch, nm, fx], i) => {
  COSMETICS[id] = Object.assign({ cat: 'skin', char: ch, name: nm, price: 0, tint: '#ff5d5d', guild: +t, gprice: GS_PRICE[t][i >> 1] }, +t === 2 ? { fx } : +t === 3 ? { fx: 'crown', lux: 3 } : {});
});
const GXP = { xp: 0, ok: false };
const gsCol = cos => { const i = cos && Number.isInteger(cos.gcl) ? cos.gcl : (typeof GUILD !== 'undefined' && GUILD.g ? GUILD.g.color | 0 : 0); return G_COLS[i] || G_COLS[0]; };
const glLevel = (xp = GXP.xp) => { let l = 1; for (let i = 1; i < GL_XP.length; i++) if (xp >= GL_XP[i]) l = i + 1; return l; };
const glGot = k => GL_REW.slice(0, glLevel()).filter(r => r[0] === k);
const gcCap = () => GC_CAP0 + glGot('cap').reduce((a, r) => a + r[1], 0);
const gsTierOpen = t => t <= 1 || glGot('tier').some(r => r[1] >= t);
const gsDisc = () => GS_DISC0 + glGot('pct').reduce((a, r) => a + r[1], 0);
const gsSlots = () => GS_SLOTS0 + glGot('slot').reduce((a, r) => a + r[1], 0);
const gmtDayN = () => Math.floor(Date.now() / 864e5);
function gsDaily() {      // today's discounted skills (GMT day): from the skills this player has not opened yet
  const shut = []; for (const id in HEROES) { const h = HEROES[id]; if (!h.skills || (typeof ROSTER !== 'undefined' && !ROSTER.includes(id))) continue; h.skills.forEach((s, i) => { if (i >= 2) shut.push([id, s.n]); }); }
  const rnd = dayRnd(gmtDayN() * 7 + 11), pool = shut.slice(), out = [];
  while (pool.length && out.length < gsSlots()) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  return out;
}
async function gxpCall(kind) {
  try { const r = await sbRpc('seumarena_guild_xp', { p_kind: kind }); if (r && r.r === 'ok') { GXP.xp = r.xp | 0; GXP.ok = true; return r; } } catch (e) { quietErr(e); }
  return null;
}
function gcAdd(n) { const before = COS.gc | 0; COS.gc = Math.min(gcCap(), before + n); return COS.gc - before; }
function gcWin() {      // a won match (tail.js endGame): coins for me, XP for my guild
  const el = $('gcGain'); if (el) el.hidden = true;
  if (typeof GUILD === 'undefined' || !GUILD.g || !signedIn()) return;
  const got = gcAdd(GC_WIN[0] + Math.floor(Math.random() * (GC_WIN[1] - GC_WIN[0] + 1)));
  if (el) { el.hidden = false; el.querySelector('b').textContent = '+' + got; }
  gcUi(); gxpCall('win');
}
function gcUi() { for (const el of document.querySelectorAll('.gcN')) el.textContent = (COS.gc | 0).toLocaleString('en-US') + ' / ' + gcCap().toLocaleString('en-US'); }
function gcIcon(sz) { const i = document.createElement('i'); i.className = 'gcoin'; if (sz) { i.style.width = i.style.height = sz + 'px'; } return i; }

/* ---------- the guild mark on a skin: shield on the chest; 2티어 one flag on the back, 3티어 two gold-pole flags ---------- */
function gsShield(c, x, y, s, col, rim) {
  const sh = () => { c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * .85, y - s * .7); c.lineTo(x + s * .75, y + s * .25); c.lineTo(x, y + s); c.lineTo(x - s * .75, y + s * .25); c.lineTo(x - s * .85, y - s * .7); c.closePath(); };
  if (rim) { c.save(); c.translate(x, y); c.scale(1.25, 1.2); c.translate(-x, -y); c.fillStyle = rim; sh(); c.fill(); c.restore(); }
  c.fillStyle = col; sh(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y - s * .08, s * .32, 0, 7); c.fill();
}
function gsFlag(c, x, y, h, w, col, gold) {
  c.fillStyle = gold ? '#ffd34d' : '#8a6a3a'; c.fillRect(x - 1.2, y, 2.4, h);
  if (gold) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
  c.fillStyle = col; c.beginPath(); c.moveTo(x + 1, y + 2); c.lineTo(x + 1 + w, y + 2); c.lineTo(x + 1 + w, y + 2 + w * 1.15); c.lineTo(x + 1 + w / 2, y + 2 + w * .85); c.lineTo(x + 1, y + 2 + w * 1.15); c.closePath(); c.fill();
  if (gold) { c.fillStyle = '#ffd34d'; c.fillRect(x + 1, y + 2, w, 2); }
  const s = w * .3, cx = x + 1 + w / 2, cy = y + 2 + w * .5; gsShield(c, cx, cy, s, gold ? '#ffd34d' : '#fff', null); c.fillStyle = col; c.beginPath(); c.arc(cx, cy - s * .08, s * .32, 0, 7); c.fill();
}
/* in the shop picture frame (cosart.js drawItemPreview: head 40,50 r10, body 60..78) */
function gsPreviewOver(c, id) {
  const it = COSMETICS[id]; if (!it || !it.guild) return; const col = gsCol(null);
  c.save();
  if (it.guild === 1) gsShield(c, 40, 68, 5, col, null);
  else if (it.guild === 2) { gsFlag(c, 58, 34, 44, 14, col, false); gsShield(c, 40, 68, 5.5, col, '#fff'); }
  else { gsFlag(c, 60, 26, 52, 16, col, true); gsFlag(c, 8, 26, 52, 16, col, true); gsShield(c, 40, 68, 6.5, col, '#ffd34d'); }
  c.restore();
}
/* in a match (tail.js drawStick frame: head 0,-52 r9, shoulder -42, hip -22, feet 0): 'back' flags before the body, 'front' the chest shield */
function gsFighterMark(c, sid, cos, layer, face) {
  const it = COSMETICS[sid]; if (!it || !it.guild) return; const col = gsCol(cos);
  c.save();
  if (layer === 'back') {
    if (it.guild === 2) { c.scale(-face, 1); gsFlag(c, 13, -68, 68, 14, col, false); }
    else if (it.guild === 3) { c.save(); c.scale(-face, 1); gsFlag(c, 13, -74, 74, 15, col, true); c.restore(); c.scale(face, 1); gsFlag(c, 15, -66, 66, 13, col, true); }
  } else gsShield(c, 0, -33, it.guild === 3 ? 5.5 : 4.8, col, it.guild === 3 ? '#ffd34d' : it.guild === 2 ? '#fff' : null);
  c.restore();
}

/* ---------- the 상점 tab of the guild window ---------- */
let gsAsk = '';
function gShop(p) {
  const top = gEl('div', 'gsTop'), bal = gEl('span', 'gsBal'), n = gEl('b', 'gcN'); bal.append(gcIcon(), n); top.append(bal); p.append(top);
  const lv = glLevel(), box = gEl('div', 'lvBox'), t = gEl('div', 'lvTop'), lo = GL_XP[lv - 1], hi = GL_XP[lv];
  t.append(gEl('b', '', '길드 Lv ' + lv), gEl('span', '', hi ? GXP.xp.toLocaleString('en-US') + ' / ' + hi.toLocaleString('en-US') + ' XP' : GXP.xp.toLocaleString('en-US') + ' XP'));
  const bar = gEl('div', 'lvBar'), fi = gEl('i'); fi.style.width = (hi ? Math.round((GXP.xp - lo) / (hi - lo) * 100) : 100) + '%'; bar.append(fi); box.append(t, bar); p.append(box);
  const tr = gEl('div', 'gpTrack');
  GL_REW.forEach(([k, v], i) => {
    const L = i + 1, col = gEl('div', 'gpCol' + (L <= lv ? ' got' : L === lv + 1 ? ' next' : '')), c = gEl('div', 'gpCard');
    if (k === 'tier') { const w = gEl('div', 'gpTri'); GS_SKINS[v].slice(0, 3).forEach(([id]) => { const cv = document.createElement('canvas'); try { drawItemPreview(cv, id, 500); } catch (e) { quietErr(e); } w.append(cv); }); c.append(w, gEl('span', '', v + '티어 해금')); }
    else if (k === 'cap') { c.append(gcIcon(34), gEl('span', 'gpBig', '+' + v), gEl('span', '', '코인 상한')); }
    else if (k === 'slot') c.append(gEl('span', 'gpBig', '+' + v), gEl('span', '', '할인 칸'));
    else { const d = GS_DISC0 + GL_REW.slice(0, L).filter(r => r[0] === 'pct').reduce((a, r) => a + r[1], 0); c.append(gEl('span', 'gpBig', '-' + d + '%'), gEl('span', '', '할인 +' + v + '%')); }
    col.append(c, gEl('div', 'gpNode', String(L))); tr.append(col);
  });
  p.append(tr);
  for (const tier of [1, 2, 3]) {
    const open = gsTierOpen(tier), h = gEl('div', 'gsHead'); h.append(gEl('h3', '', tier + '티어 스킨')); p.append(h);
    const g = gEl('div', 'gsGrid');
    GS_SKINS[tier].forEach(([id]) => {
      const it = COSMETICS[id], own = skinOwned(id), b = gEl('button', 'gsCard t' + tier + (open ? '' : ' lock')), cv = document.createElement('canvas'); b.type = 'button';
      try { drawItemPreview(cv, id, 900); } catch (e) { quietErr(e); }
      b.append(cv, gEl('span', 'gsTag' + (tier > 1 ? ' t' + tier : ''), tier + '티어'), gEl('span', '', HEROES[it.char].name + ' · ' + it.name));
      if (!open) b.append(gEl('span', 'gsLock', '🔒 Lv ' + (GL_REW.findIndex(r => r[0] === 'tier' && r[1] === tier) + 1)));
      const pr = gEl('span', 'gsPrice'); if (own) pr.textContent = '보유'; else { pr.append(gcIcon(), gsAsk === id ? '구매 ' + it.gprice : String(it.gprice)); if ((COS.gc | 0) < it.gprice) pr.classList.add('poor'); }
      b.append(pr); b.disabled = own || !open;
      b.addEventListener('click', () => gsBuy(id, it.gprice, () => { COS.own.push(id); }));
      g.append(b);
    });
    p.append(g);
  }
  const h2 = gEl('div', 'gsHead'), tm = gEl('span', 'gsTimer'); h2.append(gEl('h3', '', '오늘의 할인 스킬'), tm); p.append(h2);
  const left = () => { const s = Math.max(0, Math.floor(((gmtDayN() + 1) * 864e5 - Date.now()) / 1000)); tm.textContent = String(s / 3600 | 0).padStart(2, '0') + ':' + String(s / 60 % 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  left(); clearInterval(gShop.t); gShop.t = setInterval(() => { if (!tm.isConnected) { clearInterval(gShop.t); return; } left(); }, 1000);
  const d = gsDisc(), price = Math.round(GS_SK * (1 - d / 100));
  gsDaily().forEach(([hid, sn]) => {
    const h = HEROES[hid], s = h.skills.find(x => x.n === sn), open = skOpen(hid, sn), r = gEl('div', 'gsSk' + (open ? ' gsDone' : '')), tx = gEl('div', 'gsTxt');
    tx.append(gEl('b', '', nameOf(s)), gEl('span', '', h.name + ' · ' + SK_LABEL[s.k]));
    const key = hid + ':' + sn, pr = gEl('button', 'gsPrice'); pr.type = 'button';
    if (open) pr.textContent = '보유'; else { pr.append(gEl('s', '', String(GS_SK)), gcIcon(), gsAsk === key ? '구매 ' + price : String(price)); if ((COS.gc | 0) < price) pr.classList.add('poor'); }
    pr.disabled = open; pr.addEventListener('click', () => gsBuy(key, price, () => { COS.su.push(key); }));
    r.append(tx, gEl('span', 'gsOff', '-' + d + '%'), pr); p.append(r);
  });
  gcUi();
}
function gsBuy(key, price, give) {      // tap once: '구매 N', tap again: buy (no browser dialogs)
  if (!GUILD.g) return;
  if ((COS.gc | 0) < price) { gToast('길드 코인이 부족해요'); return; }
  if (gsAsk !== key) { gsAsk = key; guildRender(); return; }
  gsAsk = ''; COS.gc = (COS.gc | 0) - price; give(); saveCos(); goldUi(); gcUi();
  try { sfx(1320, .16, 'triangle', .07); } catch (e) { quietErr(e); }
  gxpCall('buy').then(() => { if (GTAB === 'shop') guildRender(); });
  guildRender();
}
(() => {      // styles (guild window colours)
  const st = document.createElement('style'); st.textContent = `
.gcoin{display:inline-block;width:18px;height:18px;border-radius:50%;background:#2a9d8f;position:relative;vertical-align:-3px;flex:none}
.gcoin::after{content:'';position:absolute;left:25%;top:20%;width:50%;height:62%;background:#ffd34d;clip-path:polygon(50% 0,100% 18%,92% 62%,50% 100%,8% 62%,0 18%)}
.gPill.gc{background:#143a36;color:#eef2ff;display:inline-flex;align-items:center;gap:6px}
.gsTop{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.gsTop .gsBal{display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:#143a36;color:#eef2ff;font-weight:900;font-size:16px}
.gsGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}
.gsCard{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px;border-radius:12px;border:0;background:#1a2136;color:#eef2ff;font:800 13px 'IBM Plex Sans KR',sans-serif;text-align:center;cursor:pointer}
.gsCard.t2{background:#232a1a}.gsCard.t3{background:#2a1e36}.gsCard:disabled{cursor:default}
.gsCard canvas{width:100%;max-width:110px;aspect-ratio:1;border-radius:10px;background:#141a2b}
.gsCard.lock canvas{filter:brightness(.8)}
.gsTag{position:absolute;top:6px;left:6px;padding:1px 6px;border-radius:6px;background:#2a9d8f;color:#08201d;font-size:11px;font-weight:900}.gsTag.t2,.gsTag.t3{background:#ffd34d;color:#2a2410}
.gsLock{position:absolute;top:6px;right:6px;white-space:nowrap;padding:1px 6px;border-radius:6px;background:#0d1220;color:#ffd34d;font-weight:900;font-size:11px}
.gsPrice{display:inline-flex;align-items:center;gap:4px;padding:3px 10px;border-radius:999px;border:0;background:#0d1220;color:#eef2ff;font:900 13px 'IBM Plex Sans KR',sans-serif;cursor:pointer}
.gsPrice.poor{color:#ff8a8a}.gsPrice s{color:#7d87a6;font-weight:700;margin-right:2px}
.gsSk{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:#1a2136}
.gsSk .gsTxt{flex:1;min-width:0;display:flex;flex-direction:column}.gsSk .gsTxt b{font-size:15px}.gsSk .gsTxt span{font-size:12px;color:#8f9bbd;font-weight:700}
.gsOff{padding:2px 7px;border-radius:6px;background:#e63946;color:#fff;font-weight:900;font-size:12px}.gsDone{opacity:.45}
.gsHead{display:flex;align-items:center;justify-content:space-between;gap:8px}
.gsTimer{font-size:12px;font-weight:800;color:#9fe7dc;padding:3px 9px;border-radius:999px;background:#143a36}
.lvBox{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border-radius:14px;background:#143a36}
.lvTop{display:flex;align-items:baseline;gap:10px;font-weight:900}.lvTop b{font-size:22px}.lvTop span{color:#9fe7dc;font-size:14px}
.lvBar{height:14px;border-radius:999px;background:#0d1220;overflow:hidden}.lvBar i{display:block;height:100%;background:#2a9d8f}
.gpTrack{display:flex;overflow-x:auto;padding:4px 0 8px;flex:none}
.gpCol{flex:0 0 118px;display:flex;flex-direction:column;align-items:center;gap:8px;position:relative}
.gpCard{width:104px;height:122px;border-radius:12px;background:#1a2136;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-weight:900;font-size:13px;color:#eef2ff;position:relative}
.gpCol.got .gpCard{background:#1e3a36}.gpCol.got .gpCard::after{content:'✓';position:absolute;top:5px;right:8px;color:#9fe7dc}
.gpCol.next .gpCard{outline:3px solid #2a9d8f}
.gpBig{font-size:28px;font-weight:900;color:#ffd34d}
.gpTri{display:flex}.gpTri canvas{width:40px;height:52px;margin:0 -3px}
.gpNode{width:34px;height:34px;border-radius:50%;background:#0d1220;color:#8f9bbd;display:flex;align-items:center;justify-content:center;font-weight:900;z-index:1}
.gpCol.got .gpNode{background:#2a9d8f;color:#08201d}
.gpCol::before{content:'';position:absolute;bottom:14px;left:0;right:0;height:6px;background:#0d1220}.gpCol.got::before{background:#2a9d8f}
#gcGain{display:inline-flex;align-items:center;gap:4px}
@media (max-height:520px){.gpCol{flex-basis:96px}.gpCard{width:86px;height:100px}.gpBig{font-size:22px}}
`; document.head.appendChild(st);
})();
