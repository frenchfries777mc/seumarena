/* ===== 아이시 궁극기 '고드름' 새 연출 시안 (in the game, user 2026-12-12). Gameplay is the same as now (15 icicles, same spots, damage, timing and frost);
   only the look changes:
   1) cast: the screen edges turn icy blue, a frost magic circle with a turning snowflake sigil opens over the aimed area, snow drifts in it
   2) each landing spot: a shrinking aim ring with a snowflake cross, and the icicle's shadow grows under it
   3) the icicles: big faceted ice crystals that come down at a slant with a frost trail and a glint
   4) impact: white flash, the icicle sticks in the floor, frost cracks and shards spray, a small shake
   5) when the last one lands: every stuck icicle shatters at once with a frost blast over the whole area ===== */
(function icyUltNew() {
  const NX = { casts: [], spikes: [], shards: [], cracks: [], flashes: [], flakes: [], blasts: [], vig: 0, white: 0 };
  const FALL = .42, H0 = 360, SLANT = .32, TAU = Math.PI * 2;
  let inUlt = false;
  const rr = (a, b) => a + Math.random() * (b - a);
  const ease = x => 1 - Math.pow(1 - x, 3), backOut = x => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  /* the cast: same strikes as the game's ult, marked so the new drawing takes them over */
  { const u = HEROES.icy.ult, of = u.f;
    u.f = function (f) {
      const n0 = strikes.length; inUlt = true; let r;
      try { r = of.apply(this, arguments); } finally { inUlt = false; }
      const mine = strikes.slice(n0).filter(s => s.by === f);
      if (!mine.length) return r;
      let cx = 0, cy = 0; const p = aimPt(f, IC.ultRange); cx = p.x; cy = p.y;
      const C = { x: cx, y: cy, r: IC.ultArea, t0: time, total: mine.length, landed: 0, end: time + Math.max(...mine.map(s => s.max)) + .2, rot: rr(0, TAU), aw: f.awT > 0, gone: 0 };
      NX.casts.push(C);
      for (const s of mine) {
        s.col = '#a1e2ff'; s.nx = C; s.sx = rr(-14, 14);
        const fn0 = s.fn; s.fn = s2 => { fn0(s2); try { impact(s2, C); } catch (e) { quietErr(e); } };
      }
      for (let i = 0; i < 46; i++) NX.flakes.push({ c: C, a: rr(0, TAU), d: Math.sqrt(Math.random()) * C.r, h: rr(40, 260), vz: rr(55, 110), sw: rr(0, TAU), s: rr(1.4, 3.2), life: rr(1.4, 2.6) });
      return r;
    };
  }
  { const fx0 = fx; fx = function (type, x, y, ex) { if (inUlt && type === 'skillring') return; return fx0.apply(this, arguments); }; }
  function impact(s, C) {
    C.landed++;
    NX.flashes.push({ x: s.x, y: s.y, t: 0, max: .32 });
    NX.spikes.push({ x: s.x, y: s.y, c: C, t: 0, life: 99, tilt: rr(-.2, .2) - Math.atan(SLANT) * .6, len: rr(54, 70), sx: s.sx || 0 });
    const n = 7, seed = rr(0, TAU); const lines = [];
    for (let i = 0; i < n; i++) { const a = seed + i / n * TAU + rr(-.25, .25); let px = 0, py = 0; const pts = [[0, 0]]; const L = rr(.7, 1.25) * IC.icR * 1.35;
      for (let j = 1; j <= 3; j++) { const b = a + rr(-.45, .45); px += Math.cos(b) * L / 3; py += Math.sin(b) * L / 3 * .7; pts.push([px, py]); }
      lines.push(pts); }
    NX.cracks.push({ x: s.x, y: s.y, lines, t: 0, max: 1.5 });
    shards(s.x, s.y, 9, 260);
    if (typeof shakeFrom === 'function') shakeFrom(s.x, s.y, 3.5, 700);
    if (C.landed >= C.total) finale(C);
  }
  function shards(x, y, n, spd) {
    for (let i = 0; i < n; i++) { const a = rr(0, TAU), v = rr(.35, 1) * spd;
      NX.shards.push({ x, y, z: rr(0, 18), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6, vz: rr(140, 380), rot: rr(0, TAU), vr: rr(-14, 14), s: rr(4, 9), t: 0, max: rr(.5, .85), col: Math.random() < .4 ? '#ffffff' : (Math.random() < .5 ? '#cfefff' : '#8fd3f5') }); }
  }
  function finale(C) {
    for (const sp of NX.spikes) if (sp.c === C && sp.life > 1) { sp.life = sp.t + rr(.02, .12); }
    NX.blasts.push({ x: C.x, y: C.y, r: C.r, t: 0, max: .7 });
    NX.white = Math.max(NX.white, .32);
    if (typeof shakeFrom === 'function') shakeFrom(C.x, C.y, 9, 900);
  }
  /* time steps with the game (pauses with it) */
  { const st = step; step = function (dt) { const r = st.apply(this, arguments); nxTick(dt); return r; }; }
  { const gs = guestStep; guestStep = function (dt) { const r = gs.apply(this, arguments); nxTick(dt); return r; }; }      // (online guests: the same ice show)
  function nxTick(dt) { const r = undefined;
      if (!(dt > 0)) return r;
      const live = NX.casts.some(C => time < C.end + .4);
      NX.vig += ((live ? 1 : 0) - NX.vig) * Math.min(1, dt * (live ? 6 : 3));
      NX.white = Math.max(0, NX.white - dt * .9);
      for (const C of NX.casts) if (time > C.end + 1.6) C.gone = 1;
      NX.casts = NX.casts.filter(C => !C.gone);
      for (const sp of NX.spikes) { sp.t += dt; if (sp.t >= sp.life && !sp.done) { sp.done = 1; shards(sp.x, sp.y - 16, 8, 220); NX.flashes.push({ x: sp.x, y: sp.y - 10, t: 0, max: .22, small: 1 }); } if (sp.t > 2.4 && !sp.done) sp.life = sp.t; }
      NX.spikes = NX.spikes.filter(sp => !sp.done);
      for (const p of NX.shards) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= 900 * dt; p.z = Math.max(0, p.z + p.vz * dt); if (p.z === 0) { p.vx *= .82; p.vy *= .82; p.vz = Math.abs(p.vz) * .25; } p.rot += p.vr * dt; }
      NX.shards = NX.shards.filter(p => p.t < p.max);
      for (const q of NX.cracks) q.t += dt; NX.cracks = NX.cracks.filter(q => q.t < q.max);
      for (const q of NX.flashes) q.t += dt; NX.flashes = NX.flashes.filter(q => q.t < q.max);
      for (const q of NX.blasts) q.t += dt; NX.blasts = NX.blasts.filter(q => q.t < q.max);
      for (const k of NX.flakes) { k.life -= dt; k.h -= k.vz * dt; k.sw += dt * 2; if (k.h < 0) { k.h = rr(200, 280); k.a = rr(0, TAU); k.d = Math.sqrt(Math.random()) * k.c.r; } }
      NX.flakes = NX.flakes.filter(k => k.life > 0 && !k.c.gone);
      return r;
    }
  /* online guests: strikes come over the net as plain rows; the icy ones (colour #a1e2ff) get their cast back here, and each one that ends lands as an impact */
  { const ap = applySnap; let G = [];
    applySnap = function (snap) { const r = ap.apply(this, arguments);
      try {
        const now = strikes.filter(k => k.col === '#a1e2ff'), next = [];
        for (const k of now) { let o = G.find(g => !g.used && Math.abs(g.x - k.x) < 2 && Math.abs(g.y - k.y) < 2); if (!o) { o = { x: k.x, y: k.y, sx: rr(-14, 14), max: k.max }; o.C = NX.casts.find(C => !C.done && time - C.t0 < .3 && Math.hypot(C.x - k.x, C.y - k.y) < IC.ultArea * 1.5); if (!o.C) { o.C = { x: k.x, y: k.y, r: IC.ultArea, t0: time, total: 0, landed: 0, end: time + k.max + .2, rot: rr(0, TAU), aw: false, gone: 0, gst: [] }; NX.casts.push(o.C); for (let i = 0; i < 46; i++) NX.flakes.push({ c: o.C, a: rr(0, TAU), d: Math.sqrt(Math.random()) * o.C.r, h: rr(40, 260), vz: rr(55, 110), sw: rr(0, TAU), s: rr(1.4, 3.2), life: rr(1.4, 2.6) }); } o.C.total++; o.C.gst.push(o); const q = o.C.gst; o.C.x = q.reduce((a, b) => a + b.x, 0) / q.length; o.C.y = q.reduce((a, b) => a + b.y, 0) / q.length; o.C.end = Math.max(o.C.end, time + k.max + .2); }
          o.used = 1; k.nx = o.C; k.sx = o.sx; next.push(o); }
        for (const g of G) if (!g.used) { try { impact(g, g.C); } catch (e) { quietErr(e); } }
        for (const o of next) o.used = 0; G = next;
      } catch (e) { quietErr(e); }
      return r; }; }
  /* the frost magic circle on the floor */
  function circle(c, C) {
    const age = time - C.t0, tail = time - C.end;
    const a = Math.min(1, age / .18) * (tail > 0 ? Math.max(0, 1 - tail / .7) : 1); if (!(a > 0)) return;
    const k = backOut(Math.min(1, age / .32)), R = C.r * (.55 + .45 * k), rot = C.rot + age * .7;
    c.save(); c.translate(C.x, C.y);
    const g = c.createRadialGradient(0, 0, R * .1, 0, 0, R); g.addColorStop(0, 'rgba(210,240,255,.34)'); g.addColorStop(.75, 'rgba(150,215,255,.22)'); g.addColorStop(1, 'rgba(120,200,255,.05)');
    c.globalAlpha = a; c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
    c.shadowColor = '#9fe0ff'; c.shadowBlur = 14; c.strokeStyle = '#d8f3ff'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
    c.lineWidth = 2; c.strokeStyle = 'rgba(200,240,255,.85)'; c.beginPath(); c.arc(0, 0, R * .9, 0, TAU); c.stroke();
    c.save(); c.rotate(-rot * .6); c.lineWidth = 3; c.strokeStyle = 'rgba(230,248,255,.9)';      // rune ticks between the two rings
    for (let i = 0; i < 36; i++) { const q = i / 36 * TAU, l = i % 3 === 0 ? .06 : .03; c.beginPath(); c.moveTo(Math.cos(q) * R * .9, Math.sin(q) * R * .9); c.lineTo(Math.cos(q) * R * (.9 + l), Math.sin(q) * R * (.9 + l)); c.stroke(); }
    for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + .26; c.save(); c.translate(Math.cos(q) * R * .95, Math.sin(q) * R * .95); c.rotate(q); c.fillStyle = '#eaf9ff'; c.beginPath(); c.moveTo(0, -7); c.lineTo(5, 0); c.lineTo(0, 7); c.lineTo(-5, 0); c.closePath(); c.fill(); c.restore(); }
    c.restore();
    c.save(); c.rotate(rot); c.strokeStyle = 'rgba(225,246,255,.92)'; c.lineCap = 'round';      // the snowflake sigil
    for (let i = 0; i < 6; i++) { c.save(); c.rotate(i / 6 * TAU); c.lineWidth = 4; c.beginPath(); c.moveTo(0, R * .12); c.lineTo(0, R * .72); c.stroke();
      c.lineWidth = 3; for (const [d, w] of [[.32, .13], [.5, .16], [.64, .09]]) { c.beginPath(); c.moveTo(-R * w, R * (d + w * .9)); c.lineTo(0, R * d); c.lineTo(R * w, R * (d + w * .9)); c.stroke(); }
      c.restore(); }
    c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 6; i++) { const q = i / 6 * TAU; c.lineTo(Math.cos(q) * R * .2, Math.sin(q) * R * .2); } c.stroke();
    c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R * .4, 0, TAU); c.stroke();
    c.restore(); c.restore();
  }
  function crackDraw(c, q) {
    const a = 1 - q.t / q.max; c.save(); c.translate(q.x, q.y); c.globalAlpha = a * .9; c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = 'rgba(205,238,255,.55)'; c.beginPath(); for (let i = 0; i < 8; i++) { const qq = i / 8 * TAU; c.lineTo(Math.cos(qq) * IC.icR * .55 * (i % 2 ? .7 : 1), Math.sin(qq) * IC.icR * .4 * (i % 2 ? .7 : 1)); } c.fill();
    const grow = Math.min(1, q.t / .12);
    for (const [w, col] of [[4, 'rgba(60,140,200,.55)'], [1.8, '#f4fbff']]) { c.lineWidth = w; c.strokeStyle = col;
      for (const pts of q.lines) { c.beginPath(); const m = Math.max(1, Math.ceil(grow * (pts.length - 1))); for (let j = 0; j <= m; j++) c.lineTo(pts[j][0], pts[j][1]); c.stroke(); } }
    c.restore();
  }
  { const hz = drawHotZone; drawHotZone = function (c) { const r = hz.apply(this, arguments); try { for (const C of NX.casts) circle(c, C); for (const q of NX.cracks) crackDraw(c, q); } catch (e) { quietErr(e); } return r; }; }
  /* each landing spot */
  { const sa = drawStrikeArt; drawStrikeArt = function (s) {
      if (!s.nx) return sa.apply(this, arguments);
      const c = ctx, k = Math.max(0, Math.min(1, 1 - s.t / s.max)), near = Math.max(0, 1 - s.t / FALL), R = s.r;
      c.save(); c.translate(s.x, s.y);
      c.globalAlpha = .12 + near * .3; c.fillStyle = '#1b4f7a'; c.beginPath(); c.ellipse(0, 0, R * (.25 + .55 * near), R * (.18 + .38 * near), 0, 0, TAU); c.fill();      // shadow
      const rr0 = R * (1.55 - .55 * ease(k)); c.globalAlpha = .35 + .55 * k; c.strokeStyle = '#dff4ff'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(0, 0, rr0, rr0 * .8, 0, 0, TAU); c.stroke();
      c.rotate(k * 1.4); c.lineWidth = 2; c.globalAlpha = .3 + .6 * k;
      for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, R * .22); c.lineTo(0, R * .62); c.stroke(); c.beginPath(); c.moveTo(-5, R * .45); c.lineTo(0, R * .38); c.lineTo(5, R * .45); c.stroke(); }
      c.restore(); return true;
    }; }
  /* ice crystal (tip at 0,0 pointing down, length L) */
  function crystal(c, L, W, a) {
    c.globalAlpha = a;
    c.fillStyle = '#eaf9ff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-W * .5, -L * .55); c.lineTo(-W * .32, -L); c.lineTo(0, -L * .92); c.closePath(); c.fill();
    c.fillStyle = '#8fd0f2'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L * .92); c.lineTo(W * .34, -L); c.lineTo(W * .5, -L * .55); c.closePath(); c.fill();
    c.fillStyle = '#bfe7fb'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W * .12, -L * .6); c.lineTo(0, -L * .92); c.lineTo(-W * .1, -L * .6); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(70,150,210,.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(-W * .5, -L * .55); c.lineTo(-W * .32, -L); c.lineTo(W * .34, -L); c.lineTo(W * .5, -L * .55); c.closePath(); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-W * .08, -L * .15); c.lineTo(-W * .38, -L * .56); c.stroke();
  }
  function star(c, x, y, s, a) { c.save(); c.globalAlpha = a; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.moveTo(x, y - s); c.lineTo(x, y + s); c.stroke();
    c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - s * .5, y - s * .5); c.lineTo(x + s * .5, y + s * .5); c.moveTo(x + s * .5, y - s * .5); c.lineTo(x - s * .5, y + s * .5); c.stroke(); c.restore(); }
  function above() {
    const c = ctx;
    for (const k of NX.flakes) { const x = k.c.x + Math.cos(k.a) * k.d + Math.sin(k.sw) * 8, y = k.c.y + Math.sin(k.a) * k.d - k.h; c.globalAlpha = Math.min(1, k.life) * .85; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, k.s, 0, TAU); c.fill(); }
    for (const sp of NX.spikes) {      // icicles stuck in the floor
      const pop = Math.min(1, sp.t / .08), wob = Math.sin(sp.t * 40) * Math.max(0, .12 - sp.t) * 1.5;
      c.save(); c.translate(sp.x, sp.y + 6); c.rotate(sp.tilt + wob); crystal(c, sp.len * pop, 22, 1); c.restore();
      if (sp.t < .5) star(c, sp.x + 8, sp.y - sp.len * .75, 7 * (1 - sp.t / .5), 1 - sp.t / .5);
    }
    for (const s of strikes) {      // the falling icicles
      if (!s.nx || s.t > FALL) continue;
      const p = 1 - s.t / FALL, e = p * p, h = H0 * (1 - e), x = s.x + (s.sx || 0) - h * SLANT, y = s.y - h;
      c.save(); c.translate(x, y); c.rotate(-Math.atan(SLANT));
      const tl = 70 + 90 * e, gr = c.createLinearGradient(0, 0, 0, -tl - 90); gr.addColorStop(0, 'rgba(220,245,255,.55)'); gr.addColorStop(1, 'rgba(220,245,255,0)');
      c.globalAlpha = Math.min(1, p * 4); c.fillStyle = gr; c.beginPath(); c.moveTo(-9, -60); c.lineTo(9, -60); c.lineTo(3, -tl - 90); c.lineTo(-3, -tl - 90); c.closePath(); c.fill();
      crystal(c, 92, 26, Math.min(1, p * 5));
      c.restore();
      if (Math.random() < .5) NX.shards.push({ x: x + rr(-6, 6), y: y - rr(20, 70), z: 0, vx: rr(-20, 20), vy: rr(-10, 10), vz: 0, rot: 0, vr: 0, s: rr(1.5, 3), t: 0, max: .35, col: '#ffffff', dot: 1 });
      if (p > .55 && p < .75) star(c, x - 6, y - 70, 8, 1 - Math.abs(p - .65) * 10);
    }
    for (const q of NX.flashes) { const k = q.t / q.max, R = (q.small ? 22 : IC.icR * 1.15) * (.4 + .9 * ease(k));
      c.save(); c.globalAlpha = (1 - k) * .9; c.strokeStyle = '#ffffff'; c.lineWidth = (q.small ? 3 : 6) * (1 - k) + 1; c.beginPath(); c.ellipse(q.x, q.y, R, R * .75, 0, 0, TAU); c.stroke();
      if (!q.small) { c.globalAlpha = (1 - k) * .55; c.fillStyle = '#eaf9ff'; c.beginPath(); c.ellipse(q.x, q.y, R * .55, R * .42, 0, 0, TAU); c.fill(); }
      c.restore(); }
    for (const p of NX.shards) { const a = 1 - p.t / p.max; c.save(); c.translate(p.x, p.y - p.z); c.globalAlpha = a; c.fillStyle = p.col;
      if (p.dot) { c.beginPath(); c.arc(0, 0, p.s, 0, TAU); c.fill(); } else { c.rotate(p.rot); c.beginPath(); c.moveTo(0, -p.s); c.lineTo(p.s * .45, p.s * .5); c.lineTo(-p.s * .45, p.s * .5); c.closePath(); c.fill(); }
      c.restore(); }
    for (const b of NX.blasts) { const k = b.t / b.max, R = b.r * (.3 + .85 * ease(k));
      c.save(); c.translate(b.x, b.y);
      c.globalAlpha = (1 - k) * .55; const g = c.createRadialGradient(0, 0, R * .2, 0, 0, R); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.75, 'rgba(220,245,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
      c.globalAlpha = 1 - k; c.strokeStyle = '#ffffff'; c.lineWidth = 10 * (1 - k) + 2; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
      c.restore(); }
    c.globalAlpha = 1;
  }
  { const dr = drawRoseFx; drawRoseFx = function () { const r = dr.apply(this, arguments); try { ctx.save(); above(); ctx.restore(); } catch (e) { quietErr(e); } return r; }; }
  /* screen: icy vignette while it rains, a flash on the final blast */
  { const rd = render; render = function () {
      const r = rd.apply(this, arguments);
      if (state !== 'play' || (NX.vig < .01 && NX.white < .01)) return r;
      const c = ctx; c.save(); c.setTransform(DPR, 0, 0, DPR, 0, 0);
      if (NX.vig > .01) { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.hypot(W, H) * .6); g.addColorStop(0, 'rgba(20,60,110,0)'); g.addColorStop(1, 'rgba(120,200,255,' + (.42 * NX.vig).toFixed(3) + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        c.globalAlpha = .1 * NX.vig; c.fillStyle = '#0a2a4a'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
      if (NX.white > .01) { c.globalAlpha = NX.white; c.fillStyle = '#eaf8ff'; c.fillRect(0, 0, W, H); }
      c.restore(); return r;
    }; }
})();

