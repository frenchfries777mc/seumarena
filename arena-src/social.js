/* ---------- account, nickname, cosmetics, emotes, chat, kill effects, win poses ---------- */
const RND = (a, b) => a + Math.random() * (b - a);      // the Stickseum art uses these two
let fxQuality = 2;
/* settings (kept in this browser): volume, aim sensitivity (touch), fewer effects */
const SET = { vol: 100, aim: 100, fx: false, bat: false, bsz: 100, bpos: {} };
try { const o = JSON.parse(localStorage.getItem('seumArenaSet') || '{}'); if (typeof o.vol === 'number' && o.vol >= 0 && o.vol <= 100) SET.vol = o.vol | 0; if (o.aim >= 50 && o.aim <= 200) SET.aim = o.aim | 0; SET.fx = !!o.fx; SET.bat = !!o.bat; if (o.bsz >= 70 && o.bsz <= 150) SET.bsz = o.bsz | 0; if (o.bpos && typeof o.bpos === 'object') SET.bpos = o.bpos; } catch (e) { quietErr(e); }
function saveSet() { try { localStorage.setItem('seumArenaSet', JSON.stringify(SET)); } catch (e) { quietErr(e); } }
function lowFx() { return reduceMotion || SET.fx || SET.bat; }
/* the sound and particle functions are wrapped here so the settings work without touching engine.js or the art files */
{ const baseSfx = sfx; sfx = (f, d, t, v, sl) => { if (SET.vol <= 0) return; baseSfx(f, d, t, (v || .05) * SET.vol / 100, sl); }; }
{
  const baseP = addP, THIN = { dot: .35, streak: .35, smoke: .3, square: .35, fire: .5, flash: .5 };
  const MTHIN = { dot: .4, streak: .4, smoke: .35, square: .4, fire: .55, flash: .6 };      // mobile (engine.js mobileMode): speed first, and no small bits past 140 at once
  addP = o => {
    if (o && (SET.fx || SET.bat)) { const k = THIN[o.shape]; if (k !== undefined && (Math.random() > k || (o.shape === 'flash' && o.size >= 100))) return; }
    else if (o && liteMode()) { const k = MTHIN[o.shape]; if (k !== undefined && (Math.random() > k || particles.length > 140)) return; }
    baseP(o);
  };
}
function fxInView(x, y) { return Math.abs(x - cam.x) < W / 2 / cam.s + 240 && Math.abs(y - cam.y) < H / 2 / cam.s + 240; }
function shakeFrom(x, y, amp, range) { if (lowFx()) return; let k = 1; if (player) k = clamp(1 - Math.hypot(player.x - x, player.y - y) / (range || 600), 0, 1); shake = Math.max(shake, amp * k * .8); }

/* account: the Frenchfries777 login (ff-auth.js, Supabase). Where it cannot load (the page is not on frenchfries777.com, or the
   network is closed), the player is a guest named 게스트 + six digits, kept in this browser. */
function nameColorFor(id) {       // (from Stickseum) the colour of a name tag
  if (!id || !COSMETICS[id]) return '#e8eaf0';
  if (id === 'name_rainbow') return 'hsl(' + ((performance.now() / 6) % 360) + ',95%,68%)';
  return COSMETICS[id].color;
}
function setNameCol(el, id, dflt) {      // DOM name tags: the rainbow tag keeps cycling (a colour set once stood still)
  if (!el) return; el.classList.toggle('nmRainbow', id === 'name_rainbow'); el.style.color = id === 'name_rainbow' ? '' : (nameColorFor(id) || dflt || '');
}
(function () { try { const st = document.createElement('style'); st.textContent = '@keyframes nmRb{0%{color:hsl(0,95%,68%)}17%{color:hsl(60,95%,68%)}33%{color:hsl(120,95%,68%)}50%{color:hsl(180,95%,68%)}67%{color:hsl(240,95%,68%)}83%{color:hsl(300,95%,68%)}100%{color:hsl(360,95%,68%)}}.nmRainbow{animation:nmRb 2.16s linear infinite}'; document.head.appendChild(st); } catch (e) {} })();
const PROF = { name: '', guest: true, uid: null, online: false };
function guestName() {
  let n = null; try { n = localStorage.getItem('seumArenaGuest'); } catch (e) { quietErr(e); }
  if (!/^게스트\d{6}$/.test(n || '')) { n = '게스트' + String(Math.floor(Math.random() * 1e6)).padStart(6, '0'); try { localStorage.setItem('seumArenaGuest', n); } catch (e) { quietErr(e); } }
  return n;
}
PROF.name = guestName();
const cleanName = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 23);      // 16 + a guild tag '[TAG] '
function syncAccount() {
  const A = window.FFAuth, u = A && A.user && A.user();
  if (u) { PROF.guest = false; PROF.uid = u.id; PROF.name = cleanName(A.nickname && A.nickname()) || PROF.name; I18N.keep(PROF.name); }
  else { PROF.guest = true; PROF.uid = null; PROF.name = guestName(); }
  accountUi(); if (typeof updatePick === 'function') updatePick();
  if (typeof cloudAuth === 'function') cloudAuth();
  if (typeof achHub === 'function') achHub();
}
/* the game is always dark (user 2026-11-26): the site's shared scripts (ff-lang.js via ff-auth.js) put html[data-ff-theme=light] and light --bg/--panel/--text/--line
   for people who picked the light theme on the hub, and the game's windows read those same variables. Keep the page on dark whatever the hub setting is. */
(() => { const h = document.documentElement, dark = () => { if (h.getAttribute('data-ff-theme') !== 'dark') h.setAttribute('data-ff-theme', 'dark'); };
  dark(); try { new MutationObserver(dark).observe(h, { attributes: true, attributeFilter: ['data-ff-theme'] }); } catch (e) { quietErr(e); } })();
let acctWantLogin = false;
function acctLogin() {      // the lobby's login button: open the frenchfries777 login, loading the account script again first if it has not come yet
  const A = window.FFAuth; if (A && A.openLogin) { try { A.openLogin(); } catch (e) { quietErr(e); } return; }
  acctWantLogin = true; if (typeof leaveNote === 'function') leaveNote('로그인 창을 여는 중이에요…', 2000);
  if (!document.querySelector('script[data-ffauth-retry]')) { const r = document.createElement('script'); r.src = 'https://frenchfries777.com/games/ff-auth.js'; r.async = true; r.dataset.ffauthRetry = '1'; r.onload = () => { if (!PROF.online && window.FFAuth) { PROF.online = true; try { window.FFAuth.ready.then(syncAccount, () => {}); window.FFAuth.onChange(syncAccount); window.FFAuth.onNick(syncAccount); } catch (e) { quietErr(e); } } if (acctWantLogin) { acctWantLogin = false; acctLogin(); } }; r.onerror = () => { r.remove(); acctWantLogin = false; if (typeof leaveNote === 'function') leaveNote('로그인 서버에 연결할 수 없어요. 잠시 뒤 다시 눌러 주세요.', 3000); }; document.head.appendChild(r); }
}
function loadAccount() {
  accountUi();
  const s = document.createElement('script'); s.src = 'https://frenchfries777.com/games/ff-auth.js'; s.async = true;
  s.onload = () => {
    const A = window.FFAuth; if (!A) return;
    PROF.online = true;
    try { A.ready.then(syncAccount, () => {}); } catch (e) { quietErr(e); }
    try { A.onChange(syncAccount); A.onNick(syncAccount); } catch (e) { quietErr(e); }
    accountUi();
  };
  s.onerror = () => { PROF.online = false; accountUi(); };
  document.head.appendChild(s);
}
function accountUi() {
  const n = document.getElementById('acctName'), b = document.getElementById('acctBtn'); if (!n) return;
  n.textContent = PROF.name; setNameCol(n, COS.name); goldUi();
  { const t = document.getElementById('acctTitle'); if (t) { t.textContent = myTitle(); t.hidden = !t.textContent; } }
  b.hidden = false;
  b.disabled = false; b.title = ''; b.textContent = PROF.guest ? '로그인' : '프로필';      // a guest always gets a working login button, even while (or if) the account script has not loaded (user 2026-11-26)
}

/* cosmetics: everything the original game sells or gives is free to wear here */
const COS_KEY = 'seumArenaCos';
const cosDefault = () => ({ skin: {}, col: null, name: null, kfx: null, pose: 'pose_cheer', emo: [0, 1, 2, 3, 4, 5, 6, 7], gold: 500, own: null, v: 0, cr: 0, su: [], tl: 0, tt: 0, sp: 0 });
function cosNorm(C) {      // the save-version fixes, run on this browser's save and on one that comes from the account (cloud.js)
  delete C.suAll;      // every account, old or new, has only the first two skills of a character open; the rest are unlocked with crystals or from a box (user 2026-11-15)
  if (!Array.isArray(C.own) || !(C.v >= 2)) { C.own = []; C.skin = {}; C.gold = Math.max(500, +C.gold || 0); C.v = 2; }      // skins worn before gold existed are not owned: they have to be bought (v2 also takes back the ones an earlier build handed out)
  C.gold = Math.max(0, Math.floor(+C.gold || 0)); C.karma = Math.max(0, Math.floor(+C.karma || 0)); if (!Array.isArray(C.kr) || C.v < 3) C.kr = []; if (!Array.isArray(C.cd)) C.cd = [];
  if (C.v < 4) for (const k of ['col', 'name', 'kfx']) if (C[k] && !C.own.includes(C[k])) C[k] = null;      // v4: character colours, name colours and kill effects are bought with gold too
  C.v = 5;      // v3: the road got new steps, nothing on it is taken yet
  C.xp = Math.max(0, Math.floor(+C.xp || 0)); if (!C.mp || typeof C.mp !== 'object') C.mp = {};
  C.cr = Math.max(0, Math.floor(+C.cr || 0)); if (!Array.isArray(C.su)) C.su = [];
  C.tl = Math.max(0, Math.floor(+C.tl || 0)); C.sp = Math.max(0, Math.floor(+C.sp || 0));      // C.sp: 별 조각 (Knight of Night season, TEMP name)
  C.tt = Math.max(0, Math.floor(+C.tt || 0));      // turkey season: 칠면조 다리, 뽑기권 (season.js)
  return C;
}
let COS = cosDefault();
try { const s = JSON.parse(localStorage.getItem(COS_KEY) || 'null'); if (s && typeof s === 'object') COS = Object.assign(COS, s); } catch (e) { quietErr(e); }
cosNorm(COS);
const saveCos = () => { try { localStorage.setItem(COS_KEY, JSON.stringify(COS)); } catch (e) { quietErr(e); } if (typeof cloudMark === 'function') cloudMark(); };
/* gold: earned by playing, spent on skins. Prices only follow how cheap or dear the skin is in Stickseum (its gold price, rank reward, soul or season skin), on this game's own scale */
function skinPrice(id) {
  const it = COSMETICS[id]; if (!it) return 0;
  if (it.cat === 'pose' && it.free) return 0;      // 만세 stays free; the other victory poses are bought like kill effects
  if (it.cat === 'bcol' || it.cat === 'name' || it.cat === 'kfx' || it.cat === 'pose') {      // the same idea for colours and kill effects: Stickseum's free ones are the cheapest, its season rewards are dear
    const q = +it.price || 0;
    if (!q) return it.seasonOnly ? 2000 : 150;
    return q <= 400 ? 300 : q <= 900 ? 600 : q <= 1500 ? 1000 : q <= 2000 ? 1500 : q <= 3000 ? 2500 : q <= 4500 ? 3000 : 4000;
  }
  if (it.cat !== 'skin') return 0;
  if (it.tier) return it.lux >= 4 ? 4000 : 2000;
  if (it.premium) return 2500;
  if (/_soul$/.test(id)) return 3000;
  if (it.isNew) return 1500;
  const p = +it.price || 0;
  if (!p) return it.seasonOnly ? 2000 : 300;
  return p <= 400 ? 300 : p <= 900 ? 600 : p <= 1500 ? 1000 : p <= 2000 ? 1500 : 2500;
}
const skinOwned = id => COS.own.includes(id);
const cosLocked = id => skinPrice(id) > 0 && !skinOwned(id);      // has a price and is not bought yet
if (COS.pose && cosLocked(COS.pose)) COS.pose = null;      // (victory poses used to be free: one worn but not bought goes back to 만세)
const COS_SLOT = { bcol: 'col', name: 'name', kfx: 'kfx', pose: 'pose' };
/* coins / crystals of a reward fly one by one from the reward picture to the count at the top left, and the count goes up as each lands (user 2026-11-21).
   Until the reward is shown (a box still shut, a reward waiting its turn) its amount is held back from the count */
const FLY = { g: { held: 0, sel: '.goldN', cls: 'coin' }, cr: { held: 0, sel: '.crN', cls: 'ic-cr' } };
function flyPut(k, v) { for (const el of document.querySelectorAll(FLY[k].sel)) el.textContent = v.toLocaleString('en-US'); }
function flyUi(k, val) { flyPut(k, Math.max(0, val - FLY[k].held)); }
function flyHold(got) { for (const it of got.list || [got]) if (FLY[it.kind] && it.n > 0 && !it._fly) { it._fly = 1; FLY[it.kind].held += it.n; } goldUi(); }
function flyGo(it, src) {
  if (it._fly !== 1) return; it._fly = 2;
  const k = it.kind, F = FLY[k], n0 = it.n, total = () => (k === 'g' ? COS.gold : COS.cr | 0);
  const tgt = [...document.querySelectorAll(F.sel)].find(el => el.getClientRects().length && !el.closest('[hidden]'));
  if (!tgt || !src || reduceMotion || typeof tgt.animate !== 'function') { F.held -= n0; flyUi(k, total()); return; }
  const n = Math.min(typeof mobileMode === 'function' && mobileMode() ? 6 : 12, Math.max(1, Math.ceil(n0 / 10))), r = (tgt.previousElementSibling || tgt).getBoundingClientRect(), tx = r.left + r.width / 2, ty = r.top + r.height / 2, s = src.getBoundingClientRect(), ox = s.left + s.width / 2, oy = s.top + s.height / 2;
  let done = 0, left = n0;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = F.cls; c.style.cssText = 'position:fixed;z-index:100001;left:0;top:0;width:22px;height:22px;font-size:22px;pointer-events:none;will-change:transform;opacity:0';
    document.body.appendChild(c);
    const sx = ox - 11 + (Math.random() - .5) * 70, sy = oy - 11 + (Math.random() - .5) * 70;
    const a = c.animate([{ transform: `translate(${sx}px,${sy}px) scale(.4)`, opacity: 0 }, { transform: `translate(${sx}px,${sy - 26}px) scale(1.15)`, opacity: 1, offset: .22 }, { transform: `translate(${tx - 11}px,${ty - 11}px) scale(.7)`, opacity: 1 }], { duration: 520, delay: 250 + i * 70, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' });
    let once = false; a.onfinish = a.oncancel = () => { if (once) return; once = true; c.remove(); done++; const part = done >= n ? left : Math.round(n0 / n); left -= part; F.held -= part; flyUi(k, total()); tgt.parentElement.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 140 }); };
  }
}
function goldUi() { flyUi('g', COS.gold); flyUi('cr', COS.cr | 0); for (const el of document.querySelectorAll('.karmaN')) el.textContent = COS.karma.toLocaleString('en-US'); const sk = document.getElementById('streak'); if (sk) { sk.hidden = !((COS.ws | 0) >= 2); sk.querySelector('b').textContent = COS.ws | 0; }
  { const kb = document.querySelector('#karmaBar i'); { let lo = 0, hi = 0; for (const r of KARMA_ROAD) { if (COS.karma >= r[0]) lo = r[0]; else { hi = r[0]; break; } } const w = (hi ? Math.round((COS.karma - lo) / (hi - lo) * 100) : 100) + '%'; if (kb) kb.style.width = w; const hb = document.querySelector('.khBar i'), hn = document.getElementById('karmaNextN'); if (hb) hb.style.width = w; if (hn) hn.textContent = hi ? COS.karma.toLocaleString('en-US') + ' / ' + hi.toLocaleString('en-US') : ''; } }      // the banner's bar: the way to the next step of the road
  const kd = document.getElementById('karmaDot'); if (kd) kd.hidden = !karmaOpen(); questUi(); passUi(); try { tkUi(); } catch (e) {}      // (season.js, not loaded yet on the first call)
  const ai = document.getElementById('acctIcon'); if (ai) { const l = levelOf(); ai.textContent = l.lv; ai.style.setProperty('--p', Math.round(l.into / l.need * 100)); ai.title = '레벨 ' + l.lv + ' · ' + l.into + ' / ' + l.need; } }
/* ---------- progression: karma road, boxes, player level, character mastery ---------- */
/* karma road: [karma needed, kind, amount]. kinds: g gold · rx mastery points for a random character · cx mastery points for the picked character · box / ebox · skin (amount = dearest tier). Taken steps are kept in COS.kr */
const KARMA_ROAD = (() => {      // paced like a trophy road (user 2026-11-12): a reward every 10 to 20 karma at first (a match pays about 5), then every 50, 100, 250, 500 and 1,000; the big steps hold an epic box or a skin
  const at = [10, 20, 30, 40, 50, 60, 80, 100], big = { 500: ['ebox'], 1500: ['ebox'], 5000: ['skin', 2500], 10000: ['skin', 4000], 15000: ['ebox'], 20000: ['skin', 4000] }, out = [];
  for (const [to, gap] of [[500, 50], [1500, 100], [5000, 250], [10000, 500], [20000, 1000]]) for (let n = at[at.length - 1] + gap; n <= to; n += gap) at.push(n);
  const amt = (gap, t) => t[gap <= 20 ? 0 : gap <= 50 ? 1 : gap <= 100 ? 2 : gap <= 250 ? 3 : gap <= 500 ? 4 : 5];
  let i = 0, prev = 0;
  for (const n of at) {
    const gap = n - prev, kind = ['g', 'rx', 'g', 'box', 'cx'][i % 5]; prev = n;
    if (big[n]) { out.push([n, big[n][0], big[n][1], 1]); continue; }      // a big step does not use up a turn of the cycle
    i++;
    out.push(kind === 'box' ? [n, gap >= 500 ? 'ebox' : 'box', 0, 0] : [n, kind, kind === 'g' ? amt(gap, [50, 150, 300, 500, 800, 1200]) : amt(gap, [100, 200, 300, 500, 700, 1000])]);
  }
  return out;
})();
/* what a box can hold: [chance weight, kind, least, most] */
const BOX_LOOT = { box: [[50, 'g', 150, 400], [30, 'rx', 150, 300], [12, 'cx', 150, 250], [8, 'skin', 1000, 1000], [25, 'cr', 40, 80], [1.5, 'su', 0, 0]], ebox: null };      // 'su': one locked skill opens (about 1.2%, placeholder)
      // an epic box gives 3 prizes, one after another (user 2026-11-15); each prize is drawn exactly like a random box (user 2026-11-15)
BOX_LOOT.ebox = BOX_LOOT.box; const EBOX_N = 3;
/* character mastery: every step is MP_STEP points (about 16 matches at ~50 a match) */
const MP_STEP = 800, MASTERY = [];
for (const [nm, n, col] of [['브론즈', 3, '#c8803a'], ['실버', 3, '#c0c8d4'], ['골드', 3, '#ffd34d'], ['플래티넘', 3, '#6fe0d0'], ['다이아', 3, '#6fb8ff'], ['아메시스트', 3, '#b07cff'], ['마스터', 5, '#e8433a'], ['그랜드마스터', 5, '#c21a3a']]) for (let i = 0; i < n; i++) MASTERY.push({ name: nm + ' ' + ['I', 'II', 'III', 'IV', 'V'][i], col });
MASTERY.push({ name: '챔피언', col: '#fff3b0' });
const mpOf = h => Math.max(0, Math.floor(+(COS.mp || {})[h] || 0));
function masteryOf(h) { const mp = mpOf(h), i = Math.min(MASTERY.length - 1, Math.floor(mp / MP_STEP)), top = i === MASTERY.length - 1; return { i, name: MASTERY[i].name, col: MASTERY[i].col, into: top ? MP_STEP : mp - i * MP_STEP, need: MP_STEP, top, mp }; }
{ const s0 = setup; setup = function () {      // bots get sharper with the mastery of the character I play (user 2026-12-11; AI_LV / AI_LV2 / AI_LV3 in engine.js)
    const r = s0.apply(this, arguments);
    try { const me = fighters.find(f => f.isPlayer && f.human); const lv = me && !DED ? aiLvFor(masteryOf(me.h0.id).i) : AI_LV; for (const f of fighters) if (!f.human && f.ai) f.ai.lv = lv; } catch (e) { quietErr(e); }
    return r;
  }; }
/* mastery logo (user-approved mockup 2026-11-15): one shield per tier, roman numeral ribbon */
const MS_TIERS = [['브론즈',3,'#c8803a'],['실버',3,'#c0c8d4'],['골드',3,'#ffd34d'],['플래티넘',3,'#6fe0d0'],['다이아',3,'#6fb8ff'],['아메시스트',3,'#b07cff'],['마스터',5,'#e8433a'],['그랜드마스터',5,'#c21a3a'],['챔피언',1,'#fff3b0']];
function MS_TS(ri) { for (let t = 0; t < MS_TIERS.length; t++) { if (ri < MS_TIERS[t][1]) return [t, ri]; ri -= MS_TIERS[t][1]; } return [MS_TIERS.length - 1, 0]; }
function msShade(h,f){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const m=f<0?0:255,a=Math.abs(f);r+= (m-r)*a;g+=(m-g)*a;b+=(m-b)*a;return `rgb(${r|0},${g|0},${b|0})`}
function drawMasteryLogo(cv,ri){const [t,sub]=MS_TS(ri),n=MS_TIERS[t][1],col=MS_TIERS[t][2],ROM=['I','II','III','IV','V'],shade=msShade;cv.width=cv.height=128;const x=cv.getContext('2d');x.clearRect(0,0,128,128);
 const L=shade(col,.45),D=shade(col,-.45),DD=shade(col,-.65),W='#fffaf0',G='#ffd34d',GD='#c8902a';
 const rim=[shade(col,-.3),'#9aa3b5',GD,'#e8f6ff','#e8f6ff',G,G,G,G][t], rimD=shade(rim,-.35);
 const P=(f,fn)=>{x.fillStyle=f;x.beginPath();fn();x.fill()};
 const star=(cx,cy,R,r,k=5)=>{for(let i=0;i<k*2;i++){const a=-Math.PI/2+i*Math.PI/k,q=i%2?r:R;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath()};
 // silhouettes (all shields), scale k around (64,60)
 const SIL=[
  k=>{x.moveTo(64-38*k,60-38*k);x.lineTo(64+38*k,60-38*k);x.lineTo(64+38*k,60);x.quadraticCurveTo(64+38*k,60+40*k,64,60+46*k);x.quadraticCurveTo(64-38*k,60+40*k,64-38*k,60);x.closePath()},
  k=>{x.moveTo(64-40*k,60-38*k);x.quadraticCurveTo(64,60-28*k,64+40*k,60-38*k);x.quadraticCurveTo(64+44*k,60+20*k,64,60+48*k);x.quadraticCurveTo(64-44*k,60+20*k,64-40*k,60-38*k)},
  k=>{x.moveTo(64-40*k,60-34*k);x.quadraticCurveTo(64,60-54*k,64+40*k,60-34*k);x.quadraticCurveTo(64+42*k,60+20*k,64,60+48*k);x.quadraticCurveTo(64-42*k,60+20*k,64-40*k,60-34*k)},
  k=>{x.moveTo(64,60-48*k);x.quadraticCurveTo(64+40*k,60-40*k,64+38*k,60-10*k);x.lineTo(64,60+50*k);x.lineTo(64-38*k,60-10*k);x.quadraticCurveTo(64-40*k,60-40*k,64,60-48*k)},
  k=>{x.moveTo(64,60-48*k);x.lineTo(64+40*k,60-30*k);x.lineTo(64+40*k,60+14*k);x.lineTo(64,60+50*k);x.lineTo(64-40*k,60+14*k);x.lineTo(64-40*k,60-30*k);x.closePath()},
  k=>{x.moveTo(64,60-50*k);x.lineTo(64+20*k,60-36*k);x.lineTo(64+44*k,60-42*k);x.lineTo(64+38*k,60+6*k);x.lineTo(64,60+50*k);x.lineTo(64-38*k,60+6*k);x.lineTo(64-44*k,60-42*k);x.lineTo(64-20*k,60-36*k);x.closePath()},
  k=>{x.moveTo(64,60-36*k);x.quadraticCurveTo(64+20*k,60-56*k,64+44*k,60-40*k);x.quadraticCurveTo(64+34*k,60-30*k,64+40*k,60-6*k);x.quadraticCurveTo(64+38*k,60+30*k,64,60+50*k);x.quadraticCurveTo(64-38*k,60+30*k,64-40*k,60-6*k);x.quadraticCurveTo(64-34*k,60-30*k,64-44*k,60-40*k);x.quadraticCurveTo(64-20*k,60-56*k,64,60-36*k)},
  k=>{x.moveTo(64,60-50*k);x.quadraticCurveTo(64+12*k,60-36*k,64+42*k,60-40*k);x.quadraticCurveTo(64+46*k,60+18*k,64,60+50*k);x.quadraticCurveTo(64-46*k,60+18*k,64-42*k,60-40*k);x.quadraticCurveTo(64-12*k,60-36*k,64,60-50*k)},
  k=>{x.moveTo(64-42*k,60-40*k);x.quadraticCurveTo(64-20*k,60-30*k,64,60-48*k);x.quadraticCurveTo(64+20*k,60-30*k,64+42*k,60-40*k);x.quadraticCurveTo(64+48*k,60+16*k,64,60+50*k);x.quadraticCurveTo(64-48*k,60+16*k,64-42*k,60-40*k)}][t];
 const wing=(d,c,m)=>{for(let i=0;i<m;i++)P(i%2?shade(c,.15):c,()=>{const y=34+i*11;x.moveTo(64+d*30,y+12);x.quadraticCurveTo(64+d*(50+i*4),y-10,64+d*(64-i*4),y-16+i*4);x.quadraticCurveTo(64+d*(58-i*5),y+6,64+d*30,y+22)})};
 // back
 if(t===7){wing(-1,'#7a1c2c',3);wing(1,'#7a1c2c',3)}
 if(t===8){wing(-1,G,3);wing(1,G,3);x.globalAlpha=.25;P(G,()=>star(64,60,62,30,12));x.globalAlpha=1}
 if(t===6)for(const d of[-1,1])P('#ffb03a',()=>{x.moveTo(64+d*20,30);x.quadraticCurveTo(64+d*50,26,64+d*58,0);x.quadraticCurveTo(64+d*44,38,64+d*40,52)});
 if(t===4||t===5){x.globalAlpha=.3;P(L,()=>star(64,60,60,34,8));x.globalAlpha=1}
 // shield
 P(rimD,()=>SIL(1.02));P(rim,()=>SIL(.98));
 const g=x.createLinearGradient(0,14,0,110);g.addColorStop(0,t===7?'#4a1c26':L);g.addColorStop(1,t===7?'#8a1430':col);
 P(g,()=>SIL(.82));
 x.save();x.beginPath();SIL(.82);x.clip();x.globalAlpha=.22;P('#000',()=>x.rect(64,0,64,128));x.globalAlpha=.25;P('#fff',()=>{x.moveTo(20,0);x.lineTo(50,0);x.lineTo(14,60);x.lineTo(0,60)});x.restore();
 // studs
 if(t>=3){for(const [sx,sy] of [[64-30,30],[64+30,30]])P(t>=6?G:W,()=>x.arc(sx,sy,3.5,0,7))}
 // emblems
 const E=t===7?G:t>=3?W:shade(col,-.5);
 const sword=(r)=>{x.save();x.translate(64,62);x.rotate(r);P(E,()=>{x.moveTo(0,-30);x.lineTo(5,-22);x.lineTo(5,12);x.lineTo(-5,12);x.lineTo(-5,-22);x.closePath();x.rect(-13,12,26,5);x.rect(-3,17,6,10)});x.restore()};
 if(t===0)sword(0);
 if(t===1){sword(-.6);sword(.6)}
 if(t===2)P(E,()=>{x.moveTo(42,74);x.lineTo(40,46);x.lineTo(52,58);x.lineTo(64,40);x.lineTo(76,58);x.lineTo(88,46);x.lineTo(86,74);x.closePath()});
 if(t===3){P(E,()=>{x.moveTo(48,48);x.lineTo(80,48);x.lineTo(88,58);x.lineTo(64,86);x.lineTo(40,58);x.closePath()});P(L,()=>{x.moveTo(56,48);x.lineTo(64,58);x.lineTo(72,48)})}
 if(t===4){P(E,()=>{x.moveTo(64,34);x.lineTo(84,60);x.lineTo(64,88);x.lineTo(44,60);x.closePath()});P(L,()=>{x.moveTo(64,34);x.lineTo(64,88);x.lineTo(44,60)});P(W,()=>star(88,40,8,2,4))}
 if(t===5){P(E,()=>{x.moveTo(56,86);x.lineTo(56,50);x.lineTo(64,34);x.lineTo(72,50);x.lineTo(72,86);x.closePath()});P(L,()=>{x.moveTo(44,86);x.lineTo(42,58);x.lineTo(52,64);x.lineTo(54,86);x.moveTo(84,86);x.lineTo(86,58);x.lineTo(76,64);x.lineTo(74,86)})}
 if(t===6){P(G,()=>{x.moveTo(64,30);x.quadraticCurveTo(88,56,80,76);x.quadraticCurveTo(72,90,64,90);x.quadraticCurveTo(48,90,46,74);x.quadraticCurveTo(44,60,56,50);x.quadraticCurveTo(56,62,62,64);x.quadraticCurveTo(58,46,64,30)});P(W,()=>{x.moveTo(64,58);x.quadraticCurveTo(74,70,70,80);x.quadraticCurveTo(64,88,58,80);x.quadraticCurveTo(56,70,64,58)})}
 if(t===7){sword(-.6);sword(.6);P(G,()=>star(64,58,13,6))}
 if(t===8){P(W,()=>{x.moveTo(44,38);x.lineTo(84,38);x.quadraticCurveTo(84,66,64,70);x.quadraticCurveTo(44,66,44,38)});P(W,()=>{x.rect(60,68,8,10);x.rect(48,78,32,7)});P(G,()=>star(64,52,9,4))}
 if(t>=6)P(G,()=>{x.moveTo(46,22);x.lineTo(44,4);x.lineTo(55,13);x.lineTo(64,-2+6);x.lineTo(73,13);x.lineTo(84,4);x.lineTo(82,22);x.closePath()});
 // ribbon with roman numeral
 if(n>1){const rc=t===7?'#2a1418':DD;P(rc,()=>{x.moveTo(26,102);x.lineTo(102,102);x.lineTo(110,108);x.lineTo(102,124);x.lineTo(26,124);x.lineTo(18,108);x.closePath()});
  x.fillStyle=t===7?G:W;x.font='900 17px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ROM[sub],64,114)}}
function addMp(h, n) { if (!HEROES[h]) return; COS.mp[h] = mpOf(h) + Math.max(0, Math.round(n)); }
/* player level: level L needs 150 + 50 (L - 1) xp to pass */
function levelOf() { let xp = Math.max(0, Math.floor(+COS.xp || 0)), lv = 1; while (xp >= 150 + 50 * (lv - 1) && lv < 999) { xp -= 150 + 50 * (lv - 1); lv++; } return { lv, into: xp, need: 150 + 50 * (lv - 1) }; }
/* what a match pays, by mode: kk karma per kill, kw karma for the win, mm mastery multiplier */
const MODE_PAY = { team: { kk: 1, kw: 3, mm: 1 }, flag: { kk: 1, kw: 4, mm: 1.2 }, duel: { kk: 1, kw: 2, mm: .7 }, solo: { kk: 2, kw: 6, mm: 1 }, hot4: { kk: 1, kw: 4, mm: 1.1 }, ball: { kk: 1, kw: 3, mm: 1 }, duo: { kk: 1, kw: 5, mm: 1.1 }, star: { kk: 1, kw: 5, mm: 1 }, ko3: { kk: 1, kw: 4, mm: 1.1 } };
/* karma by mode (user 2026-11-14: "모드마다 얻는 카르마 다르게"). Edit numbers here only.
   team modes: [win, draw, loss]; place modes: [1st, 2nd, 3rd, ...]; plus kill karma per kill up to killMax */
const KARMA_TABLE = {
  team: { res: [5, 2, 1], kill: 1, killMax: 3 },             // 팀 아웃 3v3, 2:30
  duel: { res: [4, 1, 1], kill: 1, killMax: 2 },             // 듀얼 배틀 1v1, short
  flag: { res: [8, 4, 2], kill: 1, killMax: 3 },             // 캡쳐 플래그 5v5, 4:00
  ball: { res: [5, 2, 1], kill: 1, killMax: 3 },             // 볼 배틀 3v3, 2:30
  hot4: { place: [7, 4, 2, 1], kill: 1, killMax: 3 },        // 배틀 존, 4 teams
  duo:  { place: [8, 5, 2, 1], kill: 1, killMax: 3 },        // 투 레프트, 4 pairs
  solo: { place: [9, 7, 5, 3, 2, 1, 0, 0], kill: 1, killMax: 3 },  // 원 레프트, 8 players
  star: { place: [9, 7, 5, 3, 2, 1, 0, 0], kill: 1, killMax: 3 },  // 리워드 헌터, 8 players
  ko3:  { res: [6, 2, 1], kill: 1, killMax: 3 }               // 라스트 팀 4v4v4
};
function modeKarma(o) { const t = KARMA_TABLE[o.mode === 'rank' ? 'duel' : o.mode] || KARMA_TABLE.team, k = Math.min(t.killMax, Math.max(0, o.kills | 0)) * t.kill;
  if (t.place) return k + (t.place[(o.place | 0) - 1] || 0);
  return k + t.res[o.win ? 0 : o.draw ? 1 : 2]; }
/* match pay numbers in one place (the developer tool's 기타 수치 tab can change them in 시험 모드). res = [loss, draw, win] */
const PAY_CFG = { cap: 10, gold: { res: [30, 40, 60], kill: 5, duel: .6 }, mp: { base: 10, res: [0, 25, 50], kill: 5, ast: 5 }, xp: { res: [40, 55, 70], kill: 4 } };
function matchPay(o) {      // o: { mode, win, draw, kills, assists, place }
  if (o.mode === 'flag5') o = Object.assign({}, o, { mode: 'flag' });      // capture the flag pays the same whatever the team size
  const pm = MODE_PAY[o.mode] || MODE_PAY.team, solo = o.mode === 'solo' || o.mode === 'star', k = Math.max(0, o.kills | 0), as = Math.max(0, o.assists | 0), good = o.win ? 2 : o.draw || (solo && o.place <= 3) || (o.mode === 'hot4' && o.place === 2) || (o.mode === 'duo' && o.place === 2) ? 1 : 0;      // 4팀 핫존: 2nd of 4 pays like a draw
  const P = PAY_CFG, cap = P.cap;
  return { gold: Math.round((P.gold.res[good] + P.gold.kill * Math.min(cap, k)) * (isDuelMode(o.mode) ? P.gold.duel : 1)), karma: modeKarma(o),
    mp: Math.round((P.mp.base + P.mp.res[good] + P.mp.kill * Math.min(cap, k) + P.mp.ast * Math.min(cap, as)) * pm.mm),      // user 2026-11-26: base 10 + result + 5/kill (was 10) + 5/assist, x mode
    xp: P.xp.res[good] + P.xp.kill * Math.min(cap, k) };
}
/* streaks: every win in a row after the first adds 1 karma to the next win (up to +5); after three losses in a row the next match pays half as much gold again.
   A draw, or a kept place (원 레프트 2-3등, 투 레프트 / 4팀 핫존 2등), leaves the streaks as they are. COS.ws wins in a row, COS.ls losses in a row.
   st says what happened to the win streak: 'up', 'keep' (kept and above 0), 'lost' (a streak of 2+ ended) or '' */
function streakStep(win, draw, keep) {
  COS.ws = Math.max(0, COS.ws | 0); COS.ls = Math.max(0, COS.ls | 0); const comfort = COS.ls >= 3; let karma = 0;
  const was = COS.ws; let st = '';
  if (win) { COS.ws++; COS.ls = 0; karma = Math.min(5, COS.ws - 1); st = 'up'; }
  else if (!draw && !keep) { COS.ws = 0; COS.ls++; st = was >= 2 ? 'lost' : ''; }
  else st = was > 0 ? 'keep' : '';
  if (comfort) COS.ls = 0;
  return { karma, gm: comfort ? 1.5 : 1, st, ws: COS.ws };
}
/* gives one reward and says what it was: { kind, n, hero, skin } */
function giveReward(kind, n) {
  if (kind === 'ebox' && n !== -1) {      // three draws; at most one skin per box (a second skin roll draws again without skins)
    const list = []; for (let i = 0; i < EBOX_N; i++) { let g; if (list.some(x => x.skin)) { const keep = BOX_LOOT.ebox; BOX_LOOT.ebox = keep.filter(l => l[1] !== 'skin'); try { g = giveReward('ebox', -1); } finally { BOX_LOOT.ebox = keep; } } else g = giveReward('ebox', -1); list.push(g); }      // (no second skin: before, the second one was already given and then hidden by the re-draw)
    const got = list[0]; got.list = list; return got; }
  if (kind === 'box' || kind === 'ebox') { const L = BOX_LOOT[kind].filter(l => l[1] !== 'su' || skShut().length); let r = Math.random() * L.reduce((a, l) => a + l[0], 0), l = L[0]; for (const x of L) { if ((r -= x[0]) < 0) { l = x; break; } } const tr = Math.random(), tier = l[1] === 'skin' || l[1] === 'su' ? 2 : tr < .05 ? 2 : tr < .25 ? 1 : 0;      // a box opens as common, rare or legendary: rare doubles what is inside, legendary gives four times (a skin is always legendary)
    const got = giveReward(l[1], l[1] === 'skin' || l[1] === 'su' ? l[2] : Math.round((l[2] + Math.random() * (l[3] - l[2])) * [1, 2, 4][tier] / 10) * 10); got.box = kind; got.tier = tier; return got; }
  if (kind === 'skin') {      // a skin not owned yet, from the dearest tier allowed; nothing left to give: its worth in gold
    const pool = COS_IDS('skin').filter(id => HEROES[COSMETICS[id].char] && !skinOwned(id) && !passLimited(id) && skinPrice(id) <= n), top = Math.max(0, ...pool.map(skinPrice)), best = pool.filter(id => skinPrice(id) === top);
    if (best.length) { const id = pick(best); COS.own.push(id); return { kind, skin: id, hero: COSMETICS[id].char }; }
    kind = 'g';
  }
  if (kind === 'su') { const p = pick(skShut()); if (p) { COS.su.push(p[0] + ':' + p[1]); return { kind, hero: p[0], sk: p[1] }; } kind = 'cr'; n = SK_PRICE; }      // nothing locked left: its worth in crystals
  if (kind === 'g') { COS.gold += n; return { kind, n }; }
  if (kind === 'cr') { COS.cr = (COS.cr | 0) + n; return { kind, n }; }
  if (kind === 'tl') { COS.tl = (COS.tl | 0) + n; return { kind, n }; }
  if (kind === 'sp') { COS.sp = (COS.sp | 0) + n; return { kind, n }; }
  if (kind === 'px') { COS.xp += n; return { kind, n }; }
  if (kind === 'k') { COS.karma += n; return { kind, n }; }
  const own = Object.keys(HEROES).filter(id => { try { return typeof heroLocked !== 'function' || !heroLocked(id); } catch (e) { return true; } }), hero = kind === 'cx' && HEROES[chosen] ? chosen : pick(own.length ? own : Object.keys(HEROES)); addMp(hero, n); return { kind, n, hero };      /* random character XP goes only to characters the player has (user 2026-12-12: event draw gave 흑기사) */
}
const karmaOpen = () => KARMA_ROAD.some(r => COS.karma >= r[0] && !COS.kr.includes(r[0]));
function karmaTake(r) {
  if (COS.karma < r[0] || COS.kr.includes(r[0])) return null;
  COS.kr.push(r[0]); const got = crExtra(giveReward(r[1], r[2]), r[4]);
  try { sfx(880, .18, 'triangle', .06); } catch (e) { quietErr(e); }
  saveCos(); goldUi(); return got;
}
const RW_ICON = { g: null, rx: 'ic-xpR', cx: 'ic-xpC', px: 'ic-xpP', box: 'ic-box', ebox: 'ic-ebox', skin: 'ic-skin', cr: 'ic-cr', su: 'ic-su', tl: 'ic-leg', sp: 'ic-star' };
/* crystals: a road or pass step can carry some on top of its own reward (r[4]); they show after it */
const WIN_CR = 3;      // crystals per win
function crExtra(got, n) { if (!got || !(n > 0)) return got; const c = giveReward('cr', n); got.list = (got.list || [got]).concat([c]); return got; }
function crBadge(box, n) { if (!(n > 0)) return; const s = document.createElement('span'); s.className = 'kCr'; s.innerHTML = '<i class="ic-cr"></i>'; s.append('+' + n); box.append(s); }
/* skills: the first two of a character are open; the rest are unlocked with crystals or from a box */
const SK_PRICE = 300;
const skOpen = (id, n) => { const h = HEROES[id]; if (!h) return true; const i = h.skills.findIndex(s => s.n === n); return i < 2 || COS.su.includes(id + ':' + n); };
const skShut = () => { const o = []; for (const id of Object.keys(HEROES)) for (const s of HEROES[id].skills) if (!skOpen(id, s.n)) o.push([id, s.n]); return o; };
function skUnlock(id, n) { if (skOpen(id, n) || (COS.cr | 0) < SK_PRICE) return false; COS.cr -= SK_PRICE; COS.su.push(id + ':' + n); try { sfx(1320, .16, 'triangle', .07); } catch (e) { quietErr(e); } saveCos(); goldUi(); return true; }
function rewardIcon(kind) { const i = document.createElement('i'); if (kind === 'sx') { i.className = 'sxI'; i.innerHTML = '<svg aria-hidden="true"><use href="#mi-pass"/></svg>'; return i; } if (kind === 'k') { i.innerHTML = '<svg aria-hidden="true"><use href="#mi-karma"/></svg>'; return i; } if (kind === 'skin') { const c = document.createElement('canvas'); c.width = c.height = 96; c.className = 'rwI'; try { const id = COS_IDS('skin').find(x => HEROES[COSMETICS[x].char] && skinPrice(x) > 0); drawItemPreview(c, id, 0); } catch (e) { quietErr(e); } return c; }      // a skin reward shows a real worn skin, as in the shop
  i.className = kind === 'g' ? 'coin' : 'rwI ' + RW_ICON[kind]; return i; }
function renderKarma(got) {
  const tr = document.getElementById('karmaTrack'); tr.textContent = '';
  const fill = document.createElement('div'); fill.id = 'karmaFill'; tr.append(fill);
  let lastX = 0, prevN = 0, fillW = 0, focus = null, open = false;
  const LBL = { g: '골드', rx: '랜덤 캐릭터 XP', cx: '선택 캐릭터 XP', box: '랜덤상자', ebox: '에픽상자', skin: '스킨' };
  for (const r of KARMA_ROAD) {
    const b = document.createElement('button'), box = document.createElement('span'), pin = document.createElement('span'), num = document.createElement('span');
    const done = COS.kr.includes(r[0]), reach = !done && COS.karma >= r[0];
    b.type = 'button'; b.className = 'kStep ' + (done ? 'done' : reach ? 'reach' : 'lock') + ' k-' + r[1] + (r[3] ? ' big' : ''); b.dataset.k = r[0]; box.className = 'kBox'; pin.className = 'kPin'; num.className = 'kNum'; num.textContent = r[0].toLocaleString('en-US');
    box.append(rewardIcon(r[1]), r[1] === 'g' || r[1] === 'rx' || r[1] === 'cx' ? r[2].toLocaleString('en-US') : r[1] === 'hero' ? HEROES[r[2]].name : LBL[r[1]]); crBadge(box, r[4]);
    b.setAttribute('aria-label', r[0] + ' 카르마: ' + (r[1] === 'hero' ? HEROES[r[2]].name : LBL[r[1]] + (r[2] && r[1] !== 'skin' ? ' ' + r[2] : ''))); b.title = r[1] === 'hero' ? HEROES[r[2]].name : LBL[r[1]];
    b.disabled = !reach; b.append(box, pin, num);
    if (reach) b.addEventListener('click', () => renderKarma(karmaTake(r) || null));
    tr.append(b);
    if (!focus && !done) focus = b;
  }
  /* the bar: full up to the last step reached, then part of the way to the next one */
  [...tr.querySelectorAll('.kStep')].forEach((el, i) => { const n = KARMA_ROAD[i][0], cx = el.offsetLeft + el.offsetWidth / 2; if (COS.karma >= n) { fillW = lastX = cx; prevN = n; } else if (!open) { open = true; fillW = lastX + (cx - lastX) * Math.max(0, COS.karma - prevN) / (n - prevN); } });
  fill.style.width = Math.round(fillW) + 'px';
  const road = document.getElementById('karmaRoad'); if (got === undefined && focus) road.scrollLeft = Math.max(0, focus.offsetLeft - road.clientWidth / 2 + 46);
  kDress(tr);
  { let lo = 0, hi = 0; for (const r of KARMA_ROAD) { if (COS.karma >= r[0]) lo = r[0]; else { hi = r[0]; break; } } const hd = document.getElementById('karmaHead'); kRing(hd, hi ? (COS.karma - lo) / (hi - lo) : 1, ''); const ic = hd && hd.querySelector('.kmI'), rg = hd && hd.querySelector('.kRing'); if (ic && rg && ic.parentNode !== rg) rg.prepend(ic); }
  showGot(document.getElementById('karmaGot'), got);
}
/* dresses the steps of the karma road and the season pass like a Brawl pass: a shine and a 받기 tag on the steps ready to take, a padlock on the locked ones */
function kDress(tr) {
  for (const el of tr.querySelectorAll('.kStep')) {
    const box = el.querySelector('.kBox'); if (!box) continue;
    for (const n of [...box.childNodes]) if (n.nodeType === 3) { const t = n.textContent.trim(); if (!t) n.remove(); else { const b = document.createElement('b'); b.className = 'kAmt' + (t === el.title ? ' kName' : ''); b.textContent = t; n.replaceWith(b); } }
    if (!box.querySelector('.kAmt') && el.title) { const b = document.createElement('b'); b.className = 'kAmt kName'; b.textContent = el.title.split(' · ').pop(); box.append(b); }
    { const hd = document.createElement('span'); hd.className = 'kHd'; hd.textContent = el.title || ''; box.prepend(hd); const rays = document.createElement('i'); rays.className = 'kRays'; box.prepend(rays); }
    if (el.classList.contains('reach')) { const sh = document.createElement('i'); sh.className = 'kShine'; box.append(sh); const g = document.createElement('b'); g.className = 'kGet'; g.textContent = '받기'; box.append(g); }
    else if (el.classList.contains('lock')) { const l = document.createElement('i'); l.className = 'kLock'; l.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.2" fill="#2a2d36" stroke="#0b0d12" stroke-width="1.6"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" fill="none" stroke="#9aa0ad" stroke-width="2.2"/><circle cx="12" cy="15.2" r="1.6" fill="#9aa0ad"/></svg>'; box.append(l); }
  }
}
/* the round level gauge of the karma road and season pass headers: a ring filled to frac with a number (or the icon) in the middle */
function kRing(head, frac, txt) {
  if (!head) return; let r = head.querySelector('.kRing');
  if (!r) { r = document.createElement('div'); r.className = 'kRing'; r.innerHTML = '<b></b>'; const ic = head.querySelector('.kmI'); head.insertBefore(r, ic ? ic.nextSibling : head.firstChild); }
  r.style.setProperty('--f', Math.max(0, Math.min(1, frac)).toFixed(3)); r.querySelector('b').textContent = txt || '';
}
/* the line that says what a reward turned out to be */
function showGot(g, got) { g.hidden = true; if (got) rewardFx(got); }
/* the burst over the whole screen when a reward is taken (head.html #rwFx): a box shakes and opens first, then the prize pops in with rays, sparks, a little tune and its number counting up. A tap puts it away */
let rwTimer = 0, rwRaf = 0; const rwQ = [];
function rewardFx(got, step) {
  const fx = document.getElementById('rwFx'); if (!fx) return;
  if (step == null) flyHold(got);
  if (step == null && !fx.hidden && !fx.classList.contains('out')) { rwQ.push(got); return; }      // one at a time: a reward that comes while another shows waits its turn
  const L = got.list || [got], k = step | 0; if (k) got = L[k];
  const ic = fx.querySelector('.rwIc'), cvs = fx.querySelector('canvas'), txt = fx.querySelector('.rwTxt'), spk = fx.querySelector('.rwSpk');
  const setIcon = kind => { cvs.hidden = true; ic.hidden = false; ic.textContent = ''; ic.className = 'rwIc ' + (kind === 'k' ? '' : kind === 'g' ? 'coin' : 'rwI ' + RW_ICON[kind]); if (kind === 'k') ic.innerHTML = '<svg aria-hidden="true"><use href="#mi-karma"/></svg>'; };
  const note = (f, at) => setTimeout(() => { try { sfx(f, .16, 'triangle', .07); } catch (e) { quietErr(e); } }, at);
  const close = () => { clearTimeout(rwTimer); cancelAnimationFrame(rwRaf); fx.classList.add('out'); rwTimer = setTimeout(() => { fx.hidden = true; fx.classList.remove('out', 'open', 'shake', 'shut'); if (k + 1 < L.length) rewardFx(L[0], k + 1); else if (rwQ.length) rewardFx(rwQ.shift()); }, 220); for (const el of document.querySelectorAll('.goldPill, #karma, #acctIcon')) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); } };
  const open = () => {
    fx.classList.remove('shake'); void fx.offsetWidth; fx.classList.add('open');
    if (got.kind === 'su') { setIcon('su'); const s = HEROES[got.hero].skills.find(x => x.n === got.sk); txt.textContent = HEROES[got.hero].name + ' · ' + (s ? nameOf(s) : '') + ' 해금'; }
    else if (got.kind === 'hero') { ic.hidden = true; cvs.hidden = false; try { const g = cvs.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height); g.translate(cvs.width / 2 - 8, cvs.height * .9); g.scale(cvs.width / 80, cvs.width / 80); drawStick(g, got.hero, '#ffd34d', .3, 0, 0, 0, null); } catch (e) { quietErr(e); } txt.textContent = '새 캐릭터 ' + HEROES[got.hero].name + ' 획득!'; }      // (셰프 from the season draw: season.js)
    else if (got.kind === 'title') { cvs.hidden = true; ic.hidden = false; ic.className = 'rwIc rwTitle'; ic.textContent = got.name; txt.textContent = '칭호 획득'; }      // mastery titles (mastery.js)
    else if (got.skin) { ic.hidden = true; cvs.hidden = false; try { drawItemPreview(cvs, got.skin, performance.now()); } catch (e) { quietErr(e); } txt.textContent = HEROES[got.hero].name + ' · ' + COSMETICS[got.skin].name; }
    else {
      setIcon(got.kind); flyGo(got, ic); const pre = (got.hero ? HEROES[got.hero].name + ' ' : '') + '+', n = got.n | 0, t0 = performance.now();
      const tick = now => { const k = Math.min(1, (now - t0) / 650), e = 1 - Math.pow(1 - k, 3); txt.textContent = pre + Math.round(n * e).toLocaleString('en-US'); if (k < 1) rwRaf = requestAnimationFrame(tick); };
      txt.textContent = pre + '0'; rwRaf = requestAnimationFrame(tick);
    }
    spk.textContent = ''; const cols = tier === 2 ? ['#ffe07a', '#fff', '#ffb020', '#ff7ad9', '#7fe0ff'] : tier === 1 ? ['#d9a8ff', '#a45cff', '#fff', '#7fb4ff'] : got.kind === 'k' ? ['#e3c4ff', '#a45cff', '#fff'] : ['#ffe07a', '#fff3b0', '#ff9a3d', '#7fe0a0'], np = [22, 34, 56][tier];
    for (let i = 0; i < np; i++) { const p = document.createElement('i'), a = Math.PI * 2 * i / np + Math.random() * .3, r = (110 + Math.random() * 120) * (1 + tier * .25); p.style.setProperty('--x', Math.round(Math.cos(a) * r) + 'px'); p.style.setProperty('--y', Math.round(Math.sin(a) * r) + 'px'); p.style.setProperty('--c', cols[i % cols.length]); p.style.setProperty('--d', (Math.random() * .12).toFixed(2) + 's'); spk.append(p); }
    note(660, 0); note(880, 90); note(1320, 180); if (got.skin || got.box === 'ebox' || tier) note(1760, 300); if (tier === 2) { note(2090, 420); note(2640, 560); }
    if (L.length < 2) rwTimer = setTimeout(close, got.skin || tier === 2 ? 2800 : 1900);      // epic box rewards wait for a tap
  };
  clearTimeout(rwTimer); cancelAnimationFrame(rwRaf); fx.hidden = false; fx.classList.remove('out', 'open', 'shake', 'shut', 't1', 't2'); txt.textContent = ''; spk.textContent = '';
  const tier = got.box ? got.tier | 0 : 0, tg = fx.querySelector('.rwTier'); if (tier) fx.classList.add('t' + tier); if (tg) tg.textContent = (got.box ? ['', '희귀', '전설'][tier] : '') + (L.length > 1 ? (tier ? ' · ' : '') + (k + 1) + '/' + L.length : '');
  fx.onclick = () => { if (fx.classList.contains('shut')) { clearTimeout(rwTimer); fx.classList.remove('shut'); open(); } else close(); };      // a box stays shut until it is tapped (user 2026-11-16)
  if (got.box && got.box !== 'ebox') { setIcon(got.box); void fx.offsetWidth; fx.classList.add('shake', 'shut'); const sh = k ? [480, 700, 1100][tier] : [720, 1000, 1500][tier]; fx.style.setProperty('--sh', sh + 'ms'); for (let i = 0; i < sh / 130 - 1; i++) note(300 + i * (40 + tier * 15), 150 + i * 120); }
  else if (got.box === 'ebox' && !k) { setIcon('ebox'); fx.classList.add('shut'); }      // epic box: shut once, then the three rewards follow tap by tap
  else open();
}
/* ---------- daily quests: three a day (one easy, one middling, one hard), picked by the date on this device. COS.dq = { d: day, p: progress x3, c: taken x3 } ---------- */
const dqDay = () => { const d = new Date(); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };      // the GMT date: daily things change at 0:00 GMT (user 2026-11-15)
const dayModes = day => (typeof MODES !== 'undefined' ? MODES : []).filter(m => m.ready !== false);      // all modes: the open list changes every 3 hours (engine.js MODE_SLOT) and a closed mode is back within 3 hours, so a daily quest of any mode can be done that day
function dqList(day) {
  let sd = (day * 2654435761) >>> 0; const rnd = () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pk = a => a[Math.floor(rnd() * a.length)];
  const modes = dayModes(day), m1 = pk(modes), m2 = pk(modes), h1 = pk(ROSTER), h2 = pk(ROSTER), solo = modes.find(m => m.id === 'solo');
  const hn = h => HEROES[h] ? HEROES[h].name : h;
  const easy = [{ t: 'play', n: 3, txt: '3판 하기' }, { t: 'kill', n: 8, txt: '8킬' }, m1 && { t: 'play', n: 2, mode: m1.id, txt: m1.name + ' 2판' }].filter(Boolean);
  const mid = [{ t: 'win', n: 2, txt: '2승' }, h1 && { t: 'kill', n: 5, hero: h1, txt: hn(h1) + ' 5킬' }, { t: 'dmg', n: 10000, txt: '피해 10,000' }].filter(Boolean);
  const hard = [{ t: 'kill', n: 20, txt: '20킬' }, h2 && { t: 'win', n: 2, hero: h2, txt: hn(h2) + ' 2승' }, m2 && { t: 'win', n: 2, mode: m2.id, txt: m2.name + ' 2승' }, solo && { t: 'top3', n: 2, mode: 'solo', txt: solo.name + ' 3등 안 2번' }].filter(Boolean);
  const a = pk(easy), b = pk(mid.filter(q => q.t !== a.t || q.hero)), c = pk(hard.filter(q => (q.t !== a.t && q.t !== b.t) || q.hero || q.mode));
  a.rw = ['g', 150]; b.rw = ['cx', 120]; c.rw = ['box'];
  return [a, b, c];
}
function dqState() { const d = dqDay(), q = COS.dq; if (!q || q.d !== d || !Array.isArray(q.p) || !Array.isArray(q.c)) COS.dq = { d, p: [0, 0, 0], c: [0, 0, 0] }; return COS.dq; }
/* a finished match: { mode, win, kills, place, hero, dealt } */
function dqMatch(m) {
  const st = dqState();
  dqList(st.d).forEach((q, i) => {
    if ((q.mode && q.mode !== m.mode) || (q.hero && q.hero !== m.hero)) return;
    const add = q.t === 'play' ? 1 : q.t === 'win' ? (m.win ? 1 : 0) : q.t === 'kill' ? m.kills | 0 : q.t === 'dmg' ? Math.round(m.dealt || 0) : q.t === 'top3' ? (m.place >= 1 && m.place <= 3 ? 1 : 0) : 0;
    st.p[i] = Math.min(q.n, (+st.p[i] || 0) + Math.max(0, add));
  });
  { const ws = wqState(); wqList(ws.d).forEach((q, i) => { ws.p[i] = Math.min(q.n, (+ws.p[i] || 0) + qAdd(q, m)); }); }
  for (const [ss, ls] of [[sqState(), sqList], [swState(), swList]]) ls(ss.d).forEach((q, i) => { ss.p[i] = Math.min(q.n, (+ss.p[i] || 0) + qAdd(q, m)); });
  passMatch(m); saveCos(); questUi();
}
function dqTake(i) {
  const st = dqState(), q = dqList(st.d)[i]; if (!q || st.c[i] || !(st.p[i] >= q.n)) return null;
  st.c[i] = 1; const got = giveReward(q.rw[0], q.rw[1]);
  try { sfx(880, .18, 'triangle', .06); } catch (e) { quietErr(e); }
  saveCos(); goldUi(); return got;
}
/* what a finished match adds to a quest */
function qAdd(q, m) {
  if ((q.mode && q.mode !== m.mode) || (q.hero && q.hero !== m.hero)) return 0;
  return Math.max(0, q.t === 'play' ? 1 : q.t === 'win' ? (m.win ? 1 : 0) : q.t === 'kill' ? m.kills | 0 : q.t === 'dmg' ? Math.round(m.dealt || 0) : q.t === 'top3' ? (m.place >= 1 && m.place <= 3 ? 1 : 0) : 0);
}
const dayRnd = n => { let sd = (n * 2654435761) >>> 0; return () => { sd = (sd + 0x6D2B79F5) >>> 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/* ---------- weekly quests: three bigger ones, new every Monday. COS.wq has the shape of COS.dq (d is the Monday) ---------- */
const wqWeek = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function wqList(week) {
  const rnd = dayRnd(week + 7), pk = a => a[Math.floor(rnd() * a.length)];
  const modes = (typeof MODES !== 'undefined' ? MODES : []).filter(m => m.ready !== false), m = pk(modes), h = pk(ROSTER), solo = modes.find(x => x.id === 'solo'), hn = HEROES[h] ? HEROES[h].name : h;
  const a = pk([{ t: 'play', n: 20, txt: '20판 하기' }, { t: 'kill', n: 60, txt: '60킬' }]);
  const b = pk([{ t: 'win', n: 10, txt: '10승' }, m && { t: 'play', n: 8, mode: m.id, txt: m.name + ' 8판' }, m && { t: 'win', n: 4, mode: m.id, txt: m.name + ' 4승' }].filter(Boolean));
  const c = pk([h && { t: 'win', n: 5, hero: h, txt: hn + ' 5승' }, h && { t: 'kill', n: 30, hero: h, txt: hn + ' 30킬' }, solo && { t: 'top3', n: 6, mode: 'solo', txt: solo.name + ' 3등 안 6번' }].filter(Boolean));
  a.rw = ['g', 500]; b.rw = ['box']; c.rw = ['ebox'];
  return [a, b, c];
}
function wqState() { const d = wqWeek(), q = COS.wq; if (!q || q.d !== d || !Array.isArray(q.p) || !Array.isArray(q.c)) COS.wq = { d, p: [0, 0, 0], c: [0, 0, 0] }; return COS.wq; }
function wqTake(i) {
  const st = wqState(), q = wqList(st.d)[i]; if (!q || st.c[i] || !(st.p[i] >= q.n)) return null;
  st.c[i] = 1; const got = giveReward(q.rw[0], q.rw[1]); saveCos(); goldUi(); return got;
}
const wqOpen = () => { const st = wqState(); return wqList(st.d).some((q, i) => st.p[i] >= q.n && !st.c[i]); };
/* ---------- attendance: one reward a day, seven in a row then round again. A missed day loses nothing. COS.att = { d: the day last taken, n: how many taken } ---------- */
const ATT = [['g', 100], ['rx', 100], ['cr', 30], ['rx', 150], ['g', 200], ['cr', 50], ['box']];      // crystals on 2 of the 7 days (user 2026-11-21)
const attSt = () => { if (!COS.att || typeof COS.att !== 'object') COS.att = { d: 0, n: 0 }; COS.att.n = Math.max(0, COS.att.n | 0); return COS.att; };
const attOpen = () => attSt().d !== dqDay();
function attTake() { const a = attSt(); if (!attOpen()) return null; const r = ATT[a.n % 7]; a.d = dqDay(); a.n++; const got = giveReward(r[0], r[1]); saveCos(); goldUi(); return got; }
/* ---------- today's shop: three skins a day at a lower price ---------- */
const DEAL_OFF = .3;
let dealMemo = null;
function dealIds() {
  const d = dqDay(); if (dealMemo && dealMemo.d === d) return dealMemo.ids;
  const rnd = dayRnd(d + 3), pool = COS_IDS('skin').filter(id => HEROES[COSMETICS[id].char] && skinPrice(id) > 0 && !passLimited(id)).sort(), ids = [];
  while (ids.length < 3 && pool.length) ids.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
  dealMemo = { d, ids }; return ids;
}
const cosPrice = id => { const p = skinPrice(id); return p > 0 && dealIds().includes(id) ? Math.round(p * (1 - DEAL_OFF) / 10) * 10 : p; };
/* ---------- titles: an achievement reached gives a title to wear under the name. COS.title = the achievement's id ---------- */
const TITLES = { modes: '탐험가', k100: '사냥꾼', w10: '승부사', mk7: '연쇄 처치', nd1: '무결점', solo1: '최후의 1인', duel5: '결투가', flag5: '깃발 도둑', silver: '실버', lv10: '베테랑',
  k1000: '학살자', w100: '백전노장', mk10: '폭풍', solo10: '원 레프트 고수', allhero: '만능', dia: '다이아', karma1k: '카르마 부자', k10000: '전설의 학살자', w1000: '불패 신화', mk15: '재앙', soloall: '원 레프트 지배자', champ: '챔피언' };
const titleOk = id => !!(id && (String(id).startsWith('mt:') ? Array.isArray(COS.mt) && COS.mt.includes(id) : TITLES[id] && COS.ach && COS.ach[id]));      // (mt: = mastery titles, mastery.js)
const myTitle = () => titleOk(COS.title) ? (String(COS.title).startsWith('mt:') ? mtName(COS.title) : TITLES[COS.title]) : '';
/* ---------- the profile card: level, lifetime numbers, the character played most, titles to pick ---------- */
function favHero() { const st = achSt(); let best = null, bv = 0; for (const h of Object.keys(HEROES)) { const v = (st.hg[h] | 0) * 1e6 + mpOf(h); if (v > bv) { bv = v; best = h; } } return best || (HEROES[chosen] ? chosen : Object.keys(HEROES)[0]); }
function renderProfile() {
  const $i = id => document.getElementById(id), st = achSt(), l = levelOf(), h = favHero(), ms = masteryOf(h), tier = ['#9aa3b5', '#7fb4ff', '#c17bff', '#ffd34d'];
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }, num = v => typeof v === 'number' ? v.toLocaleString('en-US') : v;
  const stick = (cvs, id, sc, foot) => { const c = cvs.getContext('2d'), cos = myCos(id); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cvs.width, cvs.height); c.translate(cvs.width * .4, cvs.height - foot); c.scale(sc, sc); try { drawStick(c, id, bodyColor(cos, '#cfd3dc'), .3, 0, 0, 0, cos); } catch (e) { quietErr(e); } };
  $i('profName').textContent = PROF.name; setNameCol($i('profName'), COS.name, '#ffb84d');
  { const t = $i('profTitle'), a = ACHS.find(x => x.id === COS.title); t.textContent = myTitle(); t.hidden = !myTitle(); if (a) t.style.setProperty('--tc', tier[a.t]); else if (String(COS.title).startsWith('mt:')) t.style.setProperty('--tc', '#ffd34d'); }
  $i('profLv').textContent = l.lv; $i('profRing').style.background = 'conic-gradient(#4aa6ff 0 ' + Math.round(l.into / l.need * 100) + '%,#2a3456 0)';
  { const e = $i('profHero'), i = el('i', '', ms.name); i.style.color = ms.col; e.textContent = '주력 · ' + HEROES[h].name + ' '; e.append(i); }
  stick($i('profCv'), h, 3.4, 40);
  const px = n => { const m = PF_PX[n], s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 8 8'); s.setAttribute('shape-rendering', 'crispEdges'); s.setAttribute('aria-hidden', 'true');
    m.forEach((row, y) => [...row].forEach((ch, x) => { if (!PF_PC[ch]) return; const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', 1); r.setAttribute('height', 1); r.setAttribute('fill', PF_PC[ch]); s.append(r); })); return s; };
  const box = $i('profStats'); box.textContent = '';
  for (const [ic, v, k] of [['cross', st.g, '경기'], ['trophy', st.w, '승리 · ' + (st.g ? Math.round(st.w / st.g * 100) : 0) + '%'], ['skull', st.k, '총 킬'], ['fire', st.mk, '한 판 최고 킬'], ['heart', st.d ? (st.dk / st.d).toFixed(2) : st.dk ? st.dk.toFixed(2) : '-', '킬 / 데스'], ['star', st.mv, 'MVP']]) {
    const d = el('div', 'pfT'), w = el('div'); w.append(el('b', '', num(v)), el('small', '', k)); d.append(px(ic), w); box.append(d); }
  const bars = $i('profBars'); bars.textContent = '';
  { const kb = Math.max(COS.kb | 0, COS.karma | 0), nx = KARMA_ROAD.find(r => r[0] > COS.karma), pv = [...KARMA_ROAD].reverse().find(r => r[0] <= COS.karma), lo = pv ? pv[0] : 0, hi = nx ? nx[0] : lo || 1;
    const pl = Math.min(PASS_N, Math.floor(passXp() / PASS_STEP));
    for (const [lab, big, col, pct] of [['카르마 · 최고 ' + num(kb), num(COS.karma | 0), '#c17bff', nx ? (COS.karma - lo) / Math.max(1, hi - lo) : 1], ['시즌 패스 · ' + pl + ' / ' + PASS_N + ' 단계', pl + '단계', '#ffd34d', pl / PASS_N]]) {
      const d = el('div', 'pfT'), b = el('b', '', big), bar = el('div', 'pfBar'), i = el('i'); b.style.color = col; i.style.width = Math.round(Math.max(0, Math.min(1, pct)) * 100) + '%'; i.style.background = col; bar.append(i); d.append(el('small', '', lab), b, bar); bars.append(d); } }
  const mb = $i('profModes'); mb.textContent = '';
  for (const m of MODES) { const w = st.mw[m.id] | 0, g = st.mg[m.id] | 0, d = el('div', 'pfM', m.name), sp = el('span', '', w + '승 / ' + g + '판'), bar = el('div', 'pfBar'), i = el('i'); i.style.width = (g ? Math.round(w / g * 100) : 0) + '%'; i.style.background = PF_MODE_COL[m.id] || '#4aa6ff'; bar.append(i); d.append(sp, bar); mb.append(d); }
  { const a = $i('profAch'), n = ACHS.filter(x => COS.ach && COS.ach[x.id]).length, w = el('div'), bar = el('div', 'pfBar'), i = el('i'); a.textContent = ''; w.append(el('small', '', '도전과제'), el('b', '', n + ' / ' + ACHS.length)); i.style.width = Math.round(n / ACHS.length * 100) + '%'; i.style.background = 'linear-gradient(90deg,#7fb4ff,#ffd34d)'; bar.append(i); a.append(w, bar); }
  const hb = $i('profHeroes'); hb.textContent = '';
  const ids = (typeof ACTIVE_HEROES !== 'undefined' ? ACTIVE_HEROES.concat(HEROES.gardener ? ['gardener'] : []) : Object.keys(HEROES)).filter(x => HEROES[x]);
  ids.sort((a, b) => ((st.hg[b] | 0) - (st.hg[a] | 0)) || (mpOf(b) - mpOf(a))).slice(0, 8).forEach(id => {
    const m = masteryOf(id), d = el('div', 'pfH'), cv = el('canvas'), rk = el('div', 'rk', m.name); cv.width = 160; cv.height = 150; d.style.borderColor = m.col + '55'; rk.style.background = m.col; d.dataset.h = id; if (mrOpen(id)) d.classList.add('mrDot');
    d.append(el('div', 'hn', HEROES[id].name), cv, el('div', 'hs', (st.hg[id] | 0) + '판 · ' + (st.hk[id] | 0) + '킬'), rk); hb.append(d); stick(cv, id, 1.5, 18); });
  const tb = $i('profTitles'); tb.textContent = '';
  for (const a of ACHS) { if (!TITLES[a.id]) continue; const b = el('button', '', TITLES[a.id]); b.type = 'button'; b.style.setProperty('--c', tier[a.t]); b.disabled = !titleOk(a.id); b.setAttribute('aria-pressed', String(COS.title === a.id));
    b.addEventListener('click', () => { COS.title = COS.title === a.id ? null : a.id; saveCos(); renderProfile(); accountUi(); }); tb.append(b); }
  for (const id of (Array.isArray(COS.mt) ? COS.mt : [])) { const b = el('button', '', mtName(id)); b.type = 'button'; b.style.setProperty('--c', '#ffd34d'); b.setAttribute('aria-pressed', String(COS.title === id));      // mastery titles (mastery.js)
    b.addEventListener('click', () => { COS.title = COS.title === id ? null : id; saveCos(); renderProfile(); accountUi(); }); tb.append(b); }
  goldUi();
}
const PF_MODE_COL = { team: '#4aa6ff', solo: '#ff5d6c', flag: '#5dffb0', duel: '#ffb84d', hot4: '#c17bff', duo: '#6fe0d0', star: '#ffd34d', ko3: '#ff6b8a' };
const PF_PC = { y: '#c98a12', Y: '#ffd34d', w: '#eef2ff', b: '#8a5a2b', r: '#c0303f', R: '#ff5d6c' };
const PF_PX = { cross: ['w......w', '.w....w.', '..w..w..', '...ww...', '...ww...', '..b..b..', '.bb..bb.', 'bb....bb'], trophy: ['yyyyyyyy', 'yYYYYYYy', 'yYYYYYYy', '.yYYYYy.', '..yYYy..', '...yy...', '..yyyy..', '.yyyyyy.'],
  skull: ['.wwwwww.', 'wwwwwwww', 'w..ww..w', 'w..ww..w', 'wwwwwwww', '.ww..ww.', '.wwwwww.', '.w.w.w..'], fire: ['...r....', '..rr..r.', '..rRr.r.', '.rRRrrr.', '.rRyRRr.', 'rRyyyRRr', 'rRyyyyRr', '.rrrrrr.'],
  heart: ['.rr..rr.', 'rRRrrRRr', 'rRRRRRRr', 'rRRRRRRr', '.rRRRRr.', '..rRRr..', '...rr...', '........'], star: ['...yy...', '...yy...', 'yyyYYyyy', '.yYYYYy.', '..yYYy..', '.yYyyYy.', '.yy..yy.', '........'] };
/* ---------- achievements ----------
   [id, tier 0 basic · 1 normal · 2 hard · 3 extreme, text, goal, value now]. Lifetime numbers live in COS.st; COS.ach[id] = 1 reached · 2 reward taken.
   The ids also go to the server that counts how many players have each one, so never reuse or rename one. */
const achSt = () => { const s = COS.st && typeof COS.st === 'object' ? COS.st : (COS.st = {}); for (const k of ['k', 'w', 'g', 'mk', 'nd', 'sa', 'd', 'dk', 'mv']) s[k] = Math.max(0, Math.floor(+s[k] || 0)); for (const k of ['mw', 'mg', 'hw', 'hk', 'hg', 'hn', 'hb']) if (!s[k] || typeof s[k] !== 'object') s[k] = {}; return s; };
const achTopRank = () => Math.max(0, ...Object.keys(HEROES).map(h => masteryOf(h).i));
const ACH_PAY = [['g', 100], ['g', 300], ['box'], ['ebox']];
const ACH_CR = { mk4: 20, modes: 20, nd1: 30, silver: 30, lv10: 30, allhero: 50, dia: 50, karma1k: 50 };      // about 3 achievements in 10 pay crystals instead (user 2026-11-21)
const achPay = a => (ACH_CR[a.id] ? ['cr', ACH_CR[a.id]] : ACH_PAY[a.t]);
const ACHS = [
  ['k10', 0, '킬 10번', 10, s => s.k], ['g5', 0, '5판 하기', 5, s => s.g], ['w1', 0, '1승', 1, s => s.w], ['mk4', 0, '한 게임에서 4킬', 4, s => s.mk], ['modes', 0, '팀 아웃·원 레프트·깃발·듀얼 1판씩', 4, s => ['team', 'solo', 'flag', 'duel'].filter(m => s.mg[m]).length],
  ['k100', 1, '킬 100번', 100, s => s.k], ['w10', 1, '10승', 10, s => s.w], ['mk7', 1, '한 게임에서 7킬', 7, s => s.mk], ['nd1', 1, '팀 아웃에서 죽지 않고 승리', 1, s => s.nd], ['solo1', 1, '원 레프트 1등', 1, s => s.s1 | 0], ['duel5', 1, '듀얼 배틀 5승', 5, s => s.mw.duel | 0], ['flag5', 1, '캡쳐 플래그 5승', 5, s => s.mw.flag | 0],
  ['silver', 1, '한 캐릭터 실버 I', 3, () => achTopRank()], ['lv10', 1, '레벨 10', 10, () => levelOf().lv],
  ['k1000', 2, '킬 1,000번', 1000, s => s.k], ['w100', 2, '100승', 100, s => s.w], ['mk10', 2, '한 게임에서 10킬', 10, s => s.mk], ['solo10', 2, '원 레프트 1등 10번', 10, s => s.s1 | 0], ['allhero', 2, '모든 캐릭터로 1승', 0, s => Object.keys(HEROES).filter(h => s.hw[h]).length],
  ['dia', 2, '한 캐릭터 다이아 I', 12, () => achTopRank()], ['karma1k', 2, '카르마 1,000', 1000, () => COS.karma],
  ['k10000', 3, '킬 10,000번', 10000, s => s.k], ['w1000', 3, '1,000승', 1000, s => s.w], ['mk15', 3, '한 게임에서 15킬', 15, s => s.mk], ['soloall', 3, '원 레프트에서 나 빼고 모두 처치', 1, s => s.sa], ['champ', 3, '한 캐릭터 챔피언', MASTERY.length - 1, () => achTopRank()]
].map(a => ({ id: a[0], t: a[1], txt: a[2], n: a[3] || Object.keys(HEROES).length, v: a[4] }));
function achScan() {      // marks what has just been reached; true when something new was
  const s = achSt(); if (!COS.ach || typeof COS.ach !== 'object') COS.ach = {}; let nu = false;
  for (const a of ACHS) if (!COS.ach[a.id] && a.v(s) >= a.n) { COS.ach[a.id] = 1; nu = true; }
  return nu;
}
const achOpen = () => !!COS.ach && ACHS.some(a => COS.ach[a.id] === 1);
/* a finished match: { mode, win, kills, deaths, hero, n: fighters in it } */
function achMatch(m) {
  const s = achSt(), k = Math.max(0, m.kills | 0); if (m.mode === 'flag5') m = Object.assign({}, m, { mode: 'flag' });      // one capture the flag count, whatever the team size
  s.g++; s.k += k; s.mk = Math.max(s.mk, k); s.mg[m.mode] = (s.mg[m.mode] | 0) + 1;
  s.dk += k; s.d += Math.max(0, m.deaths | 0); if (m.mvp) s.mv++; COS.kb = Math.max(COS.kb | 0, COS.karma | 0);      // kills/deaths (counted together from 2026-11-14 for the profile K/D), MVPs, best karma
  if (HEROES[m.hero]) { const h = m.hero; s.hg[h] = (s.hg[h] | 0) + 1; s.hk[h] = (s.hk[h] | 0) + k; s.hb[h] = Math.max(s.hb[h] | 0, k); if (m.win) s.hn[h] = (s.hn[h] | 0) + 1; }      // per character: games, kills, best kills, wins (the character screen and the profile card show them)
  if (m.win) { s.w++; s.mw[m.mode] = (s.mw[m.mode] | 0) + 1; if (HEROES[m.hero]) s.hw[m.hero] = 1; if (m.mode === 'team' && !m.deaths) s.nd++; if (m.mode === 'solo' && m.first && m.n > 1 && k >= m.n - 1) s.sa++; }
  if (m.mode === 'solo' && m.first) s.s1 = (s.s1 | 0) + 1;      // 원 레프트 1등 itself (2-3등 count as wins too since 2026-11-15)
  if (achScan()) achSync(true);
  saveCos(); questUi();
}
function achTake(id) {
  const a = ACHS.find(x => x.id === id); if (!a || COS.ach[id] !== 1) return null;
  COS.ach[id] = 2; const pay = achPay(a), got = giveReward(pay[0], pay[1]);
  try { sfx(880, .18, 'triangle', .06); } catch (e) { quietErr(e); }
  achScan(); saveCos(); goldUi(); return got;
}
/* how many players have each one: a random id made here (no account, no name) and the ids reached go to the server, the counts come back. Without the network the last counts seen are shown, or nothing */
const ACH_API = 'https://kebsbuvuutilitwlvxzv.supabase.co/rest/v1/rpc/seumarena_ach_sync', ACH_KEY = 'sb_publishable_4Egu0zm3p6cxWGvP_-GlIw_mlCpO1Nf';
let achRates = null, achSyncAt = 0;
try { const r = JSON.parse(localStorage.getItem('seumArenaAchRates') || 'null'); if (r && r.players > 0 && r.ach) achRates = r; } catch (e) { quietErr(e); }
function achPid() {
  let p = null; try { p = localStorage.getItem('seumArenaPid'); } catch (e) { quietErr(e); }
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(p || '')) {
    const b = new Uint8Array(16); try { crypto.getRandomValues(b); } catch (e) { for (let i = 0; i < 16; i++) b[i] = Math.random() * 256; }
    b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; const x = [...b].map(v => v.toString(16).padStart(2, '0')).join('');
    p = x.slice(0, 8) + '-' + x.slice(8, 12) + '-' + x.slice(12, 16) + '-' + x.slice(16, 20) + '-' + x.slice(20);
    try { localStorage.setItem('seumArenaPid', p); } catch (e) { quietErr(e); }
  }
  return p;
}
function achSync(force) {
  achHub();
  const now = Date.now(); if (!force && now - achSyncAt < 60000) return; achSyncAt = now;
  if (typeof fetch !== 'function') return;
  try {
    fetch(ACH_API, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ACH_KEY }, body: JSON.stringify({ p_pid: achPid(), p_achs: ACHS.filter(a => COS.ach && COS.ach[a.id]).map(a => a.id) }) })
      .then(r => r.ok ? r.json() : null).then(r => {
        if (!r || !(r.players > 0) || !r.ach || typeof r.ach !== 'object') return;
        achRates = { players: +r.players, ach: r.ach }; try { localStorage.setItem('seumArenaAchRates', JSON.stringify(achRates)); } catch (e) { quietErr(e); }
        const el = document.getElementById('achList'); if (el && !el.hidden) renderAch();
      }).catch(() => {});
  } catch (e) { quietErr(e); }
}
/* signed in with a frenchfries777 account: the same ids also go to the account, so they show in the hub's achievement window and profile card (ff_sync_achievements, shared with the other games) */
let achHubKey = '';
function achHub() {
  try {
    const A = window.FFAuth, u = A && A.user && A.user(), sb = A && A.client && A.client(); if (!u || !sb || !sb.rpc || !COS.ach) return;
    const ids = ACHS.filter(a => COS.ach[a.id]).map(a => a.id), key = u.id + ':' + ids.join(','); if (key === achHubKey) return; achHubKey = key;
    sb.rpc('ff_sync_achievements', { p_game: 'seumarena', p_ids: ids, p_total: ACHS.length }).then(r => {
      if (r && r.error) { achHubKey = ''; return sb.rpc('ff_set_achievements', { p_game: 'seumarena', p_done: ids.length, p_total: ACHS.length }); }
    }, () => { achHubKey = ''; });
  } catch (e) { quietErr(e); }
}
function achRate(id) { if (!achRates) return ''; const p = Math.min(100, Math.max(0, (+achRates.ach[id] || 0) / achRates.players * 100)); return (p > 0 && p < 1 ? p.toFixed(1) : Math.round(p)) + '%'; }
function renderAch(got) {
  achScan(); const s = achSt(), box = document.getElementById('achList'), keep = box.scrollTop; box.textContent = '';
  const ord = a => COS.ach[a.id] === 1 ? 0 : COS.ach[a.id] === 2 ? 2 : 1;
  for (const a of ACHS.slice().sort((x, y) => ord(x) - ord(y))) {
    const row = document.createElement('div'), t = document.createElement('span'), pc = document.createElement('small'), bar = document.createElement('div'), fill = document.createElement('i'), num = document.createElement('span'), rw = document.createElement('button');
    const state = COS.ach[a.id] | 0, p = state ? a.n : Math.min(a.n, Math.max(0, Math.floor(a.v(s)))), pay = achPay(a);
    row.className = 'qRow aRow a-' + a.t + (state === 2 ? ' took' : state === 1 ? ' done' : ''); t.className = 'qTxt'; t.append(a.txt); pc.textContent = achRate(a.id); if (pc.textContent) { pc.title = '달성한 플레이어'; t.append(pc); }
    bar.className = 'qBar'; fill.style.width = Math.round(p / a.n * 100) + '%'; num.textContent = p.toLocaleString('en-US') + ' / ' + a.n.toLocaleString('en-US'); bar.append(fill, num);
    rw.type = 'button'; rw.className = 'qRw'; rw.disabled = state !== 1; rw.append(rewardIcon(pay[0])); if (pay[1]) rw.append(String(pay[1]));
    rw.setAttribute('aria-label', state === 2 ? '받음' : '보상 받기');
    if (state === 1) rw.addEventListener('click', () => renderAch(achTake(a.id) || null));
    row.append(t, bar, rw); box.append(row);
  }
  box.scrollTop = got === undefined ? 0 : keep;
  showGot(document.getElementById('questGot'), got); questUi();
}
let qTab = 'd';
function questTab(t) {      // 'd' daily (with the attendance strip) · 'w' weekly · 'a' achievements
  t = t === true ? 'a' : t || 'd'; qTab = t;
  for (const [id, k] of [['qTabD', 'd'], ['qTabW', 'w'], ['qTabA', 'a']]) { const el = document.getElementById(id); if (el) el.classList.toggle('on', k === t); }
  document.getElementById('questList').hidden = t === 'a'; document.getElementById('achList').hidden = t !== 'a';
  if (t === 'a') { renderAch(); achSync(); } else renderQuests();
}
const dqOpen = () => { const st = dqState(); return dqList(st.d).some((q, i) => st.p[i] >= q.n && !st.c[i]); };
function questUi() {
  const n = document.getElementById('questN'), dot = document.getElementById('questDot'); if (!n) return;
  const st = dqState(), L = dqList(st.d);
  n.textContent = L.filter((q, i) => st.p[i] >= q.n).length + '/3'; dot.hidden = !(L.some((q, i) => st.p[i] >= q.n && !st.c[i]) || achOpen() || wqOpen());      // (the 7-day attendance is hidden since the full-screen quest window, 2026-12-10: it must not light the dot, user 2026-12-13)
  const ad = document.getElementById('achDot'); if (ad) ad.hidden = !achOpen();
  const wd = document.getElementById('wqDot'); if (wd) wd.hidden = !wqOpen();
}
function renderQuests(got) {
  const wk = qTab === 'w', st = wk ? wqState() : dqState(), box = document.getElementById('questList'); box.textContent = '';
  if (!wk) {      // attendance: seven days in a row, today's one glows
    const a = attSt(), open = attOpen(), done = open ? a.n % 7 : (a.n - 1) % 7 + 1, row = document.createElement('div'); row.className = 'attRow';
    ATT.forEach((r, i) => {
      const b = document.createElement('button'), d = document.createElement('small'); b.type = 'button'; b.className = 'attDay' + (i < done ? ' took' : open && i === done ? ' now' : ''); b.disabled = !(open && i === done);
      d.textContent = i + 1; b.append(d, rewardIcon(r[0])); if (r[1]) b.append(String(r[1])); b.setAttribute('aria-label', (i + 1) + '일째 출석 보상');
      if (open && i === done) b.addEventListener('click', () => renderQuests(attTake() || null));
      row.append(b);
    });
    box.append(row);
  }
  (wk ? wqList(st.d) : dqList(st.d)).forEach((q, i) => {
    const row = document.createElement('div'), t = document.createElement('span'), bar = document.createElement('div'), fill = document.createElement('i'), num = document.createElement('span'), rw = document.createElement('button');
    const p = Math.min(q.n, +st.p[i] || 0), done = p >= q.n, took = !!st.c[i];
    row.className = 'qRow' + (took ? ' took' : done ? ' done' : ''); t.className = 'qTxt'; t.textContent = q.txt; bar.className = 'qBar'; fill.style.width = Math.round(p / q.n * 100) + '%'; num.textContent = p.toLocaleString('en-US') + ' / ' + q.n.toLocaleString('en-US'); bar.append(fill, num);
    rw.type = 'button'; rw.className = 'qRw'; rw.disabled = !done || took; rw.append(rewardIcon(q.rw[0])); if (q.rw[1]) rw.append(String(q.rw[1]));
    rw.setAttribute('aria-label', took ? '받음' : '보상 받기');
    if (done && !took) rw.addEventListener('click', () => renderQuests((wk ? wqTake(i) : dqTake(i)) || null));
    row.append(t, bar, rw); box.append(row);
  });
  showGot(document.getElementById('questGot'), got); questUi();
}
/* karma: 1 per kill, 3 per win; it only goes up */
const cosOk = (id, cat) => !!(id && COSMETICS[id] && COSMETICS[id].cat === cat);
function cleanCos(c, hero) {       // what a fighter wears, checked (it also comes from other screens over the network)
  c = c || {};
  const sk = cosOk(c.skin, 'skin') && COSMETICS[c.skin].char === hero ? c.skin : null;
  return { skin: sk, col: cosOk(c.col, 'bcol') ? c.col : null, name: cosOk(c.name, 'name') ? c.name : null, kfx: cosOk(c.kfx, 'kfx') ? c.kfx : null,
    pose: cosOk(c.pose, 'pose') ? c.pose : 'pose_cheer', emo: Array.isArray(c.emo) ? c.emo.filter(i => Number.isInteger(i) && i >= 0 && i < EMOTES.length).slice(0, 8) : [0, 1, 2, 3, 4, 5, 6, 7], gcl: Number.isInteger(c.gcl) && c.gcl >= 0 && c.gcl < 8 ? c.gcl : null };      // gcl: guild colour for guild skins (gshop.js)
}
const myCos = hero => cleanCos({ skin: skinOwned(COS.skin[hero]) ? COS.skin[hero] : null, col: cosLocked(COS.col) ? null : COS.col, name: cosLocked(COS.name) ? null : COS.name, kfx: cosLocked(COS.kfx) ? null : COS.kfx, pose: COS.pose, emo: COS.emo, gcl: typeof GUILD !== 'undefined' && GUILD.g ? GUILD.g.color | 0 : null }, hero);
const COS_IDS = cat => Object.keys(COSMETICS).filter(id => COSMETICS[id].cat === cat);
/* ---------- free season pass: a season is a game version (GAME_VER). Only change GAME_VER when the user says so; the pass, its season XP and its limited skins follow it.
   SEASONS[ver]: { skins: [mid skin, last skin] } (limited: not sold, not in boxes or deals). A version not listed gets the next unused season skins.
   Season XP from matches (passMatch) and quests; COS.sx[ver] = season XP, COS.sk = taken steps as 'ver:step' ---------- */
const GAME_VER = '1.0';      // season key (The key of Turkey = 1.0); the release number is APP_VER
const APP_VER = '1.1.1';      // release number (repo VERSION file, site version list)
const SEASONS = { '1.0': { skins: ['skin_sword_s1', 'skin_pistol_zeus'], col: ['#e0a82e', '#ffe58a', '#3a2608', '#120a03'] } };
/* each version's own pass colours are set in SEASONS[ver].col by the user: [main, light, background tint top, bottom] */
const PASS_VER = '1.1';      // the season pass key (user 2026-12-03: pass reset for Knight of Night). GAME_VER stays '1.0' so ranks are kept; the 1.0 pass XP stays saved under its own key
const passCol = () => SEASONS[PASS_VER] && SEASONS[PASS_VER].col || ['#e0a82e', '#ffe58a', '#3a2608', '#120a03'];
const PASS_STEP = 200, PASS_N = 30;
const PASS_SKINS = (() => { const all = Object.values(SEASONS).flatMap(s => s.skins), spare = COS_IDS('skin').filter(id => COSMETICS[id].seasonOnly && !COSMETICS[id].turkey && HEROES[COSMETICS[id].char] && !all.includes(id)).sort(); if (!SEASONS[PASS_VER]) SEASONS[PASS_VER] = { skins: spare.slice(0, 2) }; return new Set(Object.values(SEASONS).flatMap(s => s.skins)); })();
const passLimited = id => (PASS_SKINS.has(id) || !!(COSMETICS[id] && (COSMETICS[id].turkey || COSMETICS[id].guild || COSMETICS[id].mr))) && !skinOwned(id);      // (+ guild shop skins, gshop.js)      // pass skins and the turkey season skins (season.js) are never sold or dropped
const PASS = (() => { const sk = SEASONS[PASS_VER].skins, out = [];
  for (let i = 1; i <= PASS_N; i++) {
    if (i === 15 && sk[0]) out.push([i, 'ps', sk[0], 1]); else if (i === PASS_N && sk[1]) out.push([i, 'ps', sk[1], 1]);
    else if (i % 10 === 0) out.push([i, 'ebox', 0, 1]);
    else out.push([i, ...[['g', 100 + 20 * i], ['box', 0, 0], ['px', 100 + 10 * i], ['cr', 20 + 5 * Math.floor(i / 5)], ['cx', 150 + 10 * i]][i % 5]]);      // one step in five gives crystals, 20 to 45 (user 2026-11-21)
  }
  return out; })();
const passXp = () => Math.max(0, Math.floor(+((COS.sx || {})[PASS_VER]) || 0));
const passAdd = n => { if (!COS.sx || typeof COS.sx !== 'object') COS.sx = {}; COS.sx[PASS_VER] = passXp() + Math.max(0, Math.round(n)); };
const passTaken = i => (COS.sk || []).includes(PASS_VER + ':' + i);
const passOpen = () => PASS.some(r => passXp() >= r[0] * PASS_STEP && !passTaken(r[0]));
/* season XP comes only from wins and season quests (user 2026-11-14) */
const PASS_WIN = 20, PASS_SQ = 60, PASS_WQ = 150;
function passMatch(m) { if (m.win) passAdd(PASS_WIN); }
/* season quests (user 2026-11-14): six daily (PASS_SQ each, COS.sd) and six weekly (PASS_WQ each, new every Monday, COS.sw), shown under the pass road */
function sqList(day) {
  const rnd = dayRnd(day + 31), pk = a => a[Math.floor(rnd() * a.length)];
  const modes = dayModes(day), m = pk(modes), m2 = pk(modes), h = pk(ROSTER), solo = modes.find(x => x.id === 'solo'), hn = HEROES[h] ? HEROES[h].name : h;
  const a = pk([{ t: 'play', n: 3, txt: '3판 하기' }, { t: 'kill', n: 10, txt: '10킬' }]);
  const b = pk([{ t: 'win', n: 2, txt: '2승' }, { t: 'dmg', n: 8000, txt: '피해 8,000' }]);
  const c = pk([m && { t: 'play', n: 2, mode: m.id, txt: m.name + ' 2판' }, solo && { t: 'top3', n: 1, mode: 'solo', txt: solo.name + ' 3등 안' }].filter(Boolean));
  const d = pk([h && { t: 'kill', n: 6, hero: h, txt: hn + ' 6킬' }, h && { t: 'win', n: 1, hero: h, txt: hn + ' 1승' }].filter(Boolean));
  const e = a.t === 'play' ? { t: 'kill', n: 15, txt: '15킬' } : { t: 'play', n: 4, txt: '4판 하기' };
  const f = pk([m2 && { t: 'win', n: 1, mode: m2.id, txt: m2.name + ' 1승' }, { t: 'dmg', n: 15000, txt: '피해 15,000' }].filter(Boolean));
  return [a, b, c, d, e, f].filter(Boolean).map(q => Object.assign(q, { rw: ['sx', PASS_SQ] }));
}
function swList(week) {
  const rnd = dayRnd(week + 53), pk = a => a[Math.floor(rnd() * a.length)];
  const modes = (typeof MODES !== 'undefined' ? MODES : []).filter(m => m.ready !== false), m = pk(modes), m2 = pk(modes.filter(x => x !== m)) || m, h = pk(ROSTER), solo = modes.find(x => x.id === 'solo'), hn = HEROES[h] ? HEROES[h].name : h;
  const a = { t: 'play', n: 25, txt: '25판 하기' };
  const b = { t: 'win', n: 12, txt: '12승' };
  const c = pk([{ t: 'kill', n: 80, txt: '80킬' }, { t: 'dmg', n: 100000, txt: '피해 100,000' }]);
  const d = pk([m && { t: 'play', n: 10, mode: m.id, txt: m.name + ' 10판' }, m && { t: 'win', n: 5, mode: m.id, txt: m.name + ' 5승' }].filter(Boolean));
  const e = pk([h && { t: 'win', n: 5, hero: h, txt: hn + ' 5승' }, h && { t: 'kill', n: 30, hero: h, txt: hn + ' 30킬' }].filter(Boolean));
  const f = pk([solo && { t: 'top3', n: 5, mode: 'solo', txt: solo.name + ' 3등 안 5번' }, m2 && { t: 'win', n: 4, mode: m2.id, txt: m2.name + ' 4승' }].filter(Boolean));
  return [a, b, c, d, e, f].filter(Boolean).map(q => Object.assign(q, { rw: ['sx', PASS_WQ] }));
}
const sqBlank = d => ({ d, p: [0, 0, 0, 0, 0, 0], c: [0, 0, 0, 0, 0, 0] });
function sqState() { const d = dqDay(), q = COS.sd; if (!q || q.d !== d || !Array.isArray(q.p) || !Array.isArray(q.c)) COS.sd = sqBlank(d); return COS.sd; }
function swState() { const d = wqWeek(), q = COS.sw; if (!q || q.d !== d || !Array.isArray(q.p) || !Array.isArray(q.c)) COS.sw = sqBlank(d); return COS.sw; }
const sqOpenOf = (st, list) => list.some((q, i) => st.p[i] >= q.n && !st.c[i]);
const sqOpen = () => { const a = sqState(), b = swState(); return sqOpenOf(a, sqList(a.d)) || sqOpenOf(b, swList(b.d)); };
function sqTake(i, wk) {
  const st = wk ? swState() : sqState(), q = (wk ? swList : sqList)(st.d)[i]; if (!q || st.c[i] || !(st.p[i] >= q.n)) return null;
  st.c[i] = 1; passAdd(q.rw[1]);
  try { sfx(880, .18, 'triangle', .06); } catch (e) { quietErr(e); }
  saveCos(); goldUi(); return null;
}
function passTake(r) {
  if (passXp() < r[0] * PASS_STEP || passTaken(r[0])) return null;
  if (!Array.isArray(COS.sk)) COS.sk = []; COS.sk.push(PASS_VER + ':' + r[0]);
  let got; if (r[1] === 'ps') { if (!skinOwned(r[2]) && COSMETICS[r[2]]) { COS.own.push(r[2]); got = { kind: 'skin', skin: r[2], hero: COSMETICS[r[2]].char }; } else got = giveReward('g', 2000); } else got = crExtra(giveReward(r[1], r[2]), r[4]);
  try { sfx(880, .18, 'triangle', .06); } catch (e) { quietErr(e); }
  saveCos(); goldUi(); return got;
}
function passUi() { try { { const b = document.getElementById('pass'), c = passCol(); if (b) { b.style.setProperty('--pc', c[0]); b.style.setProperty('--pl', c[1]); } } const n = document.getElementById('passN'), d = document.getElementById('passDot'); if (n) n.textContent = Math.min(PASS_N, Math.floor(passXp() / PASS_STEP)); if (d) d.hidden = !(passOpen() || sqOpen()); } catch (e) { quietErr(e); } }
/* season quests sit under the pass road: daily on the left, weekly on the right (stacked on a narrow screen) */
const leftTxt = ms => { const m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60), d = Math.floor(h / 24); return d >= 1 ? d + '일 ' + (h % 24) + '시간' : h >= 1 ? h + '시간 ' + (m % 60) + '분' : m + '분'; };
function renderPassQ() {
  const now = new Date(), nd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)),      /* (daily quests change at 0:00 GMT, so the countdown runs to that) */ nw = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7 - (now.getDay() + 6) % 7);
  for (const [wk, id, st, list, until] of [[0, 'passQd', sqState(), sqList, nd], [1, 'passQw', swState(), swList, nw]]) {
    const sec = document.getElementById(id); if (!sec) continue;
    const box = sec.querySelector('.pqL'), tm = sec.querySelector('em'); box.textContent = ''; if (tm) tm.textContent = leftTxt(until - now);
    list(st.d).forEach((q, i) => {
      const row = document.createElement('div'), t = document.createElement('span'), bar = document.createElement('div'), fill = document.createElement('i'), num = document.createElement('span'), rw = document.createElement('button');
      const p = Math.min(q.n, +st.p[i] || 0), done = p >= q.n, took = !!st.c[i];
      row.className = 'qRow' + (took ? ' took' : done ? ' done' : ''); t.className = 'qTxt'; t.textContent = q.txt; bar.className = 'qBar'; fill.style.width = Math.round(p / q.n * 100) + '%'; num.textContent = p.toLocaleString('en-US') + ' / ' + q.n.toLocaleString('en-US'); bar.append(fill, num);
      rw.type = 'button'; rw.className = 'qRw'; rw.disabled = !done || took; rw.append(rewardIcon('sx'), String(q.rw[1])); rw.setAttribute('aria-label', took ? '받음' : '보상 받기');
      if (done && !took) rw.addEventListener('click', () => { sqTake(i, wk); renderPass(null); });
      row.append(t, bar, rw); box.append(row);
    });
  }
}
function renderPass(got) {
  const tr = document.getElementById('passTrack'); tr.textContent = '';
  const fill = document.createElement('div'); fill.id = 'passFill'; tr.append(fill);
  const xp = passXp(), LBL = { g: '골드', cr: '크리스탈', cx: '선택 캐릭터 XP', px: '플레이어 XP', box: '랜덤상자', ebox: '에픽상자', ps: '한정 스킨' };
  let focus = null;
  for (const r of PASS) {
    const b = document.createElement('button'), box = document.createElement('span'), pin = document.createElement('span'), num = document.createElement('span');
    const done = passTaken(r[0]), reach = !done && xp >= r[0] * PASS_STEP;
    b.type = 'button'; b.className = 'kStep ' + (done ? 'done' : reach ? 'reach' : 'lock') + ' k-' + (r[1] === 'ps' ? 'skin' : r[1]) + (r[3] ? ' big' : ''); box.className = 'kBox'; pin.className = 'kPin'; num.className = 'kNum'; num.textContent = r[0];
    if (r[1] === 'ps') { const cv = document.createElement('canvas'); cv.width = cv.height = 96; cv.className = 'psCv'; try { drawItemPreview(cv, r[2], performance.now()); } catch (e) { quietErr(e); } box.append(cv); b.title = HEROES[COSMETICS[r[2]].char].name + ' · ' + COSMETICS[r[2]].name; }
    else { box.append(rewardIcon(r[1]), r[2] ? r[2].toLocaleString('en-US') : LBL[r[1]]); b.title = LBL[r[1]]; crBadge(box, r[4]); }
    b.setAttribute('aria-label', r[0] + '단계: ' + (r[1] === 'ps' ? b.title : LBL[r[1]] + (r[2] ? ' ' + r[2] : '')));
    b.disabled = !reach; b.append(box, pin, num);
    if (reach) b.addEventListener('click', () => renderPass(passTake(r) || null));
    tr.append(b); if (!focus && !done) focus = b;
  }
  const st = [...tr.querySelectorAll('.kStep')]; let w = 0;
  st.forEach((el, i) => { const cx = el.offsetLeft + el.offsetWidth / 2, need = (i + 1) * PASS_STEP; if (xp >= need) w = cx; else if (xp > need - PASS_STEP) { const px = i ? st[i - 1].offsetLeft + st[i - 1].offsetWidth / 2 : 0; w = px + (cx - px) * (xp - need + PASS_STEP) / PASS_STEP; } });
  fill.style.width = Math.round(w) + 'px';
  const lv = Math.min(PASS_N, Math.floor(xp / PASS_STEP)), hb = document.querySelector('#passHead .khBar i');
  document.getElementById('passLv').textContent = lv; document.getElementById('passVer').textContent = '시즌 패스';
  { const sc = document.getElementById('passScreen'), c = passCol(); ['--pc', '--pl', '--pb1', '--pb2'].forEach((k, i) => sc.style.setProperty(k, c[i])); kRing(document.getElementById('passHead'), lv >= PASS_N ? 1 : xp % PASS_STEP / PASS_STEP, String(lv)); }
  if (hb) hb.style.width = (lv >= PASS_N ? 100 : Math.round(xp % PASS_STEP / PASS_STEP * 100)) + '%';
  document.getElementById('passNextN').textContent = lv >= PASS_N ? '' : (xp % PASS_STEP) + ' / ' + PASS_STEP;
  const road = document.getElementById('passRoad'); if (got === undefined && focus) road.scrollLeft = Math.max(0, focus.offsetLeft - road.clientWidth / 2 + 46);
  { const hd = document.getElementById('passHead'); let sh = document.getElementById('passShow'); if (hd && !sh) { sh = document.createElement('div'); sh.id = 'passShow'; sh.innerHTML = '<canvas width="160" height="160"></canvas><span><small></small><b></b></span>'; hd.append(sh); }
    const nx = PASS.find(r => r[1] === 'ps' && !passTaken(r[0])) || PASS.filter(r => r[1] === 'ps').pop();
    if (sh) { sh.hidden = !nx; if (nx) { try { drawItemPreview(sh.querySelector('canvas'), nx[2], performance.now()); } catch (e) { quietErr(e); } sh.querySelector('small').textContent = nx[0] + '단계 한정'; sh.querySelector('b').textContent = COSMETICS[nx[2]].name; } } }
  kDress(tr); if (got) rewardFx(got); passUi();
  renderPassQ();
}
/* the karma road and the pass can be dragged sideways with the mouse, and the mouse wheel scrolls them sideways too; a drag does not take a reward */
for (const id of ['karmaRoad', 'passRoad']) { const rd = document.getElementById(id); if (!rd) continue; let d = null, moved = false;
  rd.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; d = { x: e.clientX, s: rd.scrollLeft }; moved = false; });
  addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 5) { moved = true; rd.classList.add('drag'); } if (moved) rd.scrollLeft = d.s - dx; });
  addEventListener('pointerup', () => { d = null; setTimeout(() => rd.classList.remove('drag'), 0); });
  rd.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  rd.addEventListener('dragstart', e => e.preventDefault());
  rd.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { rd.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
}
/* the lobby title never sits under the top right buttons or the account bar at the top left (profile, gold, crystals; user 2026-11-21): when they overlap the title gets smaller, and if that is not enough it moves down under them. It never runs into the menu on the right either */
function fitBrand() {
  const br = document.getElementById('brandDisplay'), h1 = br && br.querySelector('h1'), tr = document.getElementById('topRight'); if (!h1 || !tr) return;
  const sub = br.querySelector('.ver'); h1.style.fontSize = ''; br.style.marginTop = ''; if (sub) sub.style.fontSize = '';
  if (!br.classList.contains('show') || tr.hidden) return;
  const seen = el => el && !el.hidden && el.getClientRects().length, bars = [tr, document.getElementById('acct')].filter(seen), mc = document.getElementById('modeChip');
  const over = (el, o, g) => { const a = el.getBoundingClientRect(), b = o.getBoundingClientRect(); return a.right > b.left - g && a.left < b.right + g && a.bottom > b.top - 4 && a.top < b.bottom + 4; };
  const hit = () => bars.filter(o => over(h1, o, 8));
  let fs = parseFloat(getComputedStyle(h1).fontSize); const min = Math.max(30, fs * .6);
  while (hit().length && fs > min) { fs -= 2; h1.style.fontSize = fs + 'px'; }
  const on = hit(); if (on.length) { const a = h1.getBoundingClientRect(); br.style.marginTop = Math.ceil(Math.max(...on.map(o => o.getBoundingClientRect().bottom)) + 8 - a.top) + 'px'; }
  if (seen(mc)) { let ss = seen(sub) ? parseFloat(getComputedStyle(sub).fontSize) : 0;
    while (over(h1, mc, 8) && fs > 30) { fs -= 2; h1.style.fontSize = fs + 'px'; }
    while (ss > 11 && over(sub, mc, 8)) { ss -= .5; sub.style.fontSize = ss + 'px'; } }
}
addEventListener('resize', () => requestAnimationFrame(fitBrand));
try { new ResizeObserver(() => requestAnimationFrame(fitBrand)).observe(document.getElementById('topRight')); new ResizeObserver(() => requestAnimationFrame(fitBrand)).observe(document.getElementById('acct')); new MutationObserver(() => requestAnimationFrame(fitBrand)).observe(document.getElementById('brandDisplay'), { attributes: true, attributeFilter: ['class'] }); } catch (e) { quietErr(e); }
setTimeout(fitBrand, 300); setTimeout(fitBrand, 1500);
{ const b = document.getElementById('pass'); if (b) b.addEventListener('click', () => { showScreen('passScreen'); renderPass(); }); const k = document.getElementById('passBackBtn'); if (k) k.addEventListener('click', () => showScreen('menuScreen')); }
function botCos(hero) {
  const skins = COS_IDS('skin').filter(id => COSMETICS[id].char === hero);
  return cleanCos({ skin: skins.length && Math.random() < .4 ? pick(skins) : null, kfx: Math.random() < .3 ? pick(COS_IDS('kfx')) : null, pose: pick(COS_IDS('pose')), name: Math.random() < .2 ? pick(COS_IDS('name')) : null }, hero);
}
const skinOf = (cos, id) => cos && cos.skin && COSMETICS[cos.skin] && COSMETICS[cos.skin].char === id ? cos.skin : null;
function bodyColor(cos, fallback) {
  const it = cos && cos.col && COSMETICS[cos.col];
  if (!it) return fallback;
  return it.shine ? bodyShineColor(cos.col, performance.now(), 0) : it.color;
}

/* named effects that every screen plays itself (the host sends only the name and where) */
const FXF = {
  kfx(k, x, y, gy, vc) { FX_GY = gy; try { spawnKillEffect({ k, vc }, x, y, addP, burstP, shakeFrom); } catch (e) { quietErr(e); } FX_GY = null; }
};
function fxPlay(name, ...a) {
  if (typeof tkCur !== 'undefined' && tkCur && name !== 'tkon' && name !== 'tkf' && name !== 'ntf') {      // (tkskin.js) a turkey skin's effect: its colours and pictures turn turkey on every screen (tkon/tkoff round it)
    const aw = awCur ? 1 : 0, ni = ntIdx(tkCur), on = ni >= 0 ? 10 + ni * 2 + aw : aw; a = a.map(v => typeof v === 'string' && v[0] === '#' ? tkCol(v, aw) : v);
    evt(['x', 'tkon', on]); FXF.tkon(on); try { evt(['x', name].concat(a)); if (FXF[name]) FXF[name](...a); } finally { evt(['x', 'tkon', -1]); FXF.tkon(-1); } return;
  }
  evt(['x', name].concat(a)); if (FXF[name]) FXF[name](...a); }

/* emotes */

let emoteCd = 0;
function doEmote(f, i) {
  if (!f || f.dead || !Number.isInteger(i) || i < 0 || i >= EMOTES.length) return;
  if (time < (f.emCd || 0)) return;
  f.em = i; f.emT = time + EMOTE_SEC; f.emCd = time + 1.2;
}
function wantEmote(i) {
  if (state !== 'play') return;
  if (NET.role === 'guest') { if (NET.hostConn && NET.hostConn.open && performance.now() > emoteCd) { emoteCd = performance.now() + 1200; try { NET.hostConn.send({ t: 'emo', i }); } catch (e) { quietErr(e); } } return; }
  doEmote(player, i);
}
function drawEmoteBubble(f) {
  if (f.em == null || !(f.emT > time) || f.dead || f.form === 'gone' || f.form === 'sub') return;
  const rem = f.emT - time, age = EMOTE_SEC - rem, pop = Math.min(1, age / .18), sc = .4 + .6 * pop + (pop < 1 ? .25 * Math.sin(pop * Math.PI) : 0);
  const fx = (COSMETICS['emo_' + f.em] || {}).fx;
  ctx.save(); ctx.globalAlpha = Math.min(1, rem / .4); ctx.translate(f.x, f.y - 112 + Math.sin(age * 5) * 2.5); ctx.scale(sc, sc);
  if (fx === 'royal') { const g = ctx.createRadialGradient(-6, -7, 2, 0, 0, 21); g.addColorStop(0, '#fff3b0'); g.addColorStop(.55, '#ffd34d'); g.addColorStop(1, '#c9921a'); ctx.fillStyle = g; ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 3; }
  else if (fx === 'meteor') { const g = ctx.createLinearGradient(0, -19, 0, 19); g.addColorStop(0, '#0b1330'); g.addColorStop(1, '#2a2f6a'); ctx.fillStyle = g; ctx.strokeStyle = '#9fc2ff'; ctx.lineWidth = 2.5; }
  else { ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; }
  ctx.beginPath(); ctx.arc(0, 0, 19, 0, 6.3); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 16); ctx.lineTo(0, 27); ctx.lineTo(6, 16); ctx.closePath(); ctx.fill();
  if (fx === 'meteor') { ctx.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const sx = ((i * 37) % 34) - 17, sy = ((i * 53) % 30) - 15; ctx.globalAlpha = .4 + .6 * (Math.sin(age * 3 + i * 1.9) + 1) / 2; ctx.fillRect(sx - 1, sy - .5, 2, 1); } ctx.globalAlpha = 1; }
  ctx.font = '24px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.__noEmo = 1; ctx.fillText(EMOTES[f.em] || '', 0, 1); ctx.__noEmo = 0;      // emotes stay the phone's own emoji (no logo)
  ctx.restore();
}
function emoteWheel(open) {
  const w = document.getElementById('emoteWheel');
  if (open === undefined) open = w.hidden;
  if (!open || state !== 'play') { w.hidden = true; return; }
  w.textContent = ''; w.setAttribute('data-noemo', '');
  const list = (COS.emo && COS.emo.length ? COS.emo : [0, 1, 2, 3, 4, 5, 6, 7]);
  list.forEach((ei, k) => {
    const a = -Math.PI / 2 + k * 2 * Math.PI / list.length, b = document.createElement('button');
    b.type = 'button'; b.textContent = EMOTES[ei]; b.title = (k + 1) + '번';
    b.style.left = 'calc(50% + ' + Math.round(Math.cos(a) * 78) + 'px - 24px)'; b.style.top = 'calc(50% + ' + Math.round(Math.sin(a) * 78) + 'px - 24px)';
    b.addEventListener('click', e => { e.stopPropagation(); wantEmote(ei); emoteWheel(false); });
    w.append(b);
  });
  w.hidden = false;
}

/* chat */
const CHAT_MAX = 60;
const cleanChat = s => String(s || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, CHAT_MAX);
function showChat(f, text) {
  if (!f || !text) return;
  f.chat = text; f.chatT = time + 4.5;
  const box = document.getElementById('chatFeed'), d = document.createElement('div'), n = document.createElement('b');
  n.textContent = (f.nick || f.h0.name) + ': '; n.className = f.team === VIEW ? 'b' : 'r';
  const tx = document.createElement('span'); tx.setAttribute('data-noi18n', ''); tx.textContent = text; I18N.keep(text);      // what a person typed stays as typed
  d.append(n, tx); box.append(d);
  while (box.children.length > 6) box.firstChild.remove();
  setTimeout(() => d.remove(), 12000);
}
function hostChat(f, text) { text = cleanChat(text); if (!text || !f) return; if (time < (f.chatCd || 0)) return; f.chatCd = time + .6; evt(['c', fighters.indexOf(f), text]); showChat(f, text); }
function sendChat(text) {
  text = cleanChat(text); if (!text) return;
  if (NET.role === 'guest') { try { NET.hostConn.send({ t: 'chat', x: text }); } catch (e) { quietErr(e); } return; }
  hostChat(player, text);
}
function chatOpen(open) {
  const bar = document.getElementById('chatBar'), inp = document.getElementById('chatInput');
  if (open && state === 'play') { bar.hidden = false; inp.value = ''; for (const k in keys) keys[k] = false; mouse.down = false; setTimeout(() => inp.focus(), 0); }
  else { bar.hidden = true; inp.blur(); }
}
function drawChatBubble(f) {
  if (!f.chat || !(f.chatT > time) || f.dead || f.form === 'gone' || f.form === 'sub') return;
  const a = Math.min(1, (f.chatT - time) / .4), y = f.y - 104 - (f.em != null && f.emT > time ? 50 : 0);
  ctx.save(); ctx.globalAlpha = a; ctx.font = '600 14px "IBM Plex Sans KR", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.min(260, ctx.measureText(f.chat).width + 18);
  ctx.fillStyle = 'rgba(12,14,19,.88)'; ctx.strokeStyle = TC(f.team); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(f.x - w / 2, y - 14, w, 28, 9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8eaf0'; ctx.fillText(f.chat, f.x, y, w - 14);
  ctx.restore();
}

/* the end screen: my side on the left, the other side on the right; the winners do their pose, the losers slump */
let winRun = 0;
function winScreen(won, draw) {
  const cvs = document.getElementById('winCanvas'), c = cvs.getContext('2d'), run = ++winRun, Wc = cvs.width, Hc = cvs.height; c.clearRect(0, 0, Wc, Hc);
  const mine = fighters.filter(f => f && f.team === VIEW), rt = curMode === 'star' || curMode === 'ko3' ? score.map((v, t) => t).filter(t => t !== VIEW).sort((a, b) => (score[b] | 0) - (score[a] | 0))[0] : curMode === 'hot4' ? [0, 1, 2, 3].filter(t => t !== VIEW).sort((a, b) => (score[b] | 0) - (score[a] | 0))[0] : curMode === 'duo' ? (RD.win >= 0 && RD.win !== VIEW ? RD.win : RD.out.filter(t => t !== VIEW).pop() ?? -1) : -1, theirs = fighters.filter(f => f && f.team !== VIEW && (rt < 0 || f.team === rt));      // 4팀 핫존: only the best other team stands opposite (투 레프트: the winning pair, or the pair that lasted longest)
  const figs = [];
  const place = (list, x0, x1, win) => { const n = list.length, sc = n >= 3 ? 1.15 : n === 2 ? 1.5 : 1.9; list.forEach((f, i) => figs.push({ f, win, x: x0 + (x1 - x0) * (n === 1 ? .5 : (i + .5) / n), sc, w: (x1 - x0) / n })); };
  place(mine, 10, Wc / 2 - 10, won || draw); place(theirs, Wc / 2 + 10, Wc - 10, !won || draw || ((curMode === 'solo' || curMode === 'star') && modeOutcome().place > 1));      // 원 레프트 / 리워드 헌터 2-3등: the real 1st poses as a winner too (user 2026-12-10)
  const conf = []; if (won) for (let i = 0; i < 90; i++) conf.push({ x: Math.random() * Wc, y: -Math.random() * Hc, vy: 40 + Math.random() * 70, vx: (Math.random() - .5) * 30, r: Math.random() * 6, vr: (Math.random() - .5) * 8, w: 5 + Math.random() * 5, h: 3 + Math.random() * 4, col: ['#ff5d73', '#ffd34d', '#5fff8a', '#4dd9ff', '#c17bff'][i % 5] });
  let last = performance.now();
  (function fr(now) {
    if (run !== winRun || (state !== 'over' && !(typeof soloOutShown !== 'undefined' && soloOutShown && state === 'play'))) return;      // 2026-12-10: a player knocked out early sees the result while the match goes on (state 'play'): draw it then too, or the canvas kept the LAST match's picture (old partner, win pose)
    const dt = Math.min(.05, (now - last) / 1000); last = now; const t = now / 1000;
    c.clearRect(0, 0, Wc, Hc);
    c.save(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(Wc / 2, 20); c.lineTo(Wc / 2, Hc - 10); c.stroke(); c.restore();
    for (const q of conf) { q.y += q.vy * dt; q.x += q.vx * dt; q.r += q.vr * dt; if (q.y > Hc + 10) { q.y = -10; q.x = Math.random() * Wc; } c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.col; c.fillRect(-q.w / 2, -q.h / 2, q.w, q.h * Math.abs(Math.cos(q.r * 2)) + 1); c.restore(); }
    for (const g of figs) {
      const f = g.f, wid = f.h0.id, sk = skinOf(f.cos, wid), tint = sk ? COSMETICS[sk].tint : undefined, col = bodyColor(f.cos, TC(f.team));
      c.save(); c.translate(g.x, Hc - 34); c.scale(g.sc, g.sc);
      c.shadowColor = col; c.shadowBlur = 10; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
      try { WP_COS = f.cos || {}; if (g.win) drawWinPose(c, (f.cos && f.cos.pose) || 'pose_cheer', t, wid, tint, conceptOfSkin(sk)); else drawLosePose(c, t, wid, tint, conceptOfSkin(sk)); } catch (e) { quietErr(e); }
      c.restore();
      c.save(); c.textAlign = 'center'; c.fillStyle = f === player ? '#ffd34d' : (f.nick ? nameColorFor(f.cos && f.cos.name) : '#8890a4');
      const nm = f.nick || f.h0.name, mw = Math.max(20, g.w - 14);      // each name stays inside its own figure's share of the width: a long one gets a smaller font, then is squeezed
      if (!g.fs) { g.fs = 13; c.font = '700 13px "IBM Plex Sans KR", sans-serif'; while (g.fs > 9 && c.measureText(nm).width > mw) { g.fs--; c.font = '700 ' + g.fs + 'px "IBM Plex Sans KR", sans-serif'; } }
      c.font = '700 ' + g.fs + 'px "IBM Plex Sans KR", sans-serif'; c.fillText(nm, g.x, Hc - 12, mw); c.restore(); WP_COS = null;
    }
    requestAnimationFrame(fr);
  })(last);
}

/* more emotes: Stickseum's shop emotes, then SeumArena's own (the thumbs down first). Only ever add at the END: an emote travels over the network as its number */
for (const [em, nm] of [...SHOP_EMOTES, ['👎', '역따봉'], ['❤', '하트'], ['👻', '유령'], ['💪', '근육'], ['🤣', '빵 터짐'], ['🙌', '만세'], ['💢', '빠직'], ['✨', '반짝'], ...(typeof MORE_EMOTES !== 'undefined' ? MORE_EMOTES : [])]) { const i = EMOTES.length; EMOTES.push(em); COSMETICS['emo_' + i] = { cat: 'emo', name: nm, price: 0, free: true, em, emIdx: i }; }
{ const i = EMOTES.length; EMOTES.push('🖕'); COSMETICS['emo_' + i] = { cat: 'emo', name: '쓰지 마세요', price: 0, free: true, em: '🖕', emIdx: i }; }      // user 2026-11-26 (developer tool): added at the END (emotes travel as numbers)
/* the 치장품 screen */
const COS_TABS = [['skin', '스킨'], ['bcol', '캐릭터 색'], ['name', '이름 색'], ['kfx', '킬 이펙트'], ['pose', '승리 포즈'], ['emo', '이모트']];
let cosTab = 'skin', cosBuy = null;      // cosBuy: the skin tapped once, waiting for the second tap that buys it
function cosEquipped(id) {
  const it = COSMETICS[id];
  if (it.cat === 'skin') return COS.skin[it.char] === id;
  if (it.cat === 'emo') return COS.emo.includes(it.emIdx);
  return COS[{ bcol: 'col', name: 'name', kfx: 'kfx', pose: 'pose' }[it.cat]] === id;
}
function cosToggle(id) {
  const it = COSMETICS[id];
  if (cosLocked(id)) {
    const p = cosPrice(id);
    if (COS.gold < p) { cosBuy = null; try { sfx(150, .12, 'square', .04); } catch (e) { quietErr(e); } const el = document.getElementById('cos-' + id); if (el) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); } return; }
    if (cosBuy !== id) { cosBuy = id; renderCos(); return; }
    cosBuy = null; COS.own.push(id); COS.gold -= p; if (it.cat === 'skin') COS.skin[it.char] = id; else COS[COS_SLOT[it.cat]] = id; try { sfx(880, .18, 'triangle', .06); } catch (e) { quietErr(e); }
    saveCos(); goldUi(); renderCos(); accountUi(); return;
  }
  cosBuy = null;
  if (it.cat === 'skin') { if (COS.skin[it.char] === id) delete COS.skin[it.char]; else COS.skin[it.char] = id; }
  else if (it.cat === 'emo') { const i = COS.emo.indexOf(it.emIdx); if (i >= 0) { if (COS.emo.length > 1) COS.emo.splice(i, 1); } else if (COS.emo.length >= 8) { try { sfx(150, .12, 'square', .04); } catch (e) { quietErr(e); } const el = document.getElementById('cos-' + id); if (el) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); } return; }      // the wheel is full: take one out first
    else COS.emo.push(it.emIdx); }
  else { const k = { bcol: 'col', name: 'name', kfx: 'kfx', pose: 'pose' }[it.cat]; COS[k] = COS[k] === id && it.cat !== 'pose' ? null : id; }
  saveCos(); renderCos(); accountUi();
}
function renderCos() {
  const tabs = document.getElementById('cosTabs'), grid = document.getElementById('cosGrid'), hint = document.getElementById('cosHint');
  tabs.textContent = '';
  for (const [k, nm] of COS_TABS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = nm; b.setAttribute('aria-pressed', String(k === cosTab)); b.addEventListener('click', () => { cosTab = k; cosBuy = null; renderCos(); }); tabs.append(b); }
  let ids = COS_IDS(cosTab); const deal = cosTab === 'skin' ? dealIds().filter(id => !skinOwned(id)) : [];      // today's cheaper skins come first, under their own heading
  if (cosTab === 'skin') {      // every character's skins, the picked character first
    const order = [chosen, ...Object.keys(HEROES).filter(h => h !== chosen)];
    ids = ids.filter(id => HEROES[COSMETICS[id].char] && !passLimited(id)).sort((a, b) => deal.includes(b) - deal.includes(a) || order.indexOf(COSMETICS[a].char) - order.indexOf(COSMETICS[b].char) || skinPrice(a) - skinPrice(b));
  }
  else if (cosTab === 'bcol' || cosTab === 'name' || cosTab === 'kfx') ids = ids.slice().sort((a, b) => skinPrice(a) - skinPrice(b));
  goldUi();
  hint.textContent = { skin: '스킨을 누르고 한 번 더 누르면 골드로 사요.', bcol: '몸 색을 바꿔요. 팀은 발밑 고리와 이름 색으로 구분돼요.', name: '머리 위 닉네임 색이에요.', kfx: '내가 상대를 쓰러뜨리면 터지는 효과예요.', pose: '이긴 경기가 끝나면 이 포즈로 춤춰요.', emo: '이모트 휠(V)에 넣을 이모트를 최대 8개 골라요.' }[cosTab];
  grid.textContent = '';
  if (!ids.length) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = '이 캐릭터는 스킨이 없어요.'; grid.append(p); }
  let grp = null;
  for (const id of ids) {
    const it = COSMETICS[id], b = document.createElement('button');
    const g = deal.includes(id) ? '*' : it.char;
    if (it.cat === 'skin' && g !== grp) { grp = g; const hd = document.createElement('h3'); hd.className = 'cosGrp' + (g === '*' ? ' deal' : ''); hd.textContent = g === '*' ? '오늘의 할인' : HEROES[g].name; grid.append(hd); }
    b.type = 'button'; b.className = 'cosCard'; b.id = 'cos-' + id; b.setAttribute('aria-pressed', String(cosEquipped(id)));
    const pv = document.createElement('div'); pv.className = 'cosPv';
    if (it.cat === 'emo') { pv.textContent = it.em; pv.setAttribute('data-noemo', ''); if (cosEquipped(id)) { const off = document.createElement('span'); off.className = 'cosOff'; off.textContent = '선택해제'; b.append(pv, off); } }
    else if (it.cat === 'kfx' || it.cat === 'pose') { const cv2 = document.createElement('canvas'); try { cosLive(cv2, id); } catch (e) { quietErr(e); } pv.append(cv2); }      // (the real effect / pose, moving)
    else if (it.cat === 'name') { pv.textContent = 'Aa'; setNameCol(pv, id); pv.style.fontWeight = '700'; }
    else { const cv2 = document.createElement('canvas'); try { drawItemPreview(cv2, id, performance.now()); } catch (e) { quietErr(e); } pv.append(cv2); }
    const nm = document.createElement('span'); nm.textContent = (deal.includes(id) ? HEROES[it.char].name + ' · ' : '') + it.name;
    b.append(pv, nm);
    if (cosLocked(id)) {
      const pr = document.createElement('span'), co = document.createElement('i'), p = cosPrice(id);
      pr.className = 'cosPrice' + (COS.gold < p ? ' poor' : ''); co.className = 'coin'; pr.append(co, cosBuy === id ? '구매 ' + p.toLocaleString('en-US') : p.toLocaleString('en-US'));
      if (p < skinPrice(id) && cosBuy !== id) { const was = document.createElement('s'); was.textContent = skinPrice(id).toLocaleString('en-US'); pr.prepend(was); b.classList.add('deal'); }
      b.classList.add('lock'); if (cosBuy === id) b.classList.add('buy'); b.append(pr);
    }
    b.addEventListener('click', () => cosToggle(id));
    grid.append(b);
  }
}
