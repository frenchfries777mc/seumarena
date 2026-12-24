/* SeumArena site: shared header/footer, character data, countdown, news.
   The game's name lives only in SITE.name below (two parts: white + red), so renaming the game is a one-line change. */
const SITE = {
  name: ['Seum', 'Arena'],
  game: 'https://frenchfries777.com/seumarena/',
  launch: Date.UTC(2026, 10, 23, 10, 0, 0),          // 2026-11-23 19:00 KST
  news: '../news/news.json'
};
const $ = (s, r) => (r || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const NAME_HTML = esc(SITE.name[0]) + '<b>' + esc(SITE.name[1]) + '</b>';

const HEROES = [
  ['sword', '기사', '천검', ['돌진 베기', '강타', '칼 회전', '기사 수여', '처형']],
  ['wizard', '마법사', '마법진', ['충격파', '마력 압축', '마력 연사', '파동 쏘기', '마력 보호']],
  ['magiccard', '마술사', '탈출 마법', ['카드 일렬 발사', '비둘기 변신', '모자 던지기', '꽃 마술', '카드 날리기']],
  ['bow', '로빈 후드', '불화살', ['갈고리 화살', '화살비', '폭발 화살', '덫 화살']],
  ['shade', '네온', '네온 점멸', ['대검 돌진', '분노', '찌르기']],
  ['tionis', '티오니스', '분신 연극', ['말솜씨', '무대 조명']],
  ['harald', '하랄드', '도끼 돌진', ['분노', '방패 강타', '방패 올리기', '내려찍기']],
  ['pistol', '제임스', '강화탄', ['속사', '정확한 발사', '양손 권총', '자동 조준', '마지막 한 발']],
  ['rifle', '군인', '미사일 폭격', ['지뢰 설치', '수류탄 투척', '돌격', '지원', '방탄 방어막']],
  ['smg', '특수요원', '방벽', ['연막탄', '섬광탄', '전술 구르기']],
  ['shuriken', '닌자', '회심의 일격', ['그림자 이동', '수리검 부채', '부채꼴 표창', '연속 던지기', '담장 넘기']],
  ['grenade', '폭발광', '집속탄', ['폭발 점프', '폭격', '끈끈이 폭탄', '강력한 폭탄']],
  ['shotgun', '보안관', '삼연발', ['충격파', '올가미 줄', '집속 발사', '분노의 질주', '무법자']],
  ['portalgun', '차원여행자', '포탈 연결', ['포탈 파괴', '차원 도약', '반사 구체', '차원 균열', '차원 이탈']],
  ['gardener', '정원사', '숲 폭발', ['덤불 심기', '가시 넝쿨', '해바라기 포탑']],["gloves","복서","연타 러시",["어퍼컷","가드","잽 연타","클린치","훅 돌진"]],["samurai","사무라이","쌍검 난무",["십자 베기","거합","검 던지기","흘려 베기"]],["bazooka","중화기병","유도탄",["3연발","연막 로켓","화염 로켓","전기 로켓"]],["chef","셰프","거대 뒤집개",["후라이팬","간 보기","서빙","데코레이션"]],["herbal","약초꾼","생명의 정원",["치유 안개","독 안개","응급 붕대","물약 소나기","해독 물약"]],["shieldman","방패병","철벽 반격",["방패 세우기","방패 돌진","도발 표식","진지 구축","아군 엄호"]],
  ["brute","부르트","전군 출격",["지원 사격","수호","성벽 보강","구르기","튼튼한 성벽"]],["bounty","현상금 사냥꾼","밧줄",["재장전","기억력","소 몰기","마지막 한 발"]],["blob","블롭","",[]],["icy","아이시","",[]],["santa","산타 할아버지","",[]],["nightknight","흑기사","처형",["밤의 갈망","달빛 내린 곳","어둠의 은신처","날카로움"]]
].map(([id, name, ult, skills]) => ({ id, name, ult, skills, img: 'img/' + id + '.png' }));
/* how to get the characters that are not open from the start (the game's lock box text, tail.js / attend14.js) */
const HERO_GET = { santa: '크리스마스 이벤트 선물로 무료로 받아요', chef: '크리스탈 1000개로 얻어요 (칠면조 이벤트가 끝난 뒤)', brute: '카르마 로드 1,000 카르마 보상', bounty: '골드 10,000으로 얻어요', nightknight: '크리스탈 1000개로 얻어요 (Knight of Night 시즌이 끝난 뒤)', icy: '골드 10,000으로 얻어요 (크리스마스 룰렛에서도 나와요)', blob: '골드 10,000으로 얻어요 (크리스마스 룰렛에서도 나와요)' };
/* heroes.js (made from the game by tools/gen-tips.js) has the current skills and guide; the list above is the fallback */
if (typeof HERO_DATA !== 'undefined') for (const h of HEROES) { const d = HERO_DATA.find(x => x.id === h.id); if (d) Object.assign(h, { ult: d.ult.name, skills: d.skills.map(s => s.name), data: d }); }

/* header + footer (one copy for every page) */
function siteChrome(page) {
  const nav = [['index.html', '소개', 'home'], ['index.html#chars', '캐릭터', 'chars'], ['tips.html', '팁', 'tips'], ['index.html#news', '소식', 'news'], ['community.html', '커뮤니티', 'community']];
  const h = document.createElement('header'); h.className = 'top';
  h.innerHTML = '<div class="wrap"><a class="hubBtn" href="https://frenchfries777.com/" aria-label="허브"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2" fill="#ff4d6d"/></svg><span>허브</span></a><a class="brand" href="index.html">' + NAME_HTML + '</a><nav aria-label="사이트 메뉴">' +
    nav.map(n => '<a href="' + n[0] + '"' + (n[2] === page ? ' class="on" aria-current="page"' : '') + '>' + n[1] + '</a>').join('') +
    '</nav><select class="langSel" id="langSel" aria-label="Language" data-noi18n hidden></select><span class="acct" id="acct"></span></div>';
  document.body.prepend(h);
  if (window.I18N) {      // languages: the same list as the game's 설정 (i18n.js keeps the choice in localStorage 'seum_lang', shared with the game)
    const sel = h.querySelector('#langSel'); sel.hidden = false;
    for (const c of ['auto', 'en', 'ko', 'fr', 'es', 'ja', 'zh']) { const o = document.createElement('option'); o.value = c; o.textContent = c === 'auto' ? 'Auto' : I18N.NAMES[c]; sel.append(o); }
    sel.value = I18N.choice; sel.addEventListener('change', () => I18N.set(sel.value));
  }
  const f = document.createElement('footer'); f.className = 'foot';
  f.innerHTML = '<div class="wrap"><div><b style="color:#eef1f6;font-size:18px">' + NAME_HTML.replace('<b>', '<b style="color:#ff5266">') + '</b><br>Frenchfries777이 만든 Stickseum의 캐릭터들이 나오는 게임이에요.</div>' +
    '<nav aria-label="바깥 링크"><a href="' + SITE.game + '" target="_blank" rel="noopener">게임</a><a href="https://frenchfries777.com/">Frenchfries777 허브</a><a href="https://frenchfries777.com/community/">허브 커뮤니티</a></nav>' +
    '<p class="cr">음악: "Just Nasty", "Pixelland" Kevin MacLeod (incompetech.com) · CC BY 4.0</p></div>';
  document.body.append(f);
  document.querySelectorAll('[data-name]').forEach(e => { e.innerHTML = NAME_HTML; });
  document.title = document.title.replace('SeumArena', SITE.name.join(''));
}

/* play buttons: the game always opens in a new tab (games card -> this site -> 플레이 -> game tab) */
function playLinks() {
  document.querySelectorAll('[data-play]').forEach(a => { a.href = SITE.game; a.target = '_blank'; a.rel = 'noopener'; });
  const sel = $('#verSel'), go = $('#verGo');
  if (sel) { sel.textContent = ''; VERSIONS.forEach((v, i) => { const o = document.createElement('option'); o.value = v.v; o.textContent = 'v' + v.v + ' · ' + v.date + (i ? '' : ' · 최신'); sel.append(o); }); }
  if (go) go.remove();
  const now = $('#verNow'); if (now) now.textContent = 'v' + VERSIONS[0].v;      // hero 'latest' follows the version list
  /* picked version: a card shaped like the latest-version card, under the picker (user 2026-12-08) */
  if (sel) { const bar = sel.closest('.vBar'), card = document.createElement('div'); card.className = 'vLatest vPk'; card.hidden = true; bar.after(card);
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const show = () => { const i = VERSIONS.findIndex(x => x.v === sel.value), v = VERSIONS[i]; if (!v || i === 0) { card.hidden = true; return; }
      card.innerHTML = '<span class="vBadge old">이전 버전</span><div class="vh"><b>v' + esc(v.v) + '</b><span>' + esc(v.date) + ' · 업데이트</span></div>' + (v.title ? '<h3>' + esc(v.title) + '</h3>' : '') +
        (v.notes && v.notes.length ? '<ul>' + v.notes.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>' : '') +
        '<a class="playBig small" target="_blank" rel="noopener" href="' + esc(v.url || SITE.game) + '"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>v' + esc(v.v) + ' 플레이</a>';
      card.hidden = false; };
    sel.onchange = show; show(); }
}
/* version list, newest first. The newest plays the live game; each older one has its own copy at /seumarena/versions/v<ver>/
   (made by tools/version-snapshot.js on every version bump: offline bot matches, its own save, no account, so it never touches the live game or the real save) */
const VERSIONS = [
  { v: '1.1.1', date: '2026-12-12', title: 'Christmas on Mars', url: '' },
  { v: '1.1', date: '2026-12-03', title: 'Knight of Night', notes: ['새 시즌 Knight of Night: 시즌 뽑기, 별 조각, 밤 스킨, 새 시즌 패스', '새 이벤트 모드 거인 사냥', '파티 채팅, 비공개 게임', '로비 메뉴 탭, 맵 만들기', '새 캐릭터 부르트, 현상금 사냥꾼, 흑기사'], url: 'https://frenchfries777.com/seumarena/versions/v1.1/' },
  { v: '1.0.2', date: '2026-12-02', notes: ['캐릭터 마스터리 보상: 티어마다 보상, 전용 스킨, 칭호', '업적을 허브 계정에도 기록'], url: 'https://frenchfries777.com/seumarena/versions/v1.0.2/' },
  { v: '1.0.1', date: '2026-11-28', notes: ['길드 코인, 길드 상점, 길드 스킨, 길드 XP', '새 모드 선택 화면', '셰프 수정', '여러 버그 수정'], url: 'https://frenchfries777.com/seumarena/versions/v1.0.1/' },
  { v: '1.0.0', date: '2026-11-23', title: 'The Key of Turkey', notes: ['정식 출시', '칠면조 시즌: 칠면조 잡기, 칠면조 사냥 맵, 시즌 뽑기, 칠면조 스킨', '새 캐릭터 셰프', '캐릭터 20명 각성', '연습장, 튜토리얼, 6개 언어', '파티'], url: 'https://frenchfries777.com/seumarena/versions/v1.0.0/' }
];

/* login state in the header (FFAuth from frenchfries777.com; missing = guest, the site still works) */
function siteAuth(onChange) {
  const box = $('#acct'); if (!box) return;
  const paint = () => {
    const A = window.FFAuth, u = A && A.user && A.user();
    box.innerHTML = '';
    if (!A) return;
    if (u) { const n = document.createElement('span'); n.textContent = (A.nickname && A.nickname()) || '로그인됨'; box.append(n); }
    else { const b = document.createElement('button'); b.type = 'button'; b.textContent = '로그인'; b.onclick = () => A.openLogin && A.openLogin(); box.append(b); }
    if (onChange) onChange(u);
  };
  const A = window.FFAuth;
  if (!A) { if (onChange) onChange(null); return; }
  try { Promise.resolve(typeof A.ready === 'function' ? A.ready() : A.ready).then(paint, paint); } catch (e) { paint(); }
  try { A.onNick && A.onNick(paint); } catch (e) {}
  try { const c = A.client && A.client(); c && c.auth && c.auth.onAuthStateChange(() => setTimeout(paint, 0)); } catch (e) {}
}

function countdown(el) {
  if (!el) return;
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    const s = Math.max(0, Math.floor((SITE.launch - Date.now()) / 1000));
    if (!s) { el.closest('.cd').querySelector('p').textContent = '지금 플레이할 수 있어요'; }
    const v = [Math.floor(s / 86400), pad(Math.floor(s % 86400 / 3600)), pad(Math.floor(s % 3600 / 60)), pad(s % 60)];
    el.querySelectorAll('b').forEach((b, i) => { b.textContent = v[i]; });
  };
  tick(); setInterval(tick, 1000);
}

/* character dex: a big card + a grid of 16 buttons. linkTips adds a "공략 보기" link. */
function heroDex(root, opts) {
  opts = opts || {};
  const big = root.querySelector('.big'), grid = root.querySelector('.grid16');
  grid.innerHTML = HEROES.map(h => '<button type="button" class="hb" data-id="' + h.id + '" aria-pressed="false"><img src="' + h.img + '" alt="" loading="lazy" width="474" height="360"><span>' + esc(h.name) + '</span></button>').join('');
  const pick = id => {
    const h = HEROES.find(x => x.id === id) || HEROES[0];
    grid.querySelectorAll('.hb').forEach(b => { const on = b.dataset.id === h.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    big.innerHTML = '<img src="' + h.img + '" alt="' + esc(h.name) + '" width="474" height="360"><h3>' + esc(h.name) + '</h3><p class="ult">궁극기 · ' + esc(h.ult) + '</p>' +
      '<div class="tags">' + h.skills.map(s => '<span>' + esc(s) + '</span>').join('') + '</div>' + (typeof AW_DATA === 'object' && AW_DATA[h.id] && AW_DATA[h.id].cond ? '<p class="awl"><b>각성</b> · ' + esc(AW_DATA[h.id].cond) + '</p>' : '') + (HERO_GET[h.id] ? '<p class="awl"><b>얻는 법</b> · ' + esc(HERO_GET[h.id]) + '</p>' : '') + (opts.extra ? opts.extra(h) : '');
    if (opts.onPick) opts.onPick(h);
  };
  grid.addEventListener('click', e => { const b = e.target.closest('.hb'); if (b) pick(b.dataset.id); });
  pick(opts.first || 'sword');
}

/* news: the same news/news.json the game lobby reads */
const NEWS_KIND = { '공지': '#9fc6ff', '업데이트': '#3fe0c5', '이벤트': '#ffd34d', '점검': '#ff8a8a' };
async function loadNews() {
  try {
    const r = await fetch(SITE.news, { cache: 'no-cache' }); const d = await r.json();
    const list = (Array.isArray(d) ? d : d.news || []), now = Date.now();
    return list.filter(n => (!n.start || Date.parse(n.start) <= now) && (!n.end || Date.parse(n.end) > now))
      .sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || String(b.date).localeCompare(String(a.date)));
  } catch (e) { return null; }
}
function newsHtml(n, full) {
  return '<article class="card news"><div class="k"><span style="background:' + (NEWS_KIND[n.kind] || '#c3c9d5') + '">' + esc(n.kind || '공지') + '</span><time>' + esc(String(n.date || '').replace(/-/g, '.')) + '</time></div>' +
    '<h3 data-noi18n>' + esc(n.title) + '</h3>' + (full && n.body ? '<p data-noi18n>' + esc(n.body) + '</p>' : '') +
    (full && n.link && /^https:\/\//.test(n.link.url || '') ? '<a href="' + esc(n.link.url) + '" target="_blank" rel="noopener"' + (n.link.label ? ' data-noi18n' : '') + '>' + esc(n.link.label || '자세히') + '</a>' : '') + '</article>';
}

/* reward code: 6 letters/digits -> public.seumarena_redeem (one use per account); the game picks the reward up from seumarena_code_uses */
const CODE_RW = { g: '코인', px: '플레이어 XP', box: '랜덤 상자', ebox: '에픽 상자', rx: '랜덤 캐릭터 XP', cx: '캐릭터 XP', skin: '스킨' };
const CODE_MSG = { bad: '없는 코드예요', used: '이미 받은 코드예요', once: '이미 코드를 사용했어요 (계정당 1번)', full: '사용 횟수가 다 찼어요' };
function codeDialog() {
  let d = $('#codeDlg');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'codeDlg'; d.className = 'codeDlg';
    d.innerHTML = '<form method="dialog"><h3>코드 입력</h3><input id="codeIn" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" aria-label="6자리 코드" placeholder="XXXXXX">' +
      '<p id="codeOut" role="status"></p><div class="codeRow"><button type="button" class="slant" id="codeGo">받기</button><button value="x" class="pill">닫기</button></div></form>';
    document.body.append(d);
    const inp = d.querySelector('#codeIn'), out = d.querySelector('#codeOut'), go = d.querySelector('#codeGo');
    inp.oninput = () => { inp.value = inp.value.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 6); out.textContent = ''; };
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } };
    go.onclick = async () => {
      const A = window.FFAuth; let sb = null, u = null; try { sb = A && A.client && A.client(); u = A && A.user && A.user(); } catch (e) {}
      if (!sb || !u) { out.innerHTML = '로그인하면 받을 수 있어요 <button type="button" class="pill" id="codeLogin">로그인</button>'; out.querySelector('#codeLogin').onclick = () => { try { A.openLogin(); } catch (e) { location.href = 'https://frenchfries777.com/log-in/'; } }; return; }
      if (inp.value.length !== 6) { out.textContent = '6자리를 입력해 주세요'; return; }
      go.disabled = true; out.textContent = '확인 중…';
      try {
        const { data, error } = await sb.rpc('seumarena_redeem', { p_code: inp.value });
        if (error) throw error;
        if (data && data.r === 'ok') { out.textContent = '받았어요! 게임에 들어가면 들어와요 · ' + (data.rewards || []).map(r => CODE_RW[r[0]] + (r[0] === 'skin' || r[0].endsWith('box') ? ' ' + (r[0] === 'skin' ? 1 : r[1]) + '개' : ' +' + r[1])).join(', '); inp.value = ''; }
        else if (data && data.r === 'login') out.textContent = '로그인하면 받을 수 있어요';
        else out.textContent = CODE_MSG[data && data.r] || '잠시 후 다시 해 주세요';
      } catch (e) { out.textContent = '잠시 후 다시 해 주세요'; }
      go.disabled = false;
    };
  }
  d.querySelector('#codeOut').textContent = '';
  try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
  d.querySelector('#codeIn').focus();
}
