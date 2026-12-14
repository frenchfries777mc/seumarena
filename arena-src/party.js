/* 파티 (user 2026-11-26): friends from frenchfries777.com who are in SeumArena right now play together.
   Up to 3 people. The leader (👑) picks the mode (no one-player-per-side modes) and presses start; the others follow into the same server room
   and the same team. An invite lasts 60 s. The party stays together after a match; when the leader leaves, the party breaks up.
   Messages: Supabase Realtime (the site's own project). Presence channel 'sa-online' (who is in the game, lobby or match) and one broadcast
   inbox per player 'sa-u-<uid>'. A message is only taken from someone on one's own accepted friend list (MYFR.fr, net.js).
   Test hook: window.__ptFake = { uid, name, fr: [uids], names: {uid: name} } swaps Realtime for a BroadcastChannel (3 tabs on one machine). */
const ptEl = id => document.getElementById(id);
const PT_MAX = 3, PT_INV_MS = 60000;
let PT = null;      // { id, lead, mem: [{ uid, n }], mode }
const PTI = { inv: [], sent: {}, me: '', name: '', on: {}, fr: [], names: {}, site: {}, last: '', busy: false };      // inv: invites received; sent: uid -> expiry; on: presence uid -> { st, n }
const ptSize = () => PT ? PT.mem.length : 1;
const ptLead = () => !!PT && PT.lead === PTI.me;
const ptIsMem = () => !!PT && PT.lead !== PTI.me;
const ptHello = () => PT && PT.mem.length > 1 ? { pt: PT.id, pn: PT.mem.length } : null;
const ptNewId = () => Math.random().toString(36).slice(2, 12).replace(/[^a-z0-9]/g, 'x').padEnd(8, 'x');
const ptEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ptCol = uid => ['#3fe0c5', '#ffd34d', '#b98cff', '#4da3ff', '#ff9a5d', '#ff7aa8'][[...String(uid)].reduce((a, c) => a + c.charCodeAt(0), 0) % 6];

/* ---------- transport ---------- */
const PTX = { ok: false, send() {}, track() {} };
function ptStart() {
  if (PTX.ok || DED) return;
  const F = window.__ptFake;
  if (F && isUid(F.uid)) {
    PTI.me = F.uid; PTI.name = F.name || '친구'; PTI.fr = (F.fr || []).filter(isUid); PTI.names = Object.assign({}, F.names || {});
    const bc = new BroadcastChannel('ptbus'), seen = {}; let st = 'lobby';
    bc.onmessage = ({ data: d }) => {
      if (!d) return;
      if (d.k === 'p') { seen[d.uid] = { st: d.st, n: d.n, at: Date.now() }; }
      else if (d.k === 'm' && d.to === PTI.me) ptIn(d.msg);
    };
    const beat = () => { bc.postMessage({ k: 'p', uid: PTI.me, st, n: PTI.name }); const now = Date.now(), on = {}; for (const u in seen) if (now - seen[u].at < 7000) on[u] = seen[u]; PTI.on = on; ptPres(); };
    setInterval(beat, 1500); beat();
    Object.assign(PTX, { ok: true, send: (to, msg) => bc.postMessage({ k: 'm', to, msg: Object.assign({ from: PTI.me, n: PTI.name }, msg) }), track: s => { st = s; beat(); } });
    return;
  }
  const A = window.FFAuth, u = A && A.user && A.user(), sb = A && A.client && A.client();
  if (!u || !isUid(u.id) || !sb || typeof sb.channel !== 'function') return;
  PTI.me = u.id; PTI.name = (typeof PROF === 'object' && PROF.name) || '친구';
  let st = 'lobby', pres = null, box = null; const out = {};
  try {
    pres = sb.channel('sa-online', { config: { presence: { key: u.id } } });
    pres.on('presence', { event: 'sync' }, () => {
      const s = pres.presenceState(), on = {};
      for (const k in s) { const a = s[k] && s[k][0]; if (isUid(k) && a) on[k] = { st: a.st === 'play' ? 'play' : 'lobby', n: typeof a.n === 'string' ? a.n.slice(0, 24) : '' }; }
      PTI.on = on; ptPres();
    });
    pres.subscribe(s => { if (s === 'SUBSCRIBED') try { pres.track({ st, n: PTI.name }); } catch (e) { quietErr(e); } });
    box = sb.channel('sa-u-' + u.id, { config: { broadcast: { self: false } } });
    box.on('broadcast', { event: 'm' }, ({ payload }) => ptIn(payload));
    box.subscribe();
  } catch (e) { quietErr(e); return; }
  const chan = to => {      // a friend's inbox, joined once and kept
    if (out[to]) return out[to];
    const c = sb.channel('sa-u-' + to, { config: { broadcast: { self: false, ack: false } } }); const q = [];
    out[to] = { c, q, ready: false };
    c.subscribe(s => { if (s === 'SUBSCRIBED') { out[to].ready = true; for (const p of q.splice(0)) c.send({ type: 'broadcast', event: 'm', payload: p }); } });
    return out[to];
  };
  Object.assign(PTX, { ok: true,
    send: (to, msg) => { if (!isUid(to)) return; const o = chan(to), p = Object.assign({ from: PTI.me, n: PTI.name }, msg); if (o.ready) o.c.send({ type: 'broadcast', event: 'm', payload: p }); else o.q.push(p); },
    track: s => { st = s; try { pres.track({ st, n: PTI.name }); } catch (e) { quietErr(e); } } });
}
/* friends list + names (profiles) + who is on the site (ff_presence, last 3 minutes) */
async function ptFriends() {
  if (window.__ptFake) return;
  try { await netFriends(); } catch (e) { quietErr(e); }
  PTI.fr = MYFR.fr.slice();
  if (!MYFR.tok || !PTI.fr.length) return;
  const H = { apikey: typeof ACH_KEY === 'string' ? ACH_KEY : '', Authorization: 'Bearer ' + MYFR.tok }, ids = PTI.fr.slice(0, 200).join(','), B = 'https://kebsbuvuutilitwlvxzv.supabase.co/rest/v1/';
  try { const r = await fetch(B + 'profiles?select=id,username,display_name&id=in.(' + ids + ')', { headers: H, cache: 'no-store' }); if (r.ok) for (const p of await r.json()) if (p && isUid(p.id)) PTI.names[p.id] = String(p.display_name || p.username || '친구').slice(0, 24); } catch (e) { quietErr(e); }
  try { const since = new Date(Date.now() - 180000).toISOString(), r = await fetch(B + 'ff_presence?select=user_id,at&user_id=in.(' + ids + ')&at=gte.' + since, { headers: H, cache: 'no-store' }); PTI.site = {}; if (r.ok) for (const p of await r.json()) if (p && isUid(p.user_id)) PTI.site[p.user_id] = 1; } catch (e) { quietErr(e); }
}
const ptFriend = uid => PTI.fr.includes(uid);
const ptName = uid => uid === PTI.me ? PTI.name : (PTI.on[uid] && PTI.on[uid].n) || PTI.names[uid] || '친구';

/* ---------- party state ---------- */
function ptSendAll(msg, skip) { if (!PT) return; for (const m of PT.mem) if (m.uid !== PTI.me && m.uid !== skip) PTX.send(m.uid, msg); }
function ptShare() { if (!ptLead()) return; PT.mode = modeSel; ptSendAll({ t: 'st', pt: PT }); ptUi(); }
function ptEnd(note) {
  const was = PT; PT = null; PTI.sent = {};
  if (was && NET.phase !== 'idle' && state !== 'play' && ptEl('roomScreen').classList.contains('active') && !NET.role) { netReset(); showScreen('menuScreen'); }      // was waiting for the leader's room
  ptUi(); if (note) ptNote(note);
}
function ptLeave() {
  if (!PT) return;
  if (ptLead()) { ptSendAll({ t: 'bye', pid: PT.id }); ptEnd('파티를 해산했어요.'); }
  else { PTX.send(PT.lead, { t: 'leave', pid: PT.id }); ptEnd('파티에서 나왔어요.'); }
}
function ptInvite(uid) {
  if (!PTX.ok || !ptFriend(uid) || ptIsMem() || ptSize() >= PT_MAX) return;
  if (!PT) PT = { id: ptNewId(), lead: PTI.me, mem: [{ uid: PTI.me, n: PTI.name }], mode: modeSel };
  const exp = Date.now() + PT_INV_MS; PTI.sent[uid] = exp;
  PTX.send(uid, { t: 'inv', pid: PT.id, exp, ms: PT_INV_MS });
  ptUi(); ptList();
}
/* everything that arrives (only from friends) */
function ptIn(m) {
  if (!m || typeof m !== 'object' || !isUid(m.from) || m.from === PTI.me || !ptFriend(m.from) && !(PT && PT.mem.some(x => x.uid === m.from))) return;
  const from = m.from, nm = typeof m.n === 'string' ? m.n.slice(0, 24) : '';
  if (nm) PTI.names[from] = nm;
  if (m.t === 'inv') {
    if (typeof m.pid !== 'string' || (PT && PT.mem.length > 1)) return;      // already in a party with someone: the invite is dropped
    const ms = Math.max(1000, Math.min(PT_INV_MS, +m.ms || PT_INV_MS));
    PTI.inv = PTI.inv.filter(x => x.from !== from); PTI.inv.push({ from, pid: m.pid, until: Date.now() + ms }); ptToast(); ptUi();
  } else if (m.t === 'acc') {
    if (!ptLead() || m.pid !== PT.id) return;
    const ok = PTI.sent[from] && PTI.sent[from] > Date.now() && PT.mem.length < PT_MAX && !PT.mem.some(x => x.uid === from) && NET.phase === 'idle';
    delete PTI.sent[from];
    if (!ok) { PTX.send(from, { t: 'no', pid: m.pid }); return; }
    PT.mem.push({ uid: from, n: nm || ptName(from) }); ptFixMode(); ptShare(); ptList(); ptNote(ptName(from) + '님이 파티에 들어왔어요.');
  } else if (m.t === 'dec') { if (PTI.sent[from]) { delete PTI.sent[from]; ptList(); ptNote(ptName(from) + '님이 초대를 거절했어요.'); } ptCleanSolo(); }
  else if (m.t === 'no') { if (PT && PT.id === m.pid && ptIsMem()) ptEnd('파티에 들어가지 못했어요 (자리가 없거나 초대가 끝났어요).'); }
  else if (m.t === 'st') {
    const p = m.pt; if (!p || typeof p.id !== 'string' || p.lead !== from || !Array.isArray(p.mem)) return;
    const mem = p.mem.filter(x => x && isUid(x.uid)).slice(0, PT_MAX).map(x => ({ uid: x.uid, n: typeof x.n === 'string' ? x.n.slice(0, 24) : '' }));
    if (!mem.some(x => x.uid === PTI.me)) { if (PT && PT.id === p.id) ptEnd('파티에서 빠졌어요.'); return; }
    if (!PT || PT.id !== p.id || PT.lead !== from) return;      // only the party we accepted (stops a forged 'st' pulling us in)
    PT = { id: p.id, lead: from, mem, mode: typeof p.mode === 'string' ? p.mode : modeSel }; PTI.inv = []; ptToast();
    ptFollowMode(); ptUi();
  } else if (m.t === 'leave') {
    if (!ptLead() || m.pid !== PT.id) return;
    PT.mem = PT.mem.filter(x => x.uid !== from); ptNote(ptName(from) + '님이 파티에서 나갔어요.'); ptShare(); ptCleanSolo();
  } else if (m.t === 'bye') { if (PT && PT.id === m.pid && PT.lead === from) ptEnd('파티장이 나가서 파티가 깨졌어요.'); }
  else if (m.t === 'q') { if (PT && PT.lead === from && PT.id === m.pid) ptWaitLead(); }
  else if (m.t === 'stop') { if (PT && PT.lead === from && PT.id === m.pid && !NET.role && ptEl('roomScreen').classList.contains('active')) { netReset(); NET.phase = 'fallback'; roomUi('파티', '파티장이 방을 찾지 못했어요. 로비로 돌아가요.'); const tk = netToken; setTimeout(() => { if (tk === netToken) { NET.phase = 'idle'; showScreen('menuScreen'); } }, 2200); } }
  else if (m.t === 'go') { if (PT && PT.lead === from && PT.id === m.pid && Number.isInteger(m.k) && m.k >= 0 && m.k < NET_ROOMS) ptFollow(m.k, String(m.mode || '')); }
}
function ptCleanSolo() { if (ptLead() && PT.mem.length < 2 && !Object.values(PTI.sent).some(t => t > Date.now())) { PT = null; ptUi(); } }
function ptAccept(i) {
  const v = PTI.inv[i]; if (!v) return; PTI.inv.splice(i, 1);
  if (v.until < Date.now()) { ptToast(); ptNote('초대가 끝났어요.'); return; }
  if (PT && ptLead() && PT.mem.length > 1) { ptToast(); return; }
  if (NET.phase !== 'idle' || state === 'play') { ptToast(); ptNote('경기 중에는 파티에 들어갈 수 없어요.'); return; }
  PT = { id: v.pid, lead: v.from, mem: [{ uid: v.from, n: ptName(v.from) }, { uid: PTI.me, n: PTI.name }], mode: modeSel };      // until the leader's state arrives
  PTX.send(v.from, { t: 'acc', pid: v.pid });
  for (const o of PTI.inv) PTX.send(o.from, { t: 'dec', pid: o.pid }); PTI.inv = [];
  ptToast(); ptUi();
}
function ptDecline(i) { const v = PTI.inv[i]; if (!v) return; PTI.inv.splice(i, 1); PTX.send(v.from, { t: 'dec', pid: v.pid }); ptToast(); ptUi(); }

/* ---------- modes: the leader picks; nothing with fewer seats per side than the party ---------- */
const ptModeFits = m => !PT || PT.mem.length < 2 || ((m.per | 0) >= PT.mem.length && m.id !== 'rank' && m.id !== 'gw');      // 랭크전 = 1v1; 길드 대항전 = guild only
{
  const ok0 = typeof modeExtraOk === 'function' ? modeExtraOk : () => true, why0 = typeof modeLockText === 'function' ? modeLockText : () => '';
  modeExtraOk = m => ok0(m) && ptModeFits(m);
  modeLockText = m => !ptModeFits(m) && m.id !== 'gw' && (typeof modeOpen !== 'function' || modeOpen(m.id)) ? '파티로는 못 해요' : why0(m);
}
function ptFixMode() {      // the party grew: a mode that no longer fits changes to one that does (팀 아웃 first)
  const cur = MODE_LIST.find(x => x.id === modeSel); if (cur && modeOk(cur)) return;
  const t = MODE_LIST.find(x => x.id === 'team'); if (t && modeOk(t)) modeSel = 'team';
  mapByMode = {}; mapChoice = -1; modeApply(); savePrefs(); if (state === 'menu') setup(false);
}
function ptFollowMode() {
  if (!ptIsMem() || !PT.mode || PT.mode === modeSel || state === 'play') return;
  const m = MODE_LIST.find(x => x.id === PT.mode); if (!m) return;
  mapByMode = {}; modeSel = PT.mode; mapChoice = -1; modeApply(); savePrefs(); if (state === 'menu') setup(false);
  if (typeof updatePick === 'function') try { updatePick(); } catch (e) { quietErr(e); }
}

/* ---------- start: the leader searches, the members follow into the room it got ---------- */
{
  const start0 = startOnline;
  startOnline = function () {
    if (ptIsMem()) { ptNote('게임 시작은 파티장만 할 수 있어요.'); if (state !== 'menu') { VIEW = 0; state = 'menu'; setup(false); showScreen('menuScreen'); } return; }
    if (ptLead() && PT.mem.length > 1) {
      const cur = MODE_LIST.find(x => x.id === modeSel);
      if (!cur || !modeOk(cur)) { ptFixMode(); ptShare(); }
      const off = PT.mem.filter(x => x.uid !== PTI.me && !PTI.on[x.uid]);
      if (off.length && PTX.ok && !window.__ptFake) { /* presence can lag a moment: still go */ }
      ptShare(); ptSendAll({ t: 'q', pid: PT.id });
    }
    return start0.apply(this, arguments);
  };
  const give0 = netGiveUp;
  netGiveUp = function (why) { if (ptLead() && PT.mem.length > 1) ptSendAll({ t: 'stop', pid: PT.id }); return give0.apply(this, arguments); };
}
/* ===== 비공개 게임 (user 2026-12-08, mockup approved as drawn): a room with a code. The host makes it, others join with the code or by a friend's invite
   (one tap in the friend list sends it over the party inbox). Blue / red 3 seats each; tapping an empty seat moves you there. The host picks the mode and
   presses start: the host takes an EMPTY server room and locks it with the code (net.js hello pv / pvn / pvt), then everyone else follows into it and
   gets the team they sat in. Room talk: Supabase Realtime channel 'sa-pv-<code>' (test: BroadcastChannel when window.__ptFake is set).
   Online only: inside the artifact the server is blocked, so start says so. ===== */
const PV_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PV_LEN = 5, PV_SEATS = 3;
let PVR = null, PVJ = null;      // PVR: the room on this screen { code, host, mode, mem:[{id,n,t}], ch, seen:{} }; PVJ: what the next 'hello' tells the server
const pvHello = () => PVJ ? { pv: PVJ.code, pvn: PVJ.n, pvt: PVJ.t, pvm: PVJ.my || undefined, pvi: PVJ.mi >= 0 ? PVJ.mi : undefined } : {};
const pvMe = () => (typeof PTI === 'object' && PTI.me) || (pvMe.g || (pvMe.g = 'g' + Math.random().toString(36).slice(2, 10)));
const pvName = () => (typeof PTI === 'object' && PTI.name) || (typeof PROF === 'object' && PROF.name) || '게스트';
const pvEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pvCode = () => { let s = ''; for (let i = 0; i < PV_LEN; i++) s += PV_ABC[Math.floor(Math.random() * PV_ABC.length)]; return s; };
const pvCleanCode = v => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, PV_LEN);
const pvNote = t => { try { if (typeof leaveNote === 'function') leaveNote(t, 2600); } catch (e) { quietErr(e); } };
function pvChan(code, onMsg) {      // { send(msg), close() }
  if (window.__ptFake) { const bc = new BroadcastChannel('pv-' + code); bc.onmessage = ({ data }) => onMsg(data); return { send: m => bc.postMessage(m), close: () => bc.close() }; }
  const A = window.FFAuth, sb = A && A.client && A.client(); if (!sb || typeof sb.channel !== 'function') return null;
  const c = sb.channel('sa-pv-' + code, { config: { broadcast: { self: false, ack: false } } }), q = []; let ready = false;
  c.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload));
  c.subscribe(s => { if (s === 'SUBSCRIBED') { ready = true; for (const p of q.splice(0)) c.send({ type: 'broadcast', event: 'm', payload: p }); } });
  return { send: m => { if (ready) c.send({ type: 'broadcast', event: 'm', payload: m }); else q.push(m); }, close: () => { try { sb.removeChannel(c); } catch (e) { quietErr(e); } } };
}
const pvSend = m => { if (PVR && PVR.ch) PVR.ch.send(Object.assign({ from: pvMe(), n: pvName(), code: PVR.code }, m)); };
const pvSeatOk = (mem, t) => mem.filter(x => x.t === t).length < PV_SEATS;
const pvMyOk = mode => mode === 'team' || mode === 'duel';      // modes the map maker makes maps for
const pvMyName = code => { const m = code && typeof meDecode === 'function' ? meDecode(code) : null; return m ? (m.name || '내 맵') : ''; };
/* the room's map (user 2026-12-13 "비공개에서도 맵 선택하게 해"): the host picks on the lobby's own map screen, in every mode: 무작위, each map of the room's mode, then the
   host's saved maps of that mode. PVR.map = a map of the game (-1 = 무작위), PVR.my = one of the host's own maps (its code); only one of the two is set. */
const pvMapsOf = mode => { const md = MODE_LIST.find(x => x.id === mode); return md ? modeMapsOf(md).filter(i => MAPS[i] && !MAPS[i].my) : []; };
const pvMapName = () => PVR.my ? pvMyName(PVR.my) : PVR.map >= 0 && MAPS[PVR.map] && !MAPS[PVR.map].my ? MAPS[PVR.map].name : '무작위 맵';
const pvState = () => ({ t: 'st', mem: PVR.mem, mode: PVR.mode, host: pvMe(), my: PVR.my || '', map: PVR.my ? -1 : PVR.map });
function pvShare() { if (PVR && PVR.host) { PVR.mode = modeSel; if (PVR.my) { const m = typeof meDecode === 'function' ? meDecode(PVR.my) : null; if (!m || m.mode !== PVR.mode) PVR.my = ''; } if (!pvMapsOf(PVR.mode).includes(PVR.map)) PVR.map = -1; pvSend(pvState()); } pvDraw(); }
function pvPickMap() {      // host: open the map screen with this room's maps
  const mode = PVR.mode || modeSel;
  const own = pvMyOk(mode) && typeof meMyFor === 'function' ? meMyFor(mode).map(m => { const code = meCode(m); return { code, i: meUseCode(code, mode) }; }).filter(o => o.i >= 0) : [];
  const cur = own.find(o => o.code === PVR.my);
  pvShow(false); PVR.back = true;
  mapAskOpen([...new Set(pvMapsOf(mode).concat(own.map(o => o.i)))], cur ? cur.i : PVR.map, i => {
    if (!PVR) return;
    if (i != null && PVR.host) { const o = own.find(x => x.i === i); PVR.my = o ? o.code : ''; PVR.map = o ? -1 : i; pvShare(); }
    PVR.back = false; pvOpen(true);
  });
}
function pvIn(m) {
  if (!PVR || !m || typeof m !== 'object' || m.code !== PVR.code || typeof m.from !== 'string' || m.from === pvMe()) return;
  const nm = typeof m.n === 'string' ? m.n.slice(0, 24) : '게스트';
  PVR.seen[m.from] = Date.now();
  if (PVR.host) {
    if (m.t === 'join') {
      let x = PVR.mem.find(q => q.id === m.from);
      if (!x) { const t = pvSeatOk(PVR.mem, 0) ? 0 : pvSeatOk(PVR.mem, 1) ? 1 : -1; if (t < 0) { pvSend({ t: 'full', to: m.from }); return; } x = { id: m.from, n: nm, t }; PVR.mem.push(x); pvNote(nm + '님이 들어왔어요.'); }
      pvShare();
    } else if (m.t === 'mv') { const x = PVR.mem.find(q => q.id === m.from), t = m.to === 1 ? 1 : 0; if (x && x.t !== t && pvSeatOk(PVR.mem, t)) { x.t = t; pvShare(); } }
    else if (m.t === 'leave') { PVR.mem = PVR.mem.filter(q => q.id !== m.from); pvShare(); }
    else if (m.t === 'hb' && !PVR.mem.some(q => q.id === m.from)) pvSend({ t: 'gone', to: m.from });
  } else {
    if (m.t === 'st' && Array.isArray(m.mem) && m.host === m.from) {
      if (!m.mem.some(q => q && q.id === pvMe())) { if (PVR.in) { pvClose(); pvNote('방에서 나왔어요.'); } return; }
      const first = !PVR.in; PVR.in = true; PVR.hostId = m.from; PVR.mem = m.mem.filter(q => q && typeof q.id === 'string').slice(0, PV_SEATS * 2).map(q => ({ id: q.id, n: String(q.n || '').slice(0, 24), t: q.t === 1 ? 1 : 0 }));
      if (typeof m.mode === 'string' && m.mode !== modeSel && MODE_LIST.some(x => x.id === m.mode)) { modeSel = m.mode; try { mapByMode = {}; mapChoice = -1; modeApply(); savePrefs(); if (state === 'menu') setup(false); } catch (e) { quietErr(e); } }
      PVR.mode = m.mode; PVR.my = typeof m.my === 'string' && m.my.length < 3000 ? m.my : ''; PVR.map = Number.isInteger(m.map) && m.map >= 0 && m.map < MAPS.length ? m.map : -1; if (first) pvOpen(true); else pvDraw();
    } else if ((m.t === 'full' || m.t === 'gone') && m.to === pvMe()) { pvClose(); pvNote(m.t === 'full' ? '방이 가득 찼어요.' : '방에서 나왔어요.'); }
    else if (m.t === 'bye' && m.from === PVR.hostId) { pvClose(); pvNote('방장이 나가서 방이 없어졌어요.'); }
    else if (m.t === 'go' && m.from === PVR.hostId && Number.isInteger(m.k)) { const me = PVR.mem.find(q => q.id === pvMe()); PVJ = { code: PVR.code, n: PVR.mem.length, t: me ? me.t : 0 }; pvShow(false); PVR.back = true; ptFollow(m.k, String(m.mode || '')); }
    else if (m.t === 'off' && m.from === PVR.hostId) pvNote('비공개 게임은 사이트(frenchfries777.com)에서만 시작할 수 있어요.');
  }
}
function pvMake() {
  pvClose(); const code = pvCode();
  PVR = { code, host: true, in: true, mode: modeSel, map: -1, mem: [{ id: pvMe(), n: pvName(), t: 0 }], seen: {} };
  PVR.ch = pvChan(code, pvIn); if (!PVR.ch) { PVR = null; pvNote('온라인에 연결할 수 없어요.'); return; }
  pvShare(); pvOpen(true);
}
function pvJoin(code) {
  code = pvCleanCode(code); if (code.length !== PV_LEN) return;
  pvClose(); PVR = { code, host: false, in: false, mode: modeSel, map: -1, mem: [], seen: {} };
  PVR.ch = pvChan(code, pvIn); if (!PVR.ch) { PVR = null; pvNote('온라인에 연결할 수 없어요.'); return; }
  pvView('wait'); let n = 0;
  const ask = () => { if (!PVR || PVR.code !== code || PVR.in) return; if (++n > 6) { pvClose(); pvView('code'); pvNote('그 코드의 방을 찾지 못했어요.'); return; } pvSend({ t: 'join' }); setTimeout(ask, 800); };
  ask();
}
function pvClose() { if (!PVR) return; pvSend({ t: PVR.host ? 'bye' : 'leave' }); try { PVR.ch && PVR.ch.close(); } catch (e) { quietErr(e); } PVR = null; PVJ = null; pvShow(false); }
function pvStart() {
  if (!PVR || !PVR.host) return;
  if (NET_OFFLINE) { pvSend({ t: 'off' }); pvNote('비공개 게임은 사이트(frenchfries777.com)에서만 시작할 수 있어요.'); return; }
  { const md = modeEntry(PVR.mode || modeSel), per = md && md.teams === 2 ? md.per | 0 : 0, k = [0, 0]; let ch = false;      // a side only holds `per` players (듀얼 배틀: 1): the others go to the other side, else the server room gives them no fighter and they never start
    if (per > 0) for (const q of PVR.mem) { const t = q.t === 1 ? 1 : 0; if (k[t] >= per && k[1 - t] < per) { q.t = 1 - t; ch = true; } k[q.t === 1 ? 1 : 0]++; }
    if (ch) pvShare(); }
  const me = PVR.mem.find(q => q.id === pvMe());
  PVJ = { code: PVR.code, n: PVR.mem.length, t: me ? me.t : 0, my: PVR.my || '', mi: PVR.my ? -1 : PVR.map }; PVR.back = true; pvShow(false);
  startOnline();
}
function pvJoined(k) {      // net.js becomeGuest: the host got its server room, so it calls the others in
  if (PVR && PVR.host && PVJ) pvSend({ t: 'go', k, mode: NET.mode });
  PVJ = null;
}
/* ---------- invites: through the party inbox (friends only) ---------- */
const PVI = { sent: {}, got: null };
function pvInvite(uid) { if (!PVR || !PTX.ok || !ptFriend(uid)) return; PVI.sent[uid] = Date.now() + 60000; PTX.send(uid, { t: 'pvinv', code: PVR.code }); pvDraw(); }
{ const pi = ptIn; ptIn = function (m) {
    const r = pi.apply(this, arguments);
    try { if (m && m.t === 'pvinv' && isUid(m.from) && ptFriend(m.from) && typeof m.code === 'string' && pvCleanCode(m.code).length === PV_LEN && !(PVR && PVR.code === m.code)) { PVI.got = { from: m.from, n: (typeof m.n === 'string' && m.n.slice(0, 24)) || ptName(m.from), code: pvCleanCode(m.code), until: Date.now() + 60000 }; pvToast(); } } catch (e) { quietErr(e); }
    return r;
  }; }
function pvToast() {
  const t = ptEl('pvToast'); if (!t) return; const g = PVI.got;
  if (!g || g.until < Date.now() || state === 'play') { t.hidden = true; if (g && g.until < Date.now()) PVI.got = null; return; }
  const pct = Math.max(0, Math.min(100, (g.until - Date.now()) / 600));
  const h = ptAvatar(g.from) + '<div class="ptTm"><div class="ptMsg"><b></b>님이 비공개 게임에 초대했어요</div><div class="ptBar"><i style="width:' + pct + '%"></i></div></div><button type="button" class="ptB g" data-pv="no">거절</button><button type="button" class="ptB" data-pv="yes">참가</button>';
  t.innerHTML = h; t.querySelector('b').textContent = g.n; t.hidden = false;
}
/* ---------- screen (the mockup: entry / room / code; the room has the friend list on the right) ---------- */
function pvShow(on) { const w = ptEl('pvWin'); if (w) w.hidden = !on; }
function pvOpen(room) { pvView(room ? 'room' : 'entry'); pvShow(true); }
let pvV = 'entry';
function pvView(v) { pvV = v; pvDraw(true); pvShow(true); }
const PV_HERO = c => '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="14" r="8" fill="' + c + '"/><rect x="17.5" y="20" width="5" height="12" rx="2.5" fill="' + c + '"/><path d="M20 31l-6 8M20 31l6 8M20 24l9-3" stroke="' + c + '" stroke-width="4" stroke-linecap="round"/></svg>';
function pvDraw(force) {
  const w = ptEl('pvWin'); if (!w) return; const box = w.querySelector('.pvIn');
  let h = '';
  if (pvV === 'entry') h = '<div class="pvCard pvE"><div class="pvHd"><div class="pvT">비공개 게임</div><button class="pvX" type="button" data-pv="x" aria-label="닫기">✕</button></div><div class="pvTwo"><button type="button" class="pvBig mk" data-pv="make"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="15" rx="3" fill="#3fe0c5"/><path d="M12 9v7M8.5 12.5h7" stroke="#0b2a25" stroke-width="2.6" stroke-linecap="round"/></svg>방 만들기</button><button type="button" class="pvBig cd" data-pv="code"><svg viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="10" rx="3" fill="#b98cff"/><circle cx="7" cy="12" r="1.6" fill="#241550"/><circle cx="12" cy="12" r="1.6" fill="#241550"/><circle cx="17" cy="12" r="1.6" fill="#241550"/></svg>코드로 입장</button></div></div>';
  else if (pvV === 'code' || pvV === 'wait') h = '<div class="pvCard pvC"><div class="pvHd"><div class="pvT">코드로 입장</div></div><label class="pvBoxes">' + Array.from({ length: PV_LEN }, (_, i) => '<span class="pvBx" data-i="' + i + '"></span>').join('') + '<input id="pvCodeIn" maxlength="' + PV_LEN + '" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="방 코드"' + (pvV === 'wait' ? ' disabled' : '') + '></label><div class="pvBtns"><button type="button" class="ptB g pvW" data-pv="back">취소</button><button type="button" class="ptB pvW2" data-pv="enter"' + (pvV === 'wait' ? ' disabled' : '') + '>' + (pvV === 'wait' ? '찾는 중' : '입장') + '</button></div></div>';
  else if (PVR) {
    const md = MODE_LIST.find(x => x.id === (PVR.mode || modeSel)), host = PVR.host;
    h = '<div class="pvCard pvR"><div class="pvHd"><div class="pvT">비공개 게임</div><button type="button" class="pvMode" data-pv="mode"' + (host ? '' : ' disabled') + '>' + pvEsc(md ? md.name : '') + (md && md.size ? ' · ' + pvEsc(md.size) : '') + (host ? ' ▾' : '') + '</button>' + '<button type="button" class="pvMode pvMap" data-pv="map"' + (host ? '' : ' disabled') + '>' + pvEsc(pvMapName()) + (host ? ' ▾' : '') + '</button></div>'
      + '<div class="pvCodeRow"><span class="pvCl">방 코드</span><b class="pvCode">' + pvEsc(PVR.code) + '</b><button type="button" class="ptB pvCopy" data-pv="copy">복사</button></div><div class="pvTeams">';
    for (const t of [0, 1]) {
      h += '<div class="pvTeam"><span class="pvTag t' + t + '">' + (t ? '레드' : '블루') + '</span>';
      const ms = PVR.mem.filter(q => q.t === t);
      for (let i = 0; i < PV_SEATS; i++) { const q = ms[i]; const c = t ? '#ff5d5d' : '#4d9dff';
        h += q ? '<div class="pvSlot" style="--c:' + c + '"><span class="pvAv">' + PV_HERO(c) + '</span><span class="pvNm">' + pvEsc(q.id === pvMe() ? pvName() : q.n) + '</span>' + (q.id === (host ? pvMe() : PVR.hostId) ? '<span class="pvCr">👑</span>' : '') + '</div>'
          : '<button type="button" class="pvSlot e" data-pv="seat" data-t="' + t + '">+ ' + (PVR.mem.find(x => x.id === pvMe() && x.t !== t) ? '이동' : '초대') + '</button>'; }
      h += '</div>';
    }
    h += '</div><div class="pvFoot"><button type="button" class="ptB r" data-pv="leave">방 나가기</button>' + (host ? '<button type="button" class="pvGo" data-pv="start"><span>▶ 게임 시작</span></button>' : '<span class="pvWaitT">방장이 시작하기를 기다리는 중</span>') + '</div></div>';
    h += '<div class="pvCard pvF"><div class="pvT pvT2">친구 초대</div><div class="pvFl">';
    if (!PTX.ok) h += '<div class="ptEmpty">로그인하면 친구를 초대할 수 있어요.</div>';
    else if (!PTI.fr.length) h += '<div class="ptEmpty">아직 친구가 없어요.</div>';
    else {
      const now = Date.now(), rank = u => PVR.mem.some(q => q.id === u) ? 0 : PTI.on[u] ? (PTI.on[u].st === 'play' ? 2 : 1) : 3;
      for (const u of PTI.fr.slice().sort((a, b) => rank(a) - rank(b))) { const r = rank(u), sent = PVI.sent[u] > now;
        const st = r === 0 ? '<span class="on">방에 있어요</span>' : r === 1 ? '로비' : r === 2 ? '<span class="busy">경기 중</span>' : '오프라인';
        const b = r === 0 ? '<span class="pvOk">✓</span>' : sent ? '<button type="button" class="ptB g" disabled>보냄 ' + Math.ceil((PVI.sent[u] - now) / 1000) + '</button>' : '<button type="button" class="ptB" data-pv="inv" data-u="' + u + '"' + (r === 1 ? '' : ' disabled') + '>초대</button>';
        h += '<div class="ptFr' + (r === 3 ? ' off' : '') + '">' + ptAvatar(u) + '<div class="ptSt"><b>' + pvEsc(ptName(u)) + '</b><span>' + st + '</span></div>' + b + '</div>'; }
    }
    h += '</div></div>';
  }
  if (!force && box.dataset.h === h) return;
  const ae = document.activeElement, keep = ae && ae.id === 'pvCodeIn' ? ae.value : null;
  box.dataset.h = h; box.innerHTML = h; box.className = 'pvIn v-' + pvV;
  const ci = ptEl('pvCodeIn');
  if (ci) { if (keep != null) ci.value = keep; else if (pvV === 'wait' && PVR) ci.value = PVR.code; const fill = () => { const v = pvCleanCode(ci.value); if (ci.value !== v) ci.value = v; box.querySelectorAll('.pvBx').forEach((b, i) => { b.textContent = v[i] || ''; b.classList.toggle('on', i === v.length && pvV === 'code'); }); }; ci.oninput = fill; fill(); if (pvV === 'code') setTimeout(() => ci.focus(), 30);
    ci.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter' && !e.isComposing) pvJoin(ci.value); else if (e.key === 'Escape') pvView('entry'); }; }
}
(function pvInit() {
  if (DED) return;
  const css = document.createElement('style');
  css.textContent = `#pvWin{position:fixed;inset:0;z-index:71;background:rgba(5,4,14,.6);display:flex;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top,0px) + 12px) max(12px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 12px) max(12px,env(safe-area-inset-left,0px));color:#e8eaf0;font-family:'IBM Plex Sans KR',sans-serif}#pvWin[hidden]{display:none}
.pvIn{display:flex;gap:18px;align-items:stretch;justify-content:center;width:100%;max-height:100%}
.pvCard{background:#151a26;border-radius:20px;padding:26px 28px;display:flex;flex-direction:column;min-height:0}
.pvHd{display:flex;align-items:center;justify-content:space-between;gap:12px}.pvT{font:400 30px 'Black Han Sans','IBM Plex Sans KR',sans-serif;color:#cffff5}.pvT2{font-size:24px;margin-bottom:8px}
.pvX{border:0;background:none;color:#9aa3b5;font:700 22px sans-serif;width:44px;height:44px;cursor:pointer}
.pvE{width:min(720px,100%)}.pvTwo{display:flex;gap:22px;margin-top:26px}
.pvBig{flex:1;height:clamp(150px,36vh,300px);border:0;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;font:400 26px 'Black Han Sans','IBM Plex Sans KR',sans-serif;cursor:pointer}.pvBig svg{width:clamp(56px,10vh,92px);height:auto}.pvBig.mk{background:#12302c}.pvBig.cd{background:#241550}
.pvC{width:min(620px,100%);align-items:stretch}.pvBoxes{position:relative;display:flex;gap:14px;justify-content:center;margin:34px 0}
.pvBx{width:clamp(48px,9vw,72px);height:clamp(58px,11vw,88px);border-radius:12px;background:#0c0f17;display:grid;place-items:center;font:700 clamp(32px,6vw,52px) 'Rajdhani',sans-serif;color:#fff}.pvBx.on{background:#12302c;box-shadow:inset 0 -4px 0 #3fe0c5}
#pvCodeIn{position:absolute;inset:0;opacity:0;width:100%;font-size:16px;text-transform:uppercase}
.pvBtns{display:flex;gap:14px;justify-content:center}.pvW{width:160px;height:56px;font-size:17px}.pvW2{width:240px;height:56px;font-size:19px}
.ptB:disabled{opacity:.5;cursor:default}
.pvR{width:min(900px,62vw)}.pvF{width:min(420px,32vw)}
.pvMode{border:0;border-radius:10px;background:#2a1a52;color:#d9b8ff;font:700 16px 'IBM Plex Sans KR',sans-serif;padding:8px 14px;cursor:pointer}.pvMode:disabled{cursor:default}.pvHd .pvMode{margin-left:auto}.pvHd .pvMap{margin-left:0;background:#123a33;color:#9ff5e3}
.pvCodeRow{display:flex;align-items:center;gap:20px;margin-top:18px;background:#0c0f17;border-radius:16px;padding:12px 22px}.pvCl{color:#9aa3b5;font-weight:700}
.pvCode{font:700 clamp(34px,5vw,58px) 'Rajdhani',sans-serif;letter-spacing:.22em;color:#ffd34d}.pvCopy{margin-left:auto;width:110px;height:48px;font-size:16px}
.pvTeams{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:16px;flex:1;min-height:0}.pvTeam{display:flex;flex-direction:column;gap:10px}
.pvTag{align-self:flex-start;font-weight:700;font-size:14px;border-radius:8px;padding:3px 12px}.pvTag.t0{background:#14284d;color:#9fd0ff}.pvTag.t1{background:#3a1a24;color:#ffb0b0}
.pvSlot{display:flex;align-items:center;gap:12px;height:clamp(54px,9vh,84px);border-radius:14px;padding:0 14px;background:#1c2232;box-shadow:inset 6px 0 0 var(--c);font:700 17px 'IBM Plex Sans KR',sans-serif;color:#fff}
.pvSlot.e{background:none;box-shadow:none;border:3px dashed #2f3850;color:#5d6780;justify-content:center;cursor:pointer}
.pvAv{width:44px;height:44px;border-radius:50%;background:#0c0f17;display:grid;place-items:center;flex:none}.pvAv svg{width:34px;height:34px}.pvNm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pvCr{font-size:20px}
.pvFoot{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:18px}.pvFoot .ptB.r{height:48px;width:140px;font-size:15px}
.pvGo{border:0;cursor:pointer;width:min(360px,60%);height:72px;transform:skewX(-12deg);border-radius:3px;background:linear-gradient(100deg,#4d9dff,#8a5cf0 52%,#ff5d5d);font:400 26px 'Black Han Sans','IBM Plex Sans KR',sans-serif;color:#fff;letter-spacing:.06em}.pvGo>span{display:inline-block;transform:skewX(12deg)}
.pvWaitT{color:#9aa3b5;font-weight:700}
.pvFl{overflow-y:auto;min-height:0;flex:1;margin:0 -12px}.pvF .ptFr{padding:9px 12px}.pvF .ptFr.off{opacity:.5}.pvF .ptSt .busy{color:#ff9a5d}.pvOk{color:#3fe0c5;font-weight:800;font-size:20px;padding:0 10px}
#pvToast{position:fixed;z-index:76;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);display:flex;align-items:center;gap:14px;width:min(620px,calc(100vw - 32px));background:#151a26;border:3px solid #ffd34d;border-radius:16px;padding:12px 16px;color:#e8eaf0;font-family:'IBM Plex Sans KR',sans-serif}#pvToast[hidden]{display:none}#pvToast .ptAv{width:52px;height:52px}#pvToast .ptB{height:46px;padding:0 18px;font-size:15px}
@media (max-height:520px){.pvCard{padding:12px 14px;border-radius:14px}.pvT{font-size:20px}.pvT2{font-size:17px;margin-bottom:4px}.pvIn{gap:10px}.pvR{width:62vw}.pvF{width:34vw}
 .pvCodeRow{margin-top:8px;padding:4px 12px;gap:10px}.pvCode{font-size:28px}.pvCopy{width:60px;height:32px;font-size:13px}.pvTeams{gap:8px;margin-top:8px}.pvTeam{gap:6px}.pvTag{font-size:11px;padding:1px 8px}
 .pvSlot{height:42px;font-size:13px;gap:8px;padding:0 8px;box-shadow:inset 4px 0 0 var(--c)}.pvSlot.e{border-width:2px}.pvAv{width:30px;height:30px}.pvAv svg{width:24px;height:24px}
 .pvFoot{margin-top:8px}.pvFoot .ptB.r{height:36px;width:96px;font-size:12px}.pvGo{height:44px;font-size:18px}.pvMode{font-size:12px;padding:4px 8px}
 .pvF .ptFr{padding:5px 10px;gap:8px}.pvF .ptFr .ptAv{width:34px;height:34px}.pvF .ptSt b{font-size:13px}.pvF .ptSt span{font-size:11px}.pvF .ptB{padding:5px 10px;font-size:12px}
 .pvTwo{margin-top:12px}.pvBoxes{margin:14px 0}.pvW,.pvW2{height:44px}#pvToast{padding:6px 10px}#pvToast .ptAv{width:36px;height:36px}}
@media (max-width:640px) and (orientation:portrait){.pvIn{flex-direction:column;overflow-y:auto}.pvR,.pvF{width:100%}}`;
  document.head.append(css);
  const w = document.createElement('div'); w.id = 'pvWin'; w.hidden = true; w.innerHTML = '<div class="pvIn"></div>'; document.body.append(w);
  const t = document.createElement('div'); t.id = 'pvToast'; t.hidden = true; document.body.append(t);
  w.addEventListener('keydown', e => e.stopPropagation());
  w.addEventListener('click', e => {
    if (e.target === w) { if (!PVR) pvShow(false); return; }
    const b = e.target.closest('[data-pv]'); if (!b) return; const a = b.dataset.pv;
    if (a === 'x') pvShow(false);
    else if (a === 'make') pvMake();
    else if (a === 'code') pvView('code');
    else if (a === 'back') { if (PVR && !PVR.in) pvClose(); pvView('entry'); }
    else if (a === 'enter') { const ci = ptEl('pvCodeIn'); if (ci) pvJoin(ci.value); }
    else if (a === 'copy') { try { navigator.clipboard.writeText(PVR.code).then(() => pvNote('방 코드를 복사했어요.'), () => pvNote('방 코드: ' + PVR.code)); } catch (er) { pvNote('방 코드: ' + PVR.code); } }
    else if (a === 'leave') { pvClose(); pvView('entry'); pvShow(false); }
    else if (a === 'start') pvStart();
    else if (a === 'inv') pvInvite(b.dataset.u);
    else if (a === 'seat') { const to = +b.dataset.t, me = PVR && PVR.mem.find(q => q.id === pvMe());
      if (me && me.t !== to) { if (PVR.host) { if (pvSeatOk(PVR.mem, to)) { me.t = to; pvShare(); } } else pvSend({ t: 'mv', to }); } }
    else if (a === 'map' && PVR && PVR.host) pvPickMap();
    else if (a === 'mode' && PVR && PVR.host) { pvShow(false); PVR.back = true; const c = ptEl('modeChip'); if (c) c.click(); }
  });
  t.addEventListener('click', e => { const b = e.target.closest('[data-pv]'); if (!b) return; const g = PVI.got; PVI.got = null; t.hidden = true; if (b.dataset.pv === 'yes' && g && g.until > Date.now()) { if (state === 'play') return; pvJoin(g.code); } });
  setInterval(() => {
    pvToast();
    if (PVR) {
      const now = Date.now();
      if (PVR.host) { const gone = PVR.mem.filter(q => q.id !== pvMe() && (PVR.seen[q.id] || now) < now - 9000); if (gone.length) { PVR.mem = PVR.mem.filter(q => !gone.includes(q)); } if (PVR.mode !== modeSel || gone.length || !(now % 3)) pvShare(); else pvSend(pvState()); }
      else if (PVR.in) { pvSend({ t: 'hb' }); if (PVR.hostId && (PVR.seen[PVR.hostId] || now) < now - 10000) { pvClose(); pvNote('방장과 연결이 끊겼어요.'); } }
      const lobby = state === 'menu' && NET.phase === 'idle' && ptEl('menuScreen').classList.contains('active');
      if (PVR.back && lobby) { PVR.back = false; pvOpen(true); }
      if (!ptEl('pvWin').hidden) pvDraw();
    }
  }, 1000);
  if (typeof ptFriends === 'function') setInterval(() => { if (PVR && !ptEl('pvWin').hidden && PTX.ok) ptFriends().then(() => pvDraw(), () => {}); }, 30000);
  window.pvOpenMenu = () => { if (PVR) pvOpen(true); else pvOpen(false); if (PTX.ok && typeof ptFriends === 'function') ptFriends().then(() => pvDraw(), () => {}); };
})();

function ptJoined(k) { if (ptLead() && PT.mem.length > 1) ptSendAll({ t: 'go', pid: PT.id, k, mode: NET.mode }); }
function ptWaitLead() {      // the leader pressed start: this screen waits for the room number
  if (NET.role || state === 'play') return;
  if (state !== 'menu') { VIEW = 0; state = 'menu'; setup(false); }
  netReset(); ptFollowMode(); NET.mode = lobbyMode(); NET.max = modeMax(NET.mode); useMode(NET.mode);
  NET.phase = 'ptwait'; showScreen('roomScreen'); roomUi('파티', '파티장이 방을 찾고 있어요');
  const tk = netToken; setTimeout(() => { if (tk === netToken && NET.phase === 'ptwait') { NET.phase = 'idle'; showScreen('menuScreen'); ptNote('파티장이 방을 찾지 못했어요.'); } }, 60000);
}
function ptFollow(k, mode, tries = 0) {
  if (NET.role === 'guest' || state === 'play') return;
  if (state !== 'menu') { VIEW = 0; state = 'menu'; setup(false); }
  netReset(); netFriends();
  if (mode && PT) PT.mode = mode; ptFollowMode();
  NET.mode = mode && modeEntry(mode) ? mode : lobbyMode(); NET.max = modeMax(NET.mode); useMode(NET.mode);
  showScreen('roomScreen'); roomUi('파티', '파티장이 있는 방으로 들어가요');
  const tk = netToken, fail = why => { if (tk !== netToken) return; netGiveUp(why); };
  if (typeof Peer === 'undefined') { if (window.__peerLoad) { if (tries >= 2) return fail('온라인 모듈을 불러오지 못했어요.'); Promise.race([window.__peerLoad(), new Promise(r => setTimeout(r, 8000))]).then(() => { if (tk === netToken) ptFollow(k, mode, tries + 1); }); return; } return fail('온라인 모듈을 불러오지 못했어요.'); }      // (gives up after 3 tries instead of forever)
  let p; try { p = newPeer(undefined); } catch (e) { return fail('온라인에 연결할 수 없어요.'); }
  NET.peer = p; NET.phase = 'search'; keepAlive(p);
  const to = setTimeout(() => { if (tk === netToken && NET.phase === 'search') fail('파티장 방에 들어가지 못했어요.'); }, 9000);
  p.on('error', e => { if (tk === netToken && NET.phase === 'search' && (e.type === 'peer-unavailable' || !p.open)) { clearTimeout(to); fail('파티장 방에 들어가지 못했어요.'); } });
  p.on('open', () => {
    if (tk !== netToken) return;
    const c = p.connect(roomId(k), { reliable: true });
    c.on('open', () => { try { c.send(Object.assign({ ...(typeof pvHello === 'function' ? pvHello() : {}), t: 'hello', lite: NET_LITE ? 1 : 0, mode: NET.mode, hero: chosen, lo: loadoutOf(chosen), name: netName(), cos: myCos(chosen), line: myDuelLine(), uid: MYFR.uid || PTI.me || undefined, fr: MYFR.uid ? MYFR.fr.slice(0, 560) : PTI.fr.slice(0, 560) }, ptHello())); } catch (e) { quietErr(e); } });
    c.on('data', m => {
      if (tk !== netToken || !m) return;
      if (NET.hostConn === c) return guestMsg(m);
      if (m.t === 'welcome') { clearTimeout(to); becomeGuest(c, k, m); }
      else if (m.t === 'busy') { clearTimeout(to); fail('파티장 방이 가득 찼어요.'); }
    });
    c.on('close', () => { if (tk !== netToken) return; if (NET.hostConn === c) return guestLink(); if (NET.phase === 'search') { clearTimeout(to); fail('파티장 방에 들어가지 못했어요.'); } });
  });
}

/* ---------- who is still in a lobby (user 2026-12-12 "게임에 있는 사람들이 모두 매칭중이면 3초"; net.js waitApply reads LOBBY) ----------
   Signed-in players already say 'lobby' / 'play' on 'sa-online'. Players without a login say the same on 'sa-guests' (ptGuestPres), so they count too.
   A server room only listens to both (lobbyWatch) and counts the people whose state is not 'play' (searching and waiting in a room are 'play' already).
   Test hook: window.__ptFake = { guest: 1 } (a player without a login) / { srv: 1 } (the server room) use the BroadcastChannel instead of Realtime. */
let ptGuest = null;
function ptGuestPres(st) {
  if (DED) return;
  if (PTX.ok) { if (ptGuest) { try { ptGuest.end(); } catch (e) { quietErr(e); } ptGuest = null; } return; }      // signed in: 'sa-online' says it
  if (!ptGuest) {
    const F = window.__ptFake, id = 'g' + Math.random().toString(36).slice(2, 12); let s = st;
    if (F) {
      if (!F.guest) return;
      const bc = new BroadcastChannel('ptbus'), beat = () => bc.postMessage({ k: 'g', id, st: s }), iv = setInterval(beat, 1500);
      ptGuest = { st: '', set(v) { s = v; beat(); }, end() { clearInterval(iv); bc.close(); } };
    } else {
      const A = window.FFAuth, sb = A && A.client && A.client(); if (!sb || typeof sb.channel !== 'function') return;
      let ch = null, up = false; const say = () => { try { const r = ch.track({ st: s }); if (r && r.catch) r.catch(() => {}); } catch (e) { quietErr(e); } };
      try { ch = sb.channel('sa-guests', { config: { presence: { key: id } } }); ch.subscribe(x => { up = x === 'SUBSCRIBED'; if (up) say(); }); } catch (e) { quietErr(e); return; }
      ptGuest = { st: '', set(v) { s = v; if (up) say(); }, end() { try { sb.removeChannel(ch); } catch (e) { quietErr(e); } } };
    }
  }
  if (ptGuest.st !== st) { ptGuest.st = st; ptGuest.set(st); }
}
function lobbyWatch() {       // the server room: how many people are in a lobby right now
  if (!DED || LOBBY.on) return;
  const F = window.__ptFake;
  if (F) {
    LOBBY.on = true; const bc = new BroadcastChannel('ptbus'), seen = {};
    bc.onmessage = ({ data: d }) => { if (d && (d.k === 'p' || d.k === 'g')) seen[d.k === 'p' ? d.uid : d.id] = { st: d.st, at: Date.now() }; };
    setInterval(() => { const now = Date.now(); let n = 0; for (const k in seen) { if (now - seen[k].at > 7000) delete seen[k]; else if (seen[k].st !== 'play') n++; } LOBBY.n = n; LOBBY.ok = true; }, 500);
    return;
  }
  const A = window.FFAuth, sb = A && A.client && A.client(); if (!sb || typeof sb.channel !== 'function') return;
  LOBBY.on = true; const C = { a: { n: 0, ok: false }, b: { n: 0, ok: false } }, upd = () => { LOBBY.n = C.a.n + C.b.n; LOBBY.ok = C.a.ok && C.b.ok; };
  for (const [name, c] of [['sa-online', C.a], ['sa-guests', C.b]]) {
    try {
      const ch = sb.channel(name); let tok = 0;
      ch.on('presence', { event: 'sync' }, () => { const s = ch.presenceState(); let n = 0; for (const k in s) { const a = s[k] && s[k][0]; if (a && a.st !== 'play') n++; } c.n = n; c.ok = true; upd(); });
      ch.subscribe(x => { const t = ++tok; if (x !== 'SUBSCRIBED') { c.ok = false; upd(); } else setTimeout(() => { if (t === tok && !c.ok) { c.ok = true; upd(); } }, 1500); });      // (joined and no list after 1.5 s: nobody is there)
    } catch (e) { quietErr(e); }
  }
}
/* ---------- presence: who is where; the leader gone = the party is over ---------- */
let ptGoneAt = {};
function ptPres() {
  const now = Date.now();
  if (!PT) { ptGoneAt = {}; return ptList(); }
  for (const m of PT.mem) { if (m.uid === PTI.me) continue; if (PTI.on[m.uid]) delete ptGoneAt[m.uid]; else if (!ptGoneAt[m.uid]) ptGoneAt[m.uid] = now; }
  if (ptIsMem() && ptGoneAt[PT.lead] && now - ptGoneAt[PT.lead] > 15000) { ptEnd('파티장이 나가서 파티가 깨졌어요.'); return; }      // the leader closed the game (no 'bye' got out)
  if (ptLead()) { const gone = PT.mem.filter(m => m.uid !== PTI.me && ptGoneAt[m.uid] && now - ptGoneAt[m.uid] > 15000); if (gone.length && NET.phase === 'idle') { PT.mem = PT.mem.filter(m => !gone.includes(m)); for (const g of gone) delete ptGoneAt[g.uid]; ptNote(gone.map(g => g.n || ptName(g.uid)).join(', ') + '님이 나갔어요.'); ptShare(); ptCleanSolo(); } }
  ptList();
}
addEventListener('pagehide', () => { if (PT && ptLead() && PT.mem.length > 1) ptSendAll({ t: 'bye', pid: PT.id }); else if (ptIsMem()) PTX.send(PT.lead, { t: 'leave', pid: PT.id }); });

/* ---------- UI ---------- */
const ptAvatar = (uid, cls) => '<span class="ptAv' + (cls ? ' ' + cls : '') + '" style="--c:' + ptCol(uid) + '"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="16" r="9" fill="var(--c)"/><path d="M20 25v10M12 30l8-5 8 5" stroke="var(--c)" stroke-width="4" stroke-linecap="round" fill="none"/></svg></span>';
const PT_ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="#3fe0c5" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-4 3.5-6 6.5-6s5.7 2 6.5 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14c3 0 5 1.8 5.5 5"/></svg>';
function ptNote(t) { if (typeof leaveNote === 'function') try { leaveNote(t, 2600); return; } catch (e) { quietErr(e); } }
function ptUi() {
  const box = ptEl('ptBox'), btn = ptEl('ptBtn'); if (!box || !btn) return;
  const menu = state === 'menu' && ptEl('menuScreen').classList.contains('active');
  const dot = ptEl('ptDot'); dot.hidden = !PTI.inv.length; dot.textContent = String(PTI.inv.length);
  btn.hidden = !PTX.ok;
  box.hidden = !PT || !menu;
  if (PT) {
    const lead = ptLead(), n = PT.mem.length;
    let h = '<div class="ptT"><span>파티 <b>' + n + '</b>/' + PT_MAX + '</span><span>' + (lead ? '👑 파티장' : '파티원') + '</span></div><div class="ptRow">';
    for (const m of PT.mem) h += '<div class="ptM">' + ptAvatar(m.uid).replace('</span>', (m.uid === PT.lead ? '<i class="ptCrown">👑</i>' : '') + '</span>') + '<span class="ptNm">' + ptEsc(m.uid === PTI.me ? PTI.name : m.n || ptName(m.uid)) + '</span></div>';
    if (lead && n < PT_MAX) h += '<div class="ptM"><button type="button" class="ptAv ptAdd" id="ptAddBtn" aria-label="친구 초대">+</button><span class="ptNm ptMut">초대</span></div>';
    h += '</div><button type="button" class="ptOut" id="ptOutBtn">' + (lead ? (n > 1 ? '파티 해산' : '초대 취소') : '파티 나가기') + '</button>';
    if (box.dataset.h !== h) { box.dataset.h = h; box.innerHTML = h; const a = ptEl('ptAddBtn'); if (a) a.onclick = ptOpen; ptEl('ptOutBtn').onclick = () => { if (ptLead() && PT.mem.length < 2) { PT = null; PTI.sent = {}; ptUi(); ptList(); } else ptLeave(); }; }
  }
  const mem = ptIsMem(), sb = ptEl('startBtn'), chip = ptEl('modeChip');
  if (sb) { sb.classList.toggle('ptWait', mem); const sp = sb.querySelector('span'); if (sp) { if (mem) { if (!sp.dataset.t0) sp.dataset.t0 = sp.textContent; sp.textContent = '파티장 대기'; } else if (sp.dataset.t0) { sp.textContent = sp.dataset.t0; delete sp.dataset.t0; } } }
  if (chip) chip.classList.toggle('ptLock', mem);
}
function ptOpen() { if (!PTX.ok) { ptNote('로그인하면 친구와 파티를 할 수 있어요.'); return; } ptEl('ptPanel').hidden = false; ptList(); ptFriends().then(ptList, ptList); }
function ptList() {
  const pan = ptEl('ptPanel'); if (!pan || pan.hidden) return;
  const now = Date.now(), rows = PTI.fr.map(uid => {
    const on = PTI.on[uid], inPt = PT && PT.mem.some(x => x.uid === uid), sent = PTI.sent[uid] > now;
    const k = inPt ? 0 : on ? (on.st === 'lobby' ? 1 : 2) : PTI.site[uid] ? 3 : 4;
    return { uid, on, inPt, sent, k };
  }).sort((a, b) => a.k - b.k || ptName(a.uid).localeCompare(ptName(b.uid)));
  const nOn = rows.filter(r => r.on).length, full = ptSize() >= PT_MAX, mem = ptIsMem();
  let h = '<div class="ptSec">접속 중 ' + nOn + ' · 전체 ' + rows.length + '</div><div class="ptList">';
  if (!rows.length) h += '<div class="ptEmpty">아직 친구가 없어요.</div>';
  for (const r of rows) {
    const st = r.inPt ? '<span class="on">● 파티에 있어요</span>' : r.on ? '<span class="on">● SeumArena ' + (r.on.st === 'lobby' ? '로비' : '경기 중') + '</span>' : PTI.site[r.uid] ? '<span class="site">● 사이트 접속 중</span>' : '<span>오프라인</span>';
    let b;
    if (r.inPt) b = '<button class="ptB g" disabled>파티원</button>';
    else if (!r.on) b = '<button class="ptB g" disabled>' + (PTI.site[r.uid] ? '게임 밖' : '오프라인') + '</button>';
    else if (r.on.st !== 'lobby') b = '<button class="ptB g" disabled>경기 중</button>';
    else if (r.sent) b = '<button class="ptB g" disabled>초대 보냄 ' + Math.ceil((PTI.sent[r.uid] - now) / 1000) + '</button>';
    else if (mem || full) b = '<button class="ptB g" disabled>' + (mem ? '파티장만' : '가득 참') + '</button>';
    else b = '<button class="ptB" data-inv="' + r.uid + '">초대</button>';
    h += '<div class="ptFr">' + ptAvatar(r.uid, r.on ? '' : 'off') + '<div class="ptSt"><b>' + ptEsc(ptName(r.uid)) + '</b>' + st + '</div>' + b + '</div>';
  }
  h += '</div><div class="ptSec ptFoot">친구 추가와 요청은 frenchfries777.com에서</div>';
  const body = ptEl('ptPanelBody'); if (body.dataset.h === h) return; body.dataset.h = h; body.innerHTML = h;
  for (const b of body.querySelectorAll('[data-inv]')) b.onclick = () => ptInvite(b.dataset.inv);
}
function ptToast() {
  const t = ptEl('ptToast'); if (!t) return;
  const now = Date.now(); PTI.inv = PTI.inv.filter(v => v.until > now);
  const v = PTI.inv[0]; if (!v || state === 'play') { t.hidden = true; t.dataset.k = ''; return; }
  const k = v.from + v.pid;
  if (t.dataset.k !== k) {
    t.dataset.k = k;
    t.innerHTML = ptAvatar(v.from) + '<div class="ptTm"><div class="ptMsg"><b>' + ptEsc(ptName(v.from)) + '</b>님이 파티에 초대했어요</div><div class="ptSub"></div><div class="ptBar"><i></i></div></div><button class="ptB" type="button">수락</button><button class="ptB r" type="button">거절</button>';
    const bs = t.querySelectorAll('button'); bs[0].onclick = () => ptAccept(PTI.inv.indexOf(v)); bs[1].onclick = () => ptDecline(PTI.inv.indexOf(v));
  }
  const left = Math.max(0, v.until - now); t.querySelector('.ptSub').textContent = Math.ceil(left / 1000) + '초 뒤에 초대가 끝나요'; t.querySelector('.ptBar i').style.width = (left / PT_INV_MS * 100).toFixed(1) + '%';
  t.hidden = false;
}
(function ptInit() {
  if (DED) return;
  const css = document.createElement('style');
  css.textContent = `#topRight #ptBtn{pointer-events:auto;position:relative;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:56px;height:56px;margin:0;padding:0;border-radius:14px;border:2px solid #3fe0c5;background:linear-gradient(180deg,#13302f,#0c1e1d);box-shadow:0 4px 0 #0e5c52;color:#cffff5;font:800 11px/1 'IBM Plex Sans KR',sans-serif;cursor:pointer;transition:transform .08s ease}
#topRight #ptBtn:active{transform:translateY(2px)}#topRight #ptBtn[hidden]{display:none}#ptBtn svg{width:26px;height:26px}
#ptDot{position:absolute;top:-6px;right:-6px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:99px;background:#ff5d5d;color:#fff;font:700 11px/18px sans-serif;text-align:center}#ptDot[hidden]{display:none}
body.mob #topRight #ptBtn{order:98;width:46px;height:40px;border-radius:12px;box-shadow:0 3px 0 #0e5c52}body.mob #ptBtn svg{width:20px;height:20px}body.mob #ptBtn b{font-size:9px}
@media (max-width:520px){#topRight #ptBtn{width:46px;height:44px;border-radius:12px}#ptBtn svg{width:21px;height:21px}}
#ptBox{position:fixed;z-index:7;left:max(16px,env(safe-area-inset-left,0px));bottom:max(16px,env(safe-area-inset-bottom,0px));background:rgba(12,14,20,.8);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px 14px 8px;color:#e8eaf0;font-family:'IBM Plex Sans KR',sans-serif}
#ptBox[hidden]{display:none}
.ptT{display:flex;justify-content:space-between;gap:24px;font-size:13px;color:#9fb0cc;margin-bottom:8px}.ptT b{color:#ffd34d}
.ptRow{display:flex;gap:12px;align-items:flex-end}.ptM{display:flex;flex-direction:column;align-items:center;gap:4px}
.ptAv{position:relative;display:grid;place-items:center;width:56px;height:56px;box-sizing:border-box;border-radius:50%;background:#1c2232;border:3px solid var(--c,#3fe0c5);flex:none}.ptAv svg{width:70%;height:70%}.ptAv.off{opacity:.5}
.ptAdd{border-style:dashed;border-color:#6b7592;color:#9aa3b5;font:700 28px/1 sans-serif;cursor:pointer;padding:0}
.ptCrown{position:absolute;top:-17px;left:50%;transform:translateX(-50%);font-style:normal;font-size:18px}
.ptNm{font-size:13px;font-weight:700;text-shadow:0 1px 3px #000;white-space:nowrap;max-width:96px;overflow:hidden;text-overflow:ellipsis}.ptMut{color:#9aa3b5}
.ptOut{display:block;margin:8px auto 0;border:0;background:none;color:#ff9a9a;font:700 12px 'IBM Plex Sans KR',sans-serif;cursor:pointer;padding:2px 6px}
body.mob #ptBox{left:max(10px,env(safe-area-inset-left,0px));bottom:auto;top:calc(env(safe-area-inset-top,0px) + 54px);padding:6px 10px 4px;border-radius:12px}body.mob .ptAv{width:38px;height:38px;border-width:2px}body.mob .ptCrown{top:-13px;font-size:13px}body.mob .ptNm{font-size:11px;max-width:70px}body.mob .ptT{font-size:11px;margin-bottom:6px}body.mob .ptOut{font-size:11px;margin-top:4px}
#ptPanel{position:fixed;inset:0;z-index:70;background:rgba(5,6,10,.55);display:flex;justify-content:flex-end;align-items:flex-start;padding:calc(env(safe-area-inset-top,0px) + 76px) max(16px,env(safe-area-inset-right,0px)) 16px 16px;box-sizing:border-box}#ptPanel[hidden]{display:none}
.ptPan{width:min(440px,100%);max-height:100%;display:flex;flex-direction:column;background:#151a26;border:1px solid #2b3550;border-radius:16px;box-shadow:0 12px 36px rgba(0,0,0,.6);overflow:hidden;color:#e8eaf0;font-family:'IBM Plex Sans KR',sans-serif}
.ptHd{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid #26304a;font:400 22px 'Black Han Sans','IBM Plex Sans KR',sans-serif;color:#cffff5}
.ptX{border:0;background:none;color:#9aa3b5;font:700 20px sans-serif;cursor:pointer;padding:0 4px}
#ptPanelBody{display:flex;flex-direction:column;min-height:0;flex:1}.ptList{overflow:auto;flex:1;min-height:0}
.ptSec{padding:8px 18px;font-size:12px;color:#7f8aa3;font-weight:700}.ptFoot{border-top:1px solid #26304a}.ptEmpty{padding:14px 18px;color:#8ea0be;font-size:14px}
.ptFr{display:flex;align-items:center;gap:12px;padding:9px 18px}.ptFr .ptAv{width:44px;height:44px;border-width:2px}
.ptSt{flex:1;min-width:0}.ptSt b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ptSt span{font-size:12px;color:#8ea0be}.ptSt .on{color:#3fe0c5}.ptSt .site{color:#ffd34d}
.ptB{border:0;border-radius:9px;padding:7px 14px;font:700 13px 'IBM Plex Sans KR',sans-serif;color:#0b2a25;background:#3fe0c5;white-space:nowrap;cursor:pointer}.ptB.g{background:#2a3247;color:#9aa3b5;cursor:default}.ptB.r{background:#3a2430;color:#ff9a9a}
#ptToast{position:fixed;z-index:75;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);display:flex;align-items:center;gap:14px;width:min(520px,calc(100vw - 32px));box-sizing:border-box;background:#151a26;border:2px solid #ffd34d;border-radius:16px;padding:12px 16px;box-shadow:0 12px 36px rgba(0,0,0,.6);color:#e8eaf0;font-family:'IBM Plex Sans KR',sans-serif}#ptToast[hidden]{display:none}
#ptToast .ptAv{width:44px;height:44px;border-width:2px}.ptTm{flex:1;min-width:0}.ptMsg{font-size:15px}.ptMsg b{color:#ffd34d}.ptSub{font-size:12px;color:#8ea0be}.ptBar{height:4px;background:#2a3247;border-radius:9px;margin-top:6px;overflow:hidden}.ptBar i{display:block;height:100%;background:#ffd34d}
body.mob #ptToast{padding:8px 12px;gap:10px}body.mob #ptToast .ptAv{width:34px;height:34px}body.mob .ptMsg{font-size:13px}
#startBtn.ptWait{filter:grayscale(.6) brightness(.8)}#modeChip.ptLock{pointer-events:none;opacity:.7}`;
  document.head.append(css);
  const tr = ptEl('topRight'), b = document.createElement('button'); b.id = 'ptBtn'; b.type = 'button'; b.hidden = true; b.setAttribute('aria-label', '친구');
  b.innerHTML = PT_ICO + '<b>친구</b><i id="ptDot" hidden>0</i>';
  if (tr) { const s = ptEl('seasonBtn'), g = ptEl('guild'); if (s && s.parentNode === tr) s.after(b); else if (g && g.parentNode === tr) g.after(b); else tr.prepend(b); }      // row-reverse: just left of the season / guild buttons
  b.addEventListener('click', ptOpen);
  const box = document.createElement('div'); box.id = 'ptBox'; box.hidden = true; ptEl('lobby').append(box);
  const pan = document.createElement('div'); pan.id = 'ptPanel'; pan.hidden = true;
  pan.innerHTML = '<div class="ptPan" role="dialog" aria-label="친구"><div class="ptHd">친구 <button class="ptX" type="button" aria-label="닫기">✕</button></div><div id="ptPanelBody"></div></div>';
  document.body.append(pan);
  pan.addEventListener('click', e => { if (e.target === pan || e.target.closest('.ptX')) pan.hidden = true; });
  const t = document.createElement('div'); t.id = 'ptToast'; t.hidden = true; document.body.append(t);
  ptEl('roomCancelBtn').addEventListener('click', () => { if (ptLead() && PT.mem.length > 1 && NET.role !== 'guest') ptSendAll({ t: 'stop', pid: PT.id }); }, true);
  ptEl('modeChip').addEventListener('click', e => { if (ptIsMem()) { e.stopImmediatePropagation(); ptNote('모드는 파티장이 골라요.'); } }, true);
  let n = 0;
  setInterval(() => {
    if (!PTX.ok) { ptStart(); if (PTX.ok) ptFriends().then(ptList, ptList); }
    const st = state === 'menu' && (NET.phase === 'idle' || NET.phase === 'fallback') ? 'lobby' : 'play';
    ptGuestPres(st);
    if (!PTX.ok) return;
    if (st !== PTI.last) { PTI.last = st; PTX.track(st); }
    if (ptLead() && PT.mem.length > 1 && PT.mode !== modeSel && NET.phase === 'idle') ptShare();      // the leader changed the mode
    if (ptLead()) { for (const u in PTI.sent) if (PTI.sent[u] <= Date.now()) delete PTI.sent[u]; ptCleanSolo(); }
    if (ptIsMem() && state === 'menu' && NET.phase === 'idle') ptFollowMode();
    if (++n % 30 === 0 && !ptEl('ptPanel').hidden) ptFriends().then(ptList, ptList);
    if (PT && Object.keys(ptGoneAt).length) ptPres();      // (the 15 s leave check also runs when no presence news comes in)
    ptUi(); ptToast(); ptList();
  }, 1000);
})();
