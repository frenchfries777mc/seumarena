/* ===== season "The key of Turkey" (user 2026-11-25): the lobby button, the season screen (#tkScreen), the season draw and the turkey skins.
   칠면조 다리 (COS.tl) come from 칠면조 잡기 (turkey.js: one per turkey the player caught). They buy draw tickets (COS.tt) and the two limited skins
   (art/cosart.js, turkey:1). The new season character 셰프 (chef.js) and its locked skills come out of the draw at low odds (TK_NEW, TEMP odds).
   Every number here is a placeholder the user may change. ===== */
const TK_TIX = [[1, 2], [5, 8]];      // user 2026-11-26: 1 ticket = 2 legs; 5-pack 8 keeps the old x0.8 discount (TEMP)      // [tickets, legs]
const TK_SKINS = [['skin_sword_night', 30], ['skin_bow_night', 30], ['skin_shuriken_night', 30], ['skin_pistol_night', 30], ['skin_rifle_night', 30]];      // Knight of Night (2026-12-03): the 5 limited night skins, 별 조각 each (TEMP). The turkey skins are off sale; owners keep them
const TK_DRAW = [[47, 'g', 100, 300, '#f2c14e', '골드'], [31, 'cr', 20, 50, '#3fe0c8', '크리스탈'], [18, 'rx', 80, 150, '#6fb8ff', '캐릭터 XP'], [4, 'sp', 2, 2, '#6ff5c4', '별 조각']];      // amounts halved 2026-11-26 (user: fewer rewards; TEMP, was 200-600 / 40-100 / 150-300 / 5)      // [weight, kind, least, most, colour, name]
const TK_NEW = { hero: .03, skill: .04 };      // TEMP odds per draw: 셰프 himself (not owned yet) / one of his locked skills (owned)
const tkOn = () => Date.now() < TK_SEASON_END;
const knOn = () => Date.now() < KN_SEASON_END;
const TK_CHEF = false;      // the turkey draw gave 셰프 and his skills; the night draw does not (셰프 is bought with crystals or gold now)
function tkDrawOne() {
  if (TK_CHEF && typeof chefOwned === 'function') {
    if (!chefOwned() && Math.random() < TK_NEW.hero) { chefGive(); return { kind: 'hero', hero: 'chef' }; }
    const shut = chefOwned() && HEROES.chef ? HEROES.chef.skills.filter(s => !skOpen('chef', s.n)) : [];
    if (shut.length && Math.random() < TK_NEW.skill) { const s = pick(shut); COS.su.push('chef:' + s.n); return { kind: 'su', hero: 'chef', sk: s.n }; }
  }
  let r = Math.random() * TK_DRAW.reduce((a, l) => a + l[0], 0), l = TK_DRAW[0]; for (const x of TK_DRAW) { if ((r -= x[0]) < 0) { l = x; break; } }
  return giveReward(l[1], l[2] === l[3] ? l[2] : Math.round((l[2] + Math.random() * (l[3] - l[2])) / 10) * 10);
}
function tkUi() {
  const leg = COS.sp | 0, tix = COS.tt | 0, $ = id => document.getElementById(id);
  const b = $('seasonBtn'); if (b) { b.hidden = !knOn(); const n = b.querySelector('.tkN'); if (n) n.textContent = leg.toLocaleString('en-US'); const d = $('seasonDot'); if (d) d.hidden = !(tix > 0 || TK_TIX.some(t => leg >= t[1]) || TK_SKINS.some(([id, p]) => !skinOwned(id) && leg >= p)); }
  if (!$('tkScreen') || !$('tkScreen').classList.contains('active')) return;
  $('tkLegN').textContent = leg.toLocaleString('en-US'); $('tkTixN').textContent = tix;
  { const ms = KN_SEASON_END - Date.now(), d = Math.max(0, Math.ceil(ms / 86400000)); $('tkLeft').textContent = '시즌 이벤트 · 남은 기간 ' + d + '일'; }
  $('tkDraw').disabled = tix < 1;
  [['tkBuy1', 0], ['tkBuy5', 1]].forEach(([id, i]) => { const e = $(id); e.querySelector('.p').textContent = TK_TIX[i][1]; e.disabled = leg < TK_TIX[i][1]; });
  const sk = $('tkSkins'); sk.textContent = '';
  for (const [id, p] of TK_SKINS) {
    const it = COSMETICS[id]; if (!it) continue; const own = skinOwned(id), card = document.createElement('div'); card.className = 'tkSk';
    const cv = document.createElement('canvas'); cv.width = cv.height = 160; try { const g = cv.getContext('2d'); g.translate(72, 148); g.scale(1.6, 1.6); drawStick(g, it.char, '#3fe0c5', .3, 0, 0, 0, { skin: id }); } catch (e) {}      // the whole turkey outfit (drawItemPreview's glow hid it)
    const nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = HEROES[it.char].name + ' · ' + it.name; const sm = document.createElement('small'); sm.textContent = '시즌 한정'; nm.append(sm);
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'tkBtn'; bt.id = 'tkSkin-' + id;
    if (own) { bt.textContent = '보유 중'; bt.disabled = true; } else { bt.innerHTML = '<i class="ic-star"></i><b></b>'; bt.querySelector('b').textContent = p; bt.disabled = leg < p; bt.addEventListener('click', () => tkBuySkin(id, p)); }
    card.append(cv, nm, bt); sk.append(card);
  }
}
function tkBuyTix(i) { const [n, p] = TK_TIX[i]; if ((COS.sp | 0) < p) return; COS.sp -= p; COS.tt = (COS.tt | 0) + n; try { sfx(880, .15, 'triangle', .06); } catch (e) {} saveCos(); goldUi(); tkUi(); tkSay('뽑기권 ' + n + '장을 샀어요'); }
function tkBuySkin(id, p) { if (skinOwned(id) || (COS.sp | 0) < p) return; COS.sp -= p; COS.own.push(id); saveCos(); goldUi(); tkUi(); rewardFx({ kind: 'skin', skin: id, hero: COSMETICS[id].char }); }
/* the season draw box opens like the usual reward box (shut, shakes, opens on a tap: user 2026-11-26). Its look: RW_ICON.tkbox, the box picture class (social.js rewardFx setIcon) */
RW_ICON.tkbox = 'ic-mxbox';      /* Christmas on Mars gift box (user 2026-12-12 "이벤트 뽑기 디자인"); was 'ic-tkbox' */       // design B (lightning box) picked by the user 2026-11-26 (head.html .ic-tkbox; mockup https://claude.ai/artifact/XP6hYoVMxdH753JxB2KSxT)
function tkDraw() { if ((COS.tt | 0) < 1) return; COS.tt--; const got = tkDrawOne(); got.box = 'tkbox'; got.tier = 0; saveCos(); goldUi(); tkUi(); rewardFx(got); tkOddsUi(); }
function tkOddsRows() {      // user 2026-11-26: every prize the draw can give right now, with its real odds (adds up to 100 %)
  const rows = []; let p = 0;
  if (TK_CHEF && typeof chefOwned === 'function') {
    if (!chefOwned()) { p = TK_NEW.hero; rows.push(['셰프 (새 캐릭터)', p, '#ff7a9c']); }
    else { const shut = HEROES.chef ? HEROES.chef.skills.filter(s => !skOpen('chef', s.n)) : []; if (shut.length) { p = TK_NEW.skill; rows.push(['셰프 스킬 해금 (' + shut.length + '개 중 1개)', p, '#c58bff']); } }
  }
  const tot = TK_DRAW.reduce((a, l) => a + l[0], 0);
  for (const l of TK_DRAW) rows.push([l[5] + ' ' + (l[2] === l[3] ? l[2] : l[2] + '~' + l[3]), (1 - p) * l[0] / tot, l[4]]);
  return rows;
}
function tkOddsUi() {
  const od = document.getElementById('tkOdds'); if (!od) return; od.textContent = '';
  for (const [name, f, col] of tkOddsRows()) { const nm = document.createElement('span'), bar = document.createElement('span'), fill = document.createElement('i'), pc = document.createElement('b'), v = f * 100; nm.textContent = name; bar.className = 'bar'; fill.style.width = Math.max(1, v) + '%'; fill.style.background = col; bar.append(fill); pc.textContent = (Math.round(v * 100) / 100) + '%'; od.append(nm, bar, pc); }
}
function tkSay(t) { const g = document.getElementById('tkGot'); if (g) g.textContent = t; }
function tkOpen() {
  showScreen('tkScreen'); tkSay('');
  const ball = document.getElementById('tkBall'); if (ball && !ball.firstChild) ball.append(knMoon(80));
  tkOddsUi();
  document.getElementById('tkNew').textContent = '새 시즌 캐릭터는 곧 공개돼요.';
  document.getElementById('tkHow').textContent = '별 조각은 공성전에서 포탄 조각을 1개 주울 때마다 1개 받아요 (한 판 최대 ' + KN_SPD.max + '개).';
  tkUi();
}
const KN_SP = [1, 3];      // (old: [lost, won]; kept for anything that still reads it)
/* 별 조각 by damage (user 2026-12-03 "피해량 비례해서"): hunters count damage to the giant, the giant counts damage to hunters.
   All numbers TEMP: hunter 1 per 5,000, giant 1 per 10,000 (the giant deals about twice as much), +1 for a win, at least 1, at most 15 a match.
   Bot matches 2026-12-03: hunters 4k-77k (middle ~25k = 5), giant 20k-125k (middle ~60k = 6). */
const KN_SPD = { hunt: 5000, giant: 10000, win: 1, min: 1, max: 15 };
const knDmg = f => !f ? 0 : Math.round(f.giant ? (f.dealt || 0) : (f.gd || 0));
const knSpOf = (f, win) => Math.max(KN_SPD.min, Math.min(KN_SPD.max, Math.floor(knDmg(f) / (f && f.giant ? KN_SPD.giant : KN_SPD.hunt)) + (win ? KN_SPD.win : 0)));
function knMoon(sz) {      // the season's crescent moon picture (lobby button, draw box)
  const cv = document.createElement('canvas'); cv.width = cv.height = sz * 2; cv.style.width = cv.style.height = sz + 'px'; const g = cv.getContext('2d'), r = sz * .62;
  g.fillStyle = '#fff4c8'; g.beginPath(); g.arc(sz, sz, r, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(sz + r * .55, sz - r * .35, r * .85, 0, 7); g.fill();
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#ffe39a'; for (const [x, y, s] of [[1.55, .45, .12], [1.7, 1.2, .08]]) { g.beginPath(); g.arc(sz * x, sz * y, sz * s * .5, 0, 7); g.fill(); }
  return cv;
}
(function tkInit() {
  const tr = document.getElementById('topRight'); if (!tr || document.getElementById('seasonBtn')) return;
  const b = document.createElement('button'); b.id = 'seasonBtn'; b.type = 'button'; b.setAttribute('aria-label', 'Christmas on Mars 시즌');
  b.append(knMoon(40)); const t = document.createElement('span'); t.className = 'sT'; t.innerHTML = '<small>Christmas on Mars</small><b><i class="ic-star"></i><span class="tkN">0</span></b>'; b.append(t);
  const d = document.createElement('i'); d.id = 'seasonDot'; d.hidden = true; b.append(d);
  const g = document.getElementById('guild'); if (g && g.parentNode === tr) g.after(b); else tr.prepend(b);      // the guild button stays at the right end (user 2026-11-25)
  b.addEventListener('click', () => tkOpen());      // (late lookup: marsev.js / tail.js wrap tkOpen after this runs)
  document.getElementById('tkBackBtn').addEventListener('click', () => showScreen('menuScreen'));
  document.getElementById('tkDraw').addEventListener('click', tkDraw);
  document.getElementById('tkBuy1').addEventListener('click', () => tkBuyTix(0));
  document.getElementById('tkBuy5').addEventListener('click', () => tkBuyTix(1));
  tkUi();
})();
