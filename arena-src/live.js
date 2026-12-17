/* 판 실시간 알림(ff-live.js): 「내 활동」을 켰거나 Taloric 에서 「게임 곁에 두기」를 켜 둔 사람의 Taloric 에게만 내 킬·죽음·체력과 판 상황, 판 결과를 알려요. 꺼져 있으면 아래 읽기 함수는 불리지도 않아요.
   덧붙이는 정보는 따로 try 로 감싸서 틀려도 킬·죽음·체력은 그대로 가요. 이 파일은 build.js 의 목록에 꼭 들어 있어야 해요(.github/workflows/live-guard.yml 이 지켜요). */
(function () { var n = 0; (function w() { if (window.FFLive) { try { FFLive.watch({ game: 'seumarena', read: function () {
  if ((state !== 'play' && state !== 'over') || !player) return null;
  var hp = player.mhp > 0 ? Math.max(0, Math.round(player.hp / player.mhp * 100)) : 0;
  var st = { 킬: player.kos | 0, 죽음: player.deaths | 0, 체력: hp + '%' };
  try {
    var nm = function (x) { return String(x == null ? '' : x).replace(/[^가-힣A-Za-z0-9 ]/g, '').slice(0, 24); };
    var md = modeNow(); if (md && md.name) st.모드 = nm(md.name);
    if (player.h && player.h.name) st.캐릭터 = nm(player.h.name);
    st.어시스트 = player.ast | 0; st.준피해 = Math.round(player.dealt || 0); st.받은피해 = Math.round(player.taken || 0);
    st.남은초 = Math.max(0, Math.ceil(timeLeft)); st.경과초 = Math.floor(time || 0);
    var oc = modeOutcome(); st.내점수 = oc.a | 0; st.상대점수 = oc.b | 0; st.순위 = oc.place | 0;
    st.최대체력 = Math.round(player.mhp || 0); if (player.shield > 0) st.방어막 = Math.round(player.shield);
    st.궁극기쿨 = Math.ceil(Math.max(0, player.ucd || 0) * 10) / 10; st.대시쿨 = Math.ceil(Math.max(0, player.dcd || 0) * 10) / 10;
    if (player.scd) { st.스킬1쿨 = Math.ceil(Math.max(0, player.scd[0] || 0) * 10) / 10; st.스킬2쿨 = Math.ceil(Math.max(0, player.scd[1] || 0) * 10) / 10; }
    if (player.dead) { st.상태 = '죽어 있음'; st.부활초 = Math.ceil(player.respawnT || 0); } else st.상태 = '살아 있음';
    var fs = fighters.filter(function (f) { return !f.minion; });
    st.아군생존 = fs.filter(function (f) { return f.team === player.team && !f.dead; }).length; st.적생존 = fs.filter(function (f) { return f.team !== player.team && !f.dead; }).length;
    var nd = 1e9; fs.forEach(function (f) { if (f.team !== player.team && !f.dead) nd = Math.min(nd, Math.hypot(f.x - player.x, f.y - player.y)); }); if (nd < 1e9) st.가까운적거리 = Math.round(nd);
    st.x = Math.round(player.x); st.y = Math.round(player.y);
  } catch (e) { /* 덧붙이는 정보가 틀려도 기본 정보는 간다 */ }
  var r = { state: st, ev: { kill: player.kos | 0, death: player.deaths | 0 }, over: null };
  if (state === 'over') { var o = modeOutcome(); r.over = o.win ? 'win' : o.draw ? 'end' : 'lose'; }
  return r; } }); } catch (e) { /* 알림 실패가 게임을 막지 않게 */ } } else if (++n < 80) setTimeout(w, 500); })(); })();
