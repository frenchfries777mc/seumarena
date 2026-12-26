/* 흑기사 궁극기 '밤의 세계' (user 2026-12-12, mockup https://claude.ai/artifact/HMiu6KmhQwooTAh32zT4A8).
   A very long-range star; the one enemy it hits and the knight go into the night world for NW.t seconds:
   - the two of them only see, hit and touch each other (foes / damage filtered by realm), walls and bushes are gone for them;
   - inside, the whole map is a night sky and nothing from outside is drawn (render runs on filtered lists);
   - outside players don't see the two at all.
   Knight knocks the enemy out inside -> full hp. All numbers TEMP. */
const NW = { t: 6, range: 30 * T, spd: 1300, dmg: 10, r: 14 };      // TEMP
const NW_LIST = [];
let NWV = 0;      // the realm being drawn right now (render only)
function nwRealm(f) { const n = f && f.st && f.st.nw; return n && n.t > time ? n.id : 0; }
function nwThrow(f, a) {
  emit(f, a, { skill: 1, dmg: NW.dmg, shape: 'nwstar', r: NW.r, range: NW.range, spd: NW.spd, wp: 1, pierce: 0,
    onHit: e => { if (e && !e.minion && !e.dead && !f.dead) nwStart(f, e); } });
}
function nwStart(f, e) {
  if (nwRealm(f) || nwRealm(e)) return;
  const id = { a: f, b: e, t: time + NW.t };
  f.st.nw = { id, t: id.t }; e.st = e.st || {}; e.st.nw = { id, t: id.t };
  NW_LIST.push(id);
  for (const g of [f, e]) { fx('skillring', g.x, g.y + BODY, { color: '#8f96ff', r: 160 }); burst(g.x, g.y, '#ffe27a', 16, 260); }
  say(f, '밤의 세계', '#c9ccff');
}
function nwEnd(id) {
  const i = NW_LIST.indexOf(id); if (i >= 0) NW_LIST.splice(i, 1);
  const f = id.a, e = id.b;
  for (const g of [f, e]) { if (g.st && g.st.nw && g.st.nw.id === id) g.st.nw = null; if (!g.dead) { unstick(g); burst(g.x, g.y, '#c9ccff', 14, 240); } }
  if (e.dead && !f.dead) { f.hp = f.giant && curMode === 'giant' ? Math.min(f.mhp, f.hp + f.mhp / giHpX(f)) : f.mhp; fx('heal', f.x, f.y - 40, { v: 0 }); say(f, '밤의 승리', '#ffe27a'); }      // reward TEMP
}
function nwTick() {
  for (const id of NW_LIST.slice()) if (id.t <= time || id.a.dead || id.b.dead || !fighters.includes(id.a) || !fighters.includes(id.b)) nwEnd(id);
}
{ const st0 = step; step = function (dt) { const r = st0.apply(this, arguments); if (NW_LIST.length) nwTick(); return r; }; }
{ const fo0 = foes; foes = function (f) { const out = fo0(f); if (!NW_LIST.length) return out; const r = f && f.nwr !== undefined ? f.nwr : nwRealm(f); return out.filter(e => nwRealm(e) === r); }; }
{ const dm0 = damage; damage = function (e, dmg, by, o) { if (NW_LIST.length && by) { const ow = by.minion ? by.by : by; if (nwRealm(ow) !== nwRealm(e)) return 0; } return dm0.apply(this, arguments); }; }
{ const mv0 = moveFighter; moveFighter = function (f, dx, dy) { if (!NW_LIST.length || !nwRealm(f)) return mv0.apply(this, arguments); f.x = clamp(f.x + dx, T + 20, WW - T - 20); f.y = clamp(f.y + dy, T + 20, WH - T - 20); }; }
{ const em0 = emit; emit = function (f) { const n = bullets.length, r = em0.apply(this, arguments); if (NW_LIST.length && nwRealm(f)) for (let i = n; i < bullets.length; i++) bullets[i].wp = 1; return r; }; }
{ const vt0 = visibleTo; visibleTo = function () { return NWV ? true : vt0.apply(this, arguments); }; }      // inside, no bushes: the other one is always in sight
{ const dt0 = drawTiles; drawTiles = function (c, c0, c1, r0, r1, pass) {
    if (!NWV) return dt0.apply(this, arguments);
    if (pass) return;
    const x0 = c0 * T, y0 = r0 * T, x1 = (c1 + 1) * T, y1 = (r1 + 1) * T;
    c.fillStyle = '#0d0b2e'; c.fillRect(x0 - T, y0 - T, x1 - x0 + 2 * T, y1 - y0 + 2 * T);
    for (let rr = r0; rr <= r1; rr++) for (let cc = c0; cc <= c1; cc++) {
      const h = Math.sin(cc * 127.1 + rr * 311.7) * 43758.5453, k = h - Math.floor(h);
      c.fillStyle = k > .9 ? '#ffe27a' : 'rgba(255,255,255,' + (.25 + k * .5).toFixed(2) + ')';
      c.beginPath(); c.arc(cc * T + k * T, rr * T + ((k * 7) % 1) * T, k > .9 ? 3 : 1.2 + k, 0, 6.3); c.fill();
    }
    const mx = cam.x + W / 2 / cam.s * .55, my = cam.y - H / 2 / cam.s * .55, mr = 60;      // the moon stays in the sky (top right of the screen)
    c.fillStyle = '#fff4c8'; c.beginPath(); c.arc(mx, my, mr, 0, 6.3); c.fill(); c.fillStyle = '#0d0b2e'; c.beginPath(); c.arc(mx + mr * .45, my - mr * .2, mr * .9, 0, 6.3); c.fill();
  }; }
{ const rd0 = render; render = function () {
    if (!NW_LIST.length || state !== 'play') return rd0.apply(this, arguments);
    const me = driven() || player, v = nwRealm(me);
    const sv = { fighters, bullets, minions, zones, strikes, parts, rings, texts, swings, particles };
    const mine = x => nwRealm(x) === v;
    const pair = v ? [v.a, v.b] : [];
    const outs = v ? sv.fighters.filter(g => !mine(g) && !g.dead) : [];
    const dd = (p, g) => Math.hypot(p.x - g.x, p.y - g.y);
    const near = p => { const a = Math.min(...pair.map(g => dd(p, g))); return a < 260 && !outs.some(g => dd(p, g) < a); };      // 2026-12-26 (user: others' effects showed inside): an effect closer to someone outside belongs to them
    const own = b => b.owner && typeof b.owner === 'object' ? b.owner : (b.oi != null ? sv.fighters[b.oi] : null);
    try {
      NWV = v;
      fighters = sv.fighters.filter(mine);
      bullets = sv.bullets.filter(b => { const o = own(b); return o ? mine(o) : !!v && near(b); });      // a guest's bullets carry the shooter's place (oi), older servers send none: then by place
      minions = v ? [] : sv.minions.filter(m => !m.by || mine(m.by));
      zones = v ? [] : sv.zones.filter(z => !z.by || mine(z.by));
      strikes = v ? [] : sv.strikes.filter(s => !s.by || mine(s.by));
      if (v) { parts = sv.parts.filter(near); rings = sv.rings.filter(near); texts = sv.texts.filter(near); swings = sv.swings.filter(near); particles = sv.particles.filter(p => p.x == null || near(p)); }
      return rd0.apply(this, arguments);
    } finally { NWV = 0; ({ fighters, bullets, minions, zones, strikes, parts, rings, texts, swings, particles } = sv); }
  }; }
{ const ds0 = drawShot; drawShot = function (b) {
    if (b.shape !== 'nwstar') return ds0.apply(this, arguments);
    const c = ctx, r = b.r * 1.4; c.save(); c.translate(b.x, b.y);
    for (let i = 1; i <= 4; i++) { c.globalAlpha = .5 - i * .1; c.fillStyle = '#c9ccff'; c.beginPath(); c.arc(-Math.cos(b.ang) * r * i * .8, -Math.sin(b.ang) * r * i * .8, r * (.55 - i * .1), 0, 6.3); c.fill(); }
    c.globalAlpha = 1; c.rotate(time * 8); c.fillStyle = '#ffe27a'; c.beginPath();
    for (let k = 0; k < 10; k++) { const q = k / 10 * 6.283 - 1.57, rr = k % 2 ? r * .45 : r; c.lineTo(Math.cos(q) * rr, Math.sin(q) * rr); }
    c.fill(); c.fillStyle = '#fff4c8'; c.beginPath(); c.arc(0, 0, r * .25, 0, 6.3); c.fill(); c.restore(); return true;
  }; }
if (typeof SHAPE_WID === 'object') SHAPE_WID.nwstar = 'pistol';
for (const n of ['drawHotZone', 'drawRopes', 'drawFleet', 'drawWallMarks', 'drawRoseFx', 'drawGardenTop', 'drawChefTop', 'drawBall', 'drawFlags']) {      // nothing from the outside world inside the night world
  try { const f0 = eval(n); if (typeof f0 === 'function') eval(n + ' = function () { return NWV ? undefined : f0.apply(this, arguments); }'); } catch (e) {}
}
/* online (2026-12-14): the night world lives on the server; guests learn who is inside from the snapshot (nw = [fighter a, fighter b, seconds left])
   so a guest inside sees only the night sky and the other one, and a guest outside does not see the pair */
{ const sf0 = snapFighter; snapFighter = function (f) { const s = sf0.apply(this, arguments), n = f && f.st && f.st.nw; if (n && n.t > time && n.id) s.nw = [fighters.indexOf(n.id.a), fighters.indexOf(n.id.b), Math.round((n.t - time) * 10) / 10]; return s; }; }
{ const as0 = applySnap; applySnap = function (m) {
    const r = as0.apply(this, arguments);
    try {
      if (NET.role === 'guest' && m && Array.isArray(m.f)) {
        const keep = {}; NW_LIST.length = 0;
        m.f.forEach((d, i) => {
          const f = fighters[i]; if (!f) return; f.st = f.st || {};
          if (d && Array.isArray(d.nw) && fighters[d.nw[0]] && fighters[d.nw[1]]) {
            const k = d.nw[0] + '_' + d.nw[1]; let id = keep[k];
            if (!id) { id = keep[k] = { a: fighters[d.nw[0]], b: fighters[d.nw[1]], t: time + (+d.nw[2] || 0), net: 1 }; NW_LIST.push(id); }
            f.st.nw = { id, t: id.t };
          } else if (f.st.nw) f.st.nw = null;
        });
      }
    } catch (e) { quietErr(e); }
    return r;
  }; }
{ const ne0 = nwEnd; nwEnd = function (id) { if (id && id.net) { const i = NW_LIST.indexOf(id); if (i >= 0) NW_LIST.splice(i, 1); return; } return ne0.apply(this, arguments); }; }      // a guest's copy: the server decides the reward
/* bots (user 2026-12-26: bots play 흑기사 and 네온 too well; measured: a bot's 네온 점멸 caught a side-stepping player 86-92 % of the time, other aimed ults ~25 %):
   a bot aimed these two ults at the exact spot, now with the same aim error as its basic shots */
{ const uu = useUlt; useUlt = function (f) { if (f && f.ai && !f.human && !f.remote && f.h && (f.h.id === 'shade' || f.h.id === 'nightknight') && f.ucd <= 0) { const L = f.ai.lv || AI_LV; f.aim += rnd(-1, 1) * (L.aim || .29) * (f.h.id === 'shade' ? 2 : 1.3); } return uu.apply(this, arguments); }; }
