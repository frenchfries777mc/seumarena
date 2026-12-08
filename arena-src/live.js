/* 판 실시간 알림(ff-live.js): 「내 활동」을 켠 사람의 Taloric 에게만 내 킬·죽음·체력과 판 결과를 알려요. 꺼져 있으면 아래 읽기 함수는 불리지도 않아요. */
(function () { var n = 0; (function w() { if (window.FFLive) { try { FFLive.watch({ game: 'seumarena', read: function () {
  if ((state !== 'play' && state !== 'over') || !player) return null;
  var hp = player.mhp > 0 ? Math.max(0, Math.round(player.hp / player.mhp * 100)) : 0;
  var r = { state: { 킬: player.kos | 0, 죽음: player.deaths | 0, 체력: hp + '%' }, ev: { kill: player.kos | 0, death: player.deaths | 0 }, over: null };
  if (state === 'over') { var o = modeOutcome(); r.over = o.win ? 'win' : o.draw ? 'end' : 'lose'; }
  return r; } }); } catch (e) { /* 알림 실패가 게임을 막지 않게 */ } } else if (++n < 80) setTimeout(w, 500); })(); })();
