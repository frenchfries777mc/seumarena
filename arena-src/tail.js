/* ---------- drawing ---------- */
let pistolDual = false;      // 제임스 '양손 권총' 동안 반대 손에도 권총 (set in drawFighter0)
function drawStick(c, id, col, ang, walk, swing, t, cos) {
  const h = HEROES[id], HIP = -22, SH = -42, HEADCY = -52, HEADR = 9, face = Math.cos(ang) >= 0 ? 1 : -1;
  const sid = skinOf(cos, id), it = sid ? COSMETICS[sid] : null, tint = it ? it.tint : undefined, cp = sid ? conceptOfSkin(sid) : '', now = performance.now();
  const spec = !!(it && skinIsSpecial(sid)), lux = spec ? (it.lux || 0) : 0;
  if (cos && cos.col) col = bodyColor(cos, col);
  let a = id === 'plain' ? Math.PI / 2 - .5 * face : ang, reach = id === 'plain' ? 18 : 24;      // (practice.js) a plain stickman dummy: arm hanging, nothing held
  const samL = id === 'samurai' && swing > 0 && samHand === 0;      // 사무라이: odd hits swing the right hand, even hits the left (samHand 0), the 4th both (2)
  if (swing > 0 && h && h.type === 'melee') { if (h.w.thrust) reach = 24 + Math.sin(swing * Math.PI) * 12; else a = samL ? ang - .15 * face : ang + (swing - .5) * 2.2 * face; }
  const ax = Math.cos(a), ay = Math.sin(a);
  PERSONA_FACE = face;
  c.save();
  if (lux >= 3) { c.save(); try { drawSkinLux(c, lux, tint, now, 7, 'back'); } catch (e) { quietErr(e); } c.restore(); }
  if (cp === 'tk') { c.save(); try { tkBack(c, id, now / 1000, face, TK_DRAW_AW); } catch (e) { quietErr(e); } c.restore(); }
  if (it && it.guild) { try { gsFighterMark(c, sid, cos, 'back', face); } catch (e) { quietErr(e); } }      // guild skins (gshop.js)
  if (it && it.mr) { try { mrMark(c, it.mr, 'back', face); } catch (e) { quietErr(e); } }      // mastery skins (mastery.js)
  if (spec) { try { const mo = skinMotion(sid, now / 1000); c.translate(mo.dx, mo.dy); c.rotate(mo.rot); } catch (e) { quietErr(e); } }
  const body = () => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; };
  body();
  const s = Math.sin(walk) * 6;
  c.beginPath(); c.moveTo(0, HIP); c.lineTo(-7 + s, 0); c.stroke();
  c.beginPath(); c.moveTo(0, HIP); c.lineTo(7 - s, 0); c.stroke();
  c.beginPath(); c.moveTo(0, HIP); c.lineTo(0, SH); c.stroke();
  c.beginPath(); c.arc(0, HEADCY, HEADR, 0, 7); c.fill();
  c.save(); try { if (WEAPON_PERSONA_NAME[id]) drawWeaponPersona(c, id, 0, HEADCY, HEADR, SH, tint, cp); } catch (e) { quietErr(e); } c.restore();
  body();
  const hx = ax * reach, hy = SH + 6 + ay * reach;
  if (id !== 'harald') { c.beginPath(); c.moveTo(0, SH + 6); c.lineTo(hx, hy); c.stroke(); }      // (하랄드 draws both of his bent arms himself, in art/chars.js)
  if (id === 'samurai') { c.save(); try {      // 쌍검 사무라이 (2026-11-15): the off hand holds a second katana and sweeps the other way
    const b = swing > 0 && samHand !== 1 ? ang - (swing - .5) * 2.4 * face : ang + 1.05 * face, ox = -face * 3, bx = ox + Math.cos(b) * (reach - 3), by = SH + 7 + Math.sin(b) * (reach - 3);
    body(); c.globalAlpha *= .82; c.beginPath(); c.moveTo(ox, SH + 7); c.lineTo(bx, by); c.stroke(); c.globalAlpha /= .82;      /* left arm a little behind the body (darker, shoulder offset) so the two hands read apart */ drawHeldWeapon(c, id, Math.cos(b), Math.sin(b), bx, by, swing, cp); } catch (e) { quietErr(e); } c.restore(); }
  if (id === 'pistol' && pistolDual) { c.save(); try {      // 양손 권총: the off hand holds the same gun, a little below and behind, aimed the same way
    const b = ang + .38 * face, ox = -face * 3, bx = ox + Math.cos(b) * (reach - 4), by = SH + 7 + Math.sin(b) * (reach - 4);
    body(); c.globalAlpha *= .82; c.beginPath(); c.moveTo(ox, SH + 7); c.lineTo(bx, by); c.stroke(); c.globalAlpha /= .82; drawHeldWeapon(c, id, ax, ay, bx, by, swing, cp); } catch (e) { quietErr(e); } c.restore(); }
  if (cp === 'tk' && (id === 'herbal' || id === 'shieldman' || id === 'gardener')) { c.save(); try { tkPersona(c, id, 0, HEADCY, HEADR, SH); tkHeld(c, id, ax, ay, hx, hy, swing); } catch (e) { quietErr(e); } c.restore(); } else {
  c.save(); try { if (id === 'herbal' && typeof drawHerbal === 'function') drawHerbal(c, { face, ax, ay, hx, hy, swing, t, HEADCY, HEADR, SH, HIP, tint }); else if (id === 'shieldman' && typeof drawShieldman === 'function') drawShieldman(c, { face, ax, ay, hx, hy, swing, t: now / 1000, HEADCY, HEADR, SH, HIP, tint, raise: 0 }); else if (id === 'gardener' && typeof drawGardener === 'function') drawGardener(c, { face, ax, ay, hx, hy, swing, t, HEADCY, HEADR, SH, HIP, tint }); else if (id === 'chef' && typeof drawChef === 'function') drawChef(c, { face, ax, ay, hx, hy, swing, t, HEADCY, HEADR, SH, HIP, tint }); else if (id !== 'plain') drawHeldWeapon(c, id, ax, ay, hx, hy, swing, cp); } catch (e) { quietErr(e); } c.restore(); }      // (정원사's hat, slingshot and pouch: gardener.js)
  if (it && it.guild) { try { gsFighterMark(c, sid, cos, 'front', face); } catch (e) { quietErr(e); } }
  if (it && it.mr) { try { mrMark(c, it.mr, 'front', face); } catch (e) { quietErr(e); } }
  if (it && it.fx) { c.save(); try { drawSkinFx(c, lux >= 4 ? 'sparkle' : it.fx, lux >= 4 ? auroraHex(now / 1000 * .9, 1) : tint, 0, HEADCY, HEADR * 1.3, now); } catch (e) { quietErr(e); } c.restore(); }
  if (cos && cos.col && COSMETICS[cos.col] && COSMETICS[cos.col].shine) { c.save(); try { drawShineGlints(c, now, 0); } catch (e) { quietErr(e); } c.restore(); }
  c.restore();
  if (lux >= 3) { c.save(); try { drawSkinLux(c, lux, tint, now, 7, 'front'); } catch (e) { quietErr(e); } c.restore(); }
}
/* hit flash: the figure is drawn into a small canvas and only that one picture goes through the filter
   (a filter left on while every line of the figure was drawn made each line its own filtered layer: very slow on phones) */
let hfCv = null;
function drawFighter(f, alpha) {
  const flt = typeof hitFlashFilter === 'function' ? hitFlashFilter(f) : '';
  if (typeof drawTauntMark === 'function') drawTauntMark(f);      // (방패병 도발 표식: herbshield.js)
  if (!flt) return drawFighter0(f, alpha);
  const main = ctx, m = main.getTransform(), k = Math.hypot(m.a, m.b), S = Math.min(2048, Math.ceil(400 * k)), px = m.a * f.x + m.c * (f.y - 30) + m.e, py = m.b * f.x + m.d * (f.y - 30) + m.f;
  if (!hfCv) hfCv = document.createElement('canvas');
  if (hfCv.width < S) hfCv.width = hfCv.height = S;
  const oc = hfCv.getContext('2d');
  oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, S, S); oc.globalAlpha = 1; oc.globalCompositeOperation = 'source-over';
  oc.setTransform(m.a, m.b, m.c, m.d, m.e + S / 2 - px, m.f + S / 2 - py);      // same scale as the screen, the fighter in the middle
  ctx = oc; try { drawFighter0(f, alpha); } finally { ctx = main; }
  main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = 1; main.filter = flt;
  main.drawImage(hfCv, 0, 0, S, S, px - S / 2, py - S / 2, S, S); main.restore();
}
function drawFighter0(f, alpha) {
  const st = f.st, col = B(f, 'ally') ? TC(1 - f.team) : TC(f.team);
  if (f.form === 'gone' && typeof drawHatThrow === 'function') { drawHatThrow(f); return; }      // (fx.js: the flying top hat)
  if (f.form === 'gone') { if (st.hat) { ctx.fillStyle = '#16181f'; ctx.fillRect(st.hat.x - 10, st.hat.y - 44, 20, 16); ctx.fillRect(st.hat.x - 16, st.hat.y - 28, 32, 4); } return; }
  ctx.save(); ctx.translate(f.x, f.y + 16); { const sa = staggerAngle(f); if (sa) ctx.rotate(sa); }
  if (f._leap && typeof leapLift === 'function') leapLift(f);      // (fx.js: a jump lifts the figure off its shadow)
  if (f.inv > 0 && Math.sin(time * 30) > 0) alpha *= .45;
  if (f.form === 'spirit') alpha *= .55;
  ctx.globalAlpha = alpha;
  if (f.form === 'sub') { ctx.fillStyle = '#12061f'; ctx.beginPath(); ctx.ellipse(0, 0, 26 + Math.sin(time * 8) * 3, 11, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#9a4cff'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); return; }
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 1, 18, 7, 0, 0, 6.3); ctx.fill();
  if (curMode === 'solo' && f.inv > 0 && state === 'play' && timeLeft > modeNow().time - SOLO_GUARD - .2) { const k = Math.min(1, f.inv / .5), pu = 1 + Math.sin(time * 6) * .04; ctx.save(); ctx.globalAlpha = alpha * k; ctx.fillStyle = 'rgba(255,214,90,.16)'; ctx.strokeStyle = '#ffd65a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -30, 42 * pu, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.restore(); }      // 원 레프트 start guard bubble
  awDraw(f);      // (awaken.js)
  if (f.awT > 0 && f.h0 && f.h0.id === 'shieldman' && B(f, 'hbdig')) { ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = '#1a1030'; ctx.beginPath(); ctx.ellipse(0, -30, 26, 44, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = .9; ctx.strokeStyle = '#6a45b0'; ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -time * 30; ctx.stroke(); ctx.restore(); }      // 진지 구축 B: shadow armour
  if (f.st && f.st.awRev > time) { ctx.save(); ctx.globalAlpha = .35 + Math.sin(time * 10) * .1; ctx.fillStyle = '#8de8ff'; ctx.beginPath(); ctx.arc(0, -30, 38, 0, 6.3); ctx.fill(); ctx.globalAlpha = .9; ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -time * 40; ctx.stroke(); ctx.restore(); }      // 보안관 무법자 shield
  if (f.st && f.st.awMk > time) { const k = 1 + Math.sin(time * 9) * .12; ctx.save(); ctx.translate(0, -88 + Math.sin(time * 6) * 3); ctx.scale(k, k); ctx.strokeStyle = '#ffc21a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 6.3); ctx.stroke(); ctx.fillStyle = '#ff3d3d'; ctx.beginPath(); ctx.moveTo(-9, -22); ctx.lineTo(9, -22); ctx.lineTo(0, -8); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, 4, 0, 6.3); ctx.fill(); ctx.restore(); }      // 제임스 표식
  ctx.strokeStyle = f.isPlayer ? '#ffd34d' : col; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 1, 22, 9, 0, 0, 6.3); ctx.stroke();
  if (f.spin > 0) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -30, (f.h.range || 80) * (f.h.type === 'melee' ? 1 : .3), time * 30, time * 30 + 4.5); ctx.stroke(); }
  if (f.shield > 0) { ctx.strokeStyle = '#7ef0a8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -30, 40, 0, 6.3); ctx.stroke(); }
  if (B(f, 'reflect') || B(f, 'sand') || B(f, 'inv') || B(f, 'counter') || B(f, 'guard')) { ctx.strokeStyle = B(f, 'sand') ? '#d8b46a' : '#ffffff'; ctx.globalAlpha = alpha * .6; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -30, 38, 0, 6.3); ctx.stroke(); ctx.globalAlpha = alpha; }
  if (B(f, 'block') || st.fsh) { ctx.strokeStyle = st.fsh && !B(f, 'block') ? '#ff7a1a' : '#ffd34d'; ctx.lineWidth = 6 + Math.min(8, (st.awB || 0) / 3); ctx.beginPath(); ctx.arc(0, -30, 44, f.aim - 1.1, f.aim + 1.1); ctx.stroke(); if (st.awB > 0) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2 + Math.min(4, st.awB / 8); ctx.globalAlpha *= .5 + .4 * Math.sin(time * 14); ctx.stroke(); } }
  if (f.form === 'dove') {
    if (f.form === 'dove' && typeof drawDoveFormArt === 'function') { drawDoveFormArt(ctx, col, f); ctx.restore(); ctx.globalAlpha = 1; return; }     // (fx.js: the magician's pigeon)
    const w = Math.sin(time * 22) * 10; ctx.translate(0, -34); ctx.fillStyle = '#f4f4f4'; ctx.strokeStyle = col; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-26, -8 - w); ctx.lineTo(-14, 6); ctx.lineTo(0, 10); ctx.lineTo(14, 6); ctx.lineTo(26, -8 - w); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, 6.3); ctx.fill(); ctx.stroke();
    if (f.form === 'dove') { ctx.fillStyle = '#16181f'; ctx.fillRect(-6, -18, 12, 9); ctx.fillRect(-9, -10, 18, 3); }
    ctx.restore(); ctx.globalAlpha = 1; return;
  }
  ctx.save(); ctx.scale(1.15 * (f.big || 1), 1.15 * (f.big || 1));      // (practice.js: the big dummy)
  if (typeof haraldCtx === 'function') haraldCtx(f);
  pistolDual = f.h.id === 'pistol' && B(f, 'akimbo');
  samHand = f.h.id === 'samurai' && f.st ? (f.st.hand != null ? f.st.hand : 1) : 1;
  TK_DRAW_AW = TK_AW = f.awT > 0; BOW_P = f.h && f.h.id === 'bow' && !f.plain ? f : null; try { drawStick(ctx, f.plain ? 'plain' : f.h.id, awCol(f, col), f.aim, f.bob, f.swing > 0 ? 1 - f.swing / .22 : 0, time, f.cos); } finally { BOW_P = null; TK_DRAW_AW = TK_AW = false; }
  pistolDual = false;
  ctx.restore(); ctx.globalAlpha = alpha;
  if (st.orb && st.orb.n > 0) for (let i = 0; i < st.orb.n; i++) { const a = time * 3 + i * 6.283 / (st.orb.m || 5); ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.arc(Math.cos(a) * 54, Math.sin(a) * 54 - 16, 7, 0, 6.3); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
  const th = st.thread; if (th && !th.dead) { ctx.strokeStyle = '#ff7bd9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x, f.y - 30); ctx.lineTo(th.x, th.y - 30); ctx.stroke(); }
}
/* outlined text (names, damage numbers, floating words) is drawn once into a small canvas and stamped from there afterwards: stroked text every frame is slow on phones.
   Centred on x, baseline y, with c's current alpha; false = not stamped (the caller draws it the plain way) */
const txtSpr = new Map(); let txtG = null;
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => txtSpr.clear());      // a web font arrived: the stamps are made again with it
function stampText(c, txt, font, fill, stroke, lw, x, y) {
  const m = c.getTransform(), k = Math.round(Math.hypot(m.a, m.b) * 50) / 50;
  if (!(k > .05 && k < 8) || m.b || m.c || typeof fill !== 'string' || !txt || txt.length > 40) return false;
  const key = k + '|' + font + '|' + fill + '|' + stroke + '|' + lw + '|' + txt; let s = txtSpr.get(key);
  if (!s) {
    if (txtSpr.size > 200) txtSpr.clear();
    if (!txtG) txtG = document.createElement('canvas').getContext('2d');
    txtG.font = font; const mt = txtG.measureText(txt), px = parseFloat((/([\d.]+)px/.exec(font) || [0, 16])[1]);
    const asc = Math.max(mt.actualBoundingBoxAscent || 0, px * .8) + lw + 1, desc = Math.max(mt.actualBoundingBoxDescent || 0, px * .3) + lw + 1, hw = Math.max(mt.width / 2, mt.actualBoundingBoxLeft || 0, mt.actualBoundingBoxRight || 0) + lw + 2;
    const cv2 = document.createElement('canvas'); cv2.width = Math.ceil(hw * k) * 2; cv2.height = Math.ceil(asc * k) + Math.ceil(desc * k);
    const g = cv2.getContext('2d'); g.setTransform(k, 0, 0, k, cv2.width / 2, Math.ceil(asc * k));
    g.font = font; g.textAlign = 'center'; g.lineJoin = c.lineJoin; g.miterLimit = c.miterLimit; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(txt, 0, 0); g.fillStyle = fill; g.fillText(txt, 0, 0);
    s = { cv: cv2, ax: cv2.width / 2, ay: Math.ceil(asc * k) }; txtSpr.set(key, s);
  }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(s.cv, Math.round(m.a * x + m.e - s.ax), Math.round(m.d * y + m.f - s.ay)); c.restore();
  return true;
}
function drawBars(f) {
  if (f.form === 'gone' || f.form === 'sub') return;
  const w = 54, x = f.x - w / 2, y = f.y - 72 - (f.big ? (f.big - 1) * 78 : 0), st = f.st, col = B(f, 'ally') ? TC(1 - f.team) : TC(f.team);
  ctx.font = '700 14px Rajdhani, "IBM Plex Sans KR", sans-serif'; ctx.textAlign = 'center';
  ctx.lineWidth = 4; ctx.strokeStyle = '#0c0e13'; ctx.fillStyle = f.isPlayer ? '#ffd34d' : (f.nick && f.cos && f.cos.name ? nameColorFor(f.cos.name) : col);
  let label = f.nick || f.h0.name;
  if (!stampText(ctx, label, ctx.font, ctx.fillStyle, '#0c0e13', 4, f.x, y - 6)) { ctx.strokeText(label, f.x, y - 6); ctx.fillText(label, f.x, y - 6); }
  if (curMode === 'star' && f.star) { const sy = y - 30, tx = String(f.star); starIcon(ctx, f.x - 9, sy, 9); ctx.font = '800 15px Rajdhani, sans-serif'; ctx.textAlign = 'left'; ctx.lineWidth = 4; ctx.strokeStyle = '#0c0e13'; ctx.fillStyle = '#ffd34d'; ctx.strokeText(tx, f.x + 2, sy + 5); ctx.fillText(tx, f.x + 2, sy + 5); ctx.textAlign = 'center'; }      // 리워드 헌터: what this fighter is worth
  if (f.h && f.h.id === 'bounty' && typeof bhB === 'function' && bhB(f) > 0) { const n = bhB(f), sy = y - 30, cx = f.x - 14 + (curMode === 'star' && f.star ? 34 : 0), tx = n + '/' + BH.maxB; ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(cx, sy, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#7a4a00'; ctx.font = '800 12px Rajdhani, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('$', cx, sy + 4); ctx.font = '800 15px Rajdhani, sans-serif'; ctx.textAlign = 'left'; ctx.lineWidth = 4; ctx.strokeStyle = '#0c0e13'; ctx.fillStyle = n >= BH.maxB ? '#ff8a3d' : '#ffd34d'; ctx.strokeText(tx, cx + 11, sy + 5); ctx.fillText(tx, cx + 11, sy + 5); ctx.textAlign = 'center'; }      // 현상금 사냥꾼: bounty stacks over the head (user 2026-12-11 "현상금 스택 좀 나타내")
  ctx.fillStyle = '#0c0e13'; ctx.beginPath(); ctx.roundRect(x - 2, y - 2, w + 4, 11, 4); ctx.fill();
  if (f.h0.id === 'icy' && st.ib) icBars(f, x, y, w, st.morph ? '#7ef0a8' : (B(f, 'infect') || st.pn) ? '#8dff7c' : col);      // 아이시: one slot per snowball (icy.js)
  else {
  hpGhost(f, x, y, w);      // (fx.js: white trail of the hp just lost)
  ctx.fillStyle = st.morph ? '#7ef0a8' : (B(f, 'infect') || st.pn) ? '#8dff7c' : col; ctx.beginPath(); ctx.roundRect(x, y, Math.max(0, w * f.hp / f.mhp), 7, 3); ctx.fill();
  }
  if (f.shield > 0) { ctx.fillStyle = '#7ef0a8'; ctx.fillRect(x, y - 4, w * Math.min(1, f.shield / (50 * SX)), 2); }
  let s = '';
  if (B(f, 'stun')) s = '기절'; else if (B(f, 'charm')) s = '조종'; else if (B(f, 'root')) s = '속박'; else if (B(f, 'mute')) s = '봉인'; else if (B(f, 'blind')) s = '실명'; else if (st.pn) s = '독 ' + st.pn; else if (B(f, 'infect')) s = '감염'; else if (B(f, 'slow')) s = '둔화';
  if (s) { ctx.font = '700 12px "IBM Plex Sans KR", sans-serif'; ctx.fillStyle = '#ffd34d'; if (!stampText(ctx, s, ctx.font, '#ffd34d', '#0c0e13', 4, f.x, y + 22)) { ctx.strokeText(s, f.x, y + 22); ctx.fillText(s, f.x, y + 22); } }
  if (fighters.some(o => o.st.mark === f)) { ctx.fillStyle = '#ff4d4d'; ctx.beginPath(); ctx.arc(f.x, y - 26, 6, 0, 6.3); ctx.fill(); }
  if (st.g > 0) { ctx.fillStyle = '#0c0e13'; ctx.fillRect(x - 1, y + 10, w + 2, 6); ctx.fillStyle = st.g >= 1 ? '#ffd34d' : '#e8eaf0'; ctx.fillRect(x, y + 11, w * st.g, 4); }
  if (st.neck) { const ph = ((time - st.neck) * 1.8) % 2, pos = ph < 1 ? ph : 2 - ph; ctx.fillStyle = '#c4182e'; ctx.fillRect(x - 8, y + 10, w + 16, 7); ctx.fillStyle = '#3fe07a'; ctx.fillRect(x - 8 + (w + 16) * .37, y + 10, (w + 16) * .26, 7); ctx.fillStyle = '#fff'; ctx.fillRect(x - 9 + (w + 16) * pos, y + 8, 3, 11); }
}
function drawMinion(m) {
  const col = TC(m.team), k = m.kind;
  ctx.save(); ctx.translate(m.x, m.y);
  if (k === 'turkey') { if (m.rx != null) { const now = performance.now(), dt = Math.min(.05, (now - (m.rt || now)) / 1000), e = 1 - Math.exp(-dt * 14); m.rt = now; m.rx += (m.x - m.rx) * e; m.ry += (m.y - m.ry) * e; ctx.translate(m.rx - m.x, m.ry - m.y); } drawTurkeyMinion(m); ctx.restore(); return; }      // (a guest's turkey eases toward the snapshot position: net.js)
  if (k === 'clone') {
    ctx.translate(0, 16); ctx.scale(1.15, 1.15);
    drawStick(ctx, 'tionis', col, m.aim || 0, m.bob || 0, m.sw && time - m.sw < .22 ? (time - m.sw) / .22 : 0, time);
  } else if (k === 'sunflower' && typeof drawSunflower === 'function') { drawSunflower(m);      // (정원사's turret: gardener.js)
  }
  else if (k === 'dragon' && typeof drawFireDragon === 'function') { ctx.restore(); drawDragonMinion(m); return; }
  else if (k === 'crow') { ctx.restore(); drawCrowMinion(m); return; }
  ctx.restore();
  if (m.hit && k !== 'body') { ctx.fillStyle = '#0c0e13'; ctx.fillRect(m.x - 17, m.y - 66, 34, 6); ctx.fillStyle = col; ctx.fillRect(m.x - 16, m.y - 65, 32 * clamp(m.hp / m.max, 0, 1), 4); }
}
const SHAPE_COL = { shadow:'#6a45b0', icy:'#8de8ff', tracer:'#ffc21a', pwave:'#ffd9a0', xwave:'#eaf2ff', bullet:'#ffe27a', kdgun:'#b86bff', dronebolt:'#7df0ff', needle:'#f0f0f0', blowgun:'#8dff7c', pellet:'#ffe27a', chip:'#ff5d5d', fireball:'#ff8a2a', cleonorb:'#ff7bd9', redball:'#e8222b', potion:'#9a4cff', mask:'#f4f4f4', card:'#ffffff', star:'#cfd3dc', boomerang:'#c98a4b', bomb:'#3a3f4a', rocket:'#cfd3dc', arrow:'#c9a463', quarrel:'#c9a463' };
function drawBullet(b) {
  const col = b.gold ? '#ffd34d' : SHAPE_COL[b.shape] || '#ffe27a', big = b.r > 8 ? b.r / 5 : 1, s = b.shape;
  ctx.save(); ctx.translate(b.x, b.y); ctx.scale(big, big);
  ctx.lineCap = 'round'; ctx.lineWidth = 2; ctx.strokeStyle = TC(b.team); ctx.fillStyle = col;
  if (s === 'star' || s === 'boomerang' || s === 'card' || s === 'mask' || s === 'chip') {
    ctx.rotate(time * 18); ctx.beginPath();
    if (s === 'star') { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 3 : 9; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }
    else if (s === 'boomerang') { ctx.moveTo(-11, 7); ctx.lineTo(0, -6); ctx.lineTo(11, 7); ctx.lineTo(0, 0); ctx.closePath(); }
    else if (s === 'card') ctx.roundRect(-6, -8, 12, 16, 2);
    else ctx.arc(0, 0, s === 'mask' ? 8 : 6, 0, 6.3);
    ctx.fill(); ctx.stroke();
  } else if (s === 'pwave') {      // (awaken.js 복서) a punch shockwave: a thick bright arc
    ctx.rotate(b.ang); ctx.lineCap = 'round'; ctx.globalAlpha = .9;
    ctx.strokeStyle = TC(b.team); ctx.lineWidth = 3.6; ctx.beginPath(); ctx.arc(-4, 0, 9, -1.1, 1.1); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 1.8; ctx.stroke();
  } else if (s === 'xwave') {      // (awaken.js 사무라이) an X-shaped sword wave
    ctx.rotate(b.ang); ctx.globalAlpha = .9; ctx.lineCap = 'round';
    for (const k of [-1, 1]) { ctx.strokeStyle = TC(b.team); ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-8, -9 * k); ctx.quadraticCurveTo(0, 0, 8, 9 * k); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.stroke(); }
  } else if (s === 'arrow' || s === 'quarrel' || s === 'needle' || s === 'blowgun') {
    ctx.rotate(b.ang); ctx.strokeStyle = col; ctx.lineWidth = s === 'needle' || s === 'blowgun' ? 2 : 3;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(8, 0); ctx.stroke();
    ctx.fillStyle = TC(b.team); ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(5, -4); ctx.lineTo(5, 4); ctx.closePath(); ctx.fill();
  } else if (s === 'bomb' || s === 'rocket' || s === 'potion' || s === 'fireball' || s === 'cleonorb' || s === 'redball') {
    ctx.rotate(b.ang);
    if (s === 'rocket') { ctx.beginPath(); ctx.roundRect(-11, -5, 22, 10, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.arc(-13, 0, 4, 0, 6.3); ctx.fill(); }
    else { if (s !== 'bomb') { ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; } ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, 6.3); ctx.fill(); ctx.stroke(); }
  } else {
    ctx.rotate(b.ang); ctx.strokeStyle = TC(b.team); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(5, 0); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(5, 0); ctx.stroke();
  }
  ctx.restore();
}
function drawTiles(c, c0, c1, r0, r1, pass) {
  if (typeof MS_draw === 'function' && MS_draw(c, c0, c1, r0, r1, pass)) return;      // (mapart.js: the painted map; the code below is the old flat look)
  for (let r = r0; r <= r1; r++) for (let cc = c0; cc <= c1; cc++) {
    const t = tile(cc, r), x = cc * T, y = r * T;
    if (pass === 0) {
      c.fillStyle = (r + cc) % 2 ? TH.f1 : TH.f2; c.fillRect(x, y, T + 1, T + 1);
      if (isSpecialTile(t)) drawSpecialTile(c, t, x, y, cc, r);
      if (t === 'w') { c.fillStyle = TH.wa; c.fillRect(x, y, T + 1, T + 1); c.strokeStyle = TH.wa2; c.lineWidth = 3; c.lineCap = 'round';
        const o = Math.sin(time * 2 + cc + r) * 5; c.beginPath(); c.moveTo(x + 12 + o, y + 22); c.lineTo(x + 30 + o, y + 22); c.moveTo(x + 32 - o, y + 44); c.lineTo(x + 52 - o, y + 44); c.stroke(); }
    } else if (pass === 1 && t === '#') {
      const tmp = MAP[r][cc] !== '#';
      if (tile(cc, r + 1) !== '#') { c.fillStyle = tmp ? '#2b6f8a' : TH.ws; c.fillRect(x, y + T - 14, T + 1, 14); }
      c.fillStyle = tmp ? '#56b4e9' : TH.wt; c.fillRect(x, y - 14, T + 1, T);
      c.strokeStyle = tmp ? '#2b6f8a' : TH.ws; c.globalAlpha = .55; c.lineWidth = 3; c.strokeRect(x + 7, y - 7, T - 14, T - 14); c.globalAlpha = 1;
    } else if (pass === 2 && t === 'G' && typeof drawPlantTile === 'function') { drawPlantTile(c, cc, r, x, y);      // (a bush planted by 정원사: gardener.js)
    } else if (pass === 2 && t === 'g') {
      const sd = (cc * 7 + r * 13) % 5;
      if (!bushStamp(c, x, y, sd)) bushShape(c, x, y, sd);
    }
  }
}
function bushShape(c, x, y, sd) {
  c.fillStyle = TH.b1; c.beginPath(); c.roundRect(x - 3, y - 9, T + 6, T + 6, 18); c.fill();
  c.fillStyle = TH.b2; c.beginPath(); c.arc(x + 18 + sd * 2, y + 12, 15, 0, 6.3); c.arc(x + 46 - sd, y + 26 + sd, 13, 0, 6.3); c.arc(x + 22, y + 42 - sd, 12, 0, 6.3); c.fill();
}
/* a bush tile is always one of five pictures: each is drawn once (per map colours and zoom) into a small canvas and stamped from there, instead of four shapes per tile every frame */
const bushSpr = new Map(); let bushK = 0;
function bushStamp(c, x, y, sd) {
  const m = c.getTransform(), k = Math.round(Math.hypot(m.a, m.b) * 100) / 100;
  if (!(k > .05 && k <= 6) || m.b || m.c) return false;
  if (k !== bushK) { bushSpr.clear(); bushK = k; }
  const key = TH.b1 + TH.b2 + sd; let s = bushSpr.get(key);
  if (!s) { s = document.createElement('canvas'); s.width = s.height = Math.ceil(74 * k); const g = s.getContext('2d'); g.setTransform(k, 0, 0, k, 5 * k, 11 * k); bushShape(g, 0, 0, sd); bushSpr.set(key, s); }
  c.drawImage(s, x - 5, y - 11, s.width / k, s.height / k);
  return true;
}
function renderMapPreview(i, canvas) {
  const c = canvas.getContext('2d'), sm = MAP, st = TH, tw = new Map(tempWalls), sz = [COLS, ROWS, WW, WH];
  try {
  MAP = MAPS[i].grid; TH = MAPS[i].th; tempWalls.clear();
  ROWS = MAP.length; COLS = MAP[0].length; WW = COLS * T; WH = ROWS * T;      // maps come in two sizes: draw with this map's own size, then put the loaded one back
  c.setTransform(canvas.width / WW, 0, 0, canvas.height / WH, 0, 0);
  for (let p = 0; p < 3; p++) drawTiles(c, 0, COLS - 1, 0, ROWS - 1, p);
  if (!MAPS[i].big) for (let t = 0; t < 2; t++) { c.fillStyle = TC(t); c.globalAlpha = .55; c.beginPath(); c.roundRect((t ? COLS - 2 : 1) * T + 6, (ROWS / 2 - 2.5) * T, T - 12, 5 * T, 16); c.fill(); c.globalAlpha = 1; }
  } finally { MAP = sm; TH = st; tempWalls.clear(); for (const [k, v] of tw) tempWalls.set(k, v); [COLS, ROWS, WW, WH] = sz; }      // (put back even if drawing failed)
}
let specT = null;
const camZoom = () => Math.min(W, H) / (10.5 * T) * ((H > W * 1.15 && W <= 600) || (W > H && H <= 520 && touchUi()) ? PHONE_ZOOM : 1);      // the match zoom; phones (upright or sideways) zoom in a little so the fighters are bigger (1.2 -> 1.5 user 2026-12-12; 1.5 -> 1.15 user 2026-12-24 "화면에 보이는 범위 더 넓게", TEMP: one number)
const PHONE_ZOOM = 1.15;
function render() {
  if (!(render.n = (render.n | 0) + 1 & 15)) fitCanvas(); if (ctx.canvas !== cv) ctx = cv.getContext('2d');      // (window size changed without a resize event / a borrowed drawing target left behind)
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#0c0e13'; ctx.fillRect(0, 0, W, H);
  const menu = state === 'menu', me = driven();
  if (menu && !DED && typeof drawLobbyArt === 'function' && drawLobbyArt(ctx)) return;      // (lobbybg.js: the season picture, no map)
  if (menu || !player) { cam.s = Math.max(W / WW, H / WH); cam.x = WW / 2; cam.y = WH / 2; }
  else {
    cam.s = camZoom();
    const hw = W / 2 / cam.s, hh = H / 2 / cam.s;
    let ft = me;      // no respawn (solo): once I am out the camera follows somebody who is still alive
    if ((isLeft(curMode) || (curMode === 'ko3' && !(RD.pause > 0))) && player.dead && state === 'play') {      // 라스트 팀: watch a teammate until the round ends
      if (!specT || specT.dead || !fighters.includes(specT)) specT = fighters.find(f => !f.dead && !f.minion && f.team === player.team) || fighters.filter(f => !f.dead).sort((a, b) => Math.hypot(a.x - cam.x, a.y - cam.y) - Math.hypot(b.x - cam.x, b.y - cam.y))[0] || null;
      if (specT) ft = specT;
    } else specT = null;
    if (typeof hatCamTarget === 'function') ft = hatCamTarget(ft);      // (fx.js: ride along with 마술사's thrown hat)
    cam.x = WW <= hw * 2 ? WW / 2 : clamp(ft.x, hw, WW - hw);
    cam.y = WH <= hh * 2 ? WH / 2 : clamp(ft.y, hh, WH - hh);
  }
  if (typeof kcamCam === 'function') kcamCam();      // (killfx.js: the last knock-out, slowed down and zoomed in)
  const sh = lowFx() ? 0 : shake;
  ctx.translate(W / 2 + rnd(-sh, sh), H / 2 + rnd(-sh, sh)); ctx.scale(cam.s, cam.s); ctx.translate(-cam.x, -cam.y);
  const c0 = Math.max(0, Math.floor((cam.x - W / 2 / cam.s) / T) - 1), c1 = Math.min(COLS - 1, Math.ceil((cam.x + W / 2 / cam.s) / T));
  const r0 = Math.max(0, Math.floor((cam.y - H / 2 / cam.s) / T) - 1), r1 = Math.min(ROWS - 1, Math.ceil((cam.y + H / 2 / cam.s) / T));
  drawTiles(ctx, c0, c1, r0, r1, 0);
  if (typeof drawHotZone === 'function') drawHotZone(ctx);      // (4팀 핫존: the circle and the corner pads)
  if ((!isLeft(curMode) || menu) && !(typeof HZ === 'object' && HZ.on) && !(typeof NWV !== 'undefined' && NWV)) for (let t = 0; t < 2; t++) { ctx.fillStyle = TC(t); ctx.globalAlpha = .18; ctx.beginPath(); ctx.roundRect((t ? COLS - 2 : 1) * T + 6, (ROWS / 2 - 2.5) * T, T - 12, 5 * T, 16); ctx.fill(); ctx.globalAlpha = 1; }
  for (const z of zones) {
    if (z.hidden && z.team !== VIEW && !menu) continue;
    if (typeof drawZoneArt === 'function' && drawZoneArt(z, menu)) continue;      // (Stickseum's own zone pictures, from fx.js)
    ctx.globalAlpha = (z.op || .28) * (z.kind === 'fire' ? .7 + Math.sin(time * 20 + z.x) * .3 : 1) * Math.min(1, z.t * 3);
    ctx.fillStyle = z.col; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, 6.3); ctx.fill();
    ctx.globalAlpha = Math.min(1, z.t * 3) * .8; ctx.strokeStyle = z.key ? TC(z.team) : z.col; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1;
  }
  for (const s of strikes) if (!(typeof drawStrikeArt === 'function' && drawStrikeArt(s))) { const k = 1 - s.t / s.max; ctx.globalAlpha = .18; ctx.fillStyle = s.col; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.3); ctx.fill(); ctx.globalAlpha = .9; ctx.strokeStyle = s.col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * k, 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1; }

  drawTiles(ctx, c0, c1, r0, r1, 1);      // walls go under the fighters, so a wall never covers a player
  if (typeof drawBall === 'function') drawBall(ctx);      // (볼 배틀, ball.js)
  const inBush = [];
  const order = fighters.filter(f => !f.dead).concat(minions.filter(m => m.kind !== 'dragon' && m.kind !== 'crow')).sort((a, b) => a.y - b.y);
  for (const f of order) {
    if (f.minion) { drawMinion(f); continue; }
    if (!menu && !visibleTo(f, VIEW)) continue;
    if (!menu && bushAt(f.x, f.y)) { inBush.push(f); continue; }
    drawFighter(f, B(f, 'stealth') && !menu ? .4 : 1);
  }
  drawFleet();
  drawTiles(ctx, c0, c1, r0, r1, 2);
  if (me && state === 'play') { if (!drawPreviews(me)) drawBasicGuide(me); }      // previews over the bush tiles, so a bush never hides them
  for (const f of inBush) drawFighter(f, f.team === VIEW ? .6 : .85);
  drawRopes();      // (awaken.js / 보안관 올가미)
  for (const b of bullets) if (!(b.shape === 'potion' && typeof drawPotionShot === 'function' && drawPotionShot(b)) && !(b.shape === 'seed' && typeof drawSeedShot === 'function' && drawSeedShot(b)) && !(typeof drawChefShot === 'function' && drawChefShot(b)) && !drawShot(b)) drawBullet(b);      // shots and swings over walls and bushes, so nothing hides them
  { const now = performance.now(); drawSwings(Math.min(.05, (now - (render.last || now)) / 1000)); render.last = now; }
  for (const m of minions) if (m.kind === 'dragon' || m.kind === 'crow') drawMinion(m);
  for (const p of parts) { ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.3); ctx.fill(); }
  if (typeof drawWallMarks === 'function') drawWallMarks(ctx);
  drawParticles();
  if (typeof drawGardenTop === 'function') drawGardenTop();
  if (typeof drawChefTop === 'function') drawChefTop();      // (chef.js: sweeps, feathers, sprinkles)      // (gardener.js: leaves, pollen, forest burst, vines round the feet)
  for (const g of rings) { const k = 1 - g.life / g.max; ctx.globalAlpha = 1 - k; ctx.strokeStyle = g.color; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(g.x, g.y, g.r * (.4 + .6 * k), 0, 6.3); ctx.stroke(); }
  drawRoseFx();
  ctx.globalAlpha = 1;
  if (!menu) {
    for (const f of fighters) if (!f.dead && visibleTo(f, VIEW)) drawBars(f);
    for (const f of fighters) if (f && !f.dead && visibleTo(f, VIEW)) { drawEmoteBubble(f); drawChatBubble(f); }
    ctx.textAlign = 'center';
    for (const t of texts) { if (drawDmgText(t)) continue; ctx.font = t.small ? '700 15px "IBM Plex Sans KR", sans-serif' : '700 20px Rajdhani, sans-serif'; ctx.globalAlpha = clamp(t.life / .4, 0, 1); if (stampText(ctx, t.txt, ctx.font, t.color, '#0c0e13', 4, t.x, t.y)) continue; ctx.lineWidth = 4; ctx.strokeStyle = '#0c0e13'; ctx.strokeText(t.txt, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.txt, t.x, t.y); }
    ctx.globalAlpha = 1;
  }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (state === 'play' && player && !player.dead && B(player, 'blind')) {
    const sx = (player.x - cam.x) * cam.s + W / 2, sy = (player.y + BODY - cam.y) * cam.s + H / 2, g = ctx.createRadialGradient(sx, sy, 60 * cam.s, sx, sy, 190 * cam.s);
    g.addColorStop(0, 'rgba(12,14,19,0)'); g.addColorStop(1, 'rgba(12,14,19,.96)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (typeof kcamOverlay === 'function') kcamOverlay();
  if (typeof drawScreenVeil === 'function') drawScreenVeil();      // (fx.js: the dark picture while trapped in an enemy 카다스's lump)
  drawEnvOverlay();
  if (!lowFx()) drawSamScreen();
  /* phones: both sticks are always on screen at their home spots (move bottom left, attack bottom right); a held stick is drawn where the thumb grabbed it */
  if (state === 'play' && touchUi() && !soloOutShown) {      // (not while only watching after a knock-out)
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (const atk of [false, true]) {
      const s = atk ? stickA : stickM, hm = stickHome(atk), ox = s ? s.ox : hm.x, oy = s ? s.oy : hm.y, on = !!s;
      ctx.fillStyle = on ? 'rgba(232,234,240,.16)' : 'rgba(232,234,240,.09)'; ctx.beginPath(); ctx.arc(ox, oy, STICK_R, 0, 6.3); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = atk ? 'rgba(255,211,77,' + (on ? .7 : .4) + ')' : 'rgba(232,234,240,' + (on ? .5 : .28) + ')'; ctx.beginPath(); ctx.arc(ox, oy, STICK_R, 0, 6.3); ctx.stroke();
      const cx = atk && s && s.moved && Math.hypot(s.dx, s.dy) <= .3;      // aimed and brought back: letting go now cancels
      ctx.fillStyle = cx ? 'rgba(255,93,93,.9)' : atk ? 'rgba(255,211,77,' + (on ? .8 : .5) + ')' : 'rgba(232,234,240,' + (on ? .6 : .36) + ')'; ctx.beginPath(); ctx.arc(ox + (s ? (s.kx ?? s.dx) : 0) * 48, oy + (s ? (s.ky ?? s.dy) : 0) * 48, 25, 0, 6.3); ctx.fill();
    }
  }
}
/* touch layout: on when the device has a coarse pointer or a touch has been seen */
const STICK_R = 54;
let safeIn = { l: 0, r: 0, b: 0 };
function readSafe() { const p = $('safeProbe'); if (!p) return; const cs = getComputedStyle(p); safeIn = { l: parseFloat(cs.paddingLeft) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0 }; }
const touchUi = () => touchMode || mobileMode();
const stickHome = atk => ({ x: atk ? W - 96 - Math.max(0, safeIn.r - 8) : 96 + Math.max(0, safeIn.l - 8), y: H - 96 - safeIn.b });
function touchUiSync() { document.body.classList.toggle('touchUi', touchUi()); }
addEventListener('resize', () => { readSafe(); touchUiSync(); });

/* ---------- HUD ---------- */
const SX = typeof STAT_X === 'number' ? STAT_X : 1;      // the engine's multiplier for health, damage, healing and shields (1 until the engine defines it)
const $ = id => document.getElementById(id);
const hud = $('hud'), feed = $('feed'), notice = $('notice'), ultBtn = $('ultBtn'), dashBtn = $('dashBtn'), skBtn = [$('sk1Btn'), $('sk2Btn')], soundBtn = $('soundBtn');
const nameOf = (d, f) => typeof d.name === 'function' ? d.name(f || { st: {} }) : d.name;
let lastHud = '', ovtSeen = false, ovtUntil = 0;
function updateHud() {
  const p = player; if (!p) return;
  tkHudUpd(p);
  soloOutCheck(); if (soloOutShown) return;
  const tl = Math.max(0, Math.ceil(timeLeft)), c = cdInfo(p), pc = (v, m) => Math.round(clamp(1 - v / (m || 1), 0, 1) * 100);
  const up = pc(c.u, c.uM), dp = pc(c.d, c.dM), sp = [0, 1].map(i => pc(c.s[i], c.sM[i])), sn = c.sn;
  const oc = modeOutcome(), solo = isLeft(curMode), dead = p.dead ? Math.ceil(p.respawnT) : 0, ko = curMode === 'ko3', mine = ko ? p.kos | 0 : oc.a, theirs = ko ? fighters.filter(f => !f.minion && !f.dead && f.team === p.team).length : oc.b;      // solo: my kills and how many are left
  const ot = inOvertime();
  if (ot && !ovtSeen) ovtUntil = performance.now() + 2600; ovtSeen = ot;
  const ovtBanner = ot && !dead && performance.now() < ovtUntil, kl = dead ? p.killer : null, di = dead ? (kl ? { by: kl.i >= 0 ? fighters[kl.i] || null : null, src: kl.src || '' } : deathInfo) : null;
  const hq = curMode === 'hot4' && typeof hotHud === 'function' ? hotHud() : null;
  const key = [hq ? hq.v.join('/') + '/' + hq.own : '', solo, mine, theirs, tl, up, dp, sp, sn, c.un, dead, touchUi(), ot, ovtBanner, di ? (di.by ? fighters.indexOf(di.by) : -1) + di.src : ''].join();
  const dk = DUEL.line ? JSON.stringify(DUEL.line) + DUEL.li + VIEW : '';
  if (key + dk === lastHud) return; lastHud = key + dk;
  duelHud();
  $('hud').classList.toggle('q4', !!hq); $('sg').parentNode.hidden = $('sy').parentNode.hidden = !hq;
  if (hq) ['sb', 'sr', 'sg', 'sy'].forEach((id, i) => { const t = hq.ord[i], b = $(id).parentNode; $(id).textContent = hq.v[i] + '%'; b.style.setProperty('--p', hq.v[i] + '%'); b.style.setProperty('--c', TC(t)); b.classList.toggle('on', hq.own === t); });      // 4팀 핫존: four bars, mine first
  else { $('sb').textContent = mine; $('sr').textContent = theirs; $('sbL').textContent = curMode === 'ko3' ? '내 킬' : curMode === 'star' ? '내 별' : solo ? '킬' : '블루'; $('srL').textContent = curMode === 'ko3' ? '남은 팀원' : curMode === 'star' ? '1위' : solo ? '생존' : '레드'; }
  $('timer').textContent = ot ? '연장전' : Math.floor(tl / 60) + ':' + String(tl % 60).padStart(2, '0');
  if (modeNow().fog) { const a = Math.floor(timeLeft); $('timer').textContent = Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0'); }
  $('timer').classList.toggle('hot', !!(ot || (tl <= 15 && !modeNow().fog) || (modeNow().fog && SZ.on && SZ.r < SZ.r0 - 1)));      // !!: modeNow().fog is undefined in most modes, and toggle(x, undefined) flips the class every update
  ultBtn.style.setProperty('--p', up); ultBtn.classList.toggle('ready', up >= 100);
  $('ultName').textContent = c.un; $('ultHint').textContent = up >= 100 ? (touchUi() ? '궁극기' : 'R') : Math.ceil(c.u / ULT_CHG) + '초';
  dashBtn.style.setProperty('--p', dp); dashBtn.classList.toggle('ready', dp >= 100); $('dashHint').textContent = touchUi() ? '' : 'Q';
  for (let i = 0; i < 2; i++) { skBtn[i].style.setProperty('--p', sp[i]); skBtn[i].classList.toggle('ready', sp[i] >= 100); $('sk' + (i + 1) + 'Name').textContent = sn[i]; $('sk' + (i + 1) + 'Hint').textContent = sp[i] >= 100 ? (touchUi() ? (i + 1) + '스킬' : 'FE'[i]) : Math.ceil(c.s[i]) + '초'; }
  notice.hidden = !dead && !ovtBanner; notice.textContent = '';
  if (dead) {
    const mdN = typeof modeNow === 'function' ? modeNow() : null;      // no countdown once a no-respawn match (duel) is decided
    if (mdN && mdN.respawn === false && mdN.rounds && !(RD.pause > 0) && !score.some(v => v >= mdN.win)) notice.append(mdN.win > 1 ? '관전 중 · 라운드가 끝나면 다시 나갑니다' : '관전 중');      // no respawn inside a round: the 3 s count would sit frozen
    else if (p.respawnT > 1e6) notice.append('관전 중 · 남은 목숨 없음');      // 거인 사냥: no shared life left (respawnT = 1e9) — was showing '1000000000초 뒤에 다시 나갑니다'
    else if (!(mdN && mdN.respawn === false && score.some(v => v >= mdN.win))) notice.append(dead + '초 뒤에 다시 나갑니다');
    if (di && (di.by || di.src)) {
      const kb = document.createElement('span'), sm = document.createElement('small'); kb.className = 'kb';
      if (di.by) { const b = document.createElement('b'); b.className = di.by.team === VIEW ? 'b' : 'r'; b.textContent = di.by.nick || di.by.h0.name; kb.append('처치 ', b); sm.textContent = [di.by.nick ? di.by.h0.name : '', di.src].filter(Boolean).map(s => ' · ' + s).join(''); }
      else sm.textContent = di.src + '에 쓰러졌어요';
      kb.append(sm); notice.append(kb);
    }
  } else if (ovtBanner) notice.textContent = '연장전!';
}
let deathInfo = null;
function addFeed(owner, victim, src) {
  if (victim === player) deathInfo = { by: owner || null, src: src || (victim.killer && victim.killer.src) || '' };
  evt(['f', owner ? fighters.indexOf(owner) : -1, fighters.indexOf(victim)]);
  const d = document.createElement('div');
  const who = f => { const s = document.createElement('span'); s.className = f.team === VIEW ? 'b' : 'r'; if (curMode === 'hot4' && f.team !== VIEW) s.style.color = TC(f.team); s.textContent = f.nick || f.h0.name; return s; };
  if (owner) d.append(who(owner), ' → ', who(victim)); else d.append(who(victim), ' 쓰러짐');
  feed.append(d);
  while (feed.children.length > 3) feed.firstChild.remove();
  setTimeout(() => d.remove(), 3500);
}
function trHud() {      // the 특성 badge next to the awakening bar
  const el = $('trBadge'), f = player, id = f && f.h0 && f.h0.id, ti = f ? (f.tr != null ? f.tr : traitOf(chosen)) : -1, k = id && TRAITS[id] && ti >= 0 ? TRAITS[id][ti] : null;
  if (!k) { if (!el.hidden) el.hidden = true; return; }
  if (el._k !== k) { el._k = k; el.innerHTML = trHex(k.k); el.title = k.n; }
  el.hidden = false; el.classList.toggle('on', k.hp ? !f.dead && f.hp <= f.mhp * k.hp : f.st && time - (f.st.trT || -99) < (k.lit || 1));
}
function showPlayUi(on) { if (!on) { const a = $('awBar'); if (a) { a.hidden = true; a._k = null; } } hud.hidden = feed.hidden = ultBtn.hidden = dashBtn.hidden = skBtn[0].hidden = skBtn[1].hidden = soundBtn.hidden = $('emoteBtn').hidden = $('chatBtn').hidden = $('setBtn').hidden = $('chatFeed').hidden = !on; if (!on) { setOpen(false); notice.hidden = true; emoteWheel(false); chatOpen(false); pvClear(); } }
function tapBtnUi(b, fn) { b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); }); }

/* ---------- settings window ---------- */
const setEl = $('settings');
function setFill() {
  $('setVol').value = SET.vol; $('setVolV').textContent = SET.vol + '%';
  $('setAim').value = SET.aim; $('setAimV').textContent = (SET.aim / 100).toFixed(1) + '×';
  $('setFx').checked = SET.fx;
  if (typeof mobSetFill === 'function') mobSetFill();
}
function setOpen(on) {
  if (on === undefined) on = setEl.hidden;
  if (!on) $('credWin').hidden = true;
  if (on) {
    setFill(); $('setAimRow').hidden = !(touchMode || navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches);
    for (const k in keys) keys[k] = false; mouse.down = false; emoteWheel(false); chatOpen(false); pvCancelAll();
  }
  setEl.hidden = !on;
}
function setBeep() {
  try {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    if (SET.vol <= 0 || muted) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'triangle'; o.frequency.value = 660; g.gain.setValueAtTime(.07 * SET.vol / 100, t); g.gain.exponentialRampToValueAtTime(.0001, t + .18);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .18);
  } catch (e) { quietErr(e); }
}
function setMusicVol() { try { if (window.SeumMusic && SeumMusic.setVolume) SeumMusic.setVolume(SET.vol / 100 * .5); } catch (e) { quietErr(e); } }      // music default is half of the slider: slider 100% = music 0.5
setMusicVol();
$('setVol').addEventListener('input', e => { SET.vol = +e.target.value; $('setVolV').textContent = SET.vol + '%'; saveSet(); setMusicVol(); });
$('setVol').addEventListener('change', setBeep);
/* phones: the settings window scrolls, and a finger that starts a scroll on a slider used to change it (a scroll begun at the left end of 음량 saved volume 0: no sound at all; found 2026-11-21).
   A touch that turns out to be a scroll (more up/down than sideways) puts the slider back where it was */
for (const el of document.querySelectorAll('#settings input[type=range]')) {
  let st = null; el.style.touchAction = 'pan-y';
  const back = () => { if (st && st.scroll && el.value !== st.v) { el.value = st.v; el.dispatchEvent(new Event('input', { bubbles: true })); } };
  el.addEventListener('touchstart', e => { const t = e.touches[0]; st = { v: el.value, x: t.clientX, y: t.clientY, scroll: false, side: false }; }, { passive: true });
  el.addEventListener('touchmove', e => { if (!st) return; const t = e.touches[0], dx = Math.abs(t.clientX - st.x), dy = Math.abs(t.clientY - st.y); if (!st.scroll && !st.side) { if (dy > 8 && dy > dx) st.scroll = true; else if (dx > 8) st.side = true; } back(); }, { passive: true });
  const end = () => { back(); if (st && st.scroll) setTimeout(((s) => () => { st = s; back(); st = null; })(st), 0); st = null; };
  el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
}
$('setAim').addEventListener('input', e => { SET.aim = +e.target.value; $('setAimV').textContent = (SET.aim / 100).toFixed(1) + '×'; saveSet(); });
$('setFx').addEventListener('change', e => { SET.fx = e.target.checked; saveSet(); });
$('setCred').addEventListener('click', () => { if (window.SeumMusic && SeumMusic.fillCredits) SeumMusic.fillCredits($('setCredBox')); $('credWin').hidden = false; });
$('credClose').addEventListener('click', () => { $('credWin').hidden = true; });
$('credWin').addEventListener('click', e => { if (e.target === $('credWin')) $('credWin').hidden = true; });
$('setReset').addEventListener('click', () => { SET.vol = 100; SET.aim = 100; SET.fx = false; SET.bat = false; SET.bsz = 100; SET.bpos = {}; if (typeof mobSetApply === 'function') mobSetApply(); setFill(); saveSet(); setMusicVol(); });
$('setClose').addEventListener('click', () => setOpen(false));
setEl.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === setEl) setOpen(false); });
$('setLobbyBtn').addEventListener('click', () => setOpen(true));
tapBtnUi($('setBtn'), () => setOpen(true));
addEventListener('keydown', e => { if (setEl.hidden) return; if (e.code === 'Escape') { if (!$('credWin').hidden) $('credWin').hidden = true; else setOpen(false); } e.stopPropagation(); }, true);   // the game does not see keys while the window is open

/* ---------- device (모바일 / 컴퓨터): worked out by engine.js mobileMode, no longer picked (user 2026-12-15). devApply runs again when the device's pointer changes while the game is open ---------- */
function devFill() { document.body.classList.toggle('mob', mobileMode()); if (typeof pcqFill === 'function') pcqFill(); }
function devApply() {
  RSCALE = rsStart(); if (typeof batApply === 'function' && SET.bat) batApply(); resize(); touchUiSync(); devFill(); lastHud = '';
  try { if (typeof window.netDeviceChanged === 'function') window.netDeviceChanged(); } catch (e) { quietErr(e); }
}
for (const q of [devMq, devFine]) { try { if (q.addEventListener) q.addEventListener('change', devApply); else q.addListener(devApply); } catch (e) { quietErr(e); } }
function pcqFill() { const r = $('setPcq'); if (r) r.hidden = false; for (const b of document.querySelectorAll('#setPcq [data-pcq]')) { const on = b.dataset.pcq === PCQ; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } }
for (const b of document.querySelectorAll('#setPcq [data-pcq]')) b.addEventListener('click', () => {
  PCQ = b.dataset.pcq; try { localStorage.setItem('seum_pcq', PCQ); localStorage.removeItem('seum_pcauto'); } catch (e) { quietErr(e); }      // (picking 자동 again starts the measuring over)
  pcInit(); if (mobileMode() && !SET.bat) RSCALE = rsStart(); resize(); pcqFill();
});
pcqFill();
devFill();

/* ---------- lobby ---------- */
/* game modes: the engine's MODES registry ({id,name,size,maps,ready}) when it exists; until then the same four, with only the current rules playable */
const MODE_FALLBACK = [{ id: 'team', name: '팀 아웃', size: '3v3' }, { id: 'solo', name: '원 레프트', size: '8명', ready: false }, { id: 'flag', name: '캡쳐 플래그', size: '3v3', ready: false }, { id: 'duel', name: '듀얼 배틀', size: '1v1', ready: false }];
const MODE_LIST = typeof MODES !== 'undefined' && Array.isArray(MODES) && MODES.length ? MODES : MODE_FALLBACK;
const MODE_LOOK = { team: ['mi-m-team', '#ff5d5d'], solo: ['mi-m-last', '#ffd34d'], last: ['mi-m-last', '#ffd34d'], flag: ['mi-m-flag', '#3ddbb4'], flag5: ['mi-m-flag5', '#4aa6ff'], duel: ['mi-m-duel', '#b48cff'], rank: ['mi-m-rank', '#ffcc33'], gw: ['mi-m-gw', '#3ddbb4'], hot4: ['mi-m-hot', '#ff8a3d'], ball: ['mi-m-ball', '#5fd36a'], turkey: ['mi-m-turkey', '#e8892e'], duo: ['mi-m-last', '#c77dff'], star: ['mi-star', '#ffd34d'], ko3: ['mi-m-team', '#ff6b8a'] };
let modeSel = typeof modeChoice === 'string' ? modeChoice : MODE_LIST[0].id, modeView = modeSel;
const modeOk = m => !!m && m.ready !== false && (typeof modeOpen !== 'function' || modeOpen(m.id)) && (typeof modeExtraOk !== 'function' || modeExtraOk(m));      // + 랭크전 / 길드 대항전 conditions (rank.js, guild.js)      // ready, and drawn for today (engine.js MODE_GROUPS)
const modeCur = () => MODE_LIST.find(m => m.id === modeSel && modeOk(m)) || MODE_LIST.find(modeOk) || MODE_LIST[0];
const modeMapsOf = m => { const a = (m.maps || []).filter(i => Number.isInteger(i) && MAPS[i]); return a.length ? a : MAPS.map((x, i) => i); };
const modeMaps = () => modeMapsOf(modeCur());
let mapByMode = {};      // each mode remembers its own map choice (-1 = random); the current mode's is mapChoice
/* modes that play on the same maps (듀얼 배틀 and 팀 아웃, user 2026-11-13) are one group: one list in the map picker, one remembered choice. The key is the id of the group's first mode */
const mapGroup = m => MODE_LIST.filter(x => x.ready !== false && String(modeMapsOf(x)) === String(modeMapsOf(m)));
const mapKey = m => (mapGroup(m)[0] || m).id;
const modeMapOf = m => { if (mapKey(m) === mapKey(modeCur())) return mapChoice; const i = mapByMode[mapKey(m)]; return Number.isInteger(i) && modeMapsOf(m).includes(i) ? i : -1; };
function modeIcon(el, m) {
  const lk = MODE_LOOK[m.id] || ['mi-m-team', '#fff'], NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), use = document.createElementNS(NS, 'use');
  use.setAttribute('href', '#' + lk[0]); svg.setAttribute('aria-hidden', 'true'); svg.append(use);
  el.textContent = ''; el.style.setProperty('--mc', lk[1]); el.append(svg); return el;
}
/* keeps the engine's choice, the stored choice and the map choice in step with the mode */
function modeApply() {
  modeSel = modeCur().id;
  if (typeof modeChoice !== 'undefined') modeChoice = modeSel;
  if (mapChoice >= 0 && !modeMaps().includes(mapChoice)) { const i = mapByMode[mapKey(modeCur())]; mapChoice = Number.isInteger(i) && modeMaps().includes(i) ? i : -1; }      // a choice from another list (an older save): the group's remembered map, or random
}
try { const s = JSON.parse(localStorage.getItem('seumArena') || '{}'); if (HEROES[s.c]) chosen = s.c; if (s.m >= -1 && s.m < MAPS.length) mapChoice = s.m | 0; if (s.l && typeof s.l === 'object') loadouts = s.l; if (s.tp && typeof s.tp === 'object') traitPick = s.tp; if (typeof s.g === 'string') modeSel = s.g; if (s.mm && typeof s.mm === 'object') mapByMode = s.mm; { const up = i => { const j = MAPS.findIndex(m => m.was === i); return j >= 0 ? j : i; }; mapChoice = up(mapChoice); for (const k in mapByMode) mapByMode[k] = up(mapByMode[k]); } } catch (e) { quietErr(e); }      // (a choice saved before 2026-12-14 points at a 25 x 17 map: its 31 x 21 version)
/* 듀얼 배틀 picks: slot 1 is always `chosen`, duelMore = slots 2 and 3 (null = empty, the engine fills an empty slot with a random hero) */
let duelMore = [null, null], DSLOT = 0;
try { const s = JSON.parse(localStorage.getItem('seumArena') || '{}'); if (Array.isArray(s.dl)) duelMore = [0, 1].map(i => HEROES[s.dl[i]] ? s.dl[i] : null); } catch (e) { quietErr(e); }
const duelIds = () => [chosen, ...duelMore];
function myDuelLine() { return duelIds().filter(id => id && HEROES[id]).map(id => ({ hero: id, lo: loadoutOf(id), cos: myCos(id) })); }
function duelPut(k, id) {      // a hero already in another slot swaps places with what was in slot k
  const ids = duelIds(), j = ids.indexOf(id); if (j >= 0 && j !== k) ids[j] = ids[k]; ids[k] = id;
  if (!ids[0]) { ids[0] = ids[1] || ids[2]; if (ids[1] === ids[0]) ids[1] = null; else if (ids[2] === ids[0]) ids[2] = null; }
  chosen = ids[0]; duelMore = [ids[1] || null, ids[2] || null];
}
function renderDuelLine() {
  const box = $('duelLine'), on = isDuelMode(modeSel); box.hidden = !on; if (!on) return; box.textContent = '';
  duelIds().forEach((id, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 's' + (k === DSLOT ? ' on' : '') + (id ? '' : ' add');
    if (id) { const c = document.createElement('canvas'); c.width = c.height = 128; b.append(c); drawPortrait(c, id); } else b.textContent = '+';
    const n = document.createElement('b'); n.textContent = k + 1; b.append(n);
    b.addEventListener('click', () => { DSLOT = k; if (id) openDetail(id); else { closeDetail(); renderDuelLine(); } });
    box.append(b);
  });
}
const savePrefs = () => { mapByMode[mapKey(modeCur())] = mapChoice; try { localStorage.setItem('seumArena', JSON.stringify({ c: chosen, m: mapChoice, l: loadouts, tp: traitPick, g: modeSel, mm: mapByMode, dl: duelMore })); } catch (e) { quietErr(e); } if (typeof cloudMark === 'function') cloudMark(); };
const KIND_LABEL = { melee: '근접', shot: '원거리', flame: '방사', cone: '흡입' }, SK_LABEL = { hit: '공격', move: '이동', buff: '강화' };
/* skill / passive / ult texts are written in melee units; ranged heroes really deal DMG_RANGED more (engine.js damage), so their damage numbers are scaled when shown */
function dmgDesc(h, t, km) {      // km: the source multiplier (engine.js DMG_SKILL for a skill's text, DMG_ULT for the ultimate's)
  const m = (h && h.type !== 'melee' && typeof DMG_RANGED === 'number' ? DMG_RANGED : 1) * (h && typeof BAL_DMG === 'object' && BAL_DMG[h.id] || 1) * (km || 1); if (m === 1 || !t) return t;      // BAL_DMG: 2026-11-26 balance pass (TEMP)
  const r = v => String(Math.round(+v * m));
  return t.replace(/(최소\s*)(\d+)(\s*~\s*최대\s*)(\d+)/g, (a, p, x, s, y) => p + r(x) + s + r(y))
    .replace(/(\d{2,})(\s*×\s*\d+\s*\+[^\d()]*)(\d{2,})(?=\))/g, (a, x, s, y) => r(x) + s + r(y))      // "220 ×3 + 넷째 타 X자 500)" (사무라이 검무)
    .replace(/(피해가[^()]*\(최대\s*)(\d{2,})(?=\))/g, (a, p, x) => p + r(x))
    .replace(/(^|[^\d.])(\d{2,})(?![\d.%배초칸])(?=\s*피해)(?!\s*피해를\s*막)/g, (a, p, x) => p + r(x))      // (no lookbehind: older Safari cannot parse it)
    .replace(/((?:피해|데미지)\s*\+?)(\d{2,})(?![\d.%배초칸])/g, (a, p, x) => p + r(x));
}
function attackText(h) {
  const SX = (typeof STAT_X === 'number' ? STAT_X : 1) * (h.xm || 1) * (h.type !== 'melee' && typeof DMG_RANGED === 'number' ? DMG_RANGED : 1) * (typeof DMG_BASIC === 'number' ? DMG_BASIC : 1) * (typeof BAL_DMG === 'object' && BAL_DMG[h.id] || 1), rd = v => Math.round(v), cd0 = (() => { try { return h.cdf ? h.cdf({ h, b: {}, st: {} }) : h.cd; } catch (e) { return h.cd; } })(), cd = Math.round(cd0 * (typeof ATK_CD_MUL === 'number' ? ATK_CD_MUL : 1) * 100) / 100;      // shown as the game really deals it: BAL_DMG and the x ATK_CD_MUL cooldown included (2026-12-11)      // h.xm: this character's own damage multiplier
  const tiles = (h.range / T).toFixed(1) + '칸';
  if (h.type === 'melee') return '데미지 ' + (h.combo ? rd(h.combo[0] * SX) + ' ×' + h.combo[2] + ' + ' + rd(h.combo[1] * SX) : rd(h.dmg * SX)) + ' · 쿨타임 ' + cd + '초 · 근접 사거리 ' + tiles + (h.w.thrust ? ' · 앞으로 찌르기' : ' · 넓게 휘두르기') + (h.w.kbMult ? ' · 크게 밀쳐 냄' : '');
  if (h.type === 'flame') return '누르고 있는 동안 화염 방사 · 초당 ' + rd(FLAME_DIRECT_DPS * SX) + ' 피해 · 사거리 ' + tiles + ' · 쏜 시간이 합쳐서 9초가 되면 2초간 과열';
  if (h.type === 'cone') return '데미지 ' + rd(h.dmg * SX) + ' · 쿨타임 ' + cd + '초 · 사거리 ' + tiles;
  return '데미지 ' + (h.id === 'bow' ? rd(10 * SX) + '~' + rd(36 * SX) : rd(h.dmg * SX)) + (h.count > 1 ? ' × ' + h.count + '발' : '') + (h.burst > 1 ? ' · ' + h.burst + '연발' : '') + ' · 쿨타임 ' + cd + '초 · 사거리 ' + tiles + (h.splash ? ' · 폭발 범위 피해' : '') + (h.pierce ? ' · 한 명 관통' : '');
}
const lobby = $('lobby');
modeApply();
function showScreen(id) {
  if (id === 'roomScreen') { const m = modeCur(), el = $('roomMode'), ic = document.createElement('span'), nm = document.createElement('span'); ic.className = 'mIco'; nm.textContent = m.name; el.textContent = ''; el.append(modeIcon(ic, m), nm); }
  for (const s of lobby.querySelectorAll('.card')) s.classList.toggle('active', s.id === id);
  const menu = id === 'menuScreen'; if (id === 'weaponScreen') markMastery();
  $('brandDisplay').classList.toggle('show', menu); $('lobbyChar').classList.toggle('show', menu); $('acct').hidden = !menu; $('karma').hidden = !menu; $('quest').hidden = !menu; if ($('pass')) $('pass').hidden = !menu; $('topRight').hidden = !menu;
  if (!menu) $('lobbyDuel').hidden = true;
  if (menu) { updatePick(); lobbyCharPlace(); }
}
/* the lobby figure stands on the bottom-left corner of the lowest menu button: its feet on the button's bottom edge, its body just left of the corner */
function lobbyCharPlace() {
  const box = $('lobbyChar'), cvs = $('lobbyCharCanvas'), btns = [...document.querySelectorAll('#menuScreen .menu-float-btn')];
  if (!box || !btns.length || !box.classList.contains('show')) return;
  const rs = btns.map(b => b.getBoundingClientRect()), top = Math.min(...rs.map(r => r.top)), r = rs.reduce((a, b) => b.bottom > a.bottom ? b : a);
  const narrow = innerWidth <= 640 && innerHeight > 520;
  cvs.style.width = ''; box.style.visibility = '';
  if (narrow) {
    /* phone held upright: the figure stands between the title and the first button, centered; it shrinks to the room that is left (hidden if there is almost none) */
    const br = $('brandDisplay').getBoundingClientRect(), avail = top - br.bottom - 8, fh = Math.min(130, avail - 40);
    if (!top || fh < 56) { box.style.visibility = 'hidden'; return; }
    const dh = fh / .51, dw = Math.round(dh * 360 / 414);
    cvs.style.width = dw + 'px';
    const cr = cvs.getBoundingClientRect(); if (!cr.height) return;
    box.style.bottom = 'auto';
    box.style.top = Math.round(top - 36 - cr.height * .71) + 'px';
    box.style.left = Math.round((innerWidth - cr.width) / 2) + 'px';
    $('lobbyCharName').style.marginTop = Math.round(-(cr.height * .3) + 8) + 'px';
    return;
  }
  const cr = cvs.getBoundingClientRect(); if (!r.height || !cr.height) return;
  const dw = cr.width, dh = cr.height, feet = dh * .7;
  box.style.bottom = 'auto';
  const tr = $('topRight'), rowTop = document.body.classList.contains('mob') && innerHeight <= 520 && tr && !tr.hidden ? tr.getBoundingClientRect().top : 0;
  box.style.top = Math.round((rowTop ? Math.min(r.bottom, rowTop - 40) : r.bottom) - feet) + 'px';      // phones held sideways: the name stays above the bottom row of buttons
  box.style.left = Math.round(Math.max(190, Math.min(260, innerWidth * .1 + 150)) - dw / 2) + 'px';      /* moved right 50 px, then 60 px more, user 2026-12-10 */      // the figure stands near the left edge of the screen (the empty sides of the canvas may run off-screen)
  $('lobbyCharName').style.marginTop = Math.round(-(dh * .3) + (isDuelMode(modeSel) ? dh * .1 : 0) + 8) + 'px';
  lobbyDuelPlace(cvs.getBoundingClientRect(), r.bottom, Math.min(...rs.map(q => q.left)));
}
/* 듀얼 배틀 on a wide screen (user 2026-11-15): picks 2 and 3 stand to the right of the big figure on the same floor; an empty pick is a '+' that opens the character list */
function renderLobbyDuel() {
  const box = $('lobbyDuel'); box.textContent = '';
  if (!isDuelMode(modeSel)) { box.hidden = true; return; }
  duelMore.forEach((id, j) => {
    const k = j + 1, b = document.createElement('button'), n = document.createElement('div'), no = document.createElement('b');
    b.type = 'button'; b.className = 'ldS' + (id ? '' : ' add'); b.setAttribute('aria-label', k + '번 캐릭터' + (id ? ' ' + HEROES[id].name : ' 고르기'));
    if (id) { const c = document.createElement('canvas'); c.width = 360; c.height = 414; c.dataset.id = id; b.append(c); drawPortrait(c, id); }
    else { const c = document.createElement('div'), pl = document.createElement('div'); c.className = 'ldC'; pl.className = 'ldP'; pl.textContent = '+'; c.append(pl); b.append(c); }
    n.className = 'ldN'; no.textContent = k + 1; n.append(no, id ? HEROES[id].name : '캐릭터 고르기'); b.append(n);
    b.addEventListener('click', () => { DSLOT = k; showScreen('weaponScreen'); if (id) openDetail(id); else { closeDetail(); renderDuelLine(); } });
    box.append(b);
  });
  lobbyCharPlace();      // new pictures have no size or place until they are laid out (they stood full size over the menu until the next resize)
}
function lobbyDuelPlace(cr, floor, right) {
  const box = $('lobbyDuel'); if (!isDuelMode(modeSel) || !box.children.length) { box.hidden = true; document.body.classList.remove('ldOn'); return; }
  const w = Math.round(cr.width * .48), off = Math.round(cr.width * .56), step = Math.round(cr.width * .4), cx = cr.left + cr.width / 2;
  const fits = cx + off + step + w * .45 <= right - 16 && innerHeight >= 560; document.body.classList.toggle('ldOn', fits);
  if (!fits) { box.hidden = true; return; }      // not enough room left of the menu: only the big figure, as before
  box.hidden = false; box.style.columnGap = (step - w) + 'px';
  const h = Math.round(w * 414 / 360);
  for (const b of box.children) { const c = b.querySelector('canvas,.ldC'); c.style.width = w + 'px'; c.style.height = h + 'px'; }
  box.style.setProperty('--nm', Math.round(-(h * .3) + h * .1 + 6) + 'px');      // names sit below the floor ring
  box.style.left = Math.round(cx + off - w / 2) + 'px'; box.style.top = Math.round(floor - h * .7) + 'px';
}
addEventListener('resize', () => lobbyCharPlace());
/* browser bars (address bar, tab bar) come and go on phones: the page follows the height that is really visible; older browsers without dvh get it from here */
(() => { const fit = () => dispatchEvent(new Event('resize'));
  let t = 0; if (window.visualViewport) visualViewport.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (Math.abs(visualViewport.height - innerHeight) < 2 || !CSS.supports('height', '100dvh')) fit(); }, 120); });
  const setVh = () => { if (!CSS.supports('height', '100dvh')) document.documentElement.style.setProperty('--vh', innerHeight + 'px'); }; setVh(); addEventListener('resize', setVh); })();
function updatePick() {
  try { const m0 = modeCur(); modeIcon($('modeChipIco'), m0); $('modeChipName').textContent = m0.name; } catch (e) { quietErr(e); }
  try { renderLobbyDuel(); } catch (e) { quietErr(e); }
  const el = $('lobbyPick'), h = HEROES[chosen], lo = loadoutOf(chosen); el.textContent = '';
  const b2 = document.createElement('b'), b3 = document.createElement('b'), m = modeCur();
  b2.textContent = h.name; b3.textContent = lo.map(n => nameOf(h.skills.find(s => s.n === n))).join(' / ');
  el.append('캐릭터 ', b2, ' · 스킬 ', b3);
  modeIcon($('modeChipIco'), m); $('modeChipName').textContent = m.name;
  $('modeChipMeta').textContent = (m.size ? m.size + ' · ' : '') + (mapChoice < 0 ? '무작위 맵' : MAPS[mapChoice].name);
  if (typeof modeChipExtra === 'function') modeChipExtra(m);      // 랭크전: tier and points instead of the map (rank.js)
  { const m = masteryOf(chosen), nm = $('lobbyCharName'), rk = document.createElement('small'); nm.textContent = h.name; if (isDuelMode(modeSel)) { const no = document.createElement('b'); no.className = 'ldNo'; no.textContent = '1'; nm.prepend(no); } rk.textContent = m.name; rk.style.color = m.col; rk.dataset.h = chosen; nm.append(rk); mrDots(); }
}
function drawPortrait(canvas, id, breathe) {
  const c = canvas.getContext('2d'), k = canvas.width / 200;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
  c.translate(canvas.width / 2 - (id === 'shade' ? 16 * k : 0), canvas.height * .7); c.scale(1.8 * k, 1.8 * k);
  if (breathe) { const br = Math.sin(performance.now() / 620); c.scale(1 - .012 * br, 1 + .02 * br); }
  drawStick(c, id, '#3fe0c5', .3, 0, 0, performance.now() / 1000, myCos(id));
  /* skin glows and rays are bigger than the picture: fade them out toward the edge instead of cutting them off in a square (user 2026-11-23, iPad lobby) */
  c.setTransform(canvas.width / 2, 0, 0, canvas.height / 2, canvas.width / 2, canvas.height / 2);
  const g = c.createRadialGradient(0, 0, .8, 0, 0, 1); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.globalCompositeOperation = 'source-over';
}
function drawIcon(canvas, id) {
  canvas.width = 128; canvas.height = 128;
  const c = canvas.getContext('2d'); c.translate(54, 112); c.scale(1.55, 1.55);
  drawStick(c, id, '#cfd3dc', .3, 0, 0, 0, null);
}
let viewing = null;
/* ---- the character window (user 2026-12-17, mockup https://claude.ai/artifact/ACodQovDr9kbe9ZHEdLHCm) ---- */
let cwId = null;      // the character shown on the left (the viewed one, or the picked one while the list is open)
const TR_GLYPH = {
  atk: '<circle cx="24" cy="24" r="7.5" fill="none" stroke="#fff" stroke-width="3"/><path d="M24 11v7M24 30v7M11 24h7M30 24h7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  move: '<path d="M14 15l9 9-9 9M25 15l9 9-9 9" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>',
  def: '<path d="M24 12l10 3.5v8c0 6.5-4.3 10.8-10 13-5.7-2.2-10-6.5-10-13v-8z" fill="#fff"/>',
  push: '<path d="M13 24h14M22 16l8 8-8 8" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 14v20" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>',
  lock: '<rect x="16" y="23" width="16" height="12" rx="2.5" fill="#8890a4"/><path d="M19 23v-3.5a5 5 0 0 1 10 0V23" fill="none" stroke="#8890a4" stroke-width="3"/>'
};
const trHex = (k, lock) => '<svg class="hex" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2 43 13v22L24 46 5 35V13z" fill="' + (lock ? '#232733' : '#8a5cf0') + '"/><path d="M24 2 43 13 24 24 5 13z" fill="' + (lock ? '#2b303d' : '#a583ff') + '"/>' + TR_GLYPH[lock ? 'lock' : k] + '</svg>';
const TR_KIND = { atk: '공격', move: '이동', def: '방어', push: '제어' };
const cwEl = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
function cwLogo(ri) { const c = document.createElement('canvas'); drawMasteryLogo(c, ri); return c; }
function cwIcon(id) {
  const c = document.createElement('canvas'); c.className = 'pc'; c.width = c.height = 228; const x = c.getContext('2d'), lk = typeof heroLocked === 'function' && heroLocked(id);
  x.translate(98, 204); x.scale(2.9, 2.9); drawStick(x, id, '#3fe0c5', .3, 0, 0, 0, lk ? null : myCos(id)); return c;      // mint like the lobby figure (user 2026-12-18: 민트색이어야 함)
}
function cwDraw(cv, id) {      // the big figure: it fills the left stage
  const r = cv.parentNode.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width * d), hh = Math.round(r.height * d); if (w < 4 || hh < 4) return;
  if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
  const c = cv.getContext('2d'), u = Math.min(hh / 88, w / 104), t = performance.now();
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, hh);
  c.translate(w * .43 - (id === 'shade' ? 16 * u / 1.8 : 0), hh - 6 * u); c.scale(u, u);
  const br = Math.sin(t / 620); c.scale(1 - .012 * br, 1 + .02 * br);
  drawStick(c, id, '#3fe0c5', .3, 0, 0, t / 1000, myCos(id));
}
function cwLeft(id) {      // name, weapon line, mastery plate
  cwId = id; const h = HEROES[id]; $('weaponPortraitName').textContent = h.name; $('cwScreenMc') && 0;
  const sub = $('cwSub'); sub.textContent = ''; sub.append(h.wname + ' · ' + KIND_LABEL[h.type]);
  for (const x of attackText(h).split(' · ')) if (!/^(데미지|쿨타임|사거리|근접 사거리)/.test(x)) sub.append(cwEl('i', '', x));
  const m = masteryOf(id), st = achSt(), mas = $('cwMas'); mas.textContent = ''; $('cwL').style.setProperty('--mc', m.col); mas.style.setProperty('--mc', m.col);
  const mt = cwEl('div', 'mt'), mr = cwEl('div', 'mr'), bar = cwEl('span'), fl = cwEl('i'); fl.style.width = Math.round(m.into / m.need * 100) + '%'; bar.append(fl);
  mr.append(cwEl('b', '', m.name), bar, cwEl('small', '', m.top ? m.mp.toLocaleString('en-US') : m.into + ' / ' + m.need));
  mt.append(mr, cwEl('p', '', (st.hg[id] | 0) + '판 · ' + (st.hn[id] | 0) + '승 · ' + (st.hk[id] | 0).toLocaleString('en-US') + '킬 · 최고 ' + (st.hb[id] | 0) + '킬'));
  mas.append(cwLogo(m.i), mt);
}
function cwList() { const id = isDuelMode(modeSel) ? (duelIds()[DSLOT] || chosen) : chosen; cwLeft(id); const b = $('weaponLockBtn'); b.textContent = '확인'; b.disabled = false; $('weaponBackListBtn').textContent = '자세히 보기'; }
function cwTraits(id) {      // the 특성 cards of one character (none for characters that have none yet)
  const box = $('cwTraits'); if (!box) return; box.textContent = ''; const t = TRAITS[id]; if (!t) { box.hidden = true; return; } box.hidden = false;
  const open = t.filter((x, i) => traitOpen(id, i)).length, use = traitOf(id);
  box.append(cwEl('div', 'cwHead tr', open > 1 ? '특성 · 둘 중 하나를 골라 쓰세요' : open === 1 ? '특성 · 1개 열림' : '특성 · 마스터리가 오르면 열려요'));
  const g = cwEl('div'); g.id = 'cwTraitsBox';
  t.forEach((x, i) => {
    const lock = !traitOpen(id, i), c = cwEl('div', 'cwTr' + (lock ? ' lock' : use === i ? ' on' : '')); c.innerHTML = trHex(x.k, lock);
    const tt = cwEl('div', 'tt'); tt.append(cwEl('b', '', x.n), cwEl('i', '', TR_KIND[x.k]), cwEl('p', '', x.d)); c.append(tt);
    if (lock) { const nd = cwEl('div', 'need'), mm = MASTERY[x.need]; nd.style.setProperty('--mc', mm.col); nd.append(cwLogo(x.need), cwEl('b', '', mm.name)); c.append(nd); }
    else { const b = cwEl('button', '', use === i ? '사용 중' : '고르기'); b.type = 'button'; b.id = 'tr-' + id + '-' + i; b.addEventListener('click', () => { traitPick[id] = i; savePrefs(); cwTraits(id); markMastery(); }); c.append(b); }
    g.append(c);
  });
  box.append(g);
}
function buildChars() {
  const grid = $('weaponGrid');
  for (const id of ROSTER) {
    const h = HEROES[id], b = document.createElement('button');
    b.type = 'button'; b.className = 'wpnCard'; b.dataset.wid = id; b.id = 'char-' + id;
    const ml = cwEl('canvas', 'ml'), n = cwEl('div', 'wn', h.name), k = cwEl('div', 'wk', h.wname + ' · ' + KIND_LABEL[h.type]), wb = cwEl('span', 'wb'); wb.append(cwEl('i'));
    b.append(cwIcon(id), ml, n, k, wb);
    if (typeof heroLocked === 'function' && heroLocked(id)) { b.classList.add('heroLock'); const lk = document.createElement('div'); lk.className = 'hLock'; lk.textContent = '🔒 ' + (id === 'chef' && typeof tkOn === 'function' && tkOn() ? '시즌 뽑기' : '잠김'); b.append(lk); }      // (셰프: chef.js / season.js)
    b.addEventListener('click', () => openDetail(id));
    grid.append(b);
  }
  markSel(); markMastery();
}
/* every card of the list: the mastery colour, its logo and bar, and the badge of the 특성 in use */
function markMastery() {
  for (const el of $('weaponGrid').children) {
    const id = el.dataset.wid, m = masteryOf(id); el.style.setProperty('--mc', m.col); el.querySelector('.wb i').style.width = Math.round(m.into / m.need * 100) + '%'; drawMasteryLogo(el.querySelector('canvas.ml'), m.i);
    const old = el.querySelector('svg.hex'); if (old) old.remove(); const t = traitOf(id); if (t >= 0) el.insertAdjacentHTML('beforeend', trHex(TRAITS[id][t].k));
  }
}
function markSel() { for (const el of $('weaponGrid').children) el.classList.toggle('sel', el.dataset.wid === chosen); }
function renderLoadout(id) {
  const h = HEROES[id], box = $('weaponLoadout'), lo = loadoutOf(id); box.textContent = '';
  const head = document.createElement('div'); head.className = 'loHead'; head.textContent = h.skills.length > 2 ? '스킬 ' + h.skills.length + '개 중 2개를 골라 칸에 넣으세요 · 1스킬 칸은 쿨타임 ' + CD1 + '초, 2스킬 칸은 ' + CD2 + '초' : '스킬이 2개뿐이라 어느 칸에 넣을지만 고릅니다 · 1스킬 칸은 쿨타임 ' + CD1 + '초, 2스킬 칸은 ' + CD2 + '초';
  const shut = h.skills.filter(s => !skOpen(id, s.n)).length;
  if (shut) { head.textContent = '스킬 ' + h.skills.length + '개 중 ' + (h.skills.length - shut) + '개 열림 · 열린 스킬 중 2개를 칸에 넣으세요 '; const p = document.createElement('span'); p.className = 'crPill'; p.innerHTML = '<i class="ic-cr"></i><b class="crN"></b>'; p.querySelector('b').textContent = (COS.cr | 0).toLocaleString('en-US'); head.append(p); }
  box.append(head);
  for (const s of h.skills) {
    const row = document.createElement('div'); row.className = 'skRow' + (lo.includes(s.n) ? ' on' : '');
    if (!skOpen(id, s.n)) {      // locked: dimmed, a padlock, and one button that unlocks it for crystals (tap twice: the first tap asks)
      row.classList.add('skLock'); const t = document.createElement('div'); t.className = 'skText'; const nm = document.createElement('b'), tag = document.createElement('i'), d = document.createElement('p'); nm.textContent = nameOf(s); tag.textContent = SK_LABEL[s.k]; d.textContent = dmgDesc(h, s.d, DMG_SKILL); t.append(nm, tag, d);
      const bt = document.createElement('div'); bt.className = 'skBtns'; const u = document.createElement('button'); u.type = 'button'; u.className = 'skBuy'; u.id = 'buy-' + id + '-' + s.n; const poor = (COS.cr | 0) < SK_PRICE;
      u.innerHTML = '<span>해금</span><i class="ic-cr"></i><b></b>'; u.querySelector('b').textContent = SK_PRICE; if (poor) { u.classList.add('poor'); u.title = '크리스탈이 부족해요'; }
      u.addEventListener('click', () => { if (poor) { u.classList.remove('nope'); void u.offsetWidth; u.classList.add('nope'); return; } if (!u.classList.contains('ask')) { u.classList.add('ask'); u.firstChild.textContent = '해금할까요?'; return; } if (skUnlock(id, s.n)) renderLoadout(id); });
      bt.append(u); row.append(t, bt); box.append(row); continue;
    }
    const t = document.createElement('div'); t.className = 'skText';
    const nm = document.createElement('b'); nm.textContent = nameOf(s);
    const tag = document.createElement('i'); tag.textContent = SK_LABEL[s.k];
    const d = document.createElement('p'); d.textContent = dmgDesc(h, s.d, DMG_SKILL);
    t.append(nm, tag, d);
    const btns = document.createElement('div'); btns.className = 'skBtns';
    for (let slot = 0; slot < 2; slot++) {
      const b = document.createElement('button'); b.type = 'button'; b.id = 'lo-' + id + '-' + s.n + '-' + (slot + 1); b.textContent = (slot + 1) + '스킬'; b.setAttribute('aria-pressed', String(lo[slot] === s.n));
      if (slot === 1 && s.only1) { b.disabled = true; b.title = '1스킬 칸에만 넣을 수 있어요'; }
      b.addEventListener('click', () => { const cur = loadoutOf(id); const nw = cur.slice(); if (cur[1 - slot] === s.n) nw[1 - slot] = cur[slot]; nw[slot] = s.n; loadouts[id] = loadoutValid(h, nw[0], nw[1]); savePrefs(); renderLoadout(id); });
      btns.append(b);
    }
    row.append(t, btns); box.append(row);
  }
}
function openDetail(id) {
  viewing = id; const h = HEROES[id];
  $('weaponScreen').classList.add('wDetail'); cwLeft(id); $('weaponBackListBtn').textContent = '← 목록으로';
  const d = $('weaponDetail'); d.textContent = '';
  { /* the numbers as small tiles */
    const at = attackText(h).split(' · '), hp = Math.round(h.hp * HP_SCALE * (typeof BAL_HP === 'object' && BAL_HP[h.id] || 1)), dash = h.dashCd ? h.dashCd({ st: {}, b: {} }) : 1.5, num = s => s.replace(/^[^0-9]*/, ''), stats = cwEl('div', 'cwStats');
    const chip = (lab, val, unit) => { const c = cwEl('div'), b = cwEl('b', '', val); if (unit) b.append(cwEl('u', '', unit)); c.append(cwEl('small', '', lab), b); return c; };
    try {
      const k = /연발$/.test(at[1]) ? 2 : 1, dm = num(at[0]).match(/^([0-9~]+)(.*)$/);
      stats.append(chip('체력', hp.toLocaleString('en-US')), chip('피해', dm[1], (dm[2] || '').trim() || (k === 2 ? at[1] : '')), chip('공격 간격', num(at[k]).replace('초', ''), '초'), chip('사거리', num(at[k + 1]).replace('칸', ''), '칸'), chip('대쉬', String(dash), '초'));
    } catch (e) { quietErr(e); stats.textContent = ''; const p = cwEl('p', '', attackText(h)); stats.append(p); }
    const two = cwEl('div', 'cwTwo'), tile = (lab, side, name, desc) => { const t = cwEl('div', 'cwTile'), s = cwEl('small', '', lab); if (side) s.append(cwEl('u', '', side)); t.append(s, cwEl('b', '', name), cwEl('p', '', desc)); return t; };
    two.append(tile('패시브', '', h.p[0], dmgDesc(h, h.p[1], h.pb ? DMG_BASIC : 1)), tile('궁극기', '쿨타임 ' + Math.round(ULT_CD / ULT_CHG) + '초', h.ult.name, dmgDesc(h, h.ult.d, DMG_ULT)));
    const tr = cwEl('div'); tr.id = 'cwTraits'; d.append(stats, two, tr); cwTraits(id);
  }
  renderLoadout(id);
  renderDuelLine();
  $('weaponLockBtn').textContent = id === (isDuelMode(modeSel) ? duelIds()[DSLOT] : chosen) ? '확인' : '이 캐릭터로 정하기'; $('weaponLockBtn').disabled = false;
  if (typeof heroLocked === 'function' && heroLocked(id)) chefLockUi(id);
  $('cwBody').scrollTop = 0;
}
function closeDetail() { viewing = null; $('weaponScreen').classList.remove('wDetail'); cwList(); $('cwBody').scrollTop = 0; }
$('weaponSearch').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  for (const el of $('weaponGrid').children) { const h = HEROES[el.dataset.wid]; el.style.display = (!q || (h.name + ' ' + h.wname + ' ' + h.id).toLowerCase().includes(q)) ? '' : 'none'; }
});
$('weaponLockBtn').addEventListener('click', () => {
  if (!viewing) { showScreen('menuScreen'); return; }      // the list is open: the picked character stays, back to the lobby
  if (typeof heroLocked === 'function' && heroLocked(viewing)) return;
  if (isDuelMode(modeSel)) { duelPut(DSLOT, viewing); savePrefs(); markSel(); const k = duelIds().indexOf(null); if (k >= 0) { DSLOT = k; closeDetail(); renderDuelLine(); return; } }
  else chosen = viewing;
  savePrefs(); markSel(); closeDetail(); showScreen('menuScreen'); });
$('weaponBackListBtn').addEventListener('click', () => { if (viewing) closeDetail(); else openDetail(cwId); });
$('weaponPracBtn').addEventListener('click', () => { const id = viewing || cwId; if (!id || state !== 'menu' || NET.role) return; closeDetail(); if (!prStart(id)) openDetail(id); });      // (practice.js) locked heroes too
$('weaponBrowseBackBtn').addEventListener('click', () => { closeDetail(); showScreen('menuScreen'); });
$('goCharBtn').addEventListener('click', () => { DSLOT = 0; showScreen('weaponScreen'); openDetail(chosen); });       // one button: the picked character's skills first, the list one tap away

let mapIdx = 0, mapList = [-1], mapAsk = null;        // mapList: -1 (random) followed by the maps of the picked mode; mapAsk: the pick goes to someone else ({ cur, done(i or null) }: 비공개 게임, party.js) instead of this screen's own map
function mapAskOpen(list, cur, done) { mapAsk = { cur, done }; $('mapTitle').textContent = '맵을 선택하세요'; mapList = [-1, ...list]; mapIdx = Math.max(0, mapList.indexOf(cur)); showMap(); showScreen('mapScreen'); }
function mapAskEnd(i) { const a = mapAsk; mapAsk = null; showScreen('menuScreen'); try { a.done(i); } catch (e) { quietErr(e); } }
function showMap() {
  const cvp = $('mapCarouselPreview'), c = cvp.getContext('2d'), mi = mapList[mapIdx], ms = mapList.slice(1);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cvp.width, cvp.height);
  if (mi < 0) {
    ms.forEach((id, k) => { const t = document.createElement('canvas'); t.width = 250; t.height = 170; renderMapPreview(id, t); c.drawImage(t, 0, 0, 250, 170, k * cvp.width / ms.length, 0, cvp.width / ms.length, cvp.height); });
    c.fillStyle = 'rgba(12,14,19,.55)'; c.fillRect(0, 0, cvp.width, cvp.height);
    c.fillStyle = '#ffd34d'; c.font = '700 120px Rajdhani, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', cvp.width / 2, cvp.height / 2);
    $('mapCarouselName').textContent = '무작위'; $('mapCarouselMeta').textContent = '판마다 맵이 무작위로 나옵니다.';
  } else { const m = MAPS[mi]; renderMapPreview(mi, cvp); $('mapCarouselName').textContent = m.name; $('mapCarouselMeta').textContent = m.desc; }
  const dots = $('mapDots'); dots.textContent = '';
  for (let i = 0; i < mapList.length; i++) { const d = document.createElement('i'); if (i === mapIdx) d.className = 'on'; dots.append(d); }
  const cur = mi === (mapAsk ? mapAsk.cur : mapChoice);
  $('mapPickBtn').textContent = cur ? '선택됨' : '이 맵으로 하기'; $('mapPickBtn').disabled = cur;
}
$('goMapBtn').addEventListener('click', () => { mapAsk = null; $('mapTitle').textContent = '맵을 선택하세요'; /* (user 2026-12-12: no list of the modes that share the maps) */ mapList = [-1, ...modeMaps()]; mapIdx = Math.max(0, mapList.indexOf(mapChoice)); showMap(); showScreen('mapScreen'); });
$('mapPrevBtn').addEventListener('click', () => { mapIdx = (mapIdx + mapList.length - 1) % mapList.length; showMap(); });
$('mapNextBtn').addEventListener('click', () => { mapIdx = (mapIdx + 1) % mapList.length; showMap(); });
$('mapPickBtn').addEventListener('click', () => { if (mapAsk) return mapAskEnd(mapList[mapIdx]); mapChoice = mapList[mapIdx]; savePrefs(); setup(false); showScreen('menuScreen'); });

/* mode picker. PC: a row of event cards, tap one to look at it, the button below (or a double click) confirms.
   touch or small screens: big posters, a tap picks the mode right away. Each card: mode art, headcount, two rules, the mode's current map */
const MODE_DARK = { turkey: '#5a2410', team: '#7a1f2a', solo: '#7a5a10', last: '#7a5a10', flag: '#0f5a4b', flag5: '#173f7a', duel: '#47307a', rank: '#5a4210', gw: '#0f4a44', hot4: '#7a3510', ball: '#1f5a26', duo: '#55207a', star: '#6a5208', ko3: '#6e1c33' };
const MODE_ART = { team: MAPS31[0], solo: 7, last: 7, flag: 4, duel: MAPS31[1], rank: MAPS31[1], gw: MAPS31[0], hot4: MAPS.findIndex(m => m.hot), ball: MAPS.findIndex(m => m.ball), duo: 8, star: 9, ko3: 11 };      // map drawn behind the figures while the mode's map is random
const MODE_TOP = { turkey: 3, rank: 2, gw: 1 };
const MODE_FFA = ['#4d9dff', '#ff5d5d', '#ffd34d', '#3ddbb4', '#b48cff', '#ff9a3d'];
const RULE_ICO = {
  kill: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  crown: '<path d="M4 8l4 4 4-7 4 7 4-4-1.5 10h-13z"/>',
  flag: '<path d="M6 21V4M6 5h12l-3 4 3 4H6"/>',
  zone: '<circle cx="12" cy="12" r="9" stroke-dasharray="4 3"/><circle cx="12" cy="12" r="3.5"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 8.5l3.3 2.4-1.3 3.9h-4l-1.3-3.9z" fill="currentColor"/>',
  turkey: '<path d="M12 4a8 8 0 0 0-8 8M12 4a8 8 0 0 1 8 8M12 7a5 5 0 0 0-5 5M12 7a5 5 0 0 1 5 5"/><circle cx="12" cy="15" r="4" fill="currentColor"/>',
  rounds: '<circle cx="5" cy="12" r="3" fill="currentColor"/><circle cx="12" cy="12" r="3" fill="currentColor"/><circle cx="19" cy="12" r="3"/>'
};
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };      // (rounded first: 59.6 s showed 0:60)
function modeRules(m) {
  const r = [], solo = m.id === 'solo' || m.id === 'last';
  if (solo) r.push(['crown', '최후 1인']);
  else if (m.id === 'duo' || (m.id === 'ko3' && m.win <= 1)) r.push(['crown', '최후 1팀']);
  else if (isFlagMode(m.id) && m.win) r.push(['flag', '깃발 ' + m.win + '점']);
  else if ((isDuelMode(m.id) || m.id === 'ko3') && m.win) r.push(['rounds', m.win + '선승']);
  else if (m.id === 'star') r.push(['crown', '별 1위']);
  else if (m.id === 'hot4') r.push(['zone', (m.win || 100) + '%']);
  else if (m.id === 'ball') r.push(['ball', m.win + '골']);
  else if (m.id === 'turkey') r.push(['turkey', '칠면조 수']);
  else if (m.win) r.push(['kill', m.win + '킬']);
  if (m.time) r.push(['clock', (m.rounds ? '판당 ' : '') + mmss(m.time)]); else if (m.fog) r.push(['zone', '좁혀지는 안개']);
  return r;
}
const modeMapCache = new Map();
function modeMapArt(i) {      // a big drawing of one map, reused by every card
  if (!modeMapCache.has(i)) { const c = document.createElement('canvas'); c.width = 1000; c.height = 680; renderMapPreview(i, c); modeMapCache.set(i, c); }
  return modeMapCache.get(i);
}
function modeThumb(cv, m, mi) {
  const w = cv.width = 84, h = cv.height = 56, g = cv.getContext('2d');
  if (mi >= 0) { g.drawImage(modeMapArt(mi), 0, 0, w, h); return cv; }
  const ids = modeMapsOf(m);
  ids.forEach((id, k) => g.drawImage(modeMapArt(id), 240, 0, 520, 680, k * w / ids.length, 0, w / ids.length + 1, h));
  g.fillStyle = 'rgba(12,14,19,.55)'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffd34d'; g.font = '700 38px Rajdhani, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', w / 2, h / 2 + 2);
  return cv;
}
/* the mode's map with stick fighters posed for the mode (cx: where the group stands, 0..1 of the width) */
function modeScene(cv, m, mi, cx) {
  const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), w = cv.width = Math.max(1, Math.round(r.width * k)), h = cv.height = Math.max(1, Math.round(r.height * k)), g = cv.getContext('2d');
  const pool = modeMapsOf(m), ai = mi >= 0 ? mi : pool.includes(MODE_ART[m.id]) ? MODE_ART[m.id] : pool[0], src = modeMapArt(ai), sc = Math.max(w / 1000, h / 680) * 1.3;
  g.drawImage(src, (w - 1000 * sc) / 2, (h - 680 * sc) / 2, 1000 * sc, 680 * sc);
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(10,12,18,.15)'); v.addColorStop(1, 'rgba(10,12,18,.55)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  const s = Math.min(h / 190, w / 300), x0 = w * cx, base = h * .8, B = TEAM[0], R = TEAM[1];
  const fig = (id, col, x, y, sz, face, sw) => {
    if (!HEROES[id]) return;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 2, 16 * sz, 5.6 * sz, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.scale(sz, sz); drawStick(g, id, col, face < 0 ? Math.PI : 0, 0, sw, 1.3, null); g.restore();
  };
  const flag = (x, y, sz, col) => { g.save(); g.translate(x, y); g.scale(sz, sz); g.lineCap = 'round'; g.strokeStyle = '#e8eaf0'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -46); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(0, -46); g.lineTo(30, -38); g.lineTo(0, -28); g.closePath(); g.fill(); g.restore(); };
  if (m.id === 'solo' || m.id === 'last') {
    const zr = Math.min(w, h) * .62;
    g.save(); g.beginPath(); g.rect(0, 0, w, h); g.arc(x0, h * .55, zr, 0, 7, true); g.fillStyle = 'rgba(160,40,90,.35)'; g.fill('evenodd'); g.restore();
    g.strokeStyle = '#ffd34d'; g.lineWidth = 3 * k; g.setLineDash([10 * k, 7 * k]); g.beginPath(); g.arc(x0, h * .55, zr, 0, 7); g.stroke(); g.setLineDash([]);
    ['sword', 'pistol', 'magiccard', 'bow', 'rifle', 'shade'].forEach((id, n) => { const x = x0 + (n - 2.5) * 46 * s, y = base - (n % 2) * 22 * s; fig(id, MODE_FFA[n], x, y, s * .92, x < x0 ? 1 : -1, .3); });
  } else if (m.id === 'duo') {      // the closing circle with four pairs, each pair side by side in its colour
    const zr = Math.min(w, h) * .62;
    g.save(); g.beginPath(); g.rect(0, 0, w, h); g.arc(x0, h * .55, zr, 0, 7, true); g.fillStyle = 'rgba(160,40,90,.35)'; g.fill('evenodd'); g.restore();
    g.strokeStyle = '#c77dff'; g.lineWidth = 3 * k; g.setLineDash([10 * k, 7 * k]); g.beginPath(); g.arc(x0, h * .55, zr, 0, 7); g.stroke(); g.setLineDash([]);
    [['sword', 'bow'], ['rifle', 'wizard'], ['harald', 'shuriken'], ['magiccard', 'shotgun']].forEach((pr, n) => pr.forEach((id, j) => { const x = x0 + (n - 1.5) * 62 * s + (j - .5) * 22 * s, y = base - (n % 2) * 24 * s - j * 6 * s; fig(id, TEAM[n], x, y, s * .8, x < x0 ? 1 : -1, .3); }));
  } else if (isFlagMode(m.id)) {
    fig('bow', B, x0 - 110 * s, base - 22 * s, s * .9, 1, .4);
    fig('sword', B, x0 - 30 * s, base, s * 1.1, 1, .2); flag(x0 - 48 * s, base - 30 * s, s * 1.05, R);
    fig('rifle', R, x0 + 70 * s, base - 14 * s, s, -1, .5); flag(x0 + 135 * s, base - 30 * s, s * .9, B);
  } else if (m.id === 'hot4') {      // the circle with one fighter of each team around it
    const zx = x0, zy = base - 22 * s, zr = 70 * s;
    g.save(); g.fillStyle = 'rgba(255,138,61,.22)'; g.beginPath(); g.ellipse(zx, zy, zr, zr * .45, 0, 0, 7); g.fill();
    g.strokeStyle = '#ffb36b'; g.lineWidth = 3 * k; g.setLineDash([10 * k, 6 * k]); g.beginPath(); g.ellipse(zx, zy, zr, zr * .45, 0, 0, 7); g.stroke(); g.restore();
    [['sword', -1.25, 4, 1], ['bow', -.55, -26, 1], ['rifle', .55, -26, -1], ['harald', 1.25, 4, -1]].forEach(([id, dx, dy, face], t) => fig(id, TEAM[t], zx + dx * 70 * s, base + dy * s, s * .95, face, .4));
  } else if (m.id === 'turkey') {      // the turkey in the middle, one fighter of each side going for it
    fig('sword', B, x0 - 80 * s, base, s * 1.1, 1, .5); fig('bow', B, x0 - 140 * s, base - 22 * s, s * .9, 1, .3);
    fig('harald', R, x0 + 90 * s, base - 4 * s, s * 1.05, -1, .4); fig('rifle', R, x0 + 150 * s, base - 26 * s, s * .9, -1, .3);
    g.save(); g.translate(x0 + 4 * s, base - 30 * s); drawTurkeyArt(g, 46 * s, 0, false); g.restore();
  } else if (m.id === 'ball') {      // a ball in the middle, one side running at it
    const bx = x0 + 6 * s, by = base - 8 * s, br = 13 * s;
    fig('sword', B, x0 - 50 * s, base, s * 1.1, 1, .5); fig('bow', B, x0 - 120 * s, base - 22 * s, s * .9, 1, .3);
    fig('harald', R, x0 + 80 * s, base - 4 * s, s * 1.05, -1, .4); fig('rifle', R, x0 + 140 * s, base - 26 * s, s * .9, -1, .3);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(bx + 2 * s, by + br, br, br * .4, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.strokeStyle = '#1b1d24'; g.lineWidth = 2.5 * s; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#1b1d24'; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.5708; g.lineTo(bx + Math.cos(a) * 5 * s, by + Math.sin(a) * 5 * s); } g.closePath(); g.fill();
  } else if (m.id === 'star') {      // eight fighters in their own colours, a star above each, the leader's bigger
    ['sword', 'pistol', 'magiccard', 'bow', 'rifle', 'shade'].forEach((id, n) => { const x = x0 + (n - 2.5) * 46 * s, y = base - (n % 2) * 22 * s, sz = n === 2 ? 1.6 : 1; fig(id, MODE_FFA[n], x, y, s * .92, x < x0 ? 1 : -1, .3); starIcon(g, x, y - 68 * s, 9 * s * sz); });
  } else if (m.id === 'ko3') {      // three teams of four
    [['sword', 'bow', 'wizard', 'harald'], ['shotgun', 'shuriken', 'magiccard', 'pistol'], ['rifle', 'shade', 'bow', 'sword']].forEach((ids, t) => ids.forEach((id, j) => { const x = x0 + (t - 1) * 120 * s + ((j % 2) - .5) * 30 * s, y = base - (j >> 1) * 22 * s; fig(id, TEAM[t], x, y, s * .72, t === 2 ? -1 : t === 0 ? 1 : (j % 2 ? -1 : 1), .4); }));
  } else if (isDuelMode(m.id)) {
    fig('sword', B, x0 - 62 * s, base, s * 1.25, 1, .6); fig('magiccard', R, x0 + 62 * s, base, s * 1.25, -1, .6);
    g.save(); g.translate(x0, base - 44 * s); g.globalCompositeOperation = 'lighter';
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 30 * s); rg.addColorStop(0, 'rgba(255,240,200,.95)'); rg.addColorStop(1, 'rgba(180,140,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 30 * s, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 2 * k; for (let n = 0; n < 8; n++) { const a = n * Math.PI / 4 + .2, l = (n % 2 ? 18 : 26) * s; g.beginPath(); g.moveTo(Math.cos(a) * 8 * s, Math.sin(a) * 8 * s); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke(); }
    g.restore();
    if (m.id === 'rank') starIcon(g, x0, base - 96 * s, 16 * s);      // 랭크전: a gold star over the clash
  } else {
    [['bow', -1.55, -18], ['wizard', -.5, -26], ['sword', -1, 0]].forEach(([id, dx, dy]) => fig(id, B, x0 + dx * 60 * s, base + dy * s, s, 1, .4));
    [['shotgun', 1.55, -18], ['shuriken', .5, -26], ['harald', 1, 0]].forEach(([id, dx, dy]) => fig(id, R, x0 + dx * 60 * s, base + dy * s, s, -1, .4));
  }
}
function starIcon(g, x, y, r) { g.save(); g.fillStyle = '#ffd34d'; g.strokeStyle = '#7a5a10'; g.lineWidth = Math.max(1, r * .18); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); g.restore(); }
const modeTouchLayout = () => touchUi() || innerWidth < 900 || innerHeight < 560;
function modeMark() {      // which card is being looked at, which mode is picked, and the confirm button
  if (typeof modeMarkD === 'function') return modeMarkD();
  for (const b of $('modeGrid').children) {
    const id = b.dataset.mode; b.setAttribute('aria-pressed', id === modeView ? 'true' : 'false');
    b.querySelector('.mTick').hidden = id !== modeSel;
  }
  const cur = modeView === modeSel;
  $('modePickBtn').textContent = cur ? '선택됨' : '이 모드로 하기'; $('modePickBtn').disabled = cur;
}
function modePick() {
  if (modeView !== modeSel) {
    mapByMode = {}; modeSel = modeView; mapChoice = -1;      // 2026-11-14 (developer): changing the mode forgets every picked map, so each mode starts on a random map again
    modeApply(); savePrefs(); setup(false);
  }
  showScreen('menuScreen');
}
function showModes() {
  if (typeof showModesD === 'function') return showModesD();      // (modesel.js: the D layout)
  const scr = $('modeScreen'), g = $('modeGrid'), ph = modeTouchLayout(), NS = 'http://www.w3.org/2000/svg';
  scr.classList.toggle('ph', ph); scr.classList.toggle('pc', !ph); g.textContent = ''; const shown = MODE_LIST.filter(m => m.id !== 'gw').filter(m => modeOk(m) || (typeof modeLockText === 'function' && modeLockText(m))).sort((a, b) => (MODE_TOP[b.id] | 0) - (MODE_TOP[a.id] | 0));      g.classList.toggle('n5', shown.length === 5);      // 랭크전 and 길드 대항전 first; they show locked with the reason      // modes not drawn today are not shown at all (user 2026-11-15)
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const icon = (d, cls) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); s.innerHTML = d; return s; };
  const arts = [];
  for (const m of shown) {
    const ok = modeOk(m), mi = modeMapOf(m), lk = MODE_LOOK[m.id] || ['mi-m-team', '#fff'];
    const b = el('button', 'modeCard'), inn = el('span', 'mIn'), art = el('canvas', 'mArt'), top = el('span', 'mTop'), ic = el('span', 'mIco solid'), sz = el('span', 'mSz'), rl = el('span', 'mRules'), mp = el('span', 'mMap');
    b.type = 'button'; b.dataset.mode = m.id; b.style.setProperty('--c', lk[1]); b.style.setProperty('--d', MODE_DARK[m.id] || '#2a2f3c');
    top.append(modeIcon(ic, m), el('b', 'mN', m.size && m.name.endsWith(' ' + m.size) ? m.name.slice(0, -m.size.length - 1) : m.name));      // the size has its own big label on the card
    if (m.size) sz.append(el('span', 'mSize', m.size));
    if (m.teams && m.per) {
      const p = el('span', 'mPips' + (m.teams * m.per > 6 ? ' many' : '')), dots = (n, col) => { const w = el('b'); for (let j = 0; j < n; j++) { const d = el('i'); d.style.background = col; w.append(d); } return w; };
      if (m.teams === 2) p.append(dots(m.per, TEAM[0]), el('em', '', 'vs'), dots(m.per, TEAM[1]));
      else if (m.per > 1) for (let t = 0; t < m.teams; t++) p.append(dots(m.per, TEAM[t % TEAM.length]));      // 4팀 핫존: three dots per team
      else { const w = el('b'); for (let j = 0; j < m.teams * m.per; j++) { const d = el('i'); d.style.background = MODE_FFA[j % MODE_FFA.length]; w.append(d); } p.append(w); }
      sz.append(p);
    }
    for (const [k, t] of modeRules(m)) { const r = el('span', 'mRule'); const s = icon(RULE_ICO[k]); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2.2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); r.append(s, t); rl.append(r); }
    mp.append(modeThumb(el('canvas'), m, mi), el('span', '', mi < 0 ? '무작위' : MAPS[mi].name));
    const mark = icon('<use href="#' + lk[0] + '"/>', 'mMark'), tick = el('span', 'mTick'); tick.append(icon('<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'));
    inn.append(art, el('span', 'mTint'), mark, top, sz, rl, mp); b.append(inn, tick);
    b.setAttribute('aria-label', [m.name, m.size, ...modeRules(m).map(r => r[1]), mi < 0 ? '무작위 맵' : MAPS[mi].name].filter(Boolean).join(', '));
    if (!ok) { const why = (typeof modeLockText === 'function' && modeLockText(m)) || '오늘은 쉬어요'; b.disabled = true; b.setAttribute('aria-label', m.name + ' (' + why + ')'); const l = icon('<use href="#mi-m-lock"/>', 'mLock'); b.append(l, el('span', 'mOff', why)); }
    b.addEventListener('click', () => { if (!modeOk(m)) return; modeView = m.id; if ($('modeScreen').classList.contains('ph')) modePick(); else modeMark(); });
    b.addEventListener('dblclick', () => { if (modeOk(m) && !$('modeScreen').classList.contains('ph')) { modeView = m.id; modePick(); } });
    g.append(b); arts.push([art, m, mi]);
  }
  modeMark();
  requestAnimationFrame(() => { for (const [cv, m, mi] of arts) modeScene(cv, m, mi, ph ? .72 : .5); });      // after layout, so each picture is drawn at its real size
}
let modeResizeT = 0;
addEventListener('resize', () => { if (!$('modeScreen').classList.contains('active')) return; clearTimeout(modeResizeT); modeResizeT = setTimeout(showModes, 150); });
/* 오늘의 모드: the time left until the next 3-hour change on the mode screen; after a change a mode that is now closed is swapped for an open one (a match being played goes on) */
function modeFixDay() { if (modeOk(MODE_LIST.find(x => x.id === modeSel))) return false; mapByMode = {}; mapChoice = -1; modeApply(); savePrefs(); if (state !== 'play') setup(false); return true; }      // the picked mode closed (a new GMT day): an open one instead
let modeDayNow = typeof modeDay === 'function' ? modeDay() : 0;
function modeDayTick() {
  if (typeof modeDay !== 'function') return;
  const sc = $('modeScreen'), on = sc.classList.contains('active'), ms = modeDayLeft(), m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60), t = '⏳ ' + (h ? h + '시간 ' : '') + m % 60 + '분 뒤에 모드가 바뀌어요';
  if (on && $('modeReset').textContent !== t) $('modeReset').textContent = t;
  if (modeDay() === modeDayNow) return; modeDayNow = modeDay();
  if (state !== 'play' && !(typeof NET === 'object' && NET.role)) modeFixDay();
  if (on) { if (!modeOk(MODE_LIST.find(x => x.id === modeView))) modeView = modeSel; showModes(); }
}
setInterval(modeDayTick, 15000);
$('modeChip').addEventListener('click', () => { modeView = modeSel; showScreen('modeScreen'); showModes(); modeDayTick(); });
$('modePickBtn').addEventListener('click', modePick);
$('modeBackBtn').addEventListener('click', () => showScreen('menuScreen'));
$('karma').addEventListener('click', () => { showScreen('karmaScreen'); renderKarma(); });
$('karmaBackBtn').addEventListener('click', () => showScreen('menuScreen'));
$('quest').addEventListener('click', () => { showScreen('questScreen'); questTab(dqOpen() ? 'd' : wqOpen() ? 'w' : achOpen() ? 'a' : 'd'); });
$('qTabD').addEventListener('click', () => questTab('d')); $('qTabW').addEventListener('click', () => questTab('w')); $('qTabA').addEventListener('click', () => questTab('a'));
for (const id of ['acctId', 'acctIcon']) $(id).addEventListener('click', () => { showScreen('profScreen'); renderProfile(); });
$('profBackBtn').addEventListener('click', () => showScreen('menuScreen'));
for (const b of document.querySelectorAll('#profScreen .pfTabs button')) b.addEventListener('click', () => { for (const x of document.querySelectorAll('#profScreen .pfTabs button')) x.setAttribute('aria-selected', String(x === b)); for (const p of document.querySelectorAll('#profScreen .pfTab')) p.hidden = p.id !== b.dataset.pt; });
$('questBackBtn').addEventListener('click', () => showScreen('menuScreen'));
$('mapBackBtn').addEventListener('click', () => { if (mapAsk) return mapAskEnd(null); showScreen('menuScreen'); });

function enterPlay() {
  { const c = document.getElementById('diceBannerContainer'); if (c) c.textContent = ''; }
  state = 'play'; feed.textContent = ''; lastHud = '';
  soloOutAt = 0; soloOutShown = false; $('specBack').hidden = true;
  mouse.down = false; stickM = stickA = pendingFire = null; wantUlt = wantDash = false; wantSk = [false, false]; pvClear();
  lobby.hidden = true; cv.classList.remove('inLobby'); showPlayUi(true); leaveMark(true);
}
function startMatch(humans) { setup(true, humans); enterPlay(); }
/* the best fighter of the match, shown big for a moment before the result (head.html #mvpFx): the best of the winning team (of everyone on a draw), in solo the one left standing. A tap puts it away */
const mvpVal = f => (f.kos || 0) * 100 + (f.dealt || 0) / (10 * SX) - (f.deaths || 0) * 30;
function matchMvp(win, draw) {
  const fs = fighters.filter(f => !f.minion && f.h0); if (fs.length < 2) return null;
  if (curMode === 'solo') return state === 'play' ? null : fs.find(f => f.team === RD.win) || null;
  if (curMode === 'duo') { if (state === 'play') return null; const p = fs.filter(f => f.team === RD.win); return p.length ? p.reduce((a, b) => mvpVal(b) > mvpVal(a) ? b : a) : null; }
  if (curMode === 'star') { if (state === 'play') return null; const t = fs.reduce((a, b) => (score[b.team] | 0) > (score[a.team] | 0) ? b : a); return t; }
  const wt = curMode === 'hot4' ? hotTop() : curMode === 'ko3' ? score.indexOf(Math.max(...score)) : win ? VIEW : 1 - VIEW, pool = draw ? fs : fs.filter(f => f.team === wt), m = pool.length ? pool.reduce((a, b) => mvpVal(b) > mvpVal(a) ? b : a) : null;
  return m && mvpVal(m) > 0 ? m : null;
}
let mvpRun = 0, mvpTimer = 0;
function mvpFx(win, draw) {
  const fx = $('mvpFx'), f = matchMvp(win, draw), run = ++mvpRun; clearTimeout(mvpTimer); fx.classList.remove('out'); fx.hidden = !f; if (!f) return;
  const cvs = fx.querySelector('canvas'), c = cvs.getContext('2d'), wid = f.h0.id, sk = skinOf(f.cos, wid), tint = sk ? COSMETICS[sk].tint : undefined, col = bodyColor(f.cos, TC(f.team));
  const nm = fx.querySelector('.mvName'); nm.textContent = f.nick || f.h0.name; nm.style.color = f === player ? '#ffd34d' : '';
  fx.querySelector('.mvStat').textContent = (f.kos || 0) + '킬 · ' + Math.round(f.dealt || 0).toLocaleString('en-US');
  const close = () => { if (run !== mvpRun) return; mvpRun++; clearTimeout(mvpTimer); fx.classList.add('out'); mvpTimer = setTimeout(() => { fx.hidden = true; fx.classList.remove('out'); }, 220); };
  fx.onclick = close; mvpTimer = setTimeout(close, 2400);
  [523, 659, 784, 1047].forEach((n, i) => setTimeout(() => { try { if (run === mvpRun) sfx(n, .2, 'triangle', .06); } catch (e) { quietErr(e); } }, i * 110));
  (function fr(now) {
    if (run !== mvpRun) return;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cvs.width, cvs.height); c.translate(cvs.width / 2, cvs.height - 40); c.scale(2.7, 2.7);
    c.shadowColor = col; c.shadowBlur = 10; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
    try { drawWinPose(c, (f.cos && f.cos.pose) || 'pose_cheer', now / 1000, wid, tint, conceptOfSkin(sk)); } catch (e) { quietErr(e); }
    requestAnimationFrame(fr);
  })(performance.now());
}
/* result table: every fighter's kills/deaths and damage dealt; the MVP is the best fighter of the winning team (of everyone on a draw) */
function buildOverStats(win, draw) {
  const box = $('overStats'); box.textContent = ''; box.classList.remove('noDmg');
  const fs = fighters.filter(f => !f.minion && f.h0); if (fs.length < 2) return;
  const val = f => (f.kos || 0) * 100 + (f.dealt || 0) / (10 * SX) - (f.deaths || 0) * 30;
  const wt = curMode === 'hot4' ? hotTop() : curMode === 'ko3' ? score.indexOf(Math.max(...score)) : win ? VIEW : 1 - VIEW, pool = draw ? fs : fs.filter(f => f.team === wt), mvp = pool.length ? pool.reduce((a, b) => val(b) > val(a) ? b : a) : null;
  const top = Math.max(1, ...fs.map(f => f.dealt || 0)), topK = Math.max(1, ...fs.map(f => f.kos || 0)), topH = Math.max(1, ...fs.map(f => f.healed || 0));
  box.classList.toggle('noDmg', !fs.some(f => f.dealt > 0));
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const head = el('div', 'osHead'); head.append(el('span', '', '이름'), el('span', '', '처치'), el('span', '', '피해'), el('span', '', '회복')); box.append(head);
  const star = curMode === 'star', solo = isLeft(curMode) || star, rank = f => star ? -(score[f.team] | 0) : f.team === RD.win ? 0 : RD.out.includes(f.team) ? fs.length - RD.out.indexOf(f.team) : 1, duo = curMode === 'duo';      // 투 레프트: pairs share a place
  const ordered = fs.slice().sort((a, b) => rank(a) - rank(b) || a.team - b.team), tOrd = [...new Set(ordered.map(f => f.team))];      // solo: one list in finishing order
  const q4 = curMode === 'hot4' || curMode === 'ko3', teams = q4 ? [VIEW].concat(score.map((v, t) => t).filter(t => t !== VIEW).sort((a, b) => (score[b] | 0) - (score[a] | 0))) : [VIEW, 1 - VIEW];
  for (const team of solo ? [-1] : teams) {
    if (!solo && team !== VIEW) box.append(el('div', 'osGap'));
    for (const f of solo ? ordered.filter(f => star || state !== 'play' || RD.out.includes(f.team)) : fs.filter(f => f.team === team).sort((a, b) => val(b) - val(a))) {
      const r = el('div', 'osRow ' + (f.team === VIEW ? 'b' : 'r') + (f === player ? ' me' : '')), nm = el('span', 'on'); if ((q4 || duo) && f.team !== VIEW) r.style.borderLeftColor = TC(f.team);
      if (solo) nm.append(el('span', 'rk', String(duo ? tOrd.indexOf(f.team) + 1 : star ? 1 + fs.filter(o => (score[o.team] | 0) > (score[f.team] | 0)).length : ordered.indexOf(f) + 1)));
      if (star) nm.append(el('small', 'stars', '★' + (score[f.team] | 0)));
      else if (f === mvp && val(f) > 0) nm.append(el('span', 'mvp', 'MVP'));
      nm.append(f.nick || f.h0.name); if (f.nick) nm.append(el('small', '', f.h0.name));
      const barC = (cls, v, mx, txt) => { const d = el('span', 'od ' + cls), b = el('i'); b.style.width = Math.round(v / mx * 100) + '%'; d.append(b, el('em', '', txt)); return d; };
      if (f.taken > 0) r.title = '받은 피해 ' + Math.round(f.taken || 0);
      r.append(nm, barC('ok', f.kos || 0, topK, (f.kos || 0) + '/' + (f.deaths || 0)), barC('', f.dealt || 0, top, String(Math.round(f.dealt || 0))), barC('oh', f.healed || 0, topH, String(Math.round(f.healed || 0)))); box.append(r);
    }
  }
}
/* solo (원 레프트): being knocked out ends the match for that player right away as a loss. A host with other people in the room only gets the result screen laid over the match, which keeps running for them until it is really over */
let soloOutAt = 0, soloOutShown = false;
function soloOutCheck() {
  if (!isLeft(curMode) || state !== 'play' || !player || !player.dead || soloOutShown || (curMode === 'duo' && !RD.out.includes(player.team))) { if (!player || !player.dead) soloOutAt = 0; return; }
  if (!soloOutAt) soloOutAt = performance.now();
  if (performance.now() - soloOutAt < 1400) return;      // long enough to see what happened
  if (new Set(fighters.filter(f => !f.dead && !f.minion).map(f => f.team)).size < 2) return;      // the match is ending anyway
  endGame(true);      // the match goes on (it can be watched): only this player's result is shown
}
/* watching on after being knocked out: the result screen is put away, the camera follows the ones still alive (render), a small button brings the result back */
function soloWatch(on) { lobby.hidden = on; cv.classList.toggle('inLobby', !on); $('specBack').hidden = !on; if (!on) showScreen('overScreen'); }
function endGame(keepRunning) {
  leaveMark(false);
  if (keepRunning !== true) { state = 'over'; if (NET.role === 'guest' && NET.stats) applyMatchStats(NET.stats); hostEnd(); }
  if (soloOutShown) {      // this player already got the result screen (and the pay) when knocked out: now the match is really over, so the whole table is known
    showPlayUi(false); buildOverStats(false, false); $('specBtn').hidden = true; soloWatch(false); mvpFx(false, false); return;
  }
  if (isLeft(curMode) && player && player.dead && (curMode === 'solo' || RD.out.includes(player.team))) soloOutShown = true;
  showPlayUi(false);
  const oc = modeOutcome(), solo = isLeft(curMode) || curMode === 'star', mine = oc.a, theirs = oc.b;
  const draw = oc.draw, first = oc.win, win = first || ((curMode === 'solo' || curMode === 'star') && !draw && oc.place >= 2 && oc.place <= 3), rt = $('resultText');      // 원 레프트: 1-3등 are wins (user 2026-11-15); first = really the last one standing
  const kept = !draw && !win && oc.place === 2 && (curMode === 'duo' || curMode === 'hot4');      // 투 레프트 / 4팀 핫존 2등: the streak is kept, so the place instead of 패배
  rt.textContent = draw ? '무승부' : win ? (first ? '승리' : oc.place + '등') : kept ? '2등' : '패배';      // 원 레프트 / 리워드 헌터 2-3등: the place instead of 승리
  document.querySelector('#overScreen .final').classList.toggle('solo', solo);
  rt.className = draw ? 'draw' : win || kept ? 'win' : 'lose';
  rt.dataset.won = win ? '1' : '';      // the result song: "Pixel Peeker Polka" after a win (art/music.js)
  $('fb').textContent = solo ? oc.place + '등' : mine; $('fr').textContent = theirs;
  { const q4 = curMode === 'hot4', fq = $('fq'); document.querySelector('#overScreen .final').classList.toggle('q4', q4); fq.textContent = '';
    if (q4) [0, 1, 2, 3].sort((a, b) => (score[b] | 0) - (score[a] | 0)).forEach(t => { const b = document.createElement('b'); b.textContent = (score[t] | 0) + '%'; b.style.color = TC(t); if (t === VIEW) b.className = 'me'; fq.append(b); }); }
  $('mine').textContent = modeNow().name + ' · ' + (player ? MAPS[curMap].name + ' · ' + player.h0.name + ' · ' + player.kos + '킬 ' + player.deaths + '데스' : MAPS[curMap].name);
  buildOverStats(first, draw);
  { /* what the match pays (social.js matchPay): gold, karma, mastery points for the character played, player xp */
    const pay = player ? matchPay({ mode: curMode, win: first, draw, kills: player.kos || 0, assists: player.ast || 0, place: oc.place }) : null, hid = player ? player.h0.id : null;
    const sk = pay ? streakStep(first, draw, oc.place >= 2 && oc.place <= (curMode === 'solo' || curMode === 'star' ? 3 : curMode === 'duo' || curMode === 'hot4' ? 2 : 0)) : null;      // 원 레프트 2-3등, 투 레프트 / 4팀 핫존 2등 keep the win streak
    if (sk) { pay.karma += sk.karma; pay.gold = Math.round(pay.gold * sk.gm); }
    { const e = $('streakGain'); e.hidden = !(sk && sk.st); if (sk && sk.st) { e.className = sk.st; e.textContent = sk.st === 'up' ? '🔥 ' + sk.ws + '연승' : sk.st === 'keep' ? '🔥 ' + sk.ws + '연승 유지' : '연승 끊김'; } }
    $('goldGain').hidden = !pay; $('crGain').hidden = true; $('tlGain').hidden = true; $('mpCard').hidden = true;
    if (pay) {
      const m0 = masteryOf(hid); COS.gold += pay.gold; if (win && !draw) COS.cr = (COS.cr | 0) + WIN_CR;      // 승리마다 크리스탈 +3 (user 2026-11-16)
       COS.karma += pay.karma; COS.xp += pay.xp; addMp(hid, pay.mp);
       { const e = $('gcGain'); if (e) e.hidden = true; } if (win && !draw && typeof gcWin === 'function') try { gcWin(); } catch (e) { quietErr(e); }      // 길드 코인 / 길드 XP (gshop.js)
       if (curMode === 'turkey') COS.tl = (COS.tl | 0) + (player.tk | 0);
       if (curMode === 'giant' && typeof KN_SP !== 'undefined' && knOn()) { player.spG = knSpOf(player, win && !draw); player.spD = knDmg(player); COS.sp = (COS.sp | 0) + player.spG; }      if (curMode === 'siege' && typeof KN_SP !== 'undefined' && knOn()) { player.spG = Math.min(KN_SPD.max, player.sgF | 0); player.spD = player.sgF | 0; COS.sp = (COS.sp | 0) + player.spG; }      // 별 조각 in 공성전: 1 per fragment picked up (user 2026-12-12)      // 별 조각 (Knight of Night)      // 칠면조 다리: one per turkey this player caught
       if (isDuelMode(curMode) && DUEL.line && DUEL.line[player.team]) { const li = DUEL.li[player.team] | 0; new Set(DUEL.line[player.team].slice(0, li + 1)).forEach(id => { if (id && id !== hid) addMp(id, pay.mp); }); }      // 듀얼: every character that came out gets the mastery, not only the last one (user 2026-11-23)
       dqMatch({ mode: curMode, win, kills: player.kos || 0, place: solo ? oc.place : 0, hero: hid, dealt: player.dealt || 0 }); achMatch({ mode: curMode, win, first: oc.win, kills: player.kos || 0, deaths: player.deaths || 0, hero: hid, n: fighters.length, mvp: matchMvp(first, draw) === player }); saveCos(); goldUi();
      $('goldGainN').textContent = '+' + pay.gold; $('tlGain').hidden = !(curMode === 'turkey' || player.spG); $('tlGainN').textContent = '+' + (curMode === 'giant' || curMode === 'siege' ? player.spG | 0 : player.tk | 0); { const d = $('tlGainD'); if (d) { d.hidden = !((curMode === 'giant' || curMode === 'siege') && player.spG); d.textContent = curMode === 'siege' ? '포탄 조각 ' + (player.spD | 0) + '개' : '피해량 ' + (player.spD | 0).toLocaleString(); } } { const i = $('tlGain').querySelector('i'); if (i) i.className = curMode === 'giant' || curMode === 'siege' ? 'ic-star' : 'ic-leg'; } $('crGain').hidden = !(win && !draw); $('karmaGain').hidden = !pay.karma; $('karmaGainN').textContent = '+' + pay.karma; $('mpGainN').textContent = '+' + pay.mp; $('xpGainN').textContent = '+' + pay.xp;
      $('mpGain').style.color = masteryOf(hid).col;
      { /* mastery card: logo, rank, bar (old part solid, this match lighter), rank-up line */
        const m1 = masteryOf(hid), up = m1.i > m0.i, c = m1.col; drawMasteryLogo($('mpLogo'), m1.i);
        $('mpHero').textContent = HEROES[hid].name + ' 마스터리'; $('mpRank').textContent = m1.name; $('mpRank').style.color = c; $('mpCardN').textContent = '+' + pay.mp; $('mpCardN').style.color = c;
        const old = up ? 0 : m0.into / m0.need * 100, now = m1.top ? 100 : m1.into / m1.need * 100, o = $('mpOld'), nw = $('mpNew');
        o.style.background = nw.style.background = c; o.style.width = old + '%'; nw.style.transition = 'none'; nw.style.left = old + '%'; nw.style.width = '0'; void nw.offsetWidth; nw.style.transition = ''; nw.style.width = Math.max(0, now - old) + '%';
        $('mpUp').hidden = !up; if (up) { $('mpUp').textContent = '▲ ' + m1.name + ' 달성!'; $('mpUp').style.color = c; }
        $('mpCard').hidden = false; }
    }
  }
  $('specBtn').hidden = !(soloOutShown && state === 'play'); $('specBack').hidden = true;
  lobby.hidden = false; cv.classList.add('inLobby'); showScreen('overScreen');
  emoteWheel(false); chatOpen(false);
  winScreen(win, draw); mvpFx(first, draw);
}
function toMenu() { if (typeof prOff === 'function') prOff(); leaveMark(false); mvpRun++; $('mvpFx').hidden = true; netReset(); VIEW = 0; state = 'menu'; setup(false); showPlayUi(false); lobby.hidden = false; cv.classList.add('inLobby'); showScreen('menuScreen'); }
$('startBtn').addEventListener('click', startOnline);
$('againBtn').addEventListener('click', () => { netReset(); if (state !== 'menu') { VIEW = 0; state = 'menu'; setup(false); } startOnline(); });
$('lobbyBtn').addEventListener('click', toMenu);
$('specBtn').addEventListener('click', () => { if (state === 'play' && soloOutShown) soloWatch(true); });
$('specBack').addEventListener('click', () => soloWatch(false));
$('roomCancelBtn').addEventListener('click', () => { netReset(); showScreen('menuScreen'); });
$('goCosBtn').addEventListener('click', () => { showScreen('cosScreen'); renderCos(); });
$('cosBackBtn').addEventListener('click', () => showScreen('menuScreen'));
$('acctBtn').addEventListener('click', () => { if (!PROF.guest) { showScreen('profScreen'); renderProfile(); return; } acctLogin(); });
tapBtnUi($('emoteBtn'), () => emoteWheel());
tapBtnUi($('chatBtn'), () => chatOpen(true));
$('chatSend').addEventListener('click', () => { sendChat($('chatInput').value); chatOpen(false); });
$('emoteWheel').addEventListener('pointerdown', e => e.stopPropagation());

/* ---------- input ---------- */
addEventListener('keydown', e => {
  if (state !== 'play') return;
  if (e.target && e.target.id === 'chatInput') {
    if (e.key === 'Enter') { if (!e.isComposing) { sendChat(e.target.value); chatOpen(false); } e.preventDefault(); }
    else if (e.key === 'Escape') chatOpen(false);
    return;
  }
  if (e.code === 'Enter' || e.code === 'NumpadEnter') { chatOpen(true); e.preventDefault(); return; }
  if (e.code === 'KeyV' && !e.repeat) { emoteWheel(); return; }
  const dg = /^Digit([1-8])$/.exec(e.code); if (dg && !$('emoteWheel').hidden) { const l = COS.emo.length ? COS.emo : [0, 1, 2, 3, 4, 5, 6, 7], i = l[+dg[1] - 1]; if (i != null) wantEmote(i); emoteWheel(false); return; }
  if (e.code === 'Escape') { pvCancelAll(); return; }
  if (PV_KEYS[e.code]) { if (e.code === 'Space') e.preventDefault(); if (!e.repeat) pvKeyDown(e.code); return; }      // press = show the picture, release = fire
  keys[e.code] = true;
  if (e.repeat) return;
  if (e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; pvKeyUp(e.code); });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = false; pvCancelAll(); for (const c in PV.codes) pvKeyUp(c); });
cv.addEventListener('contextmenu', e => e.preventDefault());
function setStick(s, e) {
  const k = s === stickA ? SET.aim / 100 : 1; let dx = (e.clientX - s.ox) * k / 48, dy = (e.clientY - s.oy) * k / 48; const l = Math.hypot(dx, dy);
  if (s === stickM) {      // move stick (as in Brawl Stars): the base slides after a thumb that runs past the rim
    const kl = Math.min(l, 1) / (l || 1); s.kx = dx * kl; s.ky = dy * kl;      // where the knob is drawn (under the thumb)
    if (l > 1.25) { s.ox = e.clientX - dx / l * 60; s.oy = e.clientY - dy / l * 60; }
    s.dx = s.kx; s.dy = s.ky; return;      // user 2026-11-21: how far the stick is pushed sets the speed again (48px = full speed, no dead zone, as before 2026-11-20)
  }
  if (l > 1) { dx /= l; dy /= l; } s.dx = dx; s.dy = dy;
}
cv.addEventListener('pointerdown', e => {
  if (state !== 'play') return;
  try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  if (e.pointerType === 'touch') {
    touchMode = true;
    const atk = e.clientX >= W / 2, hm = stickHome(atk), grab = Math.hypot(e.clientX - hm.x, e.clientY - hm.y) < STICK_R * 1.5;      // a touch on or near the drawn stick uses its centre; anywhere else on that half the stick comes to the thumb
    const s = { id: e.pointerId, ox: grab ? hm.x : e.clientX, oy: grab ? hm.y : e.clientY, dx: 0, dy: 0, sx: e.clientX, sy: e.clientY, t0: performance.now() };
    if (!document.body.classList.contains('touchUi')) touchUiSync();
    if (!atk) { if (!stickM || stickM.id !== e.pointerId) { stickM = s; if (grab) setStick(s, e); } } else if (!stickA || stickA.id !== e.pointerId) stickA = s;      // a new thumb always takes the stick: a stick whose release never came (system gesture, app switch) can no longer lock the player in one direction (user 2026-11-25)      // the attack stick does not aim until the thumb actually moves, so an off-centre tap stays an auto-aim shot
  } else {
    if (touchMode) { touchMode = false; touchUiSync(); }      // (a mouse click after a touch, on a laptop with a touch screen: the touch buttons go away together with the sticks)
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (e.button === 0) { mouse.down = true; mouseRel = false; } else if (e.button === 2) { if (mouse.down) { mouse.down = false; mouseRel = false; } else if (pvAny()) pvCancelAll(); else wantUlt = true; }      // right click while aiming a basic attack cancels it
  }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') {
    if (stickM && stickM.id === e.pointerId) setStick(stickM, e);
    else if (stickA && stickA.id === e.pointerId) { if (!stickA.moved && Math.hypot(e.clientX - stickA.sx, e.clientY - stickA.sy) < 12) return; stickA.moved = true; setStick(stickA, e); }
  } else { mouse.x = e.clientX; mouse.y = e.clientY; if ((e.buttons & 2) && mouse.down) { mouse.down = false; mouseRel = false; } }      // right button pressed while aiming: browsers report it as a move, cancel the shot
});
function pointerEnd(e) {
  if (e.pointerType === 'touch') {
    if (stickM && stickM.id === e.pointerId) stickM = null;
    else if (stickA && stickA.id === e.pointerId) {
      const l = Math.hypot(stickA.dx, stickA.dy);
      const tap = Math.hypot(e.clientX - stickA.sx, e.clientY - stickA.sy) < 12 && performance.now() - stickA.t0 < 300;      // a quick tap anywhere on the stick, even off its centre, is still the auto-aim shot
      if (state === 'play' && e.type === 'pointerup') pendingFire = l > .3 && !tap ? { ang: Math.atan2(stickA.dy, stickA.dx), len: l } : stickA.moved && !tap ? null : { auto: true };      // aimed, then brought back to the middle: cancelled (Brawl Stars)      // len: how far a bomb goes (engine readLocal)
      stickA = null;
    }
  } else if (e.button === 0 || e.type === 'pointercancel') { if (mouse.down && e.type === 'pointerup' && e.button === 0 && state === 'play') mouseRel = true; mouse.down = false; }
}
cv.addEventListener('pointerup', pointerEnd); cv.addEventListener('pointercancel', pointerEnd);
/* a release that does not reach the canvas still ends the stick, and with no finger on the screen at all neither stick stays held */
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerType === 'touch' && e.target !== cv) pointerEnd(e); }, true);
cv.addEventListener('lostpointercapture', e => { if (e.pointerType === 'touch' && ((stickM && stickM.id === e.pointerId) || (stickA && stickA.id === e.pointerId))) pointerEnd({ pointerType: 'touch', pointerId: e.pointerId, type: 'pointercancel', clientX: e.clientX, clientY: e.clientY }); });
for (const t of ['touchend', 'touchcancel']) addEventListener(t, e => { if (!e.touches.length) { stickM = null; if (stickA) pointerEnd({ pointerType: 'touch', pointerId: stickA.id, type: 'pointercancel', clientX: 0, clientY: 0 }); } }, true);
const sticksOff = () => { stickM = null; stickA = null; };
addEventListener('blur', sticksOff); addEventListener('pagehide', sticksOff); document.addEventListener('visibilitychange', () => { if (document.hidden) sticksOff(); });
for (const [b, t] of [[ultBtn, ['u']], [dashBtn, ['d']], [skBtn[0], ['s', 0]], [skBtn[1], ['s', 1]]]) {
  b.addEventListener('pointerdown', e => { e.preventDefault(); if (e.pointerType === 'touch') touchMode = true; pvTouchStart(t, b, e); });
  b.addEventListener('pointermove', e => { const p = PV.touch, k = SET.aim / 100; if (p && k !== 1 && p.id === e.pointerId) pvTouchMove({ pointerId: e.pointerId, clientX: p.ox + (e.clientX - p.ox) * k, clientY: p.oy + (e.clientY - p.oy) * k }); else pvTouchMove(e); }); b.addEventListener('pointerup', pvTouchEnd); b.addEventListener('pointercancel', pvTouchEnd);
}
soundBtn.addEventListener('click', () => { muted = !muted; soundBtn.textContent = muted ? '소리 끔' : '소리 켬'; });

readSafe(); touchUiSync();
/* ---------- loop ---------- */
/* mobile: when a phone can not keep up (frames slower than ~45 a second over 2 s of play) the canvas goes one step down in pixel ratio (1.25 > 1 > .8);
   after about 10 s of smooth play it goes one step back up */
const RS_STEPS = [2, 1.5, 1.25, 1, .8, .65];
/* user 2026-11-25: the picture must never get worse by itself. The automatic steps down (sharpness, light effects) are off: they lowered the graphics and every step repainted the whole map mid-match
   (measured: 4 repaints in the first 26 s of a phone match, 120-300 ms frozen each, ~60 MB of new canvas each time). Every phone starts at the normal sharpness again. 배터리 절약 (the player's own choice) still lowers it. */
/* 2026-12-13 (user): phones draw at device sharpness (up to 3x), fixed. No automatic lowering ever (user: "자동 낮춤 하지마").
   화질 낮음 (player's own pick) = 1.25; 배터리 절약 still lowers it. */
function mrsTop() { return Math.min(3, Math.max(1, window.devicePixelRatio || 1)); }
function rsStart() { return PCQ === 'low' ? 1.25 : mrsTop(); }
RSCALE = rsStart(); mobLite = false; try { localStorage.removeItem('seum_rs'); localStorage.removeItem('seum_mrs'); } catch (e) { quietErr(e); }
let mcapAt = 0;      // (배터리 절약 caps the frame rate)
let last = performance.now(), stillAt = 0, stillW = '';
function frame(now) {
  if (SET.bat && now - mcapAt < 30) { requestAnimationFrame(frame); return; }
  mcapAt = now;
  lastFrameAt = performance.now();
  const dt = Math.min(.1, (now - last) / 1000), dn = Math.max(1, Math.ceil(dt / .034)), ds = dt / dn; last = now;      // (user 2026-12-14) below 30 frames a second the match used to run in slow motion (a frame counted 33 ms at most). Now the real time of a frame, up to 0.1 s, is played in dn steps of 34 ms at most, so the game keeps real time down to 10 frames a second
  const still = state === 'menu' && !DED && mobileMode();      // mobile: the match behind the lobby stands still (drawn again once a second), so the lobby costs a phone almost nothing
  if (NET.role === 'guest' && state === 'play') { if (dt > 0) for (let i = 0; i < dn && NET.role === 'guest' && state === 'play'; i++) guestStep(ds); }
  else if (state !== 'over' && dt > 0 && !(performance.now() < hitStopUntil) && !still) { try { for (let i = 0; i < dn && state !== 'over'; i++) step(ds); } catch (e) { quietErr(e); } }      // one failing step must not stop the whole game loop (the screen would freeze for good)
  netTick(dt);
  if (DED) { requestAnimationFrame(frame); return; }      // a dedicated host (net.js) only runs the match: nothing is drawn
  if (state === 'play') { awHud(); updateHud(); trHud(); } else if (!$('trBadge').hidden) $('trBadge').hidden = true;
  if (!still || now - stillAt > 1000 || stillW !== cv.width + 'x' + cv.height) { try { render(); } catch (e) { quietErr(e); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } stillAt = now; stillW = cv.width + 'x' + cv.height; }
  if (!lobby.hidden) {
    if ($('menuScreen').classList.contains('active')) { drawPortrait($('lobbyCharCanvas'), chosen, true); if (!still && !$('lobbyDuel').hidden) for (const c of $('lobbyDuel').querySelectorAll('canvas')) drawPortrait(c, c.dataset.id, true); }
    else if (cwId && $('weaponScreen').classList.contains('active')) cwDraw($('weaponPortraitCanvas'), cwId);
  }
  requestAnimationFrame(frame);
}
/* a host whose tab is in the background still has to run the match for the others: timers keep it going (throttled, so it catches up in steps) */
let bgLast = performance.now(), lastFrameAt = performance.now();
setInterval(() => {
  const now = performance.now(), el = Math.min(1, (now - bgLast) / 1000); bgLast = now;
  if ((NET.role !== 'host' && NET.role !== 'guest') || now - lastFrameAt < 250) return;      // the page stopped drawing (hidden tab, minimised window): keep the match going
  if (NET.role === 'guest') { for (let t = el; t > 0; t -= .033) { if (state === 'play') guestStep(Math.min(.033, t)); netTick(Math.min(.033, t)); } return; }      // a guest in a background tab keeps sending input and playing the match's sounds
  for (let t = el; t > 0; t -= .033) { if (state === 'play') step(Math.min(.033, t)); netTick(Math.min(.033, t)); }
}, 50);
addEventListener('beforeunload', () => netReset());
document.addEventListener('visibilitychange', () => { try { if (ac && ac.state !== 'running' && ac.state !== 'closed') ac.resume().catch(() => {}); } catch (e) { quietErr(e); } });      // sound effects: start again if the browser paused them while the tab was hidden
/* iPhone/iPad: the sound effects' AudioContext can be left 'suspended' or 'interrupted' (not only 'suspended'), and iOS lets it start again only inside a real tap: every tap/key tries again, with a silent one-sample sound that unlocks iOS */
(() => { const kick = () => { try { if (!ac || ac.state === 'running' || ac.state === 'closed') return; ac.resume().catch(() => {}); const b = ac.createBuffer(1, 1, 22050), s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(0); } catch (e) { quietErr(e); } };
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, kick, true); })();
window.__fxac = () => ac ? ac.state : 'not made yet';
/* startup: one failing step must not stop the rest (a stopped startup left the menu half filled with no picture, user 2026-12-12) */
for (const f of [buildChars, updatePick, () => setup(false), loadAccount, () => { if (achScan()) saveCos(); }]) { try { f(); } catch (e) { quietErr(e); } }
setTimeout(() => { try { achSync(true); } catch (e) { quietErr(e); } }, 2500);
setTimeout(() => { try { if (state === 'menu' && !$('modeChipName').textContent) updatePick(); } catch (e) { quietErr(e); } }, 1500);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => lobbyCharPlace());
setTimeout(lobbyCharPlace, 60);
(() => { let n = 90; const go = () => { if (state !== 'menu') return; step(.033); n--; if (n > 0) setTimeout(go, 65); }; go(); })();      // the lobby's background match is run ahead one step every 0.065 s (user; all 90 steps at once froze the first lobby, user 2026-11-26)
requestAnimationFrame(frame);
/* 듀얼 배틀: both sides' picks beside the clock (mine on the left), in place of the two score boxes */
function duelHud() {
  const on = !!(DUEL.line && isDuelMode(curMode)); $('dqL').hidden = $('dqR').hidden = !on; $('sb').parentNode.hidden = $('sr').parentNode.hidden = on; if (!on) return;
  [[$('dqL'), VIEW === 1 ? 1 : 0], [$('dqR'), VIEW === 1 ? 0 : 1]].forEach(([box, t]) => {
    box.textContent = ''; box.style.setProperty('--c', TC(t));
    (DUEL.line[t] || []).forEach((id, k) => {
      const d = document.createElement('div'), li = DUEL.li[t] | 0; const out = k < li || (k === li && score[1 - t] >= DUEL_N); d.className = 's' + (out ? ' dead' : k === li ? ' on' : '');
      if (id && HEROES[id]) { const c = document.createElement('canvas'); c.width = c.height = 96; d.append(c); const g = c.getContext('2d'); g.translate(48, 67); g.scale(.86, .86); drawStick(g, id, TC(t), .3, 0, 0, 0, null); }
      box.append(d);
    });
  });
}
/* ===== 거인 사냥 (mode 'giant', Knight of Night event, user 2026-12-03): 6 players. One of them is the giant: the SAME player with the character they
   picked, twice the size, with GI_X more health and a giant version of their own attack and skills (bigger and longer shots, wider swings and areas,
   more damage). No special moves. The other 5 share GI_X.lives lives and must bring the giant down within the clock. The giant wins on time, or when the
   hunters are all down with no life left. Who is the giant: random each match, picked by the host (was: moves on by one, seum_gi). The result lists every player, the giant too.
   score[] = [lives left, giant hp %]; the giant's index rides in the mode snapshot (gi). Every number is a placeholder the user may change. ===== */
function giRot() { return Math.floor(Math.random() * 1e9); }      // (user 2026-12-03 "거인 랜덤"): the giant is a random one of the players in the room (bots too), picked once by the host / server; the same one twice in a row may happen
const giOwn = by => { const o = by && (by.minion ? by.by : by); return o && o.giant && curMode === 'giant' ? o : null; };
function giantStart() {
  const n = fighters.length; if (!n) return;
  GI.on = true; GI.gi = giRot() % n; let hs = 0;
  fighters.forEach((f, i) => {
    f.gd = 0;
    if (i === GI.gi) { f.team = 1; f.slot = 1; f.giant = 1; f.big = 2; f.gR = GI_R; f.mhp = f.hp = Math.round(f.mhp * giHpX(f)); }
    else { f.team = 0; f.slot = hs++; f.giant = 0; f.big = 0; f.gR = 0; }
    const p = giSpawn(f.team, f.slot); f.x = f.tx = p.x; f.y = f.ty = p.y; f.aim = f.team ? Math.PI : 0;
  });
  if (player) VIEW = player.team;
  score = [GI_X.lives, 100];
}
function giantStep(dt) {
  if (!GI.on) return;
  timeLeft = Math.max(0, timeLeft - dt);
  const g = giOf(); if (!g) return;
  score[1] = g.dead ? 0 : Math.max(1, Math.ceil(g.hp / g.mhp * 100));
  const up = fighters.some(f => !f.giant && !f.minion && (!f.dead || f.respawnT < 1e8));
  if (g.dead || !up || timeLeft <= 0) { RD.win = g.dead ? 0 : 1; endGame(); }
}
/* the giant version of the character's own attack and skills */
{ const em = emit; emit = function (f) { const n0 = bullets.length, r = em.apply(this, arguments); if (giOwn(f)) for (let i = n0; i < bullets.length; i++) { const b = bullets[i]; b.r *= GI_X.shot; b.life *= GI_X.reach; b.gsz = GI_X.shot; } return r; }; }
{ const a0 = arc; arc = function (f, ang, range, half, dmg, o) { if (giOwn(f)) { range *= GI_X.melee; half = Math.min(Math.PI, half * 1.2); } return a0.call(this, f, ang, range, half, dmg, o); }; }
{ const c0 = circ; circ = function (by, x, y, r, dmg, o) { if (giOwn(by)) r *= GI_X.area; return c0.call(this, by, x, y, r, dmg, o); }; }
{ const p0 = pathHit; pathHit = function (f, x0, y0, x1, y1, w, dmg, o) { if (giOwn(f)) w *= GI_X.shot; return p0.call(this, f, x0, y0, x1, y1, w, dmg, o); }; }
{ const z0 = zone; zone = function (o) { const z = z0.apply(this, arguments); if (o && giOwn(o.by) && z && z.r) z.r *= GI_X.area; return z; }; }
{ const s0 = strike; strike = function (by, x, y, r, delay, fn, col, env) { if (giOwn(by)) r *= GI_X.area; return s0.call(this, by, x, y, r, delay, fn, col, env); }; }
{ const ds = drawShot; drawShot = function (b) {
    const o = b && (b.owner && typeof b.owner === 'object' ? b.owner : (b.oi != null ? fighters[b.oi] : null)), s = b && (b.gsz || (o && o.giant && curMode === 'giant' ? GI_X.shot : 0));
    if (!s) return ds.apply(this, arguments);
    ctx.save(); ctx.translate(b.x, b.y); ctx.scale(s, s); ctx.translate(-b.x, -b.y); try { return ds.apply(this, arguments); } finally { ctx.restore(); }
  }; }
/* heals on the giant: at most what a normal-size fighter would heal (a heal worked out from max health would be x GI_X.hp): a budget of 12 % of the
   normal-size health per second, refilled each second */
{ const h0 = heal; heal = function (f, n) {
    if (f && f.giant && curMode === 'giant' && n > 0 && !(arguments[2] && arguments[2].refund)) { const base = f.mhp / giHpX(f); if (!(f.giHT > time - 1)) { f.giHT = time; f.giHB = base * .12; } n = Math.min(n, f.giHB / STAT_X); if (n <= 0) return; f.giHB -= n * STAT_X; }
    return h0.apply(this, [f, n].concat([].slice.call(arguments, 2)));
  }; }
/* hunters: a death takes one shared life and they come back as usual; with no life left they stay down. The giant never comes back (its death ends the match) */
{ const k0 = kill; kill = function (e, by) {
    const r = k0.apply(this, arguments);
    if (curMode === 'giant' && GI.on && state === 'play' && e && !e.minion) {
      if (e.giant) e.respawnT = 1e9;
      else if (score[0] > 0) { score[0]--; e.respawnT = 3; for (const f of fighters) if (f.team === 0 && !f.dead) say(f, score[0] ? '남은 목숨 ' + score[0] : '마지막 목숨!', '#ffcf6b'); }
      else { e.respawnT = 1e9; say(e, '탈락', '#cfd3dc'); }
    }
    return r;
  }; }
{ const d0 = damage; damage = function (e, dmg, by, o) {
    if (giOwn(by) && e && !e.giant) dmg *= GI_X.dmg;
    const r = d0.call(this, e, dmg, by, o);
    if (curMode === 'giant' && e && e.giant && r > 0 && by) { const ow = by.minion ? by.by : by; if (ow && !ow.giant) ow.gd = (ow.gd || 0) + r; }
    return r;
  }; }
{ const ms = modeSnap; modeSnap = function () { const o = ms.apply(this, arguments); if (curMode === 'giant' && GI.on) { o.gi = GI.gi; o.gd = fighters.map(f => Math.round(f.gd || 0)); } return o; }; }
{ const am = applyModeSnap; applyModeSnap = function (o) {
    am.apply(this, arguments);
    if (!o || typeof o !== 'object') return;
    if (Number.isInteger(o.gi) && o.gi >= 0) {
      GI.on = true; GI.gi = o.gi;
      fighters.forEach((f, i) => { if (!f) return; const g = i === o.gi; f.giant = g ? 1 : 0; f.big = g ? 2 : 0; f.gR = g ? GI_R : 0; if (Array.isArray(o.gd)) f.gd = o.gd[i] | 0; });
      if (player) VIEW = player.team;
    } else GI.on = false;
  }; }
{ const mo = modeOutcome; modeOutcome = function () {
    if (curMode !== 'giant') return mo.apply(this, arguments);
    const hunt = (score[1] | 0) <= 0, win = (VIEW === 0) === hunt;
    return { a: score[0] | 0, b: score[1] | 0, win, draw: false, place: 0 };
  }; }
/* the result: every player is a player (user 2026-12-03 "거인도 플레이어"): hunters by damage to the giant, then the giant with the damage it did */
{ const bo = buildOverStats; buildOverStats = function (win, draw) {
    if (curMode !== 'giant') return bo.apply(this, arguments);
    const box = $('overStats'); box.textContent = ''; box.classList.remove('noDmg');
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    const hs = fighters.filter(f => f && !f.minion && !f.giant).sort((a, b) => (b.gd || 0) - (a.gd || 0)), g = giOf(), dv = f => f.giant ? (f.dealt || 0) : (f.gd || 0), top = Math.max(1, ...fighters.filter(f => f && !f.minion).map(dv));
    const head = el('div', 'osHead'); head.append(el('span', '', '이름'), el('span', '', '처치'), el('span', '', '준 피해'), el('span', '', '회복')); box.append(head);
    const row = (f, rk) => {
      const r = el('div', 'osRow ' + (f.team === VIEW ? 'b' : 'r') + (f === player ? ' me' : '')), nm = el('span', 'on');
      if (rk) nm.append(el('span', 'rk', String(rk)));
      nm.append(f.nick || f.h0.name); nm.append(el('small', '', (f.giant ? '거인 · ' : '') + f.h0.name));
      const bar = (cls, v, mx, txt) => { const d = el('span', 'od ' + cls), b = el('i'); b.style.width = Math.round(v / mx * 100) + '%'; d.append(b, el('em', '', txt)); return d; };
      r.append(nm, bar('ok', f.kos || 0, Math.max(1, ...fighters.map(o => o.kos || 0)), (f.kos || 0) + '/' + (f.deaths || 0)), bar('', dv(f), top, Math.round(dv(f)).toLocaleString()), bar('oh', f.healed || 0, Math.max(1, ...fighters.map(o => o.healed || 0)), String(Math.round(f.healed || 0))));
      box.append(r);
    };
    hs.forEach((f, i) => row(f, i + 1));
    if (g) { box.append(el('div', 'osGap')); row(g, 0); }
  }; }
{ const eg = endGame; endGame = function () {
    { const fin = document.querySelector('#overScreen .final'); if (fin) fin.hidden = curMode === 'giant'; }      // (lives : hp% means nothing as a score)
    if (curMode !== 'giant') return eg.apply(this, arguments);
    const r = eg.apply(this, arguments);
    const hunt = (score[1] | 0) <= 0, rt = $('resultText'), me = player && player.team === 1;
    if (rt && state !== 'play') rt.textContent = me ? (hunt ? '패배' : '승리') : (hunt ? '사냥 성공' : '사냥 실패');
    return r;
  }; }
/* HUD: the giant's name and health bar and the hearts, under the clock (the two score boxes are hidden in this mode) */
function giHudUpd() {
  let el = document.getElementById('giHud'); const on = curMode === 'giant' && GI.on && state === 'play';
  hud.classList.toggle('gi', on);
  if (!el) { if (!on) return; el = document.createElement('div'); el.id = 'giHud'; el.innerHTML = '<div class="giTop"><b>거인</b><span class="giBar"><i></i></span><em></em></div><div class="giLv"></div>'; hud.append(el); }
  el.hidden = !on; if (!on) return;
  const g = giOf(), p = g ? clamp(g.hp / (g.mhp || 1), 0, 1) : 0, lv = score[0] | 0;
  el.querySelector('.giBar i').style.width = (p * 100).toFixed(1) + '%'; el.querySelector('em').textContent = Math.ceil(p * 100) + '%';
  const s = '남은 목숨 ♥ ' + lv + ' / ' + GI_X.lives; const lvEl = el.querySelector('.giLv'); if (lvEl.textContent !== s) lvEl.textContent = s;
  const nm = !g ? '거인' : g === player ? '나는 거인' : '거인 ' + (g.nick || g.h0.name); const b = el.querySelector('.giTop b'); if (b.textContent !== nm) b.textContent = nm;
}
{ const st = document.createElement('style'); st.textContent = '#hud{flex-direction:column;align-items:center}#hud.gi .score{display:none!important}#giHud{margin:6px auto 0;display:flex;flex-direction:column;align-items:center;gap:4px;font:800 13px "IBM Plex Sans KR",sans-serif;color:#fff}'
    + '#giHud .giTop{display:flex;align-items:center;gap:8px;background:rgba(13,10,34,.85);border-radius:12px;padding:6px 12px}#giHud .giTop b{color:#ffcf6b;max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#giHud .giBar{display:block;width:min(320px,46vw);height:12px;border-radius:999px;background:#2a1830;overflow:hidden}#giHud .giBar i{display:block;height:100%;background:linear-gradient(90deg,#ff5d5d,#ff8a8a);border-radius:999px}'
    + '#giHud em{font-style:normal;min-width:36px;text-align:right}#giHud .giLv{background:rgba(13,10,34,.8);border-radius:999px;padding:2px 12px;color:#ffe08a;letter-spacing:.04em}'
    + '@media (max-height:440px){#giHud{margin-top:3px;font-size:11px}#giHud .giTop{padding:3px 9px}#giHud .giBar{height:8px;width:min(220px,36vw)}}';
  document.head.append(st); }
{ const uh = updateHud; updateHud = function () { try { giHudUpd(); } catch (e) { quietErr(e); } return uh.apply(this, arguments); }; }
{ const df = drawFighter; drawFighter = function (f) {
    if (f && f.giant && !f.dead && curMode === 'giant') { ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 17, 36, 13, 0, 0, 6.3); ctx.fill(); ctx.restore(); }
    return df.apply(this, arguments);
  }; }
/* the mode picker: event chip, words, its own icon (a big figure with a crown beside a small one), picture (one big fighter, five hunters around it) */
MSD_DESC.giant = '1명은 자기 캐릭터 그대로 거인이 되고, 5명은 목숨 ' + GI_X.lives + '개를 같이 쓰며 3분 안에 거인을 쓰러뜨리기';
MODE_LOOK.giant = ['mi-m-giant', '#b98cff']; MODE_DARK.giant = '#2a1450'; MODE_TOP.giant = 3;
RULE_ICO.giant = '<path d="M4 8l4 4 4-7 4 7 4-4-1.5 10h-13z"/>';
{ const sp = document.querySelector('symbol#mi-m-turkey'); if (sp && !document.getElementById('mi-m-giant')) sp.insertAdjacentHTML('afterend', '<symbol id="mi-m-giant" viewBox="0 0 24 24"><path d="M5.6 1.4l1.3 1.1 1.9-1.5 1.9 1.5 1.3-1.1-.5 2.4H6.1z" fill="currentColor"/><circle cx="8.8" cy="6.6" r="2.9" fill="currentColor"/><path d="M4.2 22.6l1.6-8.4-2.5 1.4-.9-2 3.6-3.4h5.6l3.6 3.4-.9 2-2.5-1.4 1.6 8.4h-2.9l-1.6-5.4-1.6 5.4z" fill="currentColor"/><circle cx="18.6" cy="13.4" r="1.8" fill="currentColor"/><path d="M16.5 22.6l.9-4.4-1.3.8-.5-1.1 1.9-1.8h2.2l1.9 1.8-.5 1.1-1.3-.8.9 4.4h-1.5l-.7-2.6-.7 2.6z" fill="currentColor"/></symbol>'); }
{ const mr = modeRules; modeRules = function (m) { if (m.id !== 'giant') return mr.apply(this, arguments); return [['giant', '거인 vs 5명'], ['clock', mmss(m.time)]]; }; }
{ const msn = modeScene; modeScene = function (cv, m, mi, cx) {
    if (m.id !== 'giant') return msn.apply(this, arguments);
    msn.call(this, cv, Object.assign({}, m, { id: 'giant_bg' }), mi, -5);      // the map and its shade only (the figures land off the picture)
    const g = cv.getContext('2d'), w = cv.width, h = cv.height, s = Math.min(h / 190, w / 300), x0 = w * cx, base = h * .8;
    const fig = (id, col, x, y, sz, face) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 2, 16 * sz, 5.6 * sz, 0, 0, 7); g.fill(); g.save(); g.translate(x, y); g.scale(sz, sz); drawStick(g, id, col, face < 0 ? Math.PI : 0, 0, .4, 1.3, null); g.restore(); };
    [['sword', -2.1, -14], ['bow', -1.4, -30], ['rifle', 1.4, -30], ['pistol', 2.1, -14], ['shuriken', -.2, 8]].forEach(([id, dx, dy]) => fig(id, TEAM[0], x0 + dx * 55 * s, base + dy * s, s * .8, dx < 0 ? 1 : -1));
    fig('harald', TEAM[1], x0 + 10 * s, base - 16 * s, s * 1.7, -1);
  }; }

/* ===== 공성전 (mode 'siege', SeumArena 1.1.1 event mode, user 2026-12-12; it replaces 거인 사냥): 5v5 on the 캡쳐 플래그 maps. Each team has a vault (금고)
   at its base and a cannon (대포) in front of it. Cannonball fragments (포탄 조각) fall at random open spots every SG_X.gap s, in mirrored pairs so neither
   side gets the nearer ones. A fragment goes to the team of whoever walks over it; when a team has SG_X.need, its count goes back to 0 and its cannon
   fires a cannonball at the enemy vault: a parabola of SG_X.fly s, then SG_X.vault damage to the vault and SG_X.splash damage to the enemies within
   SG_X.r. The vault has SG_X.hp health; players can also hit the enemy vault (SG_X.hitMul of the hit, user 2026-12-12). The first team whose vault is destroyed loses. A clock (MODES time) keeps a match
   from running forever: on time the vault with more health left wins, a tie goes to the usual overtime.
   score[t] = team t's vault health in % (so the usual result and outcome code work as is). The host runs it all; guests get SG in the mode snapshot (sg).
   Numbers marked TEMP are placeholders the user may change. ===== */
const SG_X = { hp: 320000, vault: 100000, splash: 1000, r: 3.2, need: 5, gap: 8, first: 4, maxOnMap: 6, fly: 2.8, fall: .9, pick: 42, hitMul: 1, warn: 3 };      // hitMul: share of a player's hit that reaches a vault · warn: s the landing spot is shown before a fragment falls (user 2026-12-12; TEMP)      // r in tiles · gap / first / fly / fall in s · pick in px (gap, maxOnMap, fly, fall, pick, r: TEMP)
const SG = { on: false, v: [], c: [], frag: [0, 0], pc: [], w: [], balls: [], next: 0, seq: 0 };      // w: spots where a fragment is about to fall (shown first)
const sgNow = () => performance.now() / 1000;
/* where the vaults and cannons stand: worked out from the map, the same on host and guests */
function sgLayout() {
  SG.v = [0, 1].map(t => { const h = flagHome(t), p = freeNear(h.x, h.y); return { team: t, x: p.x, y: p.y, hp: SG.v[t] && SG.on ? SG.v[t].hp : SG_X.hp, hitT: -9 }; });
  SG.c = [0, 1].map(t => { const v = SG.v[t], dir = t === 0 ? 1 : -1, p = freeNear(v.x + dir * 2.6 * T, v.y - 1.4 * T); return { team: t, x: p.x, y: p.y, fireT: -9 }; });
}
function siegeStart() {
  SG.on = true; SG.v = []; sgLayout(); SG.frag = [0, 0]; SG.pc = []; SG.w = []; SG.balls = []; SG.next = SG_X.first; SG.seq = 0;
  for (const f of fighters) f.sgF = 0;
  sgVaultBodies();
  score = [100, 100];
}
/* players can hit the enemy vault too (user 2026-12-12): each vault is also a still, hittable body (a minion with onDmg), so every attack that hits minions hits it.
   Its damage goes to the vault's health, scaled by SG_X.hitMul. The host owns them; a guest's copy only comes from the snapshot and is not drawn (the vault art is) */
function sgVaultBodies() {
  minions = minions.filter(m => m.kind !== 'sgVault');
  for (const v of SG.v) minion({ kind: 'sgVault', team: v.team, hit: true, hp: 1e6, t: 1e9, x: v.x, y: v.y, sgT: v.team, onDmg: sgVaultHit, upd: m => { const w = SG.v[m.sgT]; if (w) { m.x = w.x; m.y = w.y; } m.vx = m.vy = m.kx = m.ky = 0; } });
}
function sgVaultHit(m, dmg, by) {
  const v = SG.v[m.sgT]; if (!v || v.hp <= 0 || state !== 'play' || !SG.on) return 0;
  const d = Math.max(1, dmg * SG_X.hitMul); v.hp = Math.max(0, v.hp - d); v.hitT = time;
  v.acc = (v.acc || 0) + d; if (!(time - (v.txtT || -9) < .25)) { v.txtT = time; addText({ x: v.x + (Math.random() - .5) * 30, y: v.y - 70, txt: String(Math.round(v.acc)), life: .7, color: '#ffffff' }); v.acc = 0; }      // (white, like hits on a fighter; the sum since the last number)
  if (v.hp <= 0) { burst(v.x, v.y, '#ffd34d', 40, 420); addText({ x: v.x, y: v.y - 110, txt: '금고 파괴!', life: 2, color: '#ffd34d' }); }
  return d;
}
const sgPct = t => { const v = SG.v[t]; return !v || v.hp <= 0 ? 0 : Math.max(1, Math.ceil(v.hp / SG_X.hp * 100)); };
/* a mirrored pair of fragments on open tiles, away from the vaults and cannons and from the fragments already down */
function sgDrop() {
  const away = (x, y) => SG.v.concat(SG.c).every(o => Math.hypot(o.x - x, o.y - y) > 3 * T) && SG.pc.concat(SG.w).every(p => Math.hypot(p.x - x, p.y - y) > 1.6 * T);
  for (let tries = 0; tries < 120; tries++) {
    const cl = Math.max(2, Math.floor(COLS * .3)), rl = Math.max(1, Math.floor(ROWS * .2)), c = cl + Math.floor(Math.random() * Math.max(1, Math.floor(COLS / 2) - cl + 1)), r = rl + Math.floor(Math.random() * Math.max(1, ROWS - 2 * rl)), c2 = COLS - 1 - c;      // the middle part of the map only (user 2026-12-12)
    if (!MAP[r] || MAP[r][c] !== '.' || MAP[r][c2] !== '.') continue;
    const a = { x: (c + .5) * T, y: (r + .5) * T }, b = { x: (c2 + .5) * T, y: (r + .5) * T };
    if (!away(a.x, a.y) || !away(b.x, b.y)) continue;
    for (const p of c === c2 ? [a] : [a, b]) { SG.w.push({ id: ++SG.seq, x: p.x, y: p.y, t: SG_X.warn }); }      // shown first, falls SG_X.warn s later (siegeStep)
    sfx(520, .1, 'triangle', .03, 1.2);
    return;
  }
}
function sgFire(t, by) {
  const c = SG.c[t], v = SG.v[1 - t]; if (!c || !v) return;
  SG.balls.push({ id: ++SG.seq, team: t, x0: c.x + (t === 0 ? 34 : -34), y0: c.y - 22, x1: v.x, y1: v.y, t: 0, dur: SG_X.fly, rt: sgNow(), by: by ? fighters.indexOf(by) : -1 });
  c.fireT = time; burst(c.x + (t === 0 ? 40 : -40), c.y - 24, '#d9d2c4', 16, 220); burst(c.x + (t === 0 ? 40 : -40), c.y - 24, '#ffb347', 10, 260);
  shakeFrom(c.x, c.y, 10, 700); sfx(90, .45, 'sawtooth', .09, .5);
  addText({ x: c.x, y: c.y - 90, txt: '대포 발사!', life: 1.4, color: '#ffd34d' });
}
function sgLand(b) {
  const v = SG.v[1 - b.team], by = b.by >= 0 ? fighters[b.by] || null : null;
  if (v && v.hp > 0) { v.hp = Math.max(0, v.hp - SG_X.vault); v.hitT = time; addText({ x: v.x, y: v.y - 80, txt: '-' + SG_X.vault.toLocaleString(), life: 1.4, color: '#ff8a5d' }); }
  for (const e of fighters.slice()) if (e && !e.dead && !e.minion && e.team !== b.team && Math.hypot(e.x - b.x1, e.y - b.y1) < SG_X.r * T) damage(e, SG_X.splash, by, { px: 1, raw: 1, src: '대포' });
  sgBoom(b.x1, b.y1);
  if (v && v.hp <= 0) { burst(v.x, v.y, '#ffd34d', 40, 420); addText({ x: v.x, y: v.y - 110, txt: '금고 파괴!', life: 2, color: '#ffd34d' }); }
}
function sgBoom(x, y) {
  burst(x, y, '#ff8a2a', 30, 380); burst(x, y, '#ffd34d', 20, 300); burst(x, y, '#3a3a3a', 18, 200);
  if (typeof rings !== 'undefined') rings.push({ x, y, r: SG_X.r * T, life: .5, max: .5, color: '#ffb347' });
  shakeFrom(x, y, 14, 900); sfx(60, .6, 'sawtooth', .12, .4);
}
{ const gs = guestStep; guestStep = function (dt) { gs.apply(this, arguments); if (curMode === 'siege' && SG.on && dt > 0) { for (const p of SG.pc) if (p.f > 0) p.f = Math.max(0, p.f - dt); } }; }      // the guest's fragments fall smoothly between snapshots
function siegeStep(dt) {
  if (!SG.on) return;
  SG.next -= dt; if (SG.next <= 0) { SG.next = SG_X.gap; if (SG.pc.length + SG.w.length < SG_X.maxOnMap) sgDrop(); }
  for (let i = SG.w.length - 1; i >= 0; i--) { const w = SG.w[i]; w.t -= dt; if (w.t <= 0) { SG.w.splice(i, 1); SG.pc.push({ id: w.id, x: w.x, y: w.y, f: SG_X.fall }); sfx(330, .18, 'triangle', .04, 1.6); } }
  if (!minions.some(m => m.kind === 'sgVault' && !m.dead)) sgVaultBodies();      // (a reset elsewhere cleared them)
  for (const p of SG.pc) if (p.f > 0) p.f = Math.max(0, p.f - dt);
  for (const f of fighters) {
    if (!f || f.dead || f.minion || f.team > 1) continue;
    for (let i = SG.pc.length - 1; i >= 0; i--) {
      const p = SG.pc[i]; if (p.f > 0 || Math.hypot(f.x - p.x, f.y - p.y) > SG_X.pick) continue;
      SG.pc.splice(i, 1); SG.frag[f.team]++; f.sgF = (f.sgF | 0) + 1;
      say(f, '포탄 조각 ' + SG.frag[f.team] + '/' + SG_X.need, '#ffd34d'); sfx(760, .12, 'triangle', .05, 1.3);
      if (SG.frag[f.team] >= SG_X.need) { SG.frag[f.team] = 0; sgFire(f.team, f); }
    }
  }
  for (let i = SG.balls.length - 1; i >= 0; i--) { const b = SG.balls[i]; b.t += dt; b.rt = sgNow(); if (b.t >= b.dur) { SG.balls.splice(i, 1); sgLand(b); } }
  score = [sgPct(0), sgPct(1)];
  if (overtime) otT += dt; else timeLeft = Math.max(0, timeLeft - dt);
  if (score[0] <= 0 || score[1] <= 0) endGame();
  else if (overtime) { if (score[0] !== score[1] || otT >= OT_MAX) endGame(); }
  else if (timeLeft <= 0) { if (score[0] !== score[1]) endGame(); else startOvertime(); }
}
{ const m0 = modeStart; modeStart = function () { SG.on = false; const r = m0.apply(this, arguments); if (curMode === 'siege') siegeStart(); return r; }; }
{ const ms = modeSnap; modeSnap = function () {
    const o = ms.apply(this, arguments);
    if (curMode === 'siege' && SG.on) o.sg = { v: SG.v.map(v => Math.round(v.hp)), fr: SG.frag.slice(), p: SG.pc.map(p => [p.id, Math.round(p.x), Math.round(p.y), Math.round(p.f * 10) / 10]), w: SG.w.map(w => [w.id, Math.round(w.x), Math.round(w.y), Math.round(w.t * 10) / 10]), b: SG.balls.map(b => [b.id, b.team, Math.round(b.x0), Math.round(b.y0), Math.round(b.x1), Math.round(b.y1), Math.round(b.t * 100) / 100, b.dur]), ft: SG.c.map(c => Math.round(Math.max(0, time - c.fireT) * 10) / 10) };
    return o;
  }; }
{ const am = applyModeSnap; applyModeSnap = function (o) {
    am.apply(this, arguments);
    if (!o || typeof o !== 'object') return;
    const s = o.sg;
    if (!s || typeof s !== 'object' || !Array.isArray(s.v)) { SG.on = false; return; }
    if (!SG.on || SG.v.length !== 2) { SG.on = true; SG.v = []; sgLayout(); }
    s.v.forEach((hp, t) => { const v = SG.v[t]; if (!v) return; hp = clamp(+hp || 0, 0, SG_X.hp); if (hp < v.hp) v.hitT = time; v.hp = hp; });
    if (Array.isArray(s.fr)) SG.frag = [clamp(s.fr[0] | 0, 0, SG_X.need), clamp(s.fr[1] | 0, 0, SG_X.need)];
    if (Array.isArray(s.p)) {
      const was = SG.pc || [];
      SG.pc = s.p.filter(Array.isArray).slice(0, 40).map(a => { const o = was.find(q => q.id === (a[0] | 0)), f = Math.max(0, +a[3] || 0); return { id: a[0] | 0, x: +a[1] || 0, y: +a[2] || 0, f: o ? Math.min(o.f, f) : f }; });      // f: the guest counts the fall down itself every frame (guestStep below); a snapshot never pushes it back up (2026-12-13, user: the falling fragments stuttered)
      if (player && !player.dead) for (const q of was) if (q.f <= 0 && !SG.pc.some(n => n.id === q.id) && Math.hypot(player.x - q.x, player.y - q.y) < SG_X.pick + 40) player.sgF = (player.sgF | 0) + 1;      // 2026-12-12 (user: 포탄 조각 gave no 별 조각 in a server room): the count lived only on the host / server; a guest now counts the fragments that vanish under its own feet
    }
    SG.w = Array.isArray(s.w) ? s.w.filter(Array.isArray).slice(0, 40).map(a => ({ id: a[0] | 0, x: +a[1] || 0, y: +a[2] || 0, t: Math.max(0, +a[3] || 0) })) : [];
    if (Array.isArray(s.b)) {
      const old = SG.balls, nb = s.b.filter(Array.isArray).slice(0, 10).map(a => ({ id: a[0] | 0, team: a[1] ? 1 : 0, x0: +a[2] || 0, y0: +a[3] || 0, x1: +a[4] || 0, y1: +a[5] || 0, t: Math.max(0, +a[6] || 0), dur: Math.max(.1, +a[7] || SG_X.fly), rt: sgNow() }));
      for (const b of old) if (!nb.some(n => n.id === b.id) && b.t > b.dur * .5) sgBoom(b.x1, b.y1);      // a ball gone from the host's list landed: its boom here too
      for (const b of nb) if (!old.some(n => n.id === b.id)) { const c = SG.c[b.team]; if (c) { c.fireT = time; sfx(90, .45, 'sawtooth', .09, .5); } }
      SG.balls = nb;
    }
    if (Array.isArray(s.ft)) s.ft.forEach((v, t) => { if (SG.c[t] && +v < .2) SG.c[t].fireT = time - (+v || 0); });
  }; }
/* bots: when no enemy is close, go for the nearest fragment that is down */
{ const a0 = ai0; ai0 = function (f, dt) {
    if (curMode === 'siege' && SG.on && state === 'play' && f && !f.dead) {
      { const tm = teamOf(f), mv = SG.v[tm];      /* defend our vault (user 2026-12-12): when enemies are at it or it was just hit, the 1-3 nearest teammates go back */
        if (mv && mv.hp > 0) {
          const at = foes(f).filter(e => !e.minion && !e.dead && Math.hypot(e.x - mv.x, e.y - mv.y) < 6 * T);
          if (at.length || time - (mv.hitT || -9) < 2.5) {
            const need = Math.min(3, 1 + (at.length > 1 ? 1 : 0) + (mv.hp < SG_X.hp * .5 ? 1 : 0));
            const mates = fighters.filter(g => g && !g.dead && teamOf(g) === tm).sort((p, q) => Math.hypot(p.x - mv.x, p.y - mv.y) - Math.hypot(q.x - mv.x, q.y - mv.y));
            if (mates.indexOf(f) > -1 && mates.indexOf(f) < need) {
              let tg = null, td = 1e9; for (const e of at) { const d = Math.hypot(e.x - f.x, e.y - f.y); if (d < td) { td = d; tg = e; } }
              const gx = tg ? tg.x : mv.x, gy = tg ? tg.y : mv.y;
              if (Math.hypot(gx - f.x, gy - f.y) > (tg ? 3 : 2.5) * T) { f.hold = false; f.aim = Math.atan2(gy - f.y, gx - f.x); f.tx = gx; f.ty = gy; return pathTo(f, gx, gy); }
              return a0.apply(this, arguments);      // close enough: the usual AI fights the attacker
            }
          }
        } }
      let near = false; for (const e of foes(f)) if (!e.minion && !e.dead && Math.hypot(e.x - f.x, e.y - f.y) < 5 * T && visibleTo(e, teamOf(f))) { near = true; break; }
      if (!near) {
        let best = null, bd = 1e9; for (const p of SG.pc.concat(SG.w)) { const d = Math.hypot(p.x - f.x, p.y - f.y); if (d < bd) { bd = d; best = p; } }      // also the warned landing spots (user 2026-12-13: bots read the warning)
        if (best && bd < 18 * T) { f.hold = false; f.aim = Math.atan2(best.y - f.y, best.x - f.x); f.tx = best.x; f.ty = best.y; return pathTo(f, best.x, best.y); }
      }
      if (!near) { const v = SG.v[1 - teamOf(f)]; if (v && v.hp > 0 && Math.hypot(v.x - f.x, v.y - f.y) > 4 * T) { f.hold = false; f.aim = Math.atan2(v.y - f.y, v.x - f.x); f.tx = v.x; f.ty = v.y; return pathTo(f, v.x, v.y); } }      // nothing to pick up: go hit the enemy vault (then the usual AI attacks it)
    }
    return a0.apply(this, arguments);
  }; }
{ const dm = drawMinion; drawMinion = function (m) { if (m && m.kind === 'sgVault') return; return dm.apply(this, arguments); }; }
/* ---- art (world space). Flat fills, like the map art ---- */
/* a vault's health bars (over the vault and in the HUD; user 2026-12-13: goes down smoothly, with the part just lost in white):
   bk = the coloured part, eases to the real health · wk = the white part: stays .4 s after the last hit (1.2 s at most under steady fire), then drains to bk */
function sgBarStep(v, k) {
  const now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - (v.bT || now))); v.bT = now;
  if (v.bk == null || k > v.bS) { v.bk = v.wk = v.bS = k; return; }      // a new vault: at once
  if (k < v.bS) { if (v.wk <= v.bk + 1e-4) v.wS = now; v.bS = k; v.wH = Math.min(now + .4, v.wS + 1.2); }
  if (v.bk > k) v.bk = Math.max(k, v.bk - Math.max(.05, (v.bk - k) * 8) * dt);
  if (v.wk < v.bk) v.wk = v.bk; else if (v.wk > v.bk && now >= v.wH) v.wk = Math.max(v.bk, v.wk - Math.max(.1, (v.wk - v.bk) * 5) * dt);
}
function sgDrawVault(c, v) {
  const col = TC(v.team), k = v.hp / SG_X.hp, hit = time - v.hitT < .15, x = v.x, y = v.y;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, 26, 46, 14, 0, 0, 7); c.fill();
  c.strokeStyle = col; c.globalAlpha = .55; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 26, 54, 18, 0, 0, 7); c.stroke(); c.globalAlpha = 1;
  if (v.hp <= 0) {      // destroyed: a broken open box
    c.fillStyle = '#3b3f4a'; c.beginPath(); c.moveTo(-36, 24); c.lineTo(-30, -14); c.lineTo(-6, -4); c.lineTo(4, -22); c.lineTo(32, -10); c.lineTo(36, 24); c.closePath(); c.fill();
    c.fillStyle = '#ffd34d'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-24 + i * 9, 18 - (i % 2) * 5, 4, 0, 7); c.fill(); }
    c.restore(); return;
  }
  c.fillStyle = hit ? '#9aa3b5' : '#5b6272'; c.beginPath(); c.roundRect(-36, -34, 72, 60, 8); c.fill();      // the body
  c.fillStyle = hit ? '#b9c0cf' : '#747c8e'; c.beginPath(); c.roundRect(-36, -34, 72, 12, [8, 8, 0, 0]); c.fill();      // the lid's light top
  c.fillStyle = col; c.fillRect(-36, -12, 72, 6); c.fillRect(-36, 14, 72, 5);      // team bands
  c.fillStyle = '#2b2f38'; c.beginPath(); c.arc(0, 2, 13, 0, 7); c.fill();      // the dial
  c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(0, 2, 8, 0, 7); c.fill();
  c.strokeStyle = '#2b2f38'; c.lineWidth = 3; c.beginPath(); const a = time * .6; c.moveTo(0, 2); c.lineTo(Math.cos(a) * 7, 2 + Math.sin(a) * 7); c.stroke();
  c.fillStyle = '#2b2f38'; c.fillRect(-32, 24, 10, 6); c.fillRect(22, 24, 10, 6);      // feet
  if (k < .75) { c.strokeStyle = '#1d2027'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-28, -30); c.lineTo(-18, -16); c.lineTo(-24, -6); if (k < .45) { c.moveTo(30, -26); c.lineTo(18, -10); c.lineTo(26, 6); } if (k < .2) { c.moveTo(-6, 26); c.lineTo(4, 12); c.lineTo(-2, 0); } c.stroke(); }
  c.restore();
  const w = 84, yb = y - 58;      // its health bar and name
  sgBarStep(v, clamp(k, 0, 1));      // (user 2026-12-13: the bar goes down smoothly, the part just lost stays white for a moment)
  c.fillStyle = 'rgba(10,12,18,.8)'; c.fillRect(x - w / 2 - 2, yb - 2, w + 4, 11); if (v.wk > v.bk) { c.fillStyle = '#fff'; c.fillRect(x - w / 2, yb, w * v.wk, 7); } c.fillStyle = col; c.fillRect(x - w / 2, yb, w * v.bk, 7);
  c.font = "800 13px 'IBM Plex Sans KR',sans-serif"; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('금고 ' + Math.ceil(v.hp).toLocaleString(), x, yb - 6);
}
function sgDrawCannon(c, cn) {
  const col = TC(cn.team), dir = cn.team === 0 ? 1 : -1, since = time - cn.fireT, rec = since >= 0 && since < .35 ? (1 - since / .35) * 10 : 0, x = cn.x, y = cn.y;
  c.save(); c.translate(x, y); c.scale(dir, 1);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 22, 40, 11, 0, 0, 7); c.fill();
  c.fillStyle = '#6b4a2a'; c.beginPath(); c.roundRect(-26, -2, 46, 18, 5); c.fill();      // the carriage
  c.save(); c.translate(-rec, -10); c.rotate(-.32);      // the barrel, raised for a long shot
  c.fillStyle = '#2f333c'; c.beginPath(); c.roundRect(-22, -11, 60, 22, 9); c.fill();
  c.fillStyle = '#454b57'; c.fillRect(-14, -11, 6, 22); c.fillRect(20, -11, 5, 22);
  c.fillStyle = col; c.fillRect(4, -11, 7, 22);
  c.fillStyle = '#1a1c22'; c.beginPath(); c.ellipse(38, 0, 4, 9, 0, 0, 7); c.fill();
  c.restore();
  for (const wx of [-14, 12]) { c.fillStyle = '#4a321c'; c.beginPath(); c.arc(wx, 16, 10, 0, 7); c.fill(); c.fillStyle = '#9c7a4e'; c.beginPath(); c.arc(wx, 16, 4, 0, 7); c.fill(); }
  c.restore();
  const n = SG.frag[cn.team] | 0;      // the fragments it has, as pips over it
  for (let i = 0; i < SG_X.need; i++) { c.fillStyle = i < n ? '#ffd34d' : 'rgba(20,22,30,.7)'; c.beginPath(); c.arc(x + (i - (SG_X.need - 1) / 2) * 13, y - 46, 5, 0, 7); c.fill(); }
}
function sgDrawShard(c, x, y, s, t) {      // a jagged iron piece with a gold edge
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.sin(t * 2) * .15);
  c.fillStyle = '#2b2e36'; c.beginPath(); c.moveTo(-9, -6); c.lineTo(2, -11); c.lineTo(10, -3); c.lineTo(7, 8); c.lineTo(-4, 10); c.lineTo(-11, 3); c.closePath(); c.fill();
  c.fillStyle = '#4b505c'; c.beginPath(); c.moveTo(-9, -6); c.lineTo(2, -11); c.lineTo(3, -2); c.lineTo(-5, 1); c.closePath(); c.fill();
  c.strokeStyle = '#ffd34d'; c.lineWidth = 2; c.beginPath(); c.moveTo(2, -11); c.lineTo(10, -3); c.lineTo(7, 8); c.stroke();
  c.restore();
}
function sgDrawWorld(c) {
  if (curMode !== 'siege' || !SG.on || SG.v.length !== 2) return;
  for (const b of SG.balls) {      // where each ball will land: a red ring that fills up
    const p = clamp((b.t + (sgNow() - b.rt)) / b.dur, 0, 1), R = SG_X.r * T;
    c.save(); c.globalAlpha = .18 + .2 * p; c.fillStyle = '#ff3b3b'; c.beginPath(); c.arc(b.x1, b.y1, R * p, 0, 7); c.fill();
    c.globalAlpha = .8; c.strokeStyle = '#ff5d5d'; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.arc(b.x1, b.y1, R, 0, 7); c.stroke(); c.restore();
  }
  for (const w of SG.w) {      // where a fragment is about to fall: a pulsing gold ring that closes in, a faint shard and the seconds left
    const k = clamp(w.t / SG_X.warn, 0, 1), pu = .5 + .5 * Math.sin(time * 8 + w.id);
    c.save(); c.globalAlpha = .18 + .12 * pu; c.fillStyle = '#ffd34d'; c.beginPath(); c.ellipse(w.x, w.y + 6, 26, 10, 0, 0, 7); c.fill();
    c.globalAlpha = .9; c.strokeStyle = '#ffd34d'; c.lineWidth = 3; c.setLineDash([8, 7]); c.beginPath(); c.ellipse(w.x, w.y + 6, 26 + k * 34, 10 + k * 13, 0, 0, 7); c.stroke(); c.setLineDash([]);
    c.globalAlpha = .35; sgDrawShard(c, w.x, w.y - 4, 1, time + w.id); c.globalAlpha = 1;
    c.font = "800 15px 'IBM Plex Sans KR',sans-serif"; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(10,12,18,.85)'; const n = String(Math.max(1, Math.ceil(w.t))); c.strokeText(n, w.x, w.y - 26); c.fillStyle = '#ffd34d'; c.fillText(n, w.x, w.y - 26);
    c.restore();
  }
  for (const v of SG.v) sgDrawVault(c, v);
  for (const cn of SG.c) sgDrawCannon(c, cn);
  const t = time;
  for (const p of SG.pc) {
    const k = p.f / SG_X.fall, bob = Math.sin(t * 3 + p.id) * 3;
    c.fillStyle = 'rgba(0,0,0,' + (.3 * (1 - k * .6)) + ')'; c.beginPath(); c.ellipse(p.x, p.y + 10, 14 * (1 - k * .5), 5 * (1 - k * .5), 0, 0, 7); c.fill();
    if (p.f <= 0) { c.save(); c.globalAlpha = .35 + .25 * Math.sin(t * 4 + p.id); c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(p.x, p.y - 4 + bob, 17, 0, 7); c.fill(); c.restore(); }
    sgDrawShard(c, p.x, p.y - 4 + bob - k * k * 260, 1.6, t + p.id);
  }
}
function sgDrawBalls(c) {      // over everything: the balls in the air, with their shadows on the ground
  if (curMode !== 'siege' || !SG.on) return;
  for (const b of SG.balls) {
    const p = clamp((b.t + (sgNow() - b.rt)) / b.dur, 0, 1), gx = b.x0 + (b.x1 - b.x0) * p, gy = b.y0 + (b.y1 - b.y0) * p, d = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), hgt = Math.max(260, d * .38) * 4 * p * (1 - p);
    c.fillStyle = 'rgba(0,0,0,' + (.35 - .2 * (hgt / Math.max(1, d))) + ')'; c.beginPath(); c.ellipse(gx, gy + 8, 16, 6, 0, 0, 7); c.fill();
    c.fillStyle = '#1d1f25'; c.beginPath(); c.arc(gx, gy - hgt, 15, 0, 7); c.fill();
    c.fillStyle = '#4a4f5c'; c.beginPath(); c.arc(gx - 5, gy - hgt - 5, 5, 0, 7); c.fill();
    c.fillStyle = '#ff8a2a'; c.beginPath(); c.arc(gx + (b.team === 0 ? -14 : 14), gy - hgt + 4, 4 + Math.random() * 3, 0, 7); c.fill();      // a trail spark
  }
}
{ const db = drawBall; drawBall = function (c) { try { if (!(typeof NWV !== 'undefined' && NWV)) sgDrawWorld(c); } catch (e) { quietErr(e); } return db.apply(this, arguments); }; }      // 2026-12-14 (user): vault, cannons and shells are not drawn inside 흑기사's night world
/* the map is far bigger than the screen (user 2026-12-12: 포탄 조각이 안 보여요): fragments and landing spots off the screen get a gold arrow at the screen's edge, pointing at them */
function sgDrawEdge(c) {
  if (curMode !== 'siege' || !SG.on || state !== 'play' || !player) return;
  const list = SG.pc.map(p => ({ x: p.x, y: p.y, n: 0 })).concat(SG.w.map(w => ({ x: w.x, y: w.y, n: Math.max(1, Math.ceil(w.t)) }))); if (!list.length) return;
  const m = 34, cx = W / 2, cy = H / 2;
  c.save(); c.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const o of list) {
    const sx = (o.x - cam.x) * cam.s + cx, sy = (o.y - cam.y) * cam.s + cy;
    if (sx > m && sx < W - m && sy > m && sy < H - m) continue;      // on the screen: drawn in the world already
    const dx = sx - cx, dy = sy - cy, k = Math.min((cx - m) / Math.max(1e-6, Math.abs(dx)), (cy - m) / Math.max(1e-6, Math.abs(dy))), ex = cx + dx * k, ey = cy + dy * k, a = Math.atan2(dy, dx), pu = .75 + .25 * Math.sin(time * 6);
    c.save(); c.translate(ex, ey);
    c.globalAlpha = o.n ? .75 : pu; c.fillStyle = 'rgba(14,16,22,.8)'; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fill();
    c.strokeStyle = '#ffd34d'; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 0, 17, 0, 7); c.stroke();
    c.save(); c.rotate(a); c.fillStyle = '#ffd34d'; c.beginPath(); c.moveTo(27, 0); c.lineTo(18, -7); c.lineTo(18, 7); c.closePath(); c.fill(); c.restore();
    if (o.n) { c.globalAlpha = 1; c.font = "800 15px 'IBM Plex Sans KR',sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffd34d'; c.fillText(String(o.n), 0, 1); }
    else { c.globalAlpha = 1; sgDrawShard(c, 0, 0, .9, time); }
    c.restore();
  }
  c.restore();
}
{ const dr = drawRoseFx; drawRoseFx = function () { const r = dr.apply(this, arguments); if (!(typeof NWV !== 'undefined' && NWV)) { try { sgDrawBalls(ctx); } catch (e) { quietErr(e); } try { sgDrawEdge(ctx); } catch (e) { quietErr(e); } } return r; }; }
/* HUD: both vaults' health and fragments, under the clock (the score boxes are hidden in this mode) */
function sgHudUpd() {
  let el = document.getElementById('sgHud'); const on = curMode === 'siege' && SG.on && state === 'play';
  hud.classList.toggle('sg', on);
  if (!el) { if (!on) return; el = document.createElement('div'); el.id = 'sgHud'; el.innerHTML = '<div class="sgSide" data-t="me"><b>우리 금고</b><span class="sgBar"><u></u><i></i></span><em></em><span class="sgFr"></span></div><div class="sgSide" data-t="op"><b>상대 금고</b><span class="sgBar"><u></u><i></i></span><em></em><span class="sgFr"></span></div>'; hud.append(el); }
  el.hidden = !on; if (!on) return;
  const me = VIEW === 1 ? 1 : 0;
  [me, 1 - me].forEach((t, i) => {
    const side = el.children[i], v = SG.v[t], p = v ? clamp(v.hp / SG_X.hp, 0, 1) : 0, bar = side.querySelector('.sgBar i');
    if (v) sgBarStep(v, p); const bw = ((v ? v.bk : 0) * 100).toFixed(1) + '%', lw = ((v ? v.wk : 0) * 100).toFixed(1) + '%', lag = side.querySelector('.sgBar u');
    if (bar.style.width !== bw) bar.style.width = bw; if (lag.style.width !== lw) lag.style.width = lw;      // (written only while a bar is moving)
    bar.style.background = TC(t);
    const hp = Math.ceil(v ? v.hp : 0).toLocaleString(); const em = side.querySelector('em'); if (em.textContent !== hp) em.textContent = hp;
    const n = SG.frag[t] | 0, s = '포탄 ' + '●'.repeat(n) + '○'.repeat(Math.max(0, SG_X.need - n)); const fr = side.querySelector('.sgFr'); if (fr.textContent !== s) fr.textContent = s;
  });
}
{ const st = document.createElement('style'); st.textContent = '#hud.sg .score{display:none!important}#sgHud{margin:6px auto 0;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;font:800 13px "IBM Plex Sans KR",sans-serif;color:#fff}'
    + '#sgHud .sgSide{display:flex;align-items:center;gap:8px;background:rgba(13,14,22,.85);border-radius:12px;padding:6px 12px}#sgHud .sgSide b{color:#ffcf6b;white-space:nowrap}#sgHud .sgBar{display:block;position:relative;contain:strict;width:min(150px,22vw);height:12px;border-radius:999px;background:#262a36;overflow:hidden}#sgHud .sgBar i{display:block;position:relative;height:100%;border-radius:999px}#sgHud .sgBar u{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:999px;background:#fff}'
    + '#sgHud em{font-style:normal;min-width:48px;text-align:right}#sgHud .sgFr{color:#ffd34d;letter-spacing:.06em;white-space:nowrap}'
    + '@media (max-height:440px){#sgHud{margin-top:3px;font-size:11px;gap:6px}#sgHud .sgSide{padding:3px 8px;gap:5px}#sgHud .sgBar{height:8px;width:min(90px,16vw)}}';
  document.head.append(st); }
{ const uh = updateHud; updateHud = function () { try { sgHudUpd(); } catch (e) { quietErr(e); } return uh.apply(this, arguments); }; }
{ const eg = endGame; endGame = function () {
    const r = eg.apply(this, arguments);
    if (curMode === 'siege' && state !== 'play') { const rt = $('resultText'), mine = SG.v[VIEW === 1 ? 1 : 0], theirs = SG.v[VIEW === 1 ? 0 : 1]; if (rt && mine && theirs && (mine.hp <= 0) !== (theirs.hp <= 0)) rt.textContent = mine.hp <= 0 ? '금고 함락' : '금고 파괴 성공'; }
    if (curMode === 'siege' && state !== 'play') { const mine = SG.v[VIEW === 1 ? 1 : 0], theirs = SG.v[VIEW === 1 ? 0 : 1]; if (mine && theirs) { $('fb').textContent = sgPct(mine.team) + '%'; $('fr').textContent = sgPct(theirs.team) + '%'; } }      // the vaults' health left, not a score like 23:0 (user 2026-12-12)
    return r;
  }; }
/* the mode picker: event chip, words, icon (a cannon), picture (two vaults, a ball in the air) */
MSD_DESC.siege = '포탄 조각 ' + SG_X.need + '개를 모으면 대포가 상대 금고를 쏴요. 직접 때려도 돼요. 상대 금고(' + SG_X.hp.toLocaleString() + ')를 먼저 부수면 승리';
MODE_LOOK.siege = ['mi-m-siege', '#ff9a3d']; MODE_DARK.siege = '#5a2a10'; MODE_TOP.siege = 3;
RULE_ICO.siege = '<circle cx="8" cy="17" r="3.5"/><path d="M7 13l11-7 2 3.4-10 7.4"/>';
{ const sp = document.querySelector('symbol#mi-m-turkey'); if (sp && !document.getElementById('mi-m-siege')) sp.insertAdjacentHTML('afterend', '<symbol id="mi-m-siege" viewBox="0 0 24 24"><path d="M3.5 13.2l13.8-8.6 2.4 3.9-12.9 8.1z" fill="currentColor"/><circle cx="7.5" cy="17.5" r="4" fill="currentColor"/><circle cx="20.2" cy="3.8" r="2" fill="currentColor"/><path d="M13 21h8v-2h-8z" fill="currentColor"/></symbol>'); }
{ const mr = modeRules; modeRules = function (m) { if (m.id !== 'siege') return mr.apply(this, arguments); return [['siege', '금고 ' + SG_X.hp.toLocaleString()], ['clock', mmss(m.time)]]; }; }
{ const msn = modeScene; modeScene = function (cv, m, mi, cx) {
    if (m.id !== 'siege') return msn.apply(this, arguments);
    msn.call(this, cv, Object.assign({}, m, { id: 'giant_bg' }), mi, -5);      // the map and its shade only
    const g = cv.getContext('2d'), w = cv.width, h = cv.height, s = Math.min(h / 190, w / 300), x0 = w * cx, base = h * .8;
    const vault = (x, y, col) => { g.save(); g.translate(x, y); g.scale(s * .6, s * .6); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 26, 46, 13, 0, 0, 7); g.fill(); g.fillStyle = '#5b6272'; g.beginPath(); g.roundRect(-36, -34, 72, 60, 8); g.fill(); g.fillStyle = col; g.fillRect(-36, -12, 72, 6); g.fillRect(-36, 14, 72, 5); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(0, 2, 9, 0, 7); g.fill(); g.restore(); };
    vault(x0 - 120 * s, base - 10 * s, TEAM[0]); vault(x0 + 120 * s, base - 10 * s, TEAM[1]);
    g.strokeStyle = 'rgba(255,211,77,.8)'; g.lineWidth = 3 * s * .6; g.setLineDash([8 * s * .5, 6 * s * .5]); g.beginPath(); g.moveTo(x0 - 80 * s, base - 30 * s); g.quadraticCurveTo(x0, base - 150 * s, x0 + 110 * s, base - 40 * s); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#1d1f25'; g.beginPath(); g.arc(x0 + 30 * s, base - 108 * s, 9 * s * .7, 0, 7); g.fill();
    const fig = (id, col, x, y, sz, face) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 2, 16 * sz, 5.6 * sz, 0, 0, 7); g.fill(); g.save(); g.translate(x, y); g.scale(sz, sz); drawStick(g, id, col, face < 0 ? Math.PI : 0, 0, .4, 1.3, null); g.restore(); };
    [['sword', -1.2, -6, 1], ['bow', -.6, -26, 1], ['pistol', .6, -26, -1], ['shuriken', 1.2, -6, -1]].forEach(([id, dx, dy, fc]) => fig(id, TEAM[dx < 0 ? 0 : 1], x0 + dx * 55 * s, base + dy * s, s * .75, fc));
    g.save(); for (const [dx, dy] of [[-.2, -60], [.25, -2]]) { g.translate(0, 0); const x = x0 + dx * 55 * s, y = base + dy * s; g.save(); g.translate(x, y); g.scale(s * .9, s * .9); g.fillStyle = '#2b2e36'; g.beginPath(); g.moveTo(-9, -6); g.lineTo(2, -11); g.lineTo(10, -3); g.lineTo(7, 8); g.lineTo(-4, 10); g.lineTo(-11, 3); g.closePath(); g.fill(); g.strokeStyle = '#ffd34d'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, -11); g.lineTo(10, -3); g.lineTo(7, 8); g.stroke(); g.restore(); } g.restore();
  }; }

/* ===== how to get the 3 new characters (user 2026-12-03): 부르트 = 카르마 로드 step NEW_UNLOCK.brute, 흑기사 = the season draw (NEW_UNLOCK.nkOdds a draw),
   현상금 사냥꾼 = NEW_UNLOCK.bounty gold. All TEMP numbers. Owned = COS.hu has the id (like 셰프). ===== */
const NEW_UNLOCK = { brute: 1000, nkOdds: .03, bounty: 10000, icyOdds: .0075, blob: 10000, icy: 10000 };      // blob / icy: gold (user 2026-12-24 "코인으로 사게", TEMP price)      // icyOdds: 아이시 from the Christmas on Mars draw (user 2026-12-12: 0.75%)
function heroGive(id) { if (!Array.isArray(COS.hu)) COS.hu = []; if (!COS.hu.includes(id)) COS.hu.push(id); const card = document.getElementById('char-' + id); if (card) { card.classList.remove('heroLock'); const l = card.querySelector('.hLock'); if (l) l.remove(); } }
const heroHas = id => Array.isArray(COS.hu) && COS.hu.includes(id);
{ const i = KARMA_ROAD.findIndex(r => r[0] === NEW_UNLOCK.brute); if (i >= 0) KARMA_ROAD[i] = [NEW_UNLOCK.brute, 'hero', 'brute', 1]; }
{ const gr = giveReward; giveReward = function (kind, n) {
    if (kind !== 'hero') return gr.apply(this, arguments);
    if (heroHas(n)) return gr.call(this, 'g', 3000);      // (already has him: 3,000 gold, TEMP)
    heroGive(n); return { kind: 'hero', hero: n };
  }; }
{ const ri = rewardIcon; rewardIcon = function (kind) {
    if (kind !== 'hero') return ri.apply(this, arguments);
    const cv = document.createElement('canvas'); cv.width = cv.height = 192; cv.style.cssText = 'width:96px;height:96px;flex:none';
    try { const g = cv.getContext('2d'); g.translate(96, 176); g.scale(2.3, 2.3); drawStick(g, 'brute', '#3fe0c5', 0, 0, 0, 0, null); } catch (e) { quietErr(e); }
    return cv;
  }; }
/* a player who already took that karma step before it held 부르트 gets him now */
{ const gu = goldUi; goldUi = function () { try { if (COS && Array.isArray(COS.kr) && COS.kr.includes(NEW_UNLOCK.brute) && !heroHas('brute')) { heroGive('brute'); saveCos(); } } catch (e) { quietErr(e); } return gu.apply(this, arguments); }; }
/* 흑기사 in the season draw */
/* (user 2026-12-12 "이벤트 뽑기에서 왜 흑기사가 나오냐고"): 흑기사 is no longer in the Christmas on Mars draw. His Knight of Night event is over, so he is bought for EVENT_HERO_CR crystals (EVENT_HEROES below) */
{ const d2 = tkDrawOne; tkDrawOne = function () { if (HEROES.icy && !heroHas('icy') && Math.random() < NEW_UNLOCK.icyOdds) { heroGive('icy'); return { kind: 'hero', hero: 'icy' }; } return d2.apply(this, arguments); }; }
{ const t2 = tkOpen; tkOpen = function () { const r = t2.apply(this, arguments); const n = document.getElementById('tkNew'); if (n && HEROES.icy && !heroHas('icy')) n.textContent = '새 캐릭터 아이시가 0.75% 확률로 나와요.'; return r; }; }
{ const o2 = tkOddsRows; tkOddsRows = function () { const rows = o2.apply(this, arguments); if (!HEROES.icy || heroHas('icy')) return rows; const p = NEW_UNLOCK.icyOdds; rows.forEach(r => { r[1] *= 1 - p; }); rows.unshift(['아이시 (새 캐릭터)', p, '#8de8ff']); return rows; }; }
/* the lock box on the character page */
{ const cl = chefLockUi; chefLockUi = function (id) {
    if (!NEW_LOCKED.includes(id)) return cl.apply(this, arguments);      // 블롭: only from the 14-day attendance (attend14.js writes its box)
    const btn = document.getElementById('weaponLockBtn'), d = document.getElementById('weaponDetail'); if (!btn || !d) return;
    btn.disabled = true; const box = document.createElement('div'); box.className = 'hLockBox';
    if (id === 'brute') { btn.textContent = '🔒 카르마 로드에서 얻기'; box.textContent = '카르마 로드 ' + NEW_UNLOCK.brute.toLocaleString('en-US') + ' 카르마 보상으로 얻어요. (지금 ' + (COS.karma | 0).toLocaleString('en-US') + ')'; }
    else if (id === 'nightknight') { btn.textContent = '🔒 시즌 뽑기에서 얻기'; box.textContent = 'Christmas on Mars 시즌 뽑기에서 낮은 확률로 나와요.'; }
    else if (!['bounty', 'blob', 'icy'].includes(id)) { btn.textContent = '🔒 잠김'; box.textContent = '아직 얻을 수 없어요. 얻는 방법은 곧 열려요.'; }      // a new locked character never falls through to the gold price
    else {
      btn.textContent = '🔒 잠김'; box.textContent = '골드로 얻을 수 있어요.';
      const p = NEW_UNLOCK[id], b = document.createElement('button'); b.type = 'button'; b.className = 'skBuy hBuy'; b.id = 'heroBuy-' + id;
      b.innerHTML = '<span>얻기</span><i class="coin"></i><b></b>'; b.querySelector('b').textContent = p.toLocaleString('en-US'); if ((COS.gold | 0) < p) b.classList.add('poor');
      b.addEventListener('click', () => {
        if ((COS.gold | 0) < p) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
        if (!b.classList.contains('ask')) { b.classList.add('ask'); b.firstChild.textContent = '얻을까요?'; return; }
        COS.gold -= p; heroGive(id); saveCos(); goldUi(); try { sfx(1320, .16, 'triangle', .07); } catch (e) { quietErr(e); } openDetail(id);
      });
      box.append(b);
    }
    d.prepend(box);
  }; }

/* ===== event-only characters (user 2026-12-10): a character that only came from an event can be bought for EVENT_HERO_CR crystals once that event is over
   (the version moved on). To add one later: put its id and an "event still running" test in EVENT_HEROES. Players who own it keep it (COS.hu). ===== */
const EVENT_HERO_CR = 1000;
const EVENT_HEROES = { chef: () => tkOn(), nightknight: () => false, };      // icy: was the Christmas on Mars draw; since 2026-12-24 bought with gold (NEW_UNLOCK.icy)      // icy: Christmas on Mars draw (TEMP: same season end as now)
const eventHeroBuyable = id => !!EVENT_HEROES[id] && !EVENT_HEROES[id]();
{ const cl = chefLockUi; chefLockUi = function (id) {
    if (!eventHeroBuyable(id)) return cl.apply(this, arguments);
    const btn = document.getElementById('weaponLockBtn'), d = document.getElementById('weaponDetail'); if (!btn || !d) return;
    btn.disabled = true; btn.textContent = '🔒 잠김'; const box = document.createElement('div'); box.className = 'hLockBox';
    box.textContent = '이벤트가 끝나서 이제 크리스탈로 얻을 수 있어요.';
    const p = EVENT_HERO_CR, b = document.createElement('button'); b.type = 'button'; b.className = 'skBuy hBuy'; b.id = 'heroBuy-' + id;
    b.innerHTML = '<span>얻기</span><i class="ic-cr"></i><b></b>'; b.querySelector('b').textContent = p.toLocaleString('en-US'); if ((COS.cr | 0) < p) b.classList.add('poor');
    b.addEventListener('click', () => {
      if ((COS.cr | 0) < p) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return; }
      if (!b.classList.contains('ask')) { b.classList.add('ask'); b.firstChild.textContent = '얻을까요?'; return; }
      COS.cr -= p; heroGive(id); saveCos(); goldUi(); try { sfx(1320, .16, 'triangle', .07); } catch (e) { quietErr(e); } openDetail(id);
    });
    box.append(b); d.prepend(box);
  }; }

/* ===== win and lose poses wear the match look (user 2026-12-03): the pose figure (art: drawWinPose / drawLosePose) only had the head piece, so
   부르트, 현상금 사냥꾼, 흑기사, 셰프, 약초꾼, 정원사, 방패병 and many skins lost their outfit, cape, scarf, poncho and skin layers at the end of a match.
   Here the same layers drawStick draws are added to the pose: back layers go behind the figure (destination-over), front layers on top.
   The lose pose leans, so its layers are turned with the body (LOSE_TF). 부르트 has no stick body, so his poses are his own castle art. ===== */
let WP_COS = null;      // the cosmetics of the fighter whose pose is being drawn (set by winScreen); null = my own
const wpCos = wid => WP_COS || (typeof COS !== 'undefined' && COS.skin ? { skin: COS.skin[wid] || null, col: COS.col } : null);
const LOSE_TF = c => { c.translate(0, -22); c.rotate(.62); c.scale(.88, .88); c.translate(0, 22); };
function wpLayers(c, wid, cos, part, lose, t) {
  const sid = skinOf(cos, wid), it = sid ? COSMETICS[sid] : null, cp = sid ? conceptOfSkin(sid) : '', spec = !!(it && skinIsSpecial(sid)), lux = spec ? (it.lux || 0) : 0, now = performance.now(), F = 1;
  const go = fn => { c.save(); try { fn(); } catch (e) { quietErr(e); } c.restore(); };
  if (part === 'back') {      // (drawn with destination-over, so the list runs from the front-most back layer to the farthest)
    const L = [];
    if (lux >= 3) L.push(() => drawSkinLux(c, lux, it.tint, now, 7, 'back'));
    if (cp === 'tk') L.push(() => tkBack(c, wid, now / 1000, F, false));
    if (it && it.guild) L.push(() => gsFighterMark(c, sid, cos, 'back', F));
    if (it && it.mr) L.push(() => mrMark(c, it.mr, 'back', F));
    if (NS_HOOK.layer) L.push(() => NS_HOOK.layer(c, 'back'));
    if (wid === 'nightknight') { L.push(() => { if (!NS_HOOK.cape || !NS_HOOK.cape(c, F)) bkCape(c, F, t); }); L.push(() => { if (!NS_HOOK.scarf || !NS_HOOK.scarf(c, F, 'back')) bkScarf(c, F, t, 'back'); }); }
    for (let i = L.length - 1; i >= 0; i--) go(L[i]);
    return;
  }
  const o = { face: F, ax: lose ? .15 : .35, ay: lose ? 1 : -.94, hx: lose ? 5 : 16, hy: lose ? -16 : -58, swing: 0, t: now / 1000, HEADCY: -52, HEADR: 9, SH: -42, HIP: -22, tint: it ? it.tint : undefined, raise: 0 };
  if (cp === 'tk' && (wid === 'herbal' || wid === 'shieldman' || wid === 'gardener')) go(() => { tkPersona(c, wid, 0, -52, 9, -42); });
  else if (wid === 'herbal' && typeof drawHerbal === 'function') go(() => drawHerbal(c, o));
  else if (wid === 'shieldman' && typeof drawShieldman === 'function') go(() => drawShieldman(c, o));
  else if (wid === 'gardener' && typeof drawGardener === 'function') go(() => drawGardener(c, o));
  else if (wid === 'chef' && typeof drawChef === 'function') go(() => drawChef(c, o));
  if (wid === 'nightknight') go(() => { if (!NS_HOOK.scarf || !NS_HOOK.scarf(c, F, 'front')) bkScarf(c, F, t, 'front'); });
  if (wid === 'bounty') go(() => { if (!(NS_HOOK.poncho && NS_HOOK.poncho(c))) { c.fillStyle = '#c9853a'; c.beginPath(); c.moveTo(-9, -41); c.lineTo(9, -41); c.lineTo(12, -28); c.lineTo(-12, -28); c.closePath(); c.fill(); c.fillStyle = '#e8b04a'; c.fillRect(-11, -32, 22, 2); } });
  if (NS_HOOK.layer) go(() => NS_HOOK.layer(c, 'front'));
  if (it && it.guild) go(() => gsFighterMark(c, sid, cos, 'front', F));
  if (it && it.mr) go(() => mrMark(c, it.mr, 'front', F));
  if (lux >= 3) go(() => drawSkinLux(c, lux, it.tint, now, 7, 'front'));
}
function wpWeapon(c, wid, lose, t, poseId, cp) {      // 현상금 사냥꾼 and 흑기사 hold their own weapon: up in the cheering hand, or dropped at the feet when they lose
  if (wid !== 'bounty' && wid !== 'nightknight') return;
  c.save(); try {
    if (lose) drawHeldWeapon(c, wid, 1, 0, -4, -3, 0, cp);
    else if (poseId === 'pose_cheer' || !WIN_POSES[poseId]) drawHeldWeapon(c, wid, .3, -.95, 16, -58 + Math.sin(t * 5) * 5, 0, cp);
  } catch (e) { quietErr(e); } c.restore();
}
function brutePose(c, t, cos, win, id) {
  const col = c.fillStyle; c.save();
  if (win) { const bob = Math.abs(Math.sin(t * 5)) * 8; c.translate(0, -bob); c.scale(1 + Math.sin(t * 10) * .03, 1 - Math.sin(t * 10) * .03); }
  else { c.translate(3, 3); c.rotate(.18 + Math.sin(t * 1.6) * .03); }
  c.shadowBlur = 0; drawStick(c, id || 'brute', col, 0, 0, 0, t, cos); c.restore();
  if (!win) { const dr = (t * 1.2) % 1; c.save(); c.globalAlpha = .7 * (1 - dr); c.fillStyle = '#8fd3ff'; c.beginPath(); c.arc(14, -40 + dr * 16, 2.2, 0, 7); c.fill(); c.restore(); }
}
function wpRun(c, wid, cos, lose, t, draw, poseId, cp) {
  const nsw = NS_HOOK.with || ((cs, id, fn) => fn());
  nsw(cos, wid, () => {
    c.save(); draw(); const m = c.getTransform(); c.restore();      // the pose (its bob stays in m)
    c.save(); c.setTransform(m); c.shadowBlur = 0; if (lose) LOSE_TF(c);
    c.globalCompositeOperation = 'destination-over'; wpLayers(c, wid, cos, 'back', lose, t); c.globalCompositeOperation = 'source-over';
    wpLayers(c, wid, cos, 'front', lose, t); c.restore();
    c.save(); c.setTransform(m); c.shadowBlur = 0; wpWeapon(c, wid, lose, t, poseId, cp); c.restore();
  });
}
const OWN_BODY = new Set(['brute', 'blob', 'icy']);      // no stick body: the win / lose pose is the character's own art (2026-12-28: 블롭 and 아이시 showed a plain stick figure)
{ const dw = drawWinPose; drawWinPose = function (c, poseId, t, wid, tint, cp) {
    const cos = wpCos(wid); if (OWN_BODY.has(wid)) return brutePose(c, t, cos, true, wid);
    const a = arguments; wpRun(c, wid, cos, false, t, () => dw.apply(this, a), poseId, cp);
  }; }
{ const dl = drawLosePose; drawLosePose = function (c, t, wid, tint, cp) {
    const cos = wpCos(wid); if (OWN_BODY.has(wid)) return brutePose(c, t, cos, false, wid);
    const a = arguments; wpRun(c, wid, cos, true, t, () => dl.apply(this, a), null, cp);
  }; }
/* the head pieces of 현상금 사냥꾼 and 흑기사 were drawn where a standing head is, so on a leaning pose the hat floated: move them to the real head */
{ const dp = drawWeaponPersona; drawWeaponPersona = function (c, wid, hx, hy, r, shy, tint, cp) {
    if ((wid !== 'bounty' && wid !== 'nightknight') || (hx === 0 && hy === -52)) return dp.apply(this, arguments);
    c.save(); c.translate(hx, hy + 52); try { return dp.call(this, c, wid, 0, -52, r, shy - hy - 52, tint, cp); } finally { c.restore(); }
  }; }

/* 파티 이름 (user 2026-12-03 "왜 게스트가 붙어"): the party copied the name once, when it connected. If that was before the account's nickname arrived
   (ff-auth gives the user first, the nickname a moment later), a logged-in player stayed "게스트123456" in the party for good. Now the party always
   uses the current account name, and tells the others again when it changes. */
{ let n0 = PTI.name; Object.defineProperty(PTI, 'name', { configurable: true, get() { return typeof PROF === 'object' && !PROF.guest && PROF.name ? PROF.name : n0; }, set(v) { n0 = v; } }); }
{ const sa = syncAccount; syncAccount = function () {
    const before = PTI.name, r = sa.apply(this, arguments);
    try { if (PTX.ok && PTI.name !== before) { PTX.track(PTI.last || 'lobby'); if (PT && Array.isArray(PT.mem)) { const me = PT.mem.find(m => m.uid === PTI.me); if (me) me.n = PTI.name; if (PT.mem.length > 1 && typeof ptSendAll === 'function') ptSendAll({ t: 'name', n: PTI.name }); } if (typeof ptUi === 'function') ptUi(); } } catch (e) { quietErr(e); }
    return r;
  }; }
{ const pi = ptIn; ptIn = function (m) {
    const r = pi.apply(this, arguments);
    try { if (m && m.t === 'name' && PT && Array.isArray(PT.mem) && typeof m.n === 'string' && m.n) { const x = PT.mem.find(q => q.uid === m.from); if (x) { x.n = m.n.slice(0, 24); if (ptLead() && typeof ptSendAll === 'function') ptSendAll({ t: 'name2', u: m.from, n: x.n }, m.from); ptUi(); } }
      else if (m && m.t === 'name2' && PT && Array.isArray(PT.mem) && isUid(m.u) && typeof m.n === 'string') { const x = PT.mem.find(q => q.uid === m.u); if (x) { x.n = m.n.slice(0, 24); ptUi(); } } } catch (e) { quietErr(e); }
    return r;
  }; }

/* 파티 채팅 (user 2026-12-03 "파티원들끼리 채팅가능하게"): a small chat box under/over the party box in the lobby, only the party members see it.
   Sent straight to every member ({t:'chat'}) on the party's own inboxes. 80 characters, at most 1 message a second and 5 in 10 s, text is escaped.
   Collapses to a bar with an unread count. Names follow the account nickname (PTI.name). */
const PTC = { log: [], open: true, unread: 0, sent: [], pid: '' };
const PTC_MAX = 80;
function ptcAdd(uid, n, x) {
  PTC.log.push({ uid, n: String(n || '').slice(0, 24), x: String(x).slice(0, PTC_MAX), at: Date.now() });
  if (PTC.log.length > 30) PTC.log.splice(0, PTC.log.length - 30);
  if (!PTC.open && uid !== PTI.me) PTC.unread++;
  ptcDraw();
}
function ptcSend() {
  const inp = ptEl('ptcIn'); if (!inp || !PT || PT.mem.length < 2) return;
  const x = inp.value.replace(/\s+/g, ' ').trim().slice(0, PTC_MAX); if (!x) return;
  const now = Date.now(); PTC.sent = PTC.sent.filter(t => now - t < 10000);
  if (PTC.sent.length >= 5 || (PTC.sent.length && now - PTC.sent[PTC.sent.length - 1] < 1000)) { ptcWarn('너무 빨리 보내고 있어요. 잠깐 기다려 주세요.'); return; }
  PTC.sent.push(now); inp.value = ''; ptcCount();
  ptSendAll({ t: 'chat', pid: PT.id, x, n: PTI.name });
  ptcAdd(PTI.me, PTI.name, x);
}
function ptcWarn(t) { const w = ptEl('ptcWarn'); if (!w) return; w.textContent = t; w.hidden = false; clearTimeout(ptcWarn.t); ptcWarn.t = setTimeout(() => { w.hidden = true; }, 2200); }
function ptcCount() { const i = ptEl('ptcIn'), c = ptEl('ptcLen'); if (i && c) c.textContent = i.value.length + '/' + PTC_MAX; }
function ptcDraw() {
  const box = ptEl('ptChat'); if (!box) return;
  const log = ptEl('ptcLog'), dot = ptEl('ptcDot');
  box.classList.toggle('shut', !PTC.open);
  dot.hidden = PTC.open || !PTC.unread; dot.textContent = String(Math.min(99, PTC.unread));
  ptEl('ptcTog').setAttribute('aria-expanded', String(PTC.open));
  let h = '';
  for (const m of PTC.log.slice(-6)) h += '<div class="ptcL' + (m.uid === PTI.me ? ' me' : '') + '"><b style="color:' + ptCol(m.uid) + '">' + ptEsc(m.uid === PTI.me ? PTI.name : m.n || ptName(m.uid)) + '</b> ' + ptEsc(m.x) + '</div>';
  if (!h) h = '<div class="ptcL ptcE">파티원에게 인사해 보세요!</div>';
  if (log.dataset.h !== h) { log.dataset.h = h; log.innerHTML = h; log.scrollTop = log.scrollHeight; }
}
function ptcPlace() {      // sits right above the party box (phones: right below it)
  const c = ptEl('ptChat'), b = ptEl('ptBox'); if (!c || !b) return;
  const menu = state === 'menu' && ptEl('menuScreen').classList.contains('active');
  const on = !!PT && PT.mem.length > 1 && menu && !b.hidden;
  if (!on && c.contains(document.activeElement)) document.activeElement.blur();
  c.hidden = !on; if (!on) return;
  const r = b.getBoundingClientRect();
  c.style.left = r.left + 'px';
  c.style.width = Math.max(r.width, 260) + 'px';
  if (document.body.classList.contains('mob')) { c.style.top = (r.bottom + 6) + 'px'; c.style.bottom = 'auto'; }
  else { c.style.bottom = (innerHeight - r.top + 8) + 'px'; c.style.top = 'auto'; }
}
{ const pi = ptIn; ptIn = function (m) {
    const r = pi.apply(this, arguments);
    try {
      if (m && m.t === 'chat' && PT && m.pid === PT.id && isUid(m.from) && m.from !== PTI.me && PT.mem.some(q => q.uid === m.from) && typeof m.x === 'string') {
        const x = m.x.replace(/\s+/g, ' ').trim().slice(0, PTC_MAX); if (!x) return r;
        const now = Date.now(), k = '_c' + m.from; PTC[k] = (PTC[k] || []).filter(t => now - t < 10000);
        if (PTC[k].length >= 8) return r;      // someone flooding with a changed game: dropped
        PTC[k].push(now);
        const mem = PT.mem.find(q => q.uid === m.from);
        ptcAdd(m.from, (mem && mem.n) || (typeof m.n === 'string' ? m.n : '') || ptName(m.from), x);
      }
    } catch (e) { quietErr(e); }
    return r;
  }; }
{ const pu = ptUi; ptUi = function () {
    const r = pu.apply(this, arguments);
    try { const id = PT && PT.mem.length > 1 ? PT.id : ''; if (id !== PTC.pid) { PTC.pid = id; PTC.log = []; PTC.unread = 0; ptcDraw(); } ptcPlace(); } catch (e) { quietErr(e); }
    return r;
  }; }
(function ptcInit() {
  if (DED) return;
  const css = document.createElement('style');
  css.textContent = `#ptChat{position:fixed;z-index:7;box-sizing:border-box;background:rgba(12,14,20,.86);border:1px solid rgba(255,255,255,.12);border-radius:14px;color:#e8eaf0;font-family:'IBM Plex Sans KR',sans-serif;overflow:hidden}#ptChat[hidden]{display:none}
#ptcTog{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;color:#9fb0cc;font:700 13px 'IBM Plex Sans KR',sans-serif;padding:8px 12px;cursor:pointer;text-align:left}
#ptcTog svg{width:16px;height:16px;flex:none}#ptcTog .ptcAr{margin-left:auto;transition:transform .15s}#ptChat.shut .ptcAr{transform:rotate(180deg)}
#ptcDot{min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:99px;background:#ff5d5d;color:#fff;font:700 11px/18px sans-serif;text-align:center}#ptcDot[hidden]{display:none}
#ptChat.shut .ptcBody{display:none}
#ptcLog{max-height:118px;overflow-y:auto;padding:0 12px 6px;display:flex;flex-direction:column;gap:3px;scrollbar-width:thin}
.ptcL{font-size:13px;line-height:1.4;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text}.ptcL b{font-weight:700}.ptcE{color:#7f8aa3}
.ptcRow{display:flex;gap:6px;padding:6px 8px 8px;border-top:1px solid #26304a}
#ptcIn{flex:1;min-width:0;padding:8px 10px;border-radius:9px;border:1px solid #2b3550;background:#0c0f17;color:#fff;font:500 14px 'IBM Plex Sans KR',sans-serif}
#ptcIn:focus{border-color:#3fe0c5;outline:none}
#ptcGo{border:0;border-radius:9px;padding:0 14px;background:#3fe0c5;color:#0b2a25;font:700 13px 'IBM Plex Sans KR',sans-serif;cursor:pointer;white-space:nowrap}
.ptcFt{display:flex;justify-content:space-between;padding:0 10px 6px;font-size:11px;color:#7f8aa3}#ptcWarn{color:#ff9a9a}#ptcWarn[hidden]{visibility:hidden;display:block}
body.mob #ptChat{border-radius:12px}body.mob #ptcTog{padding:5px 10px;font-size:11px}body.mob #ptcLog{max-height:min(66px,calc(var(--vh) - 250px));padding:0 10px 4px}body.mob .ptcL{font-size:11.5px}
body.mob .ptcRow{padding:4px 6px 6px}body.mob #ptcIn{padding:5px 8px;font-size:13px}body.mob #ptcGo{padding:0 10px;font-size:12px}body.mob .ptcFt{display:none}`;
  document.head.append(css);
  const c = document.createElement('div'); c.id = 'ptChat'; c.hidden = true;
  c.innerHTML = '<button type="button" id="ptcTog" aria-expanded="true"><svg viewBox="0 0 24 24" fill="none" stroke="#3fe0c5" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg><span>파티 채팅</span><i id="ptcDot" hidden>0</i><span class="ptcAr" aria-hidden="true">▾</span></button>'
    + '<div class="ptcBody"><div id="ptcLog" aria-live="polite"></div><div class="ptcRow"><input id="ptcIn" type="text" maxlength="' + PTC_MAX + '" autocomplete="off" enterkeyhint="send" placeholder="메시지 입력" aria-label="파티 채팅 메시지"><button type="button" id="ptcGo">보내기</button></div>'
    + '<div class="ptcFt"><span id="ptcWarn" hidden></span><span id="ptcLen">0/' + PTC_MAX + '</span></div></div>';
  ptEl('lobby').append(c);
  ptEl('ptcTog').onclick = () => { PTC.open = !PTC.open; if (PTC.open) PTC.unread = 0; ptcDraw(); ptcPlace(); };
  ptEl('ptcGo').onclick = () => { ptcSend(); ptEl('ptcIn').focus(); };
  const inp = ptEl('ptcIn');
  inp.addEventListener('input', ptcCount);
  for (const ev of ['keydown', 'keyup', 'keypress']) inp.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'keydown') { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ptcSend(); } else if (e.key === 'Escape') inp.blur(); } });
  addEventListener('resize', ptcPlace);
  ptcDraw();
})();

/* 2026-12-13 (user 적용): map look upgrade from mockups/visual-2: brighter colour, floor tile pattern, wall outlines + ground shadow, bush leaves, darker foot shadow */
;(function(){ try{
const st=document.createElement('style');st.textContent='#game{filter:saturate(1.3) contrast(1.06) brightness(1.04)}';document.head.appendChild(st);
const A=MAP_ART, f0=A.floor, w0=A.walls, b0=A.bush; A.H=42;
A.floor=function(g,I){f0.call(this,g,I); for(let r=0;r<I.rows;r++)for(let c=0;c<I.cols;c++){const t=I.at(c,r); if(t==='#'||t==='w')continue; const x=c*T,y=r*T; g.fillStyle=(c+r)%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.035)'; g.fillRect(x,y,T,T); g.fillStyle='rgba(0,0,0,.06)'; g.fillRect(x,y+T-2,T,2); g.fillRect(x+T-2,y,2,T);} 
  for(let r=0;r<I.rows;r++)for(let c=0;c<I.cols;c++) if(I.at(c,r)==='#'){ g.fillStyle='rgba(10,10,30,.32)'; g.fillRect(c*T+10,r*T+T-4,T,18);} };
A.bush=function(g,I){ b0.call(this,g,I); let s=7; const R=()=>(s=s*16807%2147483647)/2147483647; for(let r=0;r<I.rows;r++)for(let c=0;c<I.cols;c++) if(I.at(c,r)==='g'){ const x=c*T,y=r*T; s=Math.floor(msH(c,r,977)*2147483645)+1;      /* each bush's leaves come from its own tile (2026-12-13), so one bush can be painted again alone (mapart.js maRepaint) and the others keep theirs */
  for(let k=0;k<5;k++){ g.fillStyle=k%2?'rgba(20,90,40,.5)':'rgba(150,240,140,.75)'; g.beginPath(); g.ellipse(x+8+R()*(T-16),y-10+R()*(T-10),7,3.4,-.6+R()*.4,0,7); g.fill(); } } };
const df=drawFighter; drawFighter=function(f){ if(f&&!f.dead){ ctx.fillStyle='rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(f.x,f.y+24,24,8,0,0,7); ctx.fill(); } return df.apply(this,arguments); };
}catch(e){quietErr(e)} })();
window.__arena = { get minions() { return minions; }, get RD() { return RD; }, get zones() { return zones; }, get strikes() { return strikes; }, modeLineup, modeDay, modeOpen, modeDayTick, get modeChoice() { return modeChoice; }, sqList, sqState, sqTake, sqOpen, swList, swState, PASS, GAME_VER, passXp, passAdd, passTake, renderPass, passLimited, modes: MODE_LIST, ACHS, achMatch, achScan, achSt, renderAch, questTab, setAchRates(r) { achRates = r; }, dqList, dqMatch, dqState, renderQuests, wqList, wqState, attSt, attTake, dealIds, cosPrice, TITLES, renderProfile, renderCos, rewardFx, matchMvp, endGame, goldUi, matchPay, masteryOf, levelOf, KARMA_ROAD, MASTERY, giveReward, COSMETICS, skinPrice, get COS() { return COS; }, get state() { return state; }, get score() { return score; }, get player() { return player; }, get fighters() { return fighters; }, step, MAPS, ROSTER, HEROES, useSkill, useUlt, render,
  setChar(id) { chosen = id; }, setMode(m) { modeChoice = m; }, awStart() { awStart(player); }, awOf: () => player && ({ T: player.awT, G: player.awG }), setMap(i) { mapChoice = i; }, tileAt: (x, y) => tile(Math.floor(x / T), Math.floor(y / T)), auto(v) { AUTO = v; }, nearest, angTo, get NET() { return NET; }, get VIEW() { return VIEW; }, get PV() { return { sk: PV.sk, ult: PV.ult, dash: PV.dash }; }, get bullets() { return bullets; }, BALL, offline() { netReset(); startMatch(null); } };
})();
</script>

</body></html>
</body></html>
</body></html></body></html>
</body></html>
</body></html>