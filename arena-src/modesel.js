/* 모드 선택창 D안 (user 2026-11-28): the picked mode's picture fills the screen, its name and rules bottom left, a small round list of the OPEN modes on the right edge.
   Modes that are not open now are not shown at all (user 2026-11-26). */
const MSD_DESC = { team: '상대 팀을 먼저 10번 쓰러뜨리면 승리', solo: '8명이 각자 싸워 마지막까지 살아남기', duo: '2명씩 4팀, 마지막까지 남은 팀이 승리', flag: '상대 깃발을 우리 진영으로 가져와 3점 먼저', duel: '캐릭터 3명을 하나씩 꺼내 싸우는 1대1, 3선승', ball: '공을 상대 골대에 먼저 3골 넣기', star: '쓰러뜨려 별을 빼앗고 별 1위로 끝내기', ko3: '4명씩 3팀, 부활 없이 마지막까지 남기', hot4: '3명씩 4팀, 존을 지켜 먼저 100% 채우기', rank: '듀얼 배틀 규칙의 온라인 1대1 랭크 경기', turkey: '가운데 나타나는 칠면조를 더 많이 잡은 팀이 승리', gw: '팀 아웃 규칙의 길드 대항전' };
let msdList = [];
function showModesD() {
  const scr = $('modeScreen'), g = $('modeGrid'), ph = modeTouchLayout();
  scr.classList.add('dsel'); scr.classList.toggle('ph', ph); scr.classList.toggle('pc', !ph);
  msdList = MODE_LIST.filter(m => m.id !== 'gw' && modeOk(m)).sort((a, b) => (MODE_TOP[b.id] | 0) - (MODE_TOP[a.id] | 0));
  if (!msdList.some(m => m.id === modeView)) modeView = (msdList.find(m => m.id === modeSel) || msdList[0] || {}).id;
  const pb = $('modePickBtn'), ft = document.querySelector('#modeScreen .msFoot'); if (pb && ft) ft.append(pb);      // (the button lives in the text block; keep it out of the wipe)
  g.textContent = '';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const hero = el('canvas', 'msdHero'), shade = el('div', 'msdShade'), txt = el('div', 'msdTxt'), rail = el('div', 'msdRail');
  for (const m of msdList) {
    const b = el('button', 'msdIt'), lk = MODE_LOOK[m.id] || ['', '#fff'], th = el('canvas');
    b.type = 'button'; b.dataset.mode = m.id; b.style.setProperty('--c', lk[1]); b.setAttribute('aria-label', m.name);
    b.append(el('span', '', m.name), th);
    b.addEventListener('click', () => { modeView = m.id; msdFill(); });
    b.addEventListener('dblclick', () => { modeView = m.id; modePick(); });
    rail.append(b);
  }
  g.append(hero, shade, txt, rail);
  msdFill();
  requestAnimationFrame(() => { for (const b of rail.children) { const m = msdList.find(x => x.id === b.dataset.mode); try { modeScene(b.querySelector('canvas'), m, modeMapOf(m), .5); } catch (e) { quietErr(e); } } });
}
function msdFill() {
  const g = $('modeGrid'), m = msdList.find(x => x.id === modeView); if (!m) return;
  const lk = MODE_LOOK[m.id] || ['', '#fff'], txt = g.querySelector('.msdTxt'), el = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };
  const pb = $('modePickBtn'); txt.textContent = '';
  txt.append(el('span', 'msdChip ' + (m.id === 'turkey' || m.id === 'giant' || m.id === 'siege' ? 'ev' : m.id === 'rank' ? 'rk' : 'op'), m.id === 'turkey' || m.id === 'giant' || m.id === 'siege' ? '이벤트' : m.id === 'rank' ? '온라인' : '지금 열림'));
  const nm = el('div', 'msdName', m.name); nm.style.color = lk[1]; txt.append(nm, el('div', 'msdDesc', MSD_DESC[m.id] || ''));
  const rl = el('div', 'msdRules'); if (m.size) rl.append(el('span', 'msdChip', m.size)); if (!/명$/.test(m.size || '')) rl.append(el('span', 'msdChip', '👥 ' + m.teams * m.per + '명'));
  for (const [, t] of modeRules(m)) rl.append(el('span', 'msdChip', t));
  txt.append(rl, pb);
  for (const b of g.querySelectorAll('.msdIt')) b.classList.toggle('sel', b.dataset.mode === modeView);
  modeMark();
  requestAnimationFrame(() => { try { modeScene(g.querySelector('.msdHero'), m, modeMapOf(m), modeTouchLayout() ? .62 : .66); } catch (e) { quietErr(e); } });
}
function modeMarkD() {
  const cur = modeView === modeSel;
  $('modePickBtn').textContent = cur ? '선택됨' : '이 모드로 하기'; $('modePickBtn').disabled = cur;
}
