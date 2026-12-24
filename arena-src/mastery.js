/* ---------- 마스터리 보상 (user 2026-12-02, mockup https://claude.ai/artifact/JwWNKVv2U31AnhDhWWdML6)
   캐릭터마다 따로: 티어(MASTERY 1..28)에 닿으면 그 보상을 눌러서 받는다. 이미 넘긴 티어도 받을 수 있다 (소급).
   마스터 II 스킨은 그 캐릭터 스킨 중 랜덤, 이미 있으면 그 스킨 값의 절반 골드. 잠긴 스킬 랜덤: 다 열려 있으면 크리스탈 150.
   전용 스킨 3개 (마스터 I · 그랜드마스터 I · 챔피언) 는 새 그림 (mrMark). 받은 티어: COS.mr[hero] = [티어 번호...], 칭호: COS.mt = ['mt:hero:0..2'] */
const MR_RW = [null, ['g', 200], ['cr', 30], ['g', 250], ['box', 0], ['cr', 45], ['g', 500], ['ebox', 0], ['cr', 60], ['g', 500], ['su', 0], ['cr', 60],
  ['g', 1000], ['su', 0], ['cr', 100], ['g', 1000], ['su', 0], ['cr', 100],
  ['ps', 0], ['rskin', 0], ['title', 0], ['ebox', 0], ['mix', 150, 1500],
  ['ps', 1], ['ebox', 0], ['title', 1], ['ebox', 0], ['mix', 300, 3000],
  ['champ', 2]];
const MR_TITLE = ['고수', '전설', '장인'], MR_SKN = ['마스터', '그랜드마스터', '챔피언'];
const mrHeroes = () => Object.keys(HEROES).filter(h => h !== 'plain' && HEROES[h].name);
const mrSkin = (h, k) => 'mr' + k + '_' + h;
for (const h of mrHeroes()) for (let k = 0; k < 3; k++) COSMETICS[mrSkin(h, k)] = { cat: 'skin', char: h, name: MR_SKN[k] + ' ' + HEROES[h].name, price: 0, mr: k + 1 };
const mtName = id => { if (id === 'mt:xmas') return '루돌프';      // 크리스마스 룰렛 칭호 (xmasev.js)
  const p = String(id).split(':'); return HEROES[p[1]] ? HEROES[p[1]].name + ' ' + MR_TITLE[+p[2]] : ''; };
const mrTaken = h => { if (!COS.mr || typeof COS.mr !== 'object') COS.mr = {}; return Array.isArray(COS.mr[h]) ? COS.mr[h] : (COS.mr[h] = []); };
const mrOpen = h => { const n = masteryOf(h).i; for (let i = 1; i <= n; i++) if (!mrTaken(h).includes(i)) return true; return false; };
const mrAnyOpen = () => mrHeroes().some(mrOpen);
function mrGive(h, r) {
  const one = (kind, n) => giveReward(kind, n);
  const skin = id => { if (!COSMETICS[id]) return one('g', 1000); if (skinOwned(id)) return one('g', 1000); COS.own.push(id); return { kind: 'skin', skin: id, hero: h }; };
  const title = k => { const id = 'mt:' + h + ':' + k; if (!Array.isArray(COS.mt)) COS.mt = []; if (!COS.mt.includes(id)) COS.mt.push(id); return { kind: 'title', name: mtName(id), hero: h }; };
  switch (r[0]) {
    case 'su': { const shut = (HEROES[h].skills || []).filter((s, i) => i >= 2 && !skOpen(h, s.n)); if (shut.length) { const s = pick(shut); COS.su.push(h + ':' + s.n); return { kind: 'su', hero: h, sk: s.n }; } return one('cr', 150); }
    case 'ps': return skin(mrSkin(h, r[1]));
    case 'rskin': { const pool = COS_IDS('skin').filter(id => COSMETICS[id].char === h && !COSMETICS[id].mr && !COSMETICS[id].guild && !COSMETICS[id].turkey && !PASS_SKINS.has(id) && skinPrice(id) > 0);
      if (!pool.length) return one('g', 1000); const id = pick(pool); if (skinOwned(id)) return one('g', Math.floor(skinPrice(id) / 2)); COS.own.push(id); return { kind: 'skin', skin: id, hero: h }; }
    case 'title': return title(r[1]);
    case 'mix': { const a = one('cr', r[1]); a.list = [a, one('g', r[2])]; return a; }
    case 'champ': { const a = skin(mrSkin(h, 2)); a.list = [a, title(2), one('g', 5000), one('cr', 900)]; return a; }
    default: return one(r[0], r[1]);
  }
}
function mrTake(h, i) {
  if (masteryOf(h).i < i || mrTaken(h).includes(i) || !MR_RW[i]) return null;
  mrTaken(h).push(i); const got = mrGive(h, MR_RW[i]);
  try { sfx(880, .18, 'triangle', .06); } catch (e) { quietErr(e); }
  saveCos(); goldUi(); return got;
}
/* ---------- the new skin art. Frame of drawStick (tail.js): head 0,-52 r9, shoulder -42, hip -22, feet 0; drawn for a figure facing right ---------- */
const MR_PAL = [{ a: '#d63a2f', b: '#f2c14e', c: '#7a1410' }, { a: '#5fd4ff', b: '#e8f6ff', c: '#2a6fd6' }, { a: '#ffcf3a', b: '#ffffff', c: '#7b5cff' }];
function mrMark(c, tier, layer, face, tm) {
  const k = tier - 1, P = MR_PAL[k], t = tm === undefined ? performance.now() / 1000 : tm; if (!P) return;
  c.save(); c.scale(face || 1, 1);
  if (layer === 'back') {
    if (k === 0) { c.fillStyle = P.c; c.beginPath(); c.moveTo(-8, -44); c.quadraticCurveTo(-22, -20, -20, -2); c.lineTo(-4, -6); c.lineTo(4, -44); c.fill();
      c.fillStyle = P.a; c.beginPath(); c.moveTo(-7, -44); c.quadraticCurveTo(-18, -22, -16, -6); c.lineTo(-6, -9); c.lineTo(3, -44); c.fill(); }
    if (k === 1) { for (const s of [-1, 1]) { c.fillStyle = P.c; for (let i = 0; i < 3; i++) { const y = -50 + i * 8 + Math.sin(t * 2 + i) * 1.2; c.beginPath(); c.moveTo(s * 6, y + 4); c.lineTo(s * (20 - i * 3), y - 6 + i * 2); c.lineTo(s * (14 - i * 2), y + 8); c.fill(); }
      c.fillStyle = P.a; c.beginPath(); c.moveTo(s * 6, -46); c.lineTo(s * 18, -58); c.lineTo(s * 12, -42); c.fill(); } }
    if (k === 2) { c.fillStyle = P.a; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * .4; c.beginPath(); c.moveTo(Math.cos(a) * 14, -52 + Math.sin(a) * 14); c.lineTo(Math.cos(a + .13) * 20, -52 + Math.sin(a + .13) * 20); c.lineTo(Math.cos(a + .26) * 14, -52 + Math.sin(a + .26) * 14); c.fill(); }
      c.beginPath(); c.arc(0, -52, 14, 0, 7); c.fill(); c.fillStyle = P.b; c.beginPath(); c.arc(0, -52, 12, 0, 7); c.fill();
      c.fillStyle = P.c; c.beginPath(); c.moveTo(-6, -44); c.quadraticCurveTo(-16, -18, -22, 0); c.lineTo(-2, -4); c.lineTo(5, -44); c.fill();
      c.fillStyle = '#fff'; for (const [x, y] of [[-12, -18], [-16, -7], [-8, -10], [-10, -28]]) { c.beginPath(); c.arc(x, y, .9, 0, 7); c.fill(); } }
  } else {
    c.fillStyle = P.a; c.beginPath(); c.ellipse(-1, -42, 6, 3.2, 0, 0, 7); c.fill(); c.fillStyle = P.b; c.fillRect(-4, -36, 6, 1.6);
    if (k === 0) { c.fillStyle = P.b; c.beginPath(); c.moveTo(-8, -58); c.lineTo(-5, -66); c.lineTo(-2, -60); c.lineTo(1, -68); c.lineTo(4, -60); c.lineTo(7, -66); c.lineTo(9, -58); c.fill(); c.fillStyle = P.a; c.beginPath(); c.arc(1, -61, 1.6, 0, 7); c.fill(); }
    if (k === 1) { c.fillStyle = P.a; c.beginPath(); c.moveTo(-6, -60); c.lineTo(0, -74 - Math.sin(t * 3)); c.lineTo(6, -60); c.fill(); c.fillStyle = P.b; c.beginPath(); c.moveTo(-2, -61); c.lineTo(0, -69); c.lineTo(2, -61); c.fill(); }
    if (k === 2) { c.fillStyle = P.a; c.beginPath(); c.ellipse(0, -64, 8, 2.2, 0, 0, 7); c.fill(); c.fillStyle = P.c; c.beginPath(); c.arc(0, -64, 1.5, 0, 7); c.fill(); }
  }
  c.restore();
}
/* in the shop picture (cosart.js drawItemPreview: head 40,50 r10) */
function mrPreview(c, id, layer, ms) { const it = COSMETICS[id]; if (!it || !it.mr) return; c.save(); c.translate(40, 50 + 52 * 10 / 9); c.scale(10 / 9, 10 / 9); mrMark(c, it.mr, layer, 1, (ms || 0) / 1000); c.restore(); }
/* ---------- the road: the season pass screen, showing one character's mastery ---------- */
let MR_HERO = null, MR_BACK = 'menuScreen';
function openMastery(h, back) { if (!HEROES[h]) return; MR_HERO = h; MR_BACK = back || 'menuScreen'; showScreen('passScreen'); renderMastery(); }
function mrStepBox(h, i, r, box) {
  const lab = t => { const s = document.createElement('b'); s.className = 'kAmt'; s.textContent = t; return s; };
  const skinCv = id => { const cv = document.createElement('canvas'); cv.width = cv.height = 96; cv.className = 'psCv'; try { drawItemPreview(cv, id, performance.now()); } catch (e) { quietErr(e); } return cv; };
  switch (r[0]) {
    case 'su': box.append(rewardIcon('su'), lab('스킬 해금')); break;
    case 'ps': box.append(skinCv(mrSkin(h, r[1]))); break;
    case 'champ': box.append(skinCv(mrSkin(h, 2)), lab('챔피언 세트')); break;
    case 'rskin': box.append(rewardIcon('skin'), lab('랜덤 스킨')); break;
    case 'title': { const t = document.createElement('span'); t.className = 'mrTitle'; t.textContent = mtName('mt:' + h + ':' + r[1]); box.append(t, lab('칭호')); break; }
    case 'mix': { const w = document.createElement('span'); w.className = 'mrMix'; w.append(rewardIcon('cr'), rewardIcon('g')); box.append(w, lab(r[1] + ' · ' + r[2].toLocaleString('en-US'))); break; }
    default: box.append(rewardIcon(r[0]), r[1] ? lab(r[1].toLocaleString('en-US')) : lab({ box: '랜덤상자', ebox: '에픽상자' }[r[0]] || ''));
  }
}
function renderMastery(got) {
  const h = MR_HERO, sc = document.getElementById('passScreen'), tr = document.getElementById('passTrack'); if (!h || !tr) return;
  sc.classList.add('mrOn'); tr.textContent = '';
  const fill = document.createElement('div'); fill.id = 'passFill'; tr.append(fill);
  const m = masteryOf(h), taken = mrTaken(h); let focus = null;
  for (let i = 1; i < MR_RW.length; i++) {
    const r = MR_RW[i], b = document.createElement('button'), box = document.createElement('span'), pin = document.createElement('span'), num = document.createElement('span');
    const done = taken.includes(i), reach = !done && m.i >= i, big = ['ps', 'champ', 'ebox'].includes(r[0]);
    b.type = 'button'; b.className = 'kStep ' + (done ? 'done' : reach ? 'reach' : 'lock') + ' k-' + (r[0] === 'ps' || r[0] === 'champ' || r[0] === 'rskin' ? 'skin' : r[0]) + (big ? ' big' : ''); box.className = 'kBox'; pin.className = 'kPin'; num.className = 'kNum mrNum';
    const lg = document.createElement('canvas'); try { drawMasteryLogo(lg, i); } catch (e) { quietErr(e); } num.append(lg);
    mrStepBox(h, i, r, box); b.setAttribute('aria-label', MASTERY[i].name);
    b.disabled = !reach; b.append(box, pin, num);
    if (reach) b.addEventListener('click', () => renderMastery(mrTake(h, i) || null));
    tr.append(b); if (!focus && !done) focus = b;
  }
  const st = [...tr.querySelectorAll('.kStep')]; let w = 0;
  st.forEach((el, k) => { const i = k + 1, cx = el.offsetLeft + el.offsetWidth / 2; if (m.i >= i) w = cx; else if (m.i === i - 1) { const px = k ? st[k - 1].offsetLeft + st[k - 1].offsetWidth / 2 : 0; w = px + (cx - px) * m.into / m.need; } });
  fill.style.width = Math.round(w) + 'px';
  document.getElementById('passVer').textContent = HEROES[h].name + ' 마스터리';
  const rn = m.top ? '★' : m.name.split(' ').pop(); document.getElementById('passLv').textContent = rn;
  ['--pc', '--pl'].forEach((k, j) => sc.style.setProperty(k, j ? '#fff3b0' : m.col)); sc.style.setProperty('--pb1', '#1e2234'); sc.style.setProperty('--pb2', '#0d0f16');
  kRing(document.getElementById('passHead'), m.top ? 1 : m.into / m.need, rn);
  { const hb = document.querySelector('#passHead .khBar i'); if (hb) hb.style.width = (m.top ? 100 : Math.round(m.into / m.need * 100)) + '%'; }
  document.getElementById('passNextN').textContent = m.name + (m.top ? '' : ' · ' + m.into + ' / ' + m.need);
  const road = document.getElementById('passRoad'); if (got === undefined && focus) road.scrollLeft = Math.max(0, focus.offsetLeft - road.clientWidth / 2 + 46);
  { let sh = document.getElementById('passShow'); const hd = document.getElementById('passHead'); if (hd && !sh) { sh = document.createElement('div'); sh.id = 'passShow'; sh.innerHTML = '<canvas width="160" height="160"></canvas><span><small></small><b></b></span>'; hd.append(sh); } if (sh) { const k = [0, 1, 2].find(k => !skinOwned(mrSkin(h, k))), kk = k === undefined ? 2 : k; sh.hidden = false;
    try { drawItemPreview(sh.querySelector('canvas'), mrSkin(h, kk), performance.now()); } catch (e) { quietErr(e); } sh.querySelector('small').textContent = [MASTERY[18].name, MASTERY[23].name, MASTERY[28].name][kk] + ' 전용'; sh.querySelector('b').textContent = COSMETICS[mrSkin(h, kk)].name; } }
  kDress(tr); if (got) rewardFx(got); mrDots();
}
function mrClose() { const sc = document.getElementById('passScreen'); if (sc) sc.classList.remove('mrOn'); MR_HERO = null; }
/* red dots: the lobby rank under the character name, and the profile cards */
function mrDots() { try { const s = document.querySelector('#lobbyCharName small'); if (s && s.dataset.h) s.classList.toggle('mrDot', mrOpen(s.dataset.h)); } catch (e) { quietErr(e); } }
(() => {
  const bk = document.getElementById('passBackBtn');
  if (bk) bk.addEventListener('click', e => { if (!MR_HERO) return; e.stopImmediatePropagation(); const to = MR_BACK; mrClose(); showScreen(to); if (to === 'profScreen') renderProfile(); }, true);
  const pb = document.getElementById('pass'); if (pb) pb.addEventListener('click', () => mrClose(), true);
  const ln = document.getElementById('lobbyCharName'); if (ln) ln.addEventListener('click', e => { const s = e.target.closest('small'); if (s && s.dataset.h) openMastery(s.dataset.h, 'menuScreen'); });
  const hb = document.getElementById('profHeroes'); if (hb) hb.addEventListener('click', e => { const d = e.target.closest('.pfH'); if (d && d.dataset.h) openMastery(d.dataset.h, 'profScreen'); });
  const css = document.createElement('style');
  css.textContent = '#passScreen.mrOn #passQs{display:none}'
    + '#passScreen.mrOn .kNum.mrNum canvas{width:46px;height:46px;display:block;margin-top:-6px}'
    + '.mrTitle{display:inline-block;padding:5px 10px;border-radius:999px;background:linear-gradient(180deg,#5a1a2a,#2a0c14);border:2px solid #ffd34d;color:#ffd34d;font-weight:900;font-size:13px;white-space:nowrap;max-width:110px;overflow:hidden;text-overflow:ellipsis}'
    + '.mrMix{display:flex;gap:2px;align-items:center}.mrMix i{transform:scale(.8)}'
    + '#lobbyCharName small[data-h]{cursor:pointer;pointer-events:auto;position:relative;text-decoration:underline dotted;text-underline-offset:3px}'
    + '#lobbyCharName small.mrDot::after{content:"";position:absolute;top:-5px;right:-11px;width:10px;height:10px;border-radius:50%;background:var(--red,#ff4d5d);border:2px solid #14161c}'
    + '.pfH[data-h]{cursor:pointer;position:relative}.pfH.mrDot::after{content:"";position:absolute;top:6px;right:6px;width:12px;height:12px;border-radius:50%;background:var(--red,#ff4d5d);border:2px solid #14161c}'
    + '.rwIc.rwTitle{width:auto!important;height:auto!important;white-space:nowrap;padding:12px 26px!important;border-radius:999px!important;background:linear-gradient(180deg,#5a1a2a,#2a0c14);border:3px solid #ffd34d;color:#ffd34d;font:900 30px "IBM Plex Sans KR",sans-serif}';
  document.head.append(css);
})();
