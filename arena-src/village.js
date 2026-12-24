/* ===== 크리스마스 마을 (user 2026-12-24 "적용", approved mockup https://claude.ai/artifact/DD6a5QLDrVjDDtg7i35fsa, source mockups/xmas-village/scenes.js).
   An open village everyone walks in together (no matches, no modes). Rooms of at most 30 (user picked): Supabase Realtime channel 'sa-vl-<n>',
   presence = who is in; broadcast = moves and actions. Test: window.__ptFake -> BroadcastChannel.
   Shared building progress lives in Supabase (supabase/seumarena-village.sql: seumarena_village + seumarena_village_add); socks = COS.xs (xmasev.js).
   Things to do together (mockup 3-5): 눈싸움, 눈사람 굴리기, 썰매 언덕, 스케이트 연못, 트리 장식, 선물 배달 줄, 단체 사진; plus gifts on the ground.
   Snowmen and tree ornaments live as long as the room has people (a newcomer asks for them). All numbers TEMP. ===== */
const VL = { W: 2400, H: 1500, max: 30, spd: 230, give: [1, 10, 50], relay: 3, alone: 1, ground: 1, groundDay: 30, rate: 8 };      // TEMP
const VL_B = [      // shared buildings: id, name, x (left), y (ground), w, h, roof, wall, extra, door for deliveries
  ['gift', '선물 공방', 560, 560, 200, 130, '#9c2f34', '#e9d8bf', 'gift'], ['cookie', '쿠키집', 900, 420, 180, 120, '#2f6b4a', '#d9c7ac', 'cookie'],
  ['bell', '종탑', 1400, 420, 180, 125, '#2f4a8a', '#e9d8bf', 'bell'], ['sled', '썰매 정류장', 1650, 640, 170, 110, '#6b3b8a', '#e9d8bf', 'sled'],
  ['lodge', '산장', 1560, 1080, 200, 120, '#8a4a22', '#d9c7ac', '']];
const VL_HOUSE = [[220, 760, 170, 110, '#9c2f34', '#d9c7ac'], [280, 1180, 180, 110, '#2f4a8a', '#e9d8bf'], [980, 1340, 170, 105, '#2f6b4a', '#e9d8bf']];      // delivery homes
const VL_TREE = { x: 1200, y: 760 }, VL_PHOTO = { x: 1200, y: 930 }, VL_FIELD = { x: 300, y: 880, w: 560, h: 220 }, VL_POND = { x: 1950, y: 1230, rx: 300, ry: 150 };
const VL_HILL = { top: { x: 2230, y: 170 }, path: [[2230, 170], [2120, 330], [2040, 470], [1990, 600]] };
let VLS = null;      // the open village (null when closed)
const vlName = () => (typeof PTI === 'object' && PTI.name) || (typeof PROF === 'object' && PROF.name) || '게스트';
const vlId = () => (typeof PTI === 'object' && PTI.me) || (vlId.g || (vlId.g = 'g' + Math.random().toString(36).slice(2, 10)));
const vlNight = () => { const h = new Date().getHours(); return h >= 17 || h < 6; };
const vlDone = id => { const b = VLS && VLS.bld[id]; return !!b && b.n >= b.goal; };
/* ---------- network ---------- */
function vlNet(room, onMsg, onCount) {
  if (window.__ptFake) {
    const bc = new BroadcastChannel('vl-' + room), seen = {}; let alive = true;
    bc.onmessage = ({ data: d }) => { if (!d) return; if (d.t === 'hb') { seen[d.id] = Date.now(); return; } onMsg(d); };
    const iv = setInterval(() => { bc.postMessage({ t: 'hb', id: vlId() }); const now = Date.now(); let n = 1; for (const k in seen) if (now - seen[k] < 4000) n++; onCount(n); }, 1000);
    return { send: m => alive && bc.postMessage(m), close: () => { alive = false; clearInterval(iv); bc.close(); } };
  }
  const A = window.FFAuth, sb = A && A.client && A.client(); if (!sb || typeof sb.channel !== 'function') return null;
  const c = sb.channel('sa-vl-' + room, { config: { broadcast: { self: false, ack: false }, presence: { key: vlId() } } }); let ready = false; const q = [];
  c.on('broadcast', { event: 'm' }, ({ payload }) => onMsg(payload));
  c.on('presence', { event: 'sync' }, () => { try { onCount(Object.keys(c.presenceState()).length); } catch (e) { quietErr(e); } });
  c.subscribe(s => { if (s === 'SUBSCRIBED') { ready = true; try { c.track({ n: vlName() }); } catch (e) { quietErr(e); } for (const p of q.splice(0)) c.send({ type: 'broadcast', event: 'm', payload: p }); } });
  return { send: m => { if (ready) c.send({ type: 'broadcast', event: 'm', payload: m }); else if (q.length < 20) q.push(m); }, close: () => { try { sb.removeChannel(c); } catch (e) { quietErr(e); } } };
}
function vlJoin(room) {
  if (VLS.net) VLS.net.close();
  VLS.room = room; VLS.peers = {}; VLS.counted = false;
  VLS.net = vlNet(room, vlIn, n => { VLS.count = n; if (!VLS.counted) { VLS.counted = true; if (n > VL.max && room < 50) setTimeout(() => VLS && VLS.room === room && vlJoin(room + 1), 50); } });
  if (VLS.net) setTimeout(() => vlSend({ t: 'hi' }), 400);
}
const vlSend = m => { if (VLS && VLS.net) VLS.net.send(Object.assign({ id: vlId() }, m)); };
function vlMe() { const m = VLS.me; return { t: 'p', x: Math.round(m.x), y: Math.round(m.y), h: m.h, col: m.col, sk: m.sk || '', n: vlName(), f: m.f, c: m.carry ? m.carry.k : '', s: m.sled ? 1 : 0 }; }
function vlIn(d) {
  if (!VLS || !d || !d.id || d.id === vlId()) return;
  const p = VLS.peers[d.id] || (VLS.peers[d.id] = { x: d.x || 1200, y: d.y || 900, tx: 0, ty: 0, at: 0, emo: null, snow: 0 });
  p.at = performance.now();
  switch (d.t) {
    case 'p': Object.assign(p, { tx: d.x, ty: d.y, h: HEROES[d.h] ? d.h : 'sword', col: String(d.col || '#ff5d5d').slice(0, 30), sk: d.sk && COSMETICS[d.sk] ? d.sk : null, n: String(d.n || '').slice(0, 24), f: d.f, c: d.c, s: d.s }); if (!p.seen) { p.seen = 1; p.x = d.x; p.y = d.y; } break;
    case 'hi': vlSend(vlMe()); if (VLS.since < d.since || d.since == null) vlSend({ t: 'st', sm: VLS.snowmen.slice(-12), orn: VLS.orn.slice(-80), ball: VLS.ball }); break;
    case 'st': if (!VLS.gotSt) { VLS.gotSt = true; if (Array.isArray(d.sm)) VLS.snowmen = d.sm.slice(-12); if (Array.isArray(d.orn)) VLS.orn = d.orn.slice(-80); if (d.ball) VLS.ball = d.ball; } break;
    case 'emo': p.emo = { k: d.k, t: performance.now() }; break;
    case 'ball': { const s = VLS.snowballs; if (s.length < 60) s.push({ x: d.x, y: d.y, vx: d.vx, vy: d.vy, t: 0, by: d.id }); break; }
    case 'hit': if (d.to === vlId()) { VLS.me.snow = performance.now(); } else if (VLS.peers[d.to]) VLS.peers[d.to].snow = performance.now(); break;
    case 'push': if (VLS.ball) { VLS.ball.r = Math.min(70, VLS.ball.r + d.g); VLS.ball.x = d.x; VLS.ball.y = d.y; VLS.ball.who = [...new Set((VLS.ball.who || []).concat([String(d.n || '').slice(0, 24)]))].slice(0, 6); } break;
    case 'sm': VLS.snowmen.push(d.sm); VLS.snowmen = VLS.snowmen.slice(-12); VLS.ball = { x: VL_FIELD.x + 280, y: VL_FIELD.y + 110, r: 14, who: [] }; break;
    case 'orn': VLS.orn.push(d.o); VLS.orn = VLS.orn.slice(-80); break;
    case 'give': if (d.to === vlId() && !VLS.me.carry) { VLS.me.carry = { k: 'gift', by: (Array.isArray(d.by) ? d.by : []).slice(0, 10) }; vlNote('선물을 받았어요! 집 앞으로 가져가요'); } break;
    case 'dlv': if (Array.isArray(d.by) && d.by.includes(vlId())) vlSocks(VL.relay, '배달 완료! 양말 +' + VL.relay); break;
    case 'photo': if (Math.hypot(VLS.me.x - VL_PHOTO.x, VLS.me.y - VL_PHOTO.y) < 320) vlPhoto(false); break;
    case 'bld': if (VLS.bld[d.b]) { if (d.v > VLS.bld[d.b].n) VLS.bld[d.b].n = d.v; if (d.g > 0 && d.g <= 500) vlGiv(d.b, String(d.n || '?').slice(0, 24), d.g | 0); } break;
    case 'bye': delete VLS.peers[d.id]; break;
  }
}
/* ---------- shared buildings (Supabase) ---------- */
const VL_API = 'https://kebsbuvuutilitwlvxzv.supabase.co/rest/v1/';
const vlKey = () => (typeof ACH_KEY === 'string' ? ACH_KEY : '');
async function vlLoad() {
  try {
    const r = await fetch(VL_API + 'seumarena_village?select=bld,n,goal', { headers: { apikey: vlKey() } }); if (!r.ok) return;
    const a = await r.json(); for (const x of a) if (VLS && VLS.bld[x.bld]) Object.assign(VLS.bld[x.bld], { n: x.n | 0, goal: x.goal | 0 || VLS.bld[x.bld].goal });
  } catch (e) { quietErr(e); }
}
async function vlTop(b) {      // top givers seen in this room (the server keeps only the totals)
  const m = VLS.giv[b] || {}; return Object.entries(m).map(([name, n]) => ({ name, n })).sort((x, y) => y.n - x.n).slice(0, 3);
}
async function vlGive(b, n) {
  if ((COS.xs | 0) < n) { vlNote('양말이 모자라요'); return; }
  const A = window.FFAuth, sb = A && A.client && A.client();
  if (!window.__ptFake && (!sb || !(typeof CL !== 'undefined' && CL && CL.uid))) { vlNote('로그인하면 건물을 같이 지을 수 있어요'); return; }
  COS.xs -= n; saveCos();
  try {
    let v;
    if (window.__ptFake) { VLS.bld[b].n = Math.min(VLS.bld[b].goal, VLS.bld[b].n + n); v = VLS.bld[b].n; }
    else { const { data, error } = await sb.rpc('seumarena_village_add', { p_bld: b, p_n: n }); if (error) throw error; v = data | 0; }
    if (VLS) { VLS.bld[b].n = v; vlSend({ t: 'bld', b, v, g: n, n: vlName() }); vlGiv(b, vlName(), n); VLS.top = null; if (v >= VLS.bld[b].goal) { vlNote(VL_B.find(x => x[0] === b)[1] + ' 완성!'); try { sfx(660, .2, 'triangle', .08); setTimeout(() => sfx(990, .3, 'triangle', .08), 140); } catch (e) { quietErr(e); } } }
  } catch (e) { quietErr(e); COS.xs += n; saveCos(); vlNote('지금은 낼 수 없어요. 잠시 뒤에 다시 해 주세요'); }
}
function vlGiv(b, name, n) { const m = VLS.giv[b] || (VLS.giv[b] = {}); m[name] = (m[name] || 0) + n; }
function vlSocks(n, msg) { COS.xs = (COS.xs | 0) + n; saveCos(); vlNote(msg); try { sfx(880, .12, 'triangle', .06); } catch (e) { quietErr(e); } }
function vlNote(t) { if (VLS) { VLS.note = { t, at: performance.now() }; } }
/* the village art = the approved mockup's own painters (mockups/xmas-village/scenes.js, scenes 41-47), baked once per look into small pictures */
const VA = (() => { let c = null, night = false;
const C = (f, x, y, r) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const RR = (f, x, y, w, h, r) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
 const lerpC=(h,f)=>{const v=parseInt(h.slice(1),16),r=v>>16,g=(v>>8)&255,b=v&255,m=x=>Math.max(0,Math.min(255,Math.round(f>0?x+(255-x)*f:x*(1+f))));return 'rgb('+m(r)+','+m(g)+','+m(b)+')';};
 const OFF=(w,h,fn,nz)=>{nz=0;const S=3,o=document.createElement('canvas');o.width=w*S;o.height=h*S;const g=o.getContext('2d');g.scale(S,S);fn(g);return o;};
 const LG=(g,x0,y0,x1,y1,st)=>{return st[Math.floor(st.length/2)][1];const q=g.createLinearGradient(x0,y0,x1,y1);st.forEach(([p,col])=>q.addColorStop(p,col));return q;};
 const RG=(g,x,y,r0,r1,st)=>{const q=g.createRadialGradient(x,y,r0,x,y,r1);st.forEach(([p,col])=>q.addColorStop(p,col));return q;};
 const noiseTex=(cx,cw,ch,amt,seed)=>{return;const id=cx.getImageData(0,0,cw,ch),d=id.data;let q=seed||9;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;q=q*16807%2147483647;const k=((q%1000)/1000-.5)*amt;d[i]+=k;d[i+1]+=k;d[i+2]+=k;}cx.putImageData(id,0,0);};
 const paintHouse=(w,h,roof,wall,kind,lit,scaf,prog)=>{const S=3,PW=(w+80)*S,PH=(h+(kind==='bell'?240:140))*S,o=document.createElement('canvas');o.width=PW;o.height=PH;const g=o.getContext('2d');g.scale(S,S);
  const ox=40,base=PH/S-20;
  if(scaf){ // foundation + partial walls + wooden scaffold, painted
   const fg='#9aa3ad';g.fillStyle=fg;g.fillRect(ox-6,base-20,w+12,20);
   const hh=h*(.25+prog*.6);const wg=lerpC(wall,.05);g.fillStyle=wg;g.fillRect(ox,base-20-hh,w,hh);
   g.strokeStyle='rgba(0,0,0,.12)';g.lineWidth=1;for(let yy=base-20;yy>base-20-hh;yy-=10){g.beginPath();g.moveTo(ox,yy);g.lineTo(ox+w,yy);g.stroke();}
   const plank=(x1,y1,x2,y2,wd)=>{g.save();g.translate(x1,y1);const L=Math.hypot(x2-x1,y2-y1);g.rotate(Math.atan2(y2-y1,x2-x1));const pg='#a8723e';g.fillStyle=pg;g.fillRect(0,-wd/2,L,wd);g.strokeStyle='rgba(60,30,10,.35)';g.lineWidth=.6;for(let k=6;k<L;k+=9){g.beginPath();g.moveTo(k,-wd/2+1);g.lineTo(k+4,wd/2-1);g.stroke();}g.restore();};
   for(let k=0;k<4;k++)plank(ox+k*w/3,base,ox+k*w/3,base-h-10,7);plank(ox-8,base-h/2,ox+w+8,base-h/2,6);plank(ox-8,base-h,ox+w+8,base-h,6);plank(ox,base-4,ox+w,base-h,5);
   g.fillStyle='#f4f9ff';for(let k=0;k<4;k++){g.beginPath();g.ellipse(ox+k*w/3,base-h-12,6,3,0,0,7);g.fill();}
   // stacked materials
   for(let k=0;k<4;k++){const pg='#d19a62';g.fillStyle=pg;g.fillRect(ox+w+6,base-8-k*6,44,5);}
   g.fillStyle='#eef6ff';g.beginPath();g.ellipse(ox+w+28,base-31,24,5,0,0,7);g.fill();
   noiseTex(g,PW,PH,26,3);return [o,ox,base];}
  // walls: timber/plaster with gradient + texture
  const wg=lerpC(wall,.08);g.fillStyle=wg;g.fillRect(ox,base-h,w,h);
  // stone base
  for(let r=0;r<2;r++)for(let k=0;k<w/18;k++){const sx=ox+k*18+(r%2)*9,sy=base-14+r*7;const sg='#a8b0ba';g.fillStyle=sg;g.beginPath();g.roundRect(sx,sy,Math.min(17,ox+w-sx),6.5,2);g.fill();}
  // timber beams
  g.fillStyle=lerpC('#6b4226',-.1);g.fillRect(ox,base-h,w,5);g.fillRect(ox,base-h*.5,w,4);for(let k=0;k<=3;k++)g.fillRect(ox+k*(w-5)/3,base-h,5,h-14);
  // AO under roof
  const ao='rgba(0,0,0,.12)';g.fillStyle=ao;g.fillRect(ox,base-h,w,24);
  // windows
  const nw=Math.max(1,Math.floor(w/52));for(let k=0;k<nw;k++){const wx=ox+16+k*((w-32-26)/Math.max(1,nw-1)||0),wy=base-h+22;g.fillStyle='#4a2e1c';g.beginPath();g.roundRect(wx-3,wy-3,32,38,6);g.fill();
   const gl=g.createLinearGradient(wx,wy,wx+26,wy+32);if(lit){gl.addColorStop(0,'#fff2b8');gl.addColorStop(1,'#ffab3a');}else{gl.addColorStop(0,'#d8ecfa');gl.addColorStop(.6,'#8fb6d4');gl.addColorStop(1,'#5f86a6');}g.fillStyle=gl;g.beginPath();g.roundRect(wx,wy,26,32,4);g.fill();
   g.fillStyle='#4a2e1c';g.fillRect(wx+12,wy,2.5,32);g.fillRect(wx,wy+14,26,2.5);g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.moveTo(wx+3,wy+3);g.lineTo(wx+9,wy+3);g.lineTo(wx+3,wy+12);g.fill();
   g.fillStyle='#f4f9ff';g.beginPath();g.ellipse(wx+13,wy+36,17,3.5,0,0,7);g.fill();
   if(lit){const lg=g.createRadialGradient(wx+13,wy+16,0,wx+13,wy+16,44);lg.addColorStop(0,'rgba(255,200,100,.45)');lg.addColorStop(1,'rgba(255,200,100,0)');g.fillStyle=lg;g.fillRect(wx-40,wy-30,110,100);}}
  // door
  const dx=ox+w/2-14,dy=base-40;g.fillStyle='#3a2414';g.beginPath();g.roundRect(dx-3,dy-3,34,43,[14,14,0,0]);g.fill();const dg='#8a4e2a';g.fillStyle=dg;g.beginPath();g.roundRect(dx,dy,28,40,[12,12,0,0]);g.fill();
  g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;for(let k=1;k<4;k++){g.beginPath();g.moveTo(dx+k*7,dy+4);g.lineTo(dx+k*7,dy+40);g.stroke();}g.fillStyle='#ffd34d';g.beginPath();g.arc(dx+22,dy+22,2,0,7);g.fill();
  // wreath
  g.strokeStyle='#2f7a3a';g.lineWidth=4;g.beginPath();g.arc(dx+14,dy+12,7,0,7);g.stroke();g.fillStyle='#e8343a';g.beginPath();g.arc(dx+14,dy+19,2.5,0,7);g.fill();
  // chimney
  const chx=ox+w*.7;const cg='#9a5a44';g.fillStyle=cg;g.fillRect(chx,base-h-60,20,46);g.strokeStyle='rgba(0,0,0,.25)';for(let yy=base-h-56;yy<base-h-14;yy+=6){g.beginPath();g.moveTo(chx,yy);g.lineTo(chx+20,yy);g.stroke();}
  // roof: shingles with gradient
  g.save();g.beginPath();g.moveTo(ox-16,base-h+6);g.lineTo(ox+w/2,base-h-58);g.lineTo(ox+w+16,base-h+6);g.closePath();g.clip();
  const rg=lerpC(roof,.15);g.fillStyle=rg;g.fillRect(ox-20,base-h-60,w+40,70);
  for(let r=0;r<9;r++){const yy=base-h-56+r*7.5;for(let k=-1;k<w/12+2;k++){const xx=ox-16+k*12+(r%2)*6;g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.arc(xx+6,yy+7,6,0,Math.PI);g.fill();}}
  g.restore();
  // snow on roof (soft, uneven)
  g.fillStyle='#f6fbff';g.beginPath();g.moveTo(ox-20,base-h+8);for(let k=0;k<=20;k++){const u=k/20,xx=ox-20+u*(w+40),top=base-h+8-(1-Math.abs(u-.5)*2)*66;g.lineTo(xx,top-2-Math.sin(k*1.7)*2);}for(let k=20;k>=0;k--){const u=k/20,xx=ox-20+u*(w+40),top=base-h+8-(1-Math.abs(u-.5)*2)*66;g.lineTo(xx,top+9+Math.sin(k*2.3)*3+(k%4===0?6:0));}g.fill();
  const sg='rgba(255,255,255,0)';g.fillStyle=sg;g.fill();
  g.fillStyle='#f6fbff';g.beginPath();g.ellipse(chx+10,base-h-60,14,5,0,0,7);g.fill();
  // eave icicles
  g.fillStyle='rgba(220,240,255,.9)';for(let k=0;k<w/10;k++){const xx=ox-10+k*10+3;g.beginPath();g.moveTo(xx,base-h+10);g.lineTo(xx+3,base-h+10);g.lineTo(xx+1.5,base-h+14+(k*7)%9);g.fill();}
  // snow drift at base
  g.fillStyle='#f4f9ff';g.beginPath();g.ellipse(ox+w*.2,base,w*.3,7,0,0,7);g.ellipse(ox+w*.85,base+1,w*.25,6,0,0,7);g.fill();
  if(kind==='bell'){const bx=ox+w/2;const tg=lerpC(wall,-.15);g.fillStyle=tg;g.fillRect(bx-22,base-h-150,44,100);g.fillStyle='#2a1a12';g.beginPath();g.roundRect(bx-12,base-h-130,24,30,[12,12,0,0]);g.fill();
   const bg=g.createRadialGradient(bx-3,base-h-118,1,bx,base-h-112,13);bg.addColorStop(0,'#fff0a0');bg.addColorStop(1,'#c88a10');g.fillStyle=bg;g.beginPath();g.moveTo(bx-10,base-h-104);g.quadraticCurveTo(bx-10,base-h-124,bx,base-h-124);g.quadraticCurveTo(bx+10,base-h-124,bx+10,base-h-104);g.fill();
   const rg2=lerpC(roof,.1);g.fillStyle=rg2;g.beginPath();g.moveTo(bx-32,base-h-148);g.lineTo(bx,base-h-200);g.lineTo(bx+32,base-h-148);g.fill();g.fillStyle='#f6fbff';g.beginPath();g.moveTo(bx-34,base-h-146);g.lineTo(bx,base-h-202);g.lineTo(bx+34,base-h-146);g.lineTo(bx+20,base-h-150);g.lineTo(bx,base-h-180);g.lineTo(bx-20,base-h-150);g.fill();}
  if(kind==='cookie'){for(let k=0;k<3;k++){const cx2=ox+20+k*(w-40)/2,cy2=base-h-10;const kg=g.createRadialGradient(cx2-3,cy2-14,1,cx2,cy2-10,14);kg.addColorStop(0,'#e0a060');kg.addColorStop(1,'#8a4e22');g.fillStyle=kg;g.beginPath();g.arc(cx2,cy2-16,6,0,7);g.fill();g.beginPath();g.roundRect(cx2-5,cy2-11,10,13,4);g.fill();g.beginPath();g.roundRect(cx2-11,cy2-9,22,5,3);g.fill();g.fillStyle='#fff';g.fillRect(cx2-4,cy2-4,8,1.5);}}
  if(lit){const L=['#ff4d5a','#ffd34d','#3fe0c5','#c58cff'];for(let k=0;k<=12;k++){const xx=ox-12+k*(w+24)/12,yy=base-h+10+Math.sin(k*.9)*3;const lg=g.createRadialGradient(xx,yy,0,xx,yy,10);lg.addColorStop(0,L[k%4]);lg.addColorStop(.35,L[k%4]);lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.beginPath();g.arc(xx,yy,10,0,7);g.fill();}}
  noiseTex(g,PW,PH,22,5);
  return [o,ox,base];};
 const bld=(x,y,w,h,roof,wall,lab,done,kind)=>{
  const scaf=!done,prog=typeof lab==='number'?lab:.45;
  c.save();c.fillStyle='rgba(40,70,110,.22)';c.filter='blur(8px)';c.beginPath();c.ellipse(x+w/2+10,y+6,w*.66,18,0,0,7);c.fill();c.filter='none';c.restore();
  const [o,ox,base]=paintHouse(w,h,roof,wall,typeof kind==='string'?kind:'',night,scaf,prog);
  c.save();c.shadowColor='transparent';c.drawImage(o,x-ox,y-base,o.width/3,o.height/3);c.restore();
  
  if(kind==='gift'){gift(x+w+10,y-14,30,'#3fe0c5','#ff4d5a');gift(x+w+34,y-10,22,'#ffd34d','#e8343a');}
  if(kind==='sled'){sledArt(x+w+4,y);}};
 const pineArt=(s)=>OFF(s*1.4,s*2,g=>{const x=s*.7,y=s*1.85;
   for(let k=0;k<4;k++){const top=y-s*(1.6-k*.36),bot=y-s*(.5-k*.12)+s*.1-k*s*.12,w=s*(.34+k*.12);
    g.fillStyle=LG(g,x-w,0,x+w,0,[[0,night?'#2a6a50':'#3a9a68'],[.45,night?'#1c4f3c':'#25784e'],[1,night?'#0c2a20':'#124a30']]);
    g.beginPath();g.moveTo(x,top);g.quadraticCurveTo(x+w*.4,top+(bot-top)*.5,x+w,bot);g.quadraticCurveTo(x,bot+s*.06,x-w,bot);g.quadraticCurveTo(x-w*.4,top+(bot-top)*.5,x,top);g.fill();
    g.fillStyle=night?'#dfe8f5':'#f8fcff';g.beginPath();g.moveTo(x-w*.85,bot-2);g.quadraticCurveTo(x-w*.3,bot-s*.09,x+w*.1,bot-s*.03);g.quadraticCurveTo(x+w*.5,bot-s*.08,x+w*.85,bot-2);g.quadraticCurveTo(x,bot+3,x-w*.85,bot-2);g.fill();}
   g.fillStyle=LG(g,x-6,0,x+6,0,[[0,'#7a4a26'],[1,'#3e2212']]);g.fillRect(x-s*.07,y-s*.35,s*.14,s*.35);
   g.fillStyle='#f8fcff';g.beginPath();g.moveTo(x,y-s*1.75);g.lineTo(x+s*.12,y-s*1.5);g.lineTo(x-s*.12,y-s*1.5);g.fill();},22);
 const pine=(x,y,s)=>{c.save();c.fillStyle='rgba(40,70,110,.25)';c.filter='blur(6px)';c.beginPath();c.ellipse(x+8,y+4,s*.55,s*.14,0,0,7);c.fill();c.restore();const o=pineArt(s);c.drawImage(o,x-s*.7,y-s*1.85,o.width/3,o.height/3);};
 const tree=(x,y,s,lit)=>{c.save();c.fillStyle='rgba(40,70,110,.3)';c.filter='blur(10px)';c.beginPath();c.ellipse(x+12,y+8,s*.8,s*.2,0,0,7);c.fill();c.restore();
   const o=OFF(s*1.6,s*2.1,g=>{const X=s*.8,Y=s*1.95;g.fillStyle=LG(g,X-10,0,X+10,0,[[0,'#8a5230'],[1,'#3e2212']]);g.fillRect(X-s*.08,Y-s*.3,s*.16,s*.3);
    
    const lay=(yy,w,c1,c2)=>{g.fillStyle=LG(g,X-w,0,X+w,0,[[0,c1],[.45,c2],[1,'#0e3a24']]);g.beginPath();g.moveTo(X,yy-s*.62);g.quadraticCurveTo(X+w*.45,yy-s*.3,X+w,yy);g.quadraticCurveTo(X,yy+s*.07,X-w,yy);g.quadraticCurveTo(X-w*.45,yy-s*.3,X,yy-s*.62);g.fill();
      g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.moveTo(X-w*.8,yy-2);g.quadraticCurveTo(X,yy-s*.08,X+w*.8,yy-2);g.quadraticCurveTo(X,yy+3,X-w*.8,yy-2);g.fill();};
    lay(Y-s*.25,s*.66,'#3aa86a','#228a50');lay(Y-s*.62,s*.52,'#44b878','#279858');lay(Y-s*1.0,s*.38,'#52c886','#2ea862');
    const cols=['#ff4d5a','#4dc3ff','#ffd34d','#c58cff'];for(let k=0;k<16;k++){const u=k/16,yy=Y-s*.35-u*s*1.15,xx=X+Math.sin(k*2.3)*s*(.48-u*.33);
     if(lit){g.fillStyle=RG(g,xx,yy,0,s*.09,[[0,cols[k%4]],[1,'rgba(0,0,0,0)']]);g.beginPath();g.arc(xx,yy,s*.09,0,7);g.fill();}
     g.fillStyle=RG(g,xx-2,yy-2,0,s*.04+3,[[0,'#fff'],[.3,cols[k%4]],[1,lerpC(cols[k%4],-.4)]]);g.beginPath();g.arc(xx,yy,s*.035+2.5,0,7);g.fill();}
    const sx=X,sy=Y-s*1.72;g.fillStyle=RG(g,sx,sy,0,s*.3,[[0,'rgba(255,230,120,.8)'],[1,'rgba(255,230,120,0)']]);g.beginPath();g.arc(sx,sy,s*.3,0,7);g.fill();
    g.fillStyle=LG(g,sx,sy-s*.16,sx,sy+s*.16,[[0,'#fff3a0'],[1,'#e0a010']]);g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?s*.07:s*.16;g.lineTo(sx+Math.cos(a)*q,sy+Math.sin(a)*q);}g.fill();},18);
   c.drawImage(o,x-s*.8,y-s*1.95,o.width/3,o.height/3);};
 const elf=(x,y)=>{const o=OFF(50,80,g=>{const X=25,Y=74;g.strokeStyle=LG(g,0,40,0,74,[[0,'#3ac46a'],[1,'#1a7a3a']]);g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(X-6,Y);g.lineTo(X,Y-16);g.lineTo(X+6,Y);g.stroke();
   g.fillStyle=LG(g,X-9,0,X+9,0,[[0,'#46cc76'],[1,'#167036']]);g.beginPath();g.roundRect(X-8,Y-34,16,20,6);g.fill();g.fillStyle='#ffd34d';g.fillRect(X-8,Y-20,16,3);
   g.fillStyle=RG(g,X-3,Y-46,1,10,[[0,'#ffe6d4'],[1,'#e0a888']]);g.beginPath();g.arc(X,Y-43,9,0,7);g.fill();g.fillStyle='#3a2a20';g.beginPath();g.arc(X+3,Y-44,1.4,0,7);g.fill();g.fillStyle='#ff8a80';g.beginPath();g.arc(X+5,Y-40,2,0,7);g.fill();
   g.fillStyle=LG(g,X-9,Y-70,X+14,Y-46,[[0,'#52d482'],[1,'#167036']]);g.beginPath();g.moveTo(X-10,Y-47);g.quadraticCurveTo(X,Y-62,X+15,Y-68);g.quadraticCurveTo(X+8,Y-56,X+10,Y-46);g.fill();g.fillStyle='#fff';g.beginPath();g.roundRect(X-11,Y-50,22,5,2.5);g.fill();
   g.fillStyle=RG(g,X+15,Y-68,0,4,[[0,'#ff8a8a'],[1,'#c0202a']]);g.beginPath();g.arc(X+15,Y-68,3.5,0,7);g.fill();},16);
   c.save();c.fillStyle='rgba(40,70,110,.25)';c.filter='blur(4px)';c.beginPath();c.ellipse(x+3,y+2,13,4,0,0,7);c.fill();c.restore();c.drawImage(o,x-25,y-74,50,80);};
 const deer=(x,y)=>{const o=OFF(90,90,g=>{const X=40,Y=84;const fur=(x0,y0,x1,y1)=>LG(g,x0,y0,x1,y1,[[0,'#b07848'],[1,'#5e3618']]);
   g.fillStyle=fur(0,Y-36,0,Y);for(const lx of [-16,-10,10,16]){g.beginPath();g.roundRect(X+lx-2.5,Y-22,5,22,2);g.fill();}g.fillStyle='#2a1a10';for(const lx of [-16,-10,10,16])g.fillRect(X+lx-3,Y-3,6,3);
   g.fillStyle=fur(0,Y-40,0,Y-16);g.beginPath();g.ellipse(X,Y-28,24,12,0,0,7);g.fill();g.fillStyle='rgba(255,240,220,.5)';g.beginPath();g.ellipse(X+4,Y-22,14,5,0,0,7);g.fill();
   g.fillStyle=fur(X+14,Y-56,X+30,Y-28);g.beginPath();g.moveTo(X+14,Y-36);g.lineTo(X+22,Y-56);g.lineTo(X+30,Y-52);g.lineTo(X+24,Y-32);g.fill();
   g.fillStyle=RG(g,X+26,Y-60,1,12,[[0,'#c48a58'],[1,'#6e4020']]);g.beginPath();g.ellipse(X+28,Y-58,11,9,.3,0,7);g.fill();
   g.fillStyle=RG(g,X+37,Y-56,0,5,[[0,'#ff9a9a'],[.5,'#ff2a2a'],[1,'#a00010']]);g.beginPath();g.arc(X+38,Y-56,4.5,0,7);g.fill();g.fillStyle=RG(g,X+38,Y-56,0,10,[[0,'rgba(255,60,60,.4)'],[1,'rgba(255,60,60,0)']]);g.beginPath();g.arc(X+38,Y-56,10,0,7);g.fill();
   g.fillStyle='#1a1010';g.beginPath();g.arc(X+30,Y-61,1.6,0,7);g.fill();
   g.strokeStyle=LG(g,0,Y-84,0,Y-64,[[0,'#e8d0a8'],[1,'#8a6438']]);g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(X+24,Y-66);g.lineTo(X+20,Y-80);g.moveTo(X+21,Y-74);g.lineTo(X+14,Y-78);g.moveTo(X+30,Y-66);g.lineTo(X+34,Y-80);g.moveTo(X+33,Y-75);g.lineTo(X+40,Y-79);g.stroke();
   g.fillStyle='#e8343a';g.beginPath();g.roundRect(X+14,Y-44,14,4,2);g.fill();g.fillStyle=RG(g,X+21,Y-38,0,4,[[0,'#fff3a0'],[1,'#c88a10']]);g.beginPath();g.arc(X+21,Y-38,3.5,0,7);g.fill();},18);
   c.save();c.fillStyle='rgba(40,70,110,.25)';c.filter='blur(5px)';c.beginPath();c.ellipse(x+4,y+2,30,6,0,0,7);c.fill();c.restore();c.drawImage(o,x-40,y-84,90,90);};
 const sledArt=(x,y)=>{const o=OFF(120,50,g=>{g.fillStyle=LG(g,0,6,0,34,[[0,'#ff6a6a'],[.5,'#d8323e'],[1,'#7a1018']]);g.beginPath();g.moveTo(10,34);g.quadraticCurveTo(6,8,26,6);g.lineTo(100,6);g.quadraticCurveTo(108,6,108,16);g.lineTo(104,34);g.fill();
   g.fillStyle=LG(g,0,8,0,12,[[0,'#fff3a0'],[1,'#c88a10']]);g.fillRect(24,8,80,3);g.fillRect(20,28,86,3);
   g.strokeStyle=LG(g,0,36,0,44,[[0,'#fff3a0'],[1,'#a87008']]);g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(6,42);g.lineTo(104,42);g.quadraticCurveTo(116,42,114,32);g.stroke();g.beginPath();g.moveTo(30,34);g.lineTo(30,42);g.moveTo(84,34);g.lineTo(84,42);g.stroke();
   g.fillStyle='#f6fbff';g.beginPath();g.ellipse(60,6,36,4,0,0,7);g.fill();},18);c.drawImage(o,x,y-44,120,50);};
 const lamp=(x,y)=>{const o=OFF(40,100,g=>{g.fillStyle=LG(g,16,0,24,0,[[0,'#5a6270'],[.5,'#9aa3b0'],[1,'#2e333c']]);g.fillRect(17,22,6,76);g.fillRect(13,92,14,6);
   g.fillStyle=LG(g,10,0,30,0,[[0,'#3a3f4a'],[1,'#1e2128']]);g.beginPath();g.moveTo(10,24);g.lineTo(30,24);g.lineTo(27,10);g.lineTo(13,10);g.fill();
   g.fillStyle=RG(g,20,17,0,8,[[0,'#fffbe0'],[1,night?'#ffb030':'#e8d8a0']]);g.fillRect(14,12,12,11);g.fillStyle='#f8fcff';g.beginPath();g.ellipse(20,9,11,4,0,0,7);g.fill();},14);
   if(night){c.fillStyle=RG(c,x,y-80,0,80,[[0,'rgba(255,210,110,.55)'],[1,'rgba(255,210,110,0)']]);c.beginPath();c.arc(x,y-80,80,0,7);c.fill();}c.drawImage(o,x-20,y-98,40,100);};
 const fence=(x0,y,n)=>{const o=OFF(n*26+10,40,g=>{g.fillStyle=LG(g,0,20,0,27,[[0,'#b07a46'],[1,'#5a3218']]);g.fillRect(4,20,n*26-14,6);
   for(let k=0;k<n;k++){const px=4+k*26;g.fillStyle=LG(g,px,0,px+8,0,[[0,'#c08a52'],[1,'#6a3e1e']]);g.beginPath();g.moveTo(px,38);g.lineTo(px,12);g.lineTo(px+4,8);g.lineTo(px+8,12);g.lineTo(px+8,38);g.fill();g.fillStyle='#f8fcff';g.beginPath();g.ellipse(px+4,9,6,3,0,0,7);g.fill();}
   g.fillStyle='#f4f9ff';g.beginPath();g.ellipse(n*13,38,n*14,4,0,0,7);g.fill();},18);c.drawImage(o,x0-4,y-38,o.width/3,o.height/3);};
 const gift=(x,y,s,col,rb)=>{const o=OFF(s*1.6,s*1.8,g=>{const X=s*.8,Y=s*1.05;g.fillStyle=LG(g,X-s/2,0,X+s/2,0,[[0,lerpC(col,.2)],[.6,col],[1,lerpC(col,-.4)]]);g.beginPath();g.roundRect(X-s/2,Y-s/2,s,s,s*.1);g.fill();
   g.fillStyle=LG(g,X-s/2,Y-s/2,X-s/2,Y-s*.3,[[0,'rgba(255,255,255,.35)'],[1,'rgba(255,255,255,0)']]);g.fillRect(X-s/2,Y-s/2,s,s*.2);
   g.fillStyle=LG(g,X-s*.08,0,X+s*.08,0,[[0,lerpC(rb,.25)],[1,lerpC(rb,-.3)]]);g.fillRect(X-s*.08,Y-s/2,s*.16,s);g.fillRect(X-s/2,Y-s*.08,s,s*.16);
   g.fillStyle=RG(g,X,Y-s*.6,0,s*.3,[[0,lerpC(rb,.3)],[1,lerpC(rb,-.3)]]);g.beginPath();g.ellipse(X-s*.18,Y-s*.6,s*.2,s*.11,-.5,0,7);g.ellipse(X+s*.18,Y-s*.6,s*.2,s*.11,.5,0,7);g.fill();},16);c.drawImage(o,x-s*.8,y-s*1.05,o.width/3,o.height/3);};
const bake = (w, h, ox, oy, fn) => { const S = 2, o = document.createElement('canvas'); o.width = Math.ceil(w * S); o.height = Math.ceil(h * S); const g = o.getContext('2d'); g.scale(S, S); g.translate(ox, oy); const pc = c; c = g; try { fn(); } catch (e) { quietErr(e); } finally { c = pc; } return { o, ox, oy, w, h }; };
return { night: n => { night = n; }, bake, bld, pine, tree, elf, deer, sledArt, lamp, fence, gift };
})();
/* ---------- drawing helpers (the mockup's flat shapes) ---------- */
const vlC = (c, f, x, y, r) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const vlRR = (c, f, x, y, w, h, r) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const vlT = (c, s, x, y, sz, col, al, w) => { c.fillStyle = col; c.font = (w || 400) + ' ' + sz + "px 'Black Han Sans','IBM Plex Sans KR',sans-serif"; c.textAlign = al || 'center'; c.fillText(s, x, y); };
const vlRG = (c, x, y, r0, r1, st) => { const q = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([p, col]) => q.addColorStop(p, col)); return q; };
function vlGift(c, x, y, s, col, rb) { vlRR(c, col, x - s / 2, y - s / 2, s, s, s * .12); c.fillStyle = rb; c.fillRect(x - s * .08, y - s / 2, s * .16, s); c.fillRect(x - s / 2, y - s * .08, s, s * .16); c.beginPath(); c.ellipse(x - s * .18, y - s * .58, s * .2, s * .11, -.5, 0, 7); c.ellipse(x + s * .18, y - s * .58, s * .2, s * .11, .5, 0, 7); c.fill(); }
function vlStar(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
function vlSock(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s / 40, s / 40); c.fillStyle = '#e8343a'; c.beginPath(); c.moveTo(-8, -18); c.lineTo(8, -18); c.lineTo(8, 6); c.quadraticCurveTo(8, 18, -6, 18); c.lineTo(-14, 18); c.quadraticCurveTo(-20, 10, -12, 4); c.lineTo(-8, 4); c.fill(); vlRR(c, '#fff', -11, -22, 22, 9, 4); vlC(c, '#ffd24a', 2, 2, 3); c.restore(); }
function vlShade(c, x, y, rx, ry) { c.fillStyle = 'rgba(60,90,130,.18)'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function vlPine(c, x, y, s) { vlShade(c, x + 6, y + 4, s * .55, s * .14); for (let k = 0; k < 4; k++) { const top = y - s * (1.6 - k * .36), bot = y - s * (.5 - k * .12) + s * .1 - k * s * .12, w = s * (.34 + k * .12);
    c.fillStyle = '#25784e'; c.beginPath(); c.moveTo(x, top); c.quadraticCurveTo(x + w * .4, top + (bot - top) * .5, x + w, bot); c.quadraticCurveTo(x, bot + s * .06, x - w, bot); c.quadraticCurveTo(x - w * .4, top + (bot - top) * .5, x, top); c.fill();
    c.fillStyle = '#f8fcff'; c.beginPath(); c.moveTo(x - w * .85, bot - 2); c.quadraticCurveTo(x - w * .3, bot - s * .09, x + w * .1, bot - s * .03); c.quadraticCurveTo(x + w * .5, bot - s * .08, x + w * .85, bot - 2); c.quadraticCurveTo(x, bot + 3, x - w * .85, bot - 2); c.fill(); }
  c.fillStyle = '#5a3218'; c.fillRect(x - s * .07, y - s * .35, s * .14, s * .35); }
function vlHat(c, x, y, sc) { c.save(); c.translate(x, y); c.scale(sc, sc); c.fillStyle = '#e8343a'; c.beginPath(); c.moveTo(-10, -58); c.quadraticCurveTo(-1, -80, 14, -73); c.quadraticCurveTo(7, -66, 10, -58); c.fill(); vlRR(c, '#fff', -11, -62, 22, 6, 3); vlC(c, '#fff', 14, -73, 4); c.restore(); }
function vlHouse(w, h, roof, wall, kind, lit, scaf, prog) {      // painted once into its own canvas (flat fills like the game, soft light only)
  const S = 2, PW = (w + 80) * S, PH = (h + (kind === 'bell' ? 240 : 140)) * S, o = document.createElement('canvas'); o.width = PW; o.height = PH; const g = o.getContext('2d'); g.scale(S, S);
  const ox = 40, base = PH / S - 20, R = (f, x, y, ww, hh, r) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, ww, hh, r || 0); g.fill(); };
  if (scaf) {
    R('#8a939d', ox - 6, base - 20, w + 12, 20); const hh = h * (.25 + prog * .6); R(wall, ox, base - 20 - hh, w, hh);
    const plank = (x1, y1, x2, y2, wd) => { g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1)); R('#a8723e', 0, -wd / 2, Math.hypot(x2 - x1, y2 - y1), wd); g.restore(); };
    for (let k = 0; k < 4; k++) plank(ox + k * w / 3, base, ox + k * w / 3, base - h - 10, 7); plank(ox - 8, base - h / 2, ox + w + 8, base - h / 2, 6); plank(ox - 8, base - h, ox + w + 8, base - h, 6); plank(ox, base - 4, ox + w, base - h, 5);
    g.fillStyle = '#f4f9ff'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(ox + k * w / 3, base - h - 12, 6, 3, 0, 0, 7); g.fill(); }
    for (let k = 0; k < 4; k++) R(k % 2 ? '#b47a44' : '#9a6434', ox + w + 6, base - 8 - k * 6, 44, 5); return [o, ox, base];
  }
  R(wall, ox, base - h, w, h);
  for (let r = 0; r < 2; r++) for (let k = 0; k < w / 18; k++) { const sx = ox + k * 18 + (r % 2) * 9; R('#8f98a3', sx, base - 14 + r * 7, Math.min(17, ox + w - sx), 6.5, 2); }
  g.fillStyle = '#5e3a20'; g.fillRect(ox, base - h, w, 5); g.fillRect(ox, base - h * .5, w, 4); for (let k = 0; k <= 3; k++) g.fillRect(ox + k * (w - 5) / 3, base - h, 5, h - 14);
  R('rgba(0,0,0,.12)', ox, base - h, w, 14);
  const nw = Math.max(1, Math.floor(w / 52)); for (let k = 0; k < nw; k++) { const wx = ox + 16 + k * ((w - 32 - 26) / Math.max(1, nw - 1) || 0), wy = base - h + 22; R('#4a2e1c', wx - 3, wy - 3, 32, 38, 6); R(lit ? '#ffc65a' : '#9fc6e0', wx, wy, 26, 32, 4); g.fillStyle = '#4a2e1c'; g.fillRect(wx + 12, wy, 2.5, 32); g.fillRect(wx, wy + 14, 26, 2.5); g.fillStyle = '#f4f9ff'; g.beginPath(); g.ellipse(wx + 13, wy + 36, 17, 3.5, 0, 0, 7); g.fill();
    if (lit) { g.fillStyle = vlRG(g, wx + 13, wy + 16, 0, 44, [[0, 'rgba(255,200,100,.45)'], [1, 'rgba(255,200,100,0)']]); g.fillRect(wx - 40, wy - 30, 110, 100); } }
  const dx = ox + w / 2 - 14, dy = base - 40; R('#3a2414', dx - 3, dy - 3, 34, 43, [14, 14, 0, 0]); R('#7a4224', dx, dy, 28, 40, [12, 12, 0, 0]); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(dx + 22, dy + 22, 2, 0, 7); g.fill();
  g.strokeStyle = '#2f7a3a'; g.lineWidth = 4; g.beginPath(); g.arc(dx + 14, dy + 12, 7, 0, 7); g.stroke();
  const chx = ox + w * .7; R('#7e4434', chx, base - h - 60, 20, 46);
  g.fillStyle = roof; g.beginPath(); g.moveTo(ox - 16, base - h + 6); g.lineTo(ox + w / 2, base - h - 58); g.lineTo(ox + w + 16, base - h + 6); g.closePath(); g.fill();
  g.fillStyle = '#f6fbff'; g.beginPath(); g.moveTo(ox - 20, base - h + 8); for (let k = 0; k <= 20; k++) { const u = k / 20, top = base - h + 8 - (1 - Math.abs(u - .5) * 2) * 66; g.lineTo(ox - 20 + u * (w + 40), top - 2 - Math.sin(k * 1.7) * 2); } for (let k = 20; k >= 0; k--) { const u = k / 20, top = base - h + 8 - (1 - Math.abs(u - .5) * 2) * 66; g.lineTo(ox - 20 + u * (w + 40), top + 9 + Math.sin(k * 2.3) * 3 + (k % 4 === 0 ? 6 : 0)); } g.fill();
  g.beginPath(); g.ellipse(chx + 10, base - h - 60, 14, 5, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(ox + w * .2, base, w * .3, 7, 0, 0, 7); g.ellipse(ox + w * .85, base + 1, w * .25, 6, 0, 0, 7); g.fill();
  if (kind === 'bell') { const bx = ox + w / 2; R(wall, bx - 22, base - h - 150, 44, 100); R('#2a1a12', bx - 12, base - h - 130, 24, 30, [12, 12, 0, 0]); g.fillStyle = '#e8b020'; g.beginPath(); g.moveTo(bx - 10, base - h - 104); g.quadraticCurveTo(bx - 10, base - h - 124, bx, base - h - 124); g.quadraticCurveTo(bx + 10, base - h - 124, bx + 10, base - h - 104); g.fill();
    g.fillStyle = roof; g.beginPath(); g.moveTo(bx - 32, base - h - 148); g.lineTo(bx, base - h - 200); g.lineTo(bx + 32, base - h - 148); g.fill(); }
  if (kind === 'cookie') for (let k = 0; k < 3; k++) { const cx2 = ox + 20 + k * (w - 40) / 2, cy2 = base - h - 10; g.fillStyle = '#b06a32'; g.beginPath(); g.arc(cx2, cy2 - 16, 6, 0, 7); g.fill(); R('#b06a32', cx2 - 5, cy2 - 11, 10, 13, 4); R('#b06a32', cx2 - 11, cy2 - 9, 22, 5, 3); }
  if (lit) { const L = ['#ff4d5a', '#ffd34d', '#3fe0c5', '#c58cff']; for (let k = 0; k <= 12; k++) { const xx = ox - 12 + k * (w + 24) / 12, yy = base - h + 10 + Math.sin(k * .9) * 3; g.fillStyle = vlRG(g, xx, yy, 0, 10, [[0, L[k % 4]], [.35, L[k % 4]], [1, 'rgba(0,0,0,0)']]); g.beginPath(); g.arc(xx, yy, 10, 0, 7); g.fill(); } }
  return [o, ox, base];
}
/* the still parts of the world, painted once */
function vlGround() {
  const S = 1, o = document.createElement('canvas'); o.width = VL.W * S; o.height = VL.H * S; const c = o.getContext('2d');
  c.fillStyle = '#d9e6f0'; c.fillRect(0, 0, VL.W, VL.H);
  for (let i = 0; i < 160; i++) { c.fillStyle = 'rgba(170,200,220,.18)'; c.beginPath(); c.ellipse((i * 211) % VL.W, (i * 137) % VL.H, 40 + (i % 4) * 14, 10, 0, 0, 7); c.fill(); }
  // plaza
  c.fillStyle = '#e6eef5'; c.beginPath(); c.ellipse(VL_TREE.x, VL_TREE.y + 80, 380, 180, 0, 0, 7); c.fill(); c.strokeStyle = '#c9d7e3'; c.lineWidth = 3; for (let r = 1; r < 4; r++) { c.beginPath(); c.ellipse(VL_TREE.x, VL_TREE.y + 80, 380 * r / 4, 180 * r / 4, 0, 0, 7); c.stroke(); }
  c.fillStyle = '#e6eef5'; c.fillRect(1150, 1000, 100, 500); c.fillRect(0, 820, 830, 70); c.fillRect(1570, 820, 830, 70);
  // snow field (fights, snowmen)
  c.fillStyle = '#f2f7fb'; c.beginPath(); c.roundRect(VL_FIELD.x, VL_FIELD.y, VL_FIELD.w, VL_FIELD.h, 60); c.fill();
  for (const [x, y] of [[VL_FIELD.x + 60, VL_FIELD.y + 110], [VL_FIELD.x + VL_FIELD.w - 60, VL_FIELD.y + 110]]) { c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(x, y, 70, 26, 0, Math.PI, 0); c.fill(); }
  // hill
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(1880, 720); c.quadraticCurveTo(1900, 300, 2180, 60); c.lineTo(2400, 40); c.lineTo(2400, 720); c.fill();
  c.fillStyle = '#e6f0f8'; c.beginPath(); c.moveTo(1960, 700); c.quadraticCurveTo(2000, 360, 2250, 120); c.lineTo(2330, 140); c.quadraticCurveTo(2080, 400, 2060, 710); c.fill();
  c.strokeStyle = '#d0e0ee'; c.lineWidth = 8; c.beginPath(); VL_HILL.path.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  vlRR(c, '#8a5a34', VL_HILL.top.x - 40, VL_HILL.top.y + 20, 80, 8, 3);
  // pond
  const P = VL_POND; c.fillStyle = '#b8dcf0'; c.beginPath(); c.ellipse(P.x, P.y, P.rx, P.ry, 0, 0, 7); c.fill(); c.fillStyle = '#d4ecf8'; c.beginPath(); c.ellipse(P.x - 40, P.y - 20, P.rx * .8, P.ry * .73, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; for (const [a0, r] of [[0, 160], [1.4, 120], [3, 180]]) { c.beginPath(); c.ellipse(P.x, P.y, r, r * .45, 0, a0, a0 + 1.6); c.stroke(); }
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; vlC(c, '#ffffff', P.x + Math.cos(a) * P.rx, P.y + Math.sin(a) * P.ry, 18); }
  // photo spot
  c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 5; c.setLineDash([12, 10]); c.strokeRect(VL_PHOTO.x - 150, VL_PHOTO.y - 50, 300, 100); c.setLineDash([]); vlRR(c, '#fff', VL_PHOTO.x - 20, VL_PHOTO.y + 56, 40, 24, 6); vlC(c, '#3a3f4a', VL_PHOTO.x, VL_PHOTO.y + 68, 7);
  // fences
  const fence = (x0, y, n) => { for (let k = 0; k < n; k++) { vlRR(c, '#8a5a34', x0 + k * 26, y - 26, 8, 28, 3); vlRR(c, '#fff', x0 + k * 26 - 1, y - 30, 10, 6, 3); } vlRR(c, '#8a5a34', x0, y - 18, n * 26 - 18, 5, 2); };
  return o;
}
/* ---------- the window ---------- */
window.vlOpen = () => {
  if (VLS) return;
  let w = document.getElementById('vlWin'); if (w) w.remove();
  w = document.createElement('div'); w.id = 'vlWin'; w.tabIndex = -1;
  w.innerHTML = '<canvas></canvas><div class="vlJoy"><i></i></div><button class="vlB vlAct" type="button" aria-label="행동"></button><button class="vlB vlThrow" type="button" aria-label="눈덩이"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#fff"/><circle cx="24" cy="24" r="7" fill="#dfeaf4"/></svg></button><button class="vlB vlEmo" type="button" aria-label="이모티콘"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#ffd34d"/><circle cx="15" cy="17" r="2.2" fill="#3a2400"/><circle cx="25" cy="17" r="2.2" fill="#3a2400"/><path d="M13 23q7 7 14 0" stroke="#3a2400" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg></button><button class="vlX" type="button" aria-label="닫기">✕</button><div class="vlEmos" hidden><button data-k="0">👋</button><button data-k="1">😀</button><button data-k="2">❤️</button><button data-k="3">❄️</button></div><div class="vlPan" hidden></div><div class="vlPhoto" hidden></div>';
  document.body.append(w);
  const cv = w.querySelector('canvas'), c = cv.getContext('2d');
  const hero = HEROES[chosen] ? chosen : 'sword', cos = typeof myCos === 'function' ? myCos(hero) : {};
  VLS = { w, cv, c, me: { x: VL_PHOTO.x, y: VL_PHOTO.y + 140, vx: 0, vy: 0, h: hero, col: bodyColor(cos, TEAM[0]), sk: cos && cos.skin || '', f: 1, carry: null, sled: null, snow: 0, emo: null, walk: 0 },
    peers: {}, keys: {}, joy: null, snowballs: [], snowmen: [], orn: [], ball: { x: VL_FIELD.x + 280, y: VL_FIELD.y + 110, r: 14, who: [] }, items: [], giv: {}, since: Date.now(), gotSt: false,
    bld: Object.fromEntries(VL_B.map(b => [b[0], { n: 0, goal: 20000 }])), ground: vlGround(), art: {}, count: 1, room: 1, t0: performance.now(), last: performance.now(), sent: 0, note: null, top: null, panel: null,
    npcs: [{ k: 'elf', x: 1050, y: 820 }, { k: 'elf', x: 1350, y: 830 }, { k: 'elf', x: 700, y: 700 }, { k: 'deer', x: 1800, y: 900 }].map(n => Object.assign(n, { tx: n.x, ty: n.y, wait: 0 })) };
  const today = new Date().toDateString(); if (!COS.xvg || COS.xvg.d !== today) COS.xvg = { d: today, n: 0 };
  for (let i = 0; i < 10; i++) vlSpawn();
  vlLoad(); vlJoin(1); VLS.loadIv = setInterval(vlLoad, 15000);
  const fit = () => { const dpr = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; };
  fit(); VLS.fit = fit; addEventListener('resize', fit);
  const K = VLS.keys;
  VLS.kd = e => { if (!VLS || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return; e.stopPropagation(); if (e.key === 'Escape') { if (!w.querySelector('.vlPan').hidden) vlPanel(null); else vlClose(); return; } K[e.code] = true; if (e.code === 'Space' || e.code === 'KeyE' || e.code === 'Enter') { e.preventDefault(); vlAction(); } if (e.code === 'KeyF') vlThrow(); if (/^Digit[1-4]$/.test(e.code)) vlEmo(+e.code.slice(5) - 1); };
  VLS.ku = e => { if (!VLS) return; e.stopPropagation(); K[e.code] = false; };
  addEventListener('keydown', VLS.kd, true); addEventListener('keyup', VLS.ku, true);      // window, so a click on a button does not lose the keys
  w.querySelector('.vlX').onclick = vlClose;
  w.querySelector('.vlAct').onclick = vlAction; w.querySelector('.vlThrow').onclick = () => vlThrow();
  const emos = w.querySelector('.vlEmos'); w.querySelector('.vlEmo').onclick = () => { emos.hidden = !emos.hidden; };
  emos.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { vlEmo(+b.dataset.k); emos.hidden = true; } });
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { const p = vlScreenToWorld(e.clientX, e.clientY); vlThrow(p.x, p.y); } });
  const joy = w.querySelector('.vlJoy'), knob = joy.querySelector('i');
  joy.addEventListener('pointerdown', e => { joy.setPointerCapture(e.pointerId); VLS.joy = { id: e.pointerId, x: 0, y: 0 }; move(e); });
  const move = e => { if (!VLS || !VLS.joy || e.pointerId !== VLS.joy.id) return; const r = joy.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), m = Math.hypot(dx, dy), R = r.width / 2, k = m > R ? R / m : 1; VLS.joy.x = dx * k / R; VLS.joy.y = dy * k / R; knob.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)'; };
  joy.addEventListener('pointermove', move);
  const up = e => { if (VLS && VLS.joy && e.pointerId === VLS.joy.id) { VLS.joy = null; knob.style.transform = ''; } }; joy.addEventListener('pointerup', up); joy.addEventListener('pointercancel', up);
  if (document.fonts && document.fonts.load) document.fonts.load("400 20px 'Black Han Sans'").catch(() => {});
  w.focus(); VLS.raf = requestAnimationFrame(vlLoop);
};
function vlClose() {
  if (!VLS) return; vlSend({ t: 'bye' });
  cancelAnimationFrame(VLS.raf); clearInterval(VLS.loadIv); removeEventListener('resize', VLS.fit); removeEventListener('keydown', VLS.kd, true); removeEventListener('keyup', VLS.ku, true); if (VLS.net) VLS.net.close();
  VLS.w.remove(); VLS = null; saveCos(); try { goldUi(); } catch (e) { quietErr(e); }
}
function vlSpawn() {      // a gift (socks) or an ornament lying somewhere in the open snow
  for (let tries = 0; tries < 20; tries++) { const x = 120 + Math.random() * (VL.W - 240), y = 200 + Math.random() * (VL.H - 300);
    if (Math.hypot((x - VL_POND.x) / VL_POND.rx, (y - VL_POND.y) / VL_POND.ry) < 1.1 || vlSolid(x, y)) continue;
    VLS.items.push({ x, y, k: Math.random() < .5 ? 'orn' : 'gift', col: ['#ff4d5a', '#4dc3ff', '#ffd34d', '#c58cff'][Math.floor(Math.random() * 4)] }); return; }
}
function vlSolid(x, y) {      // the house bodies block walking
  for (const b of VL_B) if (x > b[2] - 10 && x < b[2] + b[4] + 10 && y > b[3] - 60 && y < b[3] + 6) return true;
  for (const h of VL_HOUSE) if (x > h[0] - 10 && x < h[0] + h[2] + 10 && y > h[1] - 60 && y < h[1] + 6) return true;
  if (Math.hypot((x - VL_TREE.x) / 90, (y - VL_TREE.y) / 34) < 1) return true;
  return false;
}
function vlScreenToWorld(sx, sy) { const v = VLS.view; return { x: (sx - v.ox) / v.s, y: (sy - v.oy) / v.s }; }
/* ---------- actions ---------- */
function vlEmo(k) { VLS.me.emo = { k, t: performance.now() }; vlSend({ t: 'emo', k }); }
function vlThrow(tx, ty) {
  const m = VLS.me; if (m.sled || performance.now() - (m.lastThrow || 0) < 600) return; m.lastThrow = performance.now();
  let dx = tx == null ? m.f : tx - m.x, dy = tx == null ? 0 : ty - m.y; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  const b = { x: m.x + dx * 20, y: m.y - 30, vx: dx * 620, vy: dy * 620, t: 0, by: vlId() }; VLS.snowballs.push(b); vlSend({ t: 'ball', x: b.x, y: b.y, vx: b.vx, vy: b.vy });
  try { sfx(420, .05, 'triangle', .04); } catch (e) { quietErr(e); }
}
function vlNear() {      // what the action button would do here
  const m = VLS.me, d = (x, y) => Math.hypot(m.x - x, m.y - y);
  if (m.sled) return null;
  for (const b of VL_B) if (d(b[2] + b[4] / 2, b[3] + 10) < 110) return { k: 'build', b: b[0], lab: '짓기' };
  if (m.carry && m.carry.k === 'orn' && Math.hypot((m.x - VL_TREE.x) / 1.6, m.y - VL_TREE.y) < 150) return { k: 'hang', lab: '장식 달기' };
  if (m.carry && m.carry.k === 'gift') {
    for (const h of VL_HOUSE) if (d(h[0] + h[2] / 2, h[1] + 10) < 90) return { k: 'deliver', lab: '배달' };
    let best = null; for (const id in VLS.peers) { const p = VLS.peers[id]; if (!p.c && d(p.x, p.y) < 90) { best = id; break; } } if (best) return { k: 'pass', to: best, lab: '건네기' };
  }
  if (!m.carry) {
    const it = VLS.items.find(i => d(i.x, i.y) < 60); if (it) return { k: 'pick', it, lab: '줍기' };
    const gb = VL_B[0]; if (d(gb[2] + gb[4] / 2, gb[3] + 10) < 170 && vlDone('gift')) return { k: 'take', lab: '선물 받기' };
  }
  if (VLS.ball && d(VLS.ball.x, VLS.ball.y) < VLS.ball.r + 50) return { k: 'roll', lab: '굴리기' };
  if (d(VL_HILL.top.x, VL_HILL.top.y) < 110) return { k: 'sled', lab: '썰매 타기' };
  if (d(VL_PHOTO.x, VL_PHOTO.y) < 140) return { k: 'photo', lab: '사진' };
  return null;
}
function vlAction() {
  const a = vlNear(), m = VLS.me; if (!a) return;
  switch (a.k) {
    case 'build': vlPanel(a.b); break;
    case 'pick': VLS.items.splice(VLS.items.indexOf(a.it), 1); setTimeout(() => VLS && vlSpawn(), 8000);
      if (a.it.k === 'orn') { m.carry = { k: 'orn', col: a.it.col }; vlNote('장식을 주웠어요. 트리에 달아요'); }
      else if (COS.xvg.n < VL.groundDay) { COS.xvg.n++; vlSocks(VL.ground, '양말 +' + VL.ground); } else vlNote('오늘 바닥 선물은 다 주웠어요'); break;
    case 'hang': { const a2 = Math.random() * Math.PI * 2, u = Math.random(); const o = { x: Math.round(Math.sin(a2) * (60 - u * 40)), y: Math.round(-40 - u * 150), col: m.carry.col, n: vlName() };
      VLS.orn.push(o); VLS.orn = VLS.orn.slice(-80); vlSend({ t: 'orn', o }); m.carry = null; vlNote('트리에 장식을 달았어요'); try { sfx(990, .12, 'triangle', .05); } catch (e) { quietErr(e); } break; }
    case 'take': m.carry = { k: 'gift', by: [vlId()] }; vlNote('선물을 들었어요. 친구에게 건네거나 집 앞으로!'); break;
    case 'pass': vlSend({ t: 'give', to: a.to, by: m.carry.by.concat([vlId()]) }); m.carry = null; vlNote('선물을 건넸어요'); break;
    case 'deliver': { const by = [...new Set(m.carry.by.concat([vlId()]))]; m.carry = null;
      if (by.length > 1) { vlSend({ t: 'dlv', by }); vlSocks(VL.relay, '배달 완료! 양말 +' + VL.relay); } else vlSocks(VL.alone, '배달 완료! 양말 +' + VL.alone); break; }
    case 'roll': { const b = VLS.ball; b.r = Math.min(70, b.r + 3); b.who = [...new Set((b.who || []).concat([vlName()]))].slice(0, 6); vlSend({ t: 'push', g: 3, x: b.x, y: b.y, n: vlName() });
      if (b.r >= 70) { const sm = { x: Math.round(VL_FIELD.x + 40 + Math.random() * (VL_FIELD.w - 80)), y: Math.round(VL_FIELD.y + VL_FIELD.h + 60 + Math.random() * 60), who: b.who.slice(0, 3) };
        VLS.snowmen.push(sm); VLS.snowmen = VLS.snowmen.slice(-12); vlSend({ t: 'sm', sm }); VLS.ball = { x: VL_FIELD.x + 280, y: VL_FIELD.y + 110, r: 14, who: [] }; vlNote('눈사람 완성!'); } break; }
    case 'sled': m.sled = { t: 0 }; break;
    case 'photo': vlSend({ t: 'photo' }); vlPhoto(true); break;
  }
}
function vlPhoto(me) {      // 3, 2, 1, flash; then the picture of the spot with whoever is in it
  if (VLS.photo) return; VLS.photo = { t0: performance.now() };
  setTimeout(() => { if (!VLS) return; const v = VLS.view, cv = VLS.cv, s = Math.min(2, devicePixelRatio || 1);
    const x = (VL_PHOTO.x - 260) * v.s + v.ox, y = (VL_PHOTO.y - 330) * v.s + v.oy, wv = 520 * v.s, hv = 420 * v.s;
    const o = document.createElement('canvas'); o.width = 1040; o.height = 840; try { o.getContext('2d').drawImage(cv, x * s, y * s, wv * s, hv * s, 0, 0, 1040, 840); } catch (e) { quietErr(e); }
    const p = VLS.w.querySelector('.vlPhoto'); p.textContent = ''; const img = new Image(); img.src = o.toDataURL('image/png'); const a = document.createElement('a'); a.href = img.src; a.download = 'christmas-village.png'; a.textContent = '저장';
    const x2 = document.createElement('button'); x2.type = 'button'; x2.textContent = '닫기'; x2.onclick = () => { p.hidden = true; }; const row = document.createElement('div'); row.append(a, x2); p.append(img, row); p.hidden = false; VLS.photo = null; }, 3100);
}
async function vlPanel(b) {
  const p = VLS.w.querySelector('.vlPan'); if (!b) { p.hidden = true; VLS.panel = null; return; } VLS.panel = b; p.hidden = false;
  const def = VL_B.find(x => x[0] === b), st = VLS.bld[b];
  const sk = () => { const i = document.createElement('i'); i.className = 'rwI ic-xsock'; return i; };
  const draw = top => { if (VLS.panel !== b) return; p.innerHTML = '';
    const box = document.createElement('div'); box.className = 'vlP'; const h = document.createElement('h2'); h.textContent = def[1]; const x = document.createElement('button'); x.className = 'vlPX'; x.type = 'button'; x.textContent = '✕'; x.onclick = () => vlPanel(null);
    const pic = document.createElement('canvas'); pic.className = 'vlPic'; VA.night(false); const tall = def[5] + (def[8] === 'bell' ? 215 : 85), art = VA.bake(def[4] + (def[8] === 'gift' || def[8] === 'sled' ? 150 : 80), tall + 30, 40, tall, () => VA.bld(0, 0, def[4], def[5], def[6], def[7], 1, true, def[8])); pic.width = art.o.width; pic.height = art.o.height; pic.getContext('2d').drawImage(art.o, 0, 0);
    const prog = document.createElement('div'); prog.className = 'vlNum'; const num = document.createElement('b'); num.textContent = st.n.toLocaleString('en-US') + ' / ' + st.goal.toLocaleString('en-US'); const bar = document.createElement('div'); bar.className = 'vlBar'; const fill = document.createElement('i'); fill.style.width = Math.min(100, st.n / st.goal * 100) + '%'; bar.append(fill); prog.append(num, bar);
    const tops = document.createElement('div'); tops.className = 'vlTop'; for (const t of top || []) { const r = document.createElement('div'); const nm = document.createElement('span'); nm.textContent = t.name || '?'; const v = document.createElement('b'); v.append(sk(), document.createTextNode((t.n | 0).toLocaleString('en-US'))); r.append(nm, v); tops.append(r); }
    const btns = document.createElement('div'); btns.className = 'vlGv'; if (st.n >= st.goal) { const d = document.createElement('div'); d.className = 'vlDone'; d.textContent = '완성!'; btns.append(d); }
    else for (const n of VL.give) { const g = document.createElement('button'); g.type = 'button'; g.className = n >= 50 ? 'gold' : ''; g.append(sk(), document.createTextNode('+' + n)); g.disabled = (COS.xs | 0) < n; g.onclick = async () => { g.disabled = true; await vlGive(b, n); if (VLS) vlPanel(b); }; btns.append(g); }
    const right = document.createElement('div'); right.className = 'vlR'; right.append(prog); if ((top || []).length) right.append(tops); const mid = document.createElement('div'); mid.className = 'vlM'; const pw = document.createElement('div'); pw.className = 'vlPW'; pw.append(pic); mid.append(pw, right);
    box.append(h, x, mid, btns); p.append(box); };
  draw(VLS.top && VLS.top.b === b ? VLS.top.a : []);
  const a = await vlTop(b); if (VLS) { VLS.top = { b, a }; draw(a); }
}
/* ---------- the loop ---------- */
function vlLoop(now) {
  if (!VLS) return; VLS.raf = requestAnimationFrame(vlLoop);
  const dt = Math.min(.05, (now - VLS.last) / 1000); VLS.last = now; const m = VLS.me, K = VLS.keys;
  // move
  let ix = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0), iy = (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0);
  if (VLS.joy) { ix = VLS.joy.x; iy = VLS.joy.y; } const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
  if (m.sled) {      // ride down the hill path
    m.sled.t += dt / 2.6; const P = VL_HILL.path, u = Math.min(1, m.sled.t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), f = u - i;
    m.x = P[i][0] + (P[i + 1][0] - P[i][0]) * f; m.y = P[i][1] + (P[i + 1][1] - P[i][1]) * f; m.f = -1; if (m.sled.t >= 1) m.sled = null;
  } else {
    const ice = Math.hypot((m.x - VL_POND.x) / VL_POND.rx, (m.y - VL_POND.y) / VL_POND.ry) < 1;
    if (ice) { m.vx += ix * VL.spd * 2.2 * dt; m.vy += iy * VL.spd * 2.2 * dt; m.vx *= Math.pow(.6, dt); m.vy *= Math.pow(.6, dt); const sp = Math.hypot(m.vx, m.vy), mx = VL.spd * 1.3; if (sp > mx) { m.vx *= mx / sp; m.vy *= mx / sp; } }
    else { m.vx = ix * VL.spd; m.vy = iy * VL.spd; }
    const nx = Math.max(30, Math.min(VL.W - 30, m.x + m.vx * dt)), ny = Math.max(120, Math.min(VL.H - 30, m.y + m.vy * dt));
    if (!vlSolid(nx, m.y)) m.x = nx; else m.vx = 0; if (!vlSolid(m.x, ny)) m.y = ny; else m.vy = 0;
    if (Math.abs(m.vx) > 5) m.f = m.vx > 0 ? 1 : -1;
  }
  m.walk += Math.hypot(m.vx, m.vy) * dt / 40;
  if (now - VLS.sent > 1000 / VL.rate) { VLS.sent = now; vlSend(vlMe()); }
  // peers
  for (const id in VLS.peers) { const p = VLS.peers[id]; if (now - p.at > 8000) { delete VLS.peers[id]; continue; } if (p.tx || p.ty) { const k = Math.min(1, dt * 10); p.wk = (p.wk || 0) + Math.hypot(p.tx - p.x, p.ty - p.y) / 40; p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; } }
  // snowballs
  for (const b of VLS.snowballs) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.by === vlId()) for (const id in VLS.peers) { const p = VLS.peers[id]; if (Math.hypot(p.x - b.x, p.y - 30 - b.y) < 26) { b.t = 9; p.snow = now; vlSend({ t: 'hit', to: id }); try { sfx(300, .06, 'triangle', .05); } catch (e) { quietErr(e); } break; } }
    if (vlSolid(b.x, b.y + 30)) b.t = 9; }
  VLS.snowballs = VLS.snowballs.filter(b => b.t < .9);
  // npcs wander near the plaza
  for (const n of VLS.npcs) { n.wait -= dt; if (n.wait <= 0 && Math.hypot(n.tx - n.x, n.ty - n.y) < 4) { n.tx = Math.max(200, Math.min(VL.W - 200, n.x + (Math.random() - .5) * 400)); n.ty = Math.max(300, Math.min(VL.H - 200, n.y + (Math.random() - .5) * 260)); if (vlSolid(n.tx, n.ty)) { n.tx = n.x; n.ty = n.y; } n.wait = 1 + Math.random() * 3; }
    const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy); if (d > 1) { const s = Math.min(d, 60 * dt); n.x += dx / d * s; n.y += dy / d * s; n.f = dx > 0 ? 1 : -1; } }
  vlDraw(now);
}
function vlDraw(now) {
  const { c, cv } = VLS, dpr = cv.width / innerWidth, Wv = innerWidth, Hv = innerHeight, m = VLS.me;
  const s = Math.max(Wv / VL.W, Hv / VL.H, Hv / (Hv < 520 ? 500 : 800));      // phone: closer in (the mockup's phone view)
  const ox = Math.min(0, Math.max(Wv - VL.W * s, Wv / 2 - m.x * s)), oy = Math.min(0, Math.max(Hv - VL.H * s, Hv / 2 - m.y * s));
  VLS.view = { s, ox, oy };
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#d9e6f0'; c.fillRect(0, 0, Wv, Hv);
  c.save(); c.translate(ox, oy); c.scale(s, s);
  c.drawImage(VLS.ground, 0, 0);
  const night = vlNight(), list = [];
  // buildings (cached per state)
  const art = (key, mk) => VLS.art[key] || (VLS.art[key] = mk());
  for (const b of VL_B) { const done = vlDone(b[0]), st = VLS.bld[b[0]], prog = Math.min(1, st.n / st.goal), key = 'b' + b[0] + (done ? 'd' : 's' + Math.floor(prog * 5));
    list.push({ y: b[3], f: () => { vlPut(c, vlArt(key, () => VA.bake(b[4] + 240, b[5] + 290, 70, b[5] + 255, () => VA.bld(0, 0, b[4], b[5], b[6], b[7], Math.floor(prog * 5) / 5, done, b[8]))), b[2], b[3]);
      if (!done) { vlRR(c, 'rgba(0,0,0,.55)', b[2] + b[4] / 2 - 60, b[3] - b[5] - 50, 120, 30, 15); vlRR(c, '#3fd18a', b[2] + b[4] / 2 - 56, b[3] - b[5] - 46, Math.max(22, 112 * prog), 22, 11); } } }); }
  for (const h of VL_HOUSE) list.push({ y: h[1], f: () => vlPut(c, vlArt('h' + h[0], () => VA.bake(h[2] + 240, h[3] + 290, 70, h[3] + 255, () => VA.bld(0, 0, h[2], h[3], h[4], h[5], 1, true, ''))), h[0], h[1]) });
  for (const [x, y, sz] of [[100, 300, 80], [260, 240, 70], [2300, 860, 80], [60, 640, 70], [1880, 120, 60], [700, 1300, 70], [1500, 1350, 70], [2330, 1100, 60], [420, 380, 60], [1100, 220, 70]]) list.push({ y, f: () => vlPut(c, vlArt('p' + sz, () => VA.bake(sz * 1.7, sz * 2.3, sz * .85, sz * 2, () => VA.pine(0, 0, sz))), x, y) });
  // the big tree + ornaments
  list.push({ y: VL_TREE.y, f: () => { const x = VL_TREE.x, y = VL_TREE.y, sz = 200; vlPut(c, vlArt('tree', () => VA.bake(sz * 2, sz * 2.4, sz, sz * 2.1, () => VA.tree(0, 0, sz, vlNight()))), x, y);
    for (const o of VLS.orn) { if (night) { c.fillStyle = vlRG(c, x + o.x, y + o.y, 0, 16, [[0, o.col], [1, 'rgba(0,0,0,0)']]); c.beginPath(); c.arc(x + o.x, y + o.y, 16, 0, 7); c.fill(); } vlC(c, o.col, x + o.x, y + o.y, 7); vlC(c, 'rgba(255,255,255,.6)', x + o.x - 2, y + o.y - 2, 2); } } });
  // lamps
  for (const [x, y] of [[880, 760], [1520, 760], [980, 1000], [1420, 1000], [520, 860], [1880, 860]]) list.push({ y, f: () => vlPut(c, vlArt('lamp', () => VA.bake(180, 200, 90, 180, () => VA.lamp(0, 0))), x, y) });
  for (const [x0, y, n] of [[40, 1450, 30], [1300, 1450, 22], [30, 60, 26]]) list.push({ y, f: () => vlPut(c, vlArt('f' + n, () => VA.bake(n * 26 + 20, 50, 6, 44, () => VA.fence(0, 0, n))), x0, y) });
  // ground items
  for (const it of VLS.items) list.push({ y: it.y, f: () => { vlC(c, 'rgba(255,230,140,.35)', it.x, it.y, 24 + Math.sin(now / 300) * 3); if (it.k === 'gift') vlPut(c, vlArt('g' + it.col, () => VA.gift && VA.bake(50, 56, 25, 32, () => VA.gift(0, 0, 26, it.col, '#ffd34d'))), it.x, it.y); else { vlC(c, it.col, it.x, it.y - 4, 10); vlC(c, 'rgba(255,255,255,.6)', it.x - 3, it.y - 7, 3); vlRR(c, '#e8c060', it.x - 3, it.y - 18, 6, 5, 1); } } });
  // snow ball being rolled + snowmen
  if (VLS.ball) { const b = VLS.ball; list.push({ y: b.y, f: () => { vlShade(c, b.x + 3, b.y + b.r * .7, b.r * .9, b.r * .3); vlC(c, '#ffffff', b.x, b.y - b.r * .5, b.r); vlC(c, '#e6eef5', b.x + b.r * .25, b.y - b.r * .3, b.r * .55); } }); }
  for (const sm of VLS.snowmen) list.push({ y: sm.y, f: () => { const x = sm.x, y = sm.y; vlShade(c, x + 3, y + 4, 40, 10); vlC(c, '#fff', x, y - 30, 38); vlC(c, '#fff', x, y - 86, 28); vlC(c, '#fff', x, y - 130, 20); vlC(c, '#1a1a1a', x - 7, y - 134, 2.5); vlC(c, '#1a1a1a', x + 7, y - 134, 2.5); c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(x, y - 128); c.lineTo(x + 18, y - 124); c.lineTo(x, y - 122); c.fill(); vlHat(c, x, y - 92, .85);
    if (sm.who && sm.who.length) { const t = sm.who[0] + (sm.who.length > 1 ? ' 외 ' + (sm.who.length - 1) + '명' : ''); c.font = '800 12px sans-serif'; const w = c.measureText(t).width + 14; vlRR(c, 'rgba(10,20,30,.6)', x - w / 2, y - 190, w, 20, 10); vlT(c, t, x, y - 176, 12, '#fff', 'center', 800); } } });
  // npcs
  for (const n of VLS.npcs) list.push({ y: n.y, f: () => vlNpc(c, n) });
  // people
  const drawP = (p, me) => { const x = p.x, y = p.y, sc = 1.15; vlShade(c, x, y + 2, 18, 6);
    if (p.s || (me && m.sled)) vlPut(c, vlArt('sled', () => VA.bake(124, 56, 2, 50, () => VA.sledArt(0, 0))), x - 60, y + 10);
    c.save(); c.translate(x, y); c.scale(sc * (p.f < 0 ? -1 : 1), sc); const o = ctx; try { ctx = c; drawStick(c, p.h || 'sword', p.col || '#4a9eff', 0, (me ? m.walk : p.wk || 0), 0, now / 1000, p.sk ? { skin: p.sk } : {}); } catch (e) { quietErr(e); } finally { ctx = o; } c.restore();
    if (p.sk == null || !p.sk || !COSMETICS[p.sk] || COSMETICS[p.sk].concept !== 'xs') if (p.h !== 'santa') vlHat(c, x, y, sc);
    const carry = me ? m.carry && m.carry.k : p.c; if (carry === 'gift') vlGift(c, x, y - 98, 22, '#3fe0c5', '#ff4d5a'); else if (carry === 'orn') vlC(c, me ? m.carry.col : '#ffd34d', x, y - 96, 9);
    if (now - (p.snow || 0) < 1800) for (let k = 0; k < 7; k++) vlC(c, '#ffffff', x + Math.cos(k) * 14, y - 40 + Math.sin(k * 1.3) * 18, 4 + (k % 3));
    const nm = me ? vlName() : p.n || ''; if (nm) { c.font = '800 13px sans-serif'; const w = c.measureText(nm).width + 14; vlRR(c, me ? 'rgba(30,90,160,.75)' : 'rgba(10,20,30,.6)', x - w / 2, y - 92 * sc, w, 20, 10); vlT(c, nm, x, y - 92 * sc + 15, 13, '#fff', 'center', 800); }
    const e = me ? m.emo : p.emo; if (e && now - e.t < 2500) vlEmoArt(c, e.k, x + 34, y - 118 * sc); };
  for (const id in VLS.peers) { const p = VLS.peers[id]; if (p.h) list.push({ y: p.y, f: () => drawP(p, false) }); }
  list.push({ y: m.y, f: () => drawP(m, true) });
  list.sort((a, b) => a.y - b.y); for (const o of list) o.f();
  for (const b of VLS.snowballs) { vlC(c, 'rgba(60,90,130,.15)', b.x, b.y + 30, 6); vlC(c, '#fff', b.x, b.y, 7); vlC(c, '#dfeaf4', b.x + 2, b.y + 2, 3.5); }
  // falling snow + night
  c.restore();
  if (night) { c.fillStyle = 'rgba(10,20,60,.38)'; c.fillRect(0, 0, Wv, Hv); }
  for (let i = 0; i < 90; i++) { const t = now / 1000, x = ((i * 733 + t * (20 + i % 30)) % (Wv + 40)) - 20, y = ((i * 397 + t * (40 + i % 50)) % (Hv + 40)) - 20; vlC(c, 'rgba(255,255,255,.85)', x, y, 1 + (i % 3)); }
  // HUD
  const pill = (x, y, w, h) => vlRR(c, '#16271f', x, y, w, h, h / 2), F = "'Black Han Sans','IBM Plex Sans KR',sans-serif";
  const done = VL_B.filter(b => vlDone(b[0])).length;
  const hk = Hv < 520 ? .72 : 1, Wk = Wv / hk; c.save(); c.scale(hk, hk);
  pill(20, 20, 250, 56); vlC(c, '#fff', 50, 38, 8); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(50, 60, 15, 10, 0, Math.PI, 0); c.fill(); vlC(c, '#9aa', 64, 36, 5);
  vlT(c, String(VLS.count), 78, 59, 26, '#fff', 'left'); vlRR(c, '#b8862a', 150, 30, 108, 40, 20); vlRR(c, '#ffd34d', 150, 27, 108, 40, 20); vlT(c, done + '/' + VL_B.length, 204, 56, 24, '#3a2400');
  pill(Wk - 300, 20, 216, 56); vlSock(c, Wk - 264, 48, 36); vlT(c, (COS.xs | 0).toLocaleString('en-US'), Wk - 170, 60, 28, '#fff'); c.restore();
  const a = vlNear(), ab = VLS.w.querySelector('.vlAct'), ak = a ? a.k : ''; if (ab.dataset.k !== ak) { ab.dataset.k = ak; ab.innerHTML = VL_ICON[ak] || VL_ICON.hand; ab.setAttribute('aria-label', a ? a.lab : '행동'); } ab.classList.toggle('on', !!a);
  if (a && !matchMedia('(pointer:coarse)').matches) { const sx = m.x * s + ox, sy = (m.y - 140) * s + oy; c.font = '800 14px sans-serif'; const t = 'Space · ' + a.lab, w = c.measureText(t).width + 20; vlRR(c, 'rgba(255,211,77,.95)', sx - w / 2, sy - 16, w, 26, 13); vlT(c, t, sx, sy + 2, 14, '#3a2400', 'center', 800); }
  if (VLS.note && now - VLS.note.at < 2400) { c.font = '800 18px sans-serif'; const w = c.measureText(VLS.note.t).width + 36; vlRR(c, 'rgba(10,20,30,.8)', Wv / 2 - w / 2, 70, w, 40, 20); vlT(c, VLS.note.t, Wv / 2, 97, 18, '#fff', 'center', 800); }
  if (VLS.photo) { const k = (now - VLS.photo.t0) / 1000; if (k < 3) { vlT(c, String(3 - Math.floor(k)), Wv / 2, Hv / 2, 120, 'rgba(255,255,255,.9)'); } else { c.fillStyle = 'rgba(255,255,255,' + Math.max(0, 1 - (k - 3) * 4) + ')'; c.fillRect(0, 0, Wv, Hv); } }
}
function vlArt(key, mk) { const n = vlNight(), k = key + (n ? 'N' : ''); if (!VLS.art[k]) { VA.night(n); VLS.art[k] = mk(); } return VLS.art[k]; }
function vlPut(c, a, x, y, flip) { if (flip) { c.save(); c.translate(x, y); c.scale(-1, 1); c.drawImage(a.o, -a.ox, -a.oy, a.w, a.h); c.restore(); } else c.drawImage(a.o, x - a.ox, y - a.oy, a.w, a.h); }
const VL_ICON = {      // action button pictures (mockup 42: gift / hammer, no words)
  hand: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="9" fill="rgba(255,255,255,.7)"/></svg>',
  build: '<svg viewBox="0 0 40 40"><rect x="18" y="14" width="5" height="22" rx="2" fill="#a8723e" transform="rotate(-35 20 25)"/><rect x="8" y="8" width="20" height="9" rx="3" fill="#9aa3b0" transform="rotate(-35 18 12)"/></svg>',
  gift: '<svg viewBox="0 0 40 40"><rect x="9" y="14" width="22" height="20" rx="3" fill="#e8343a"/><rect x="18" y="14" width="4" height="20" fill="#ffd34d"/><rect x="9" y="21" width="22" height="4" fill="#ffd34d"/><ellipse cx="15" cy="11" rx="5" ry="3" fill="#ffd34d" transform="rotate(-25 15 11)"/><ellipse cx="25" cy="11" rx="5" ry="3" fill="#ffd34d" transform="rotate(25 25 11)"/></svg>',
  orn: '<svg viewBox="0 0 40 40"><circle cx="20" cy="23" r="11" fill="#4dc3ff"/><circle cx="16" cy="19" r="3" fill="rgba(255,255,255,.6)"/><rect x="16" y="9" width="8" height="5" rx="1" fill="#e8c060"/></svg>',
  roll: '<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="13" fill="#fff"/><path d="M9 10q11-6 22 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M27 6l4 4-5 2" fill="#fff"/></svg>',
  sled: '<svg viewBox="0 0 40 40"><path d="M6 24q-1-10 8-10h18q3 0 3 4l-1 6z" fill="#d8323e"/><path d="M4 30h30q4 0 3-4" stroke="#ffd34d" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  photo: '<svg viewBox="0 0 40 40"><rect x="7" y="13" width="26" height="18" rx="4" fill="#fff"/><rect x="15" y="9" width="10" height="6" rx="2" fill="#fff"/><circle cx="20" cy="22" r="6" fill="#3a3f4a"/></svg>' };
VL_ICON.pick = VL_ICON.gift; VL_ICON.take = VL_ICON.gift; VL_ICON.pass = VL_ICON.gift; VL_ICON.deliver = VL_ICON.gift; VL_ICON.hang = VL_ICON.orn;
function vlNpc(c, n) {
  if (n.k === 'elf') vlPut(c, vlArt('elf', () => VA.bake(60, 90, 30, 82, () => VA.elf(0, 0))), n.x, n.y, n.f < 0);
  else vlPut(c, vlArt('deer', () => VA.bake(110, 100, 50, 92, () => VA.deer(0, 0))), n.x, n.y, n.f < 0);
}
function vlNpcOld(c, n) {
  const x = n.x, y = n.y; c.save(); c.translate(x, y); if (n.f < 0) c.scale(-1, 1);
  if (n.k === 'elf') { vlShade(c, 0, 2, 12, 4); c.strokeStyle = '#2fae5a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(0, -14); c.lineTo(5, 0); c.moveTo(0, -14); c.lineTo(0, -28); c.stroke(); vlC(c, '#ffd9c0', 0, -36, 8); c.fillStyle = '#2fae5a'; c.beginPath(); c.moveTo(-8, -40); c.lineTo(12, -58); c.lineTo(8, -38); c.fill(); vlC(c, '#e8343a', 12, -58, 3); }
  else { vlShade(c, 0, 2, 26, 6); c.fillStyle = '#8a5a34'; c.beginPath(); c.ellipse(0, -22, 22, 11, 0, 0, 7); c.fill(); c.fillRect(-16, -18, 5, 18); c.fillRect(12, -18, 5, 18); vlC(c, '#8a5a34', 22, -36, 9); c.fillRect(16, -32, 6, 12); vlC(c, '#ff3b3b', 30, -36, 4); c.strokeStyle = '#6b3b1e'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, -44); c.lineTo(16, -56); c.moveTo(18, -50); c.lineTo(12, -54); c.moveTo(24, -44); c.lineTo(28, -56); c.stroke(); }
  c.restore();
}
function vlEmoArt(c, k, x, y) {
  vlRR(c, '#fff', x - 20, y - 17, 40, 34, 12);
  if (k === 0) { c.strokeStyle = '#e0a020'; c.lineWidth = 3; c.beginPath(); c.arc(x, y + 2, 9, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); vlC(c, '#ffd34d', x, y + 2, 7); }
  else if (k === 1) { vlC(c, '#ffd34d', x, y, 11); vlC(c, '#3a2400', x - 4, y - 3, 1.8); vlC(c, '#3a2400', x + 4, y - 3, 1.8); c.strokeStyle = '#3a2400'; c.lineWidth = 2; c.beginPath(); c.arc(x, y + 1, 5, .3, 2.8); c.stroke(); }
  else if (k === 2) { vlC(c, '#ff4d5a', x - 5, y - 3, 6); vlC(c, '#ff4d5a', x + 5, y - 3, 6); c.fillStyle = '#ff4d5a'; c.beginPath(); c.moveTo(x - 11, y - 1); c.lineTo(x, y + 11); c.lineTo(x + 11, y - 1); c.fill(); }
  else { c.strokeStyle = '#4dc3ff'; c.lineWidth = 2.5; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(x - Math.cos(a) * 10, y - Math.sin(a) * 10); c.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); c.stroke(); } }
}
{ const st = document.createElement('style'); st.textContent = `
#vlWin{position:fixed;inset:0;z-index:64;background:#d9e6f0;outline:none;touch-action:none;user-select:none;-webkit-user-select:none}
#vlWin>canvas{position:absolute;inset:0;display:block}
#vlWin .vlX{position:absolute;right:20px;top:24px;width:48px;height:48px;border:0;border-radius:24px;background:rgba(11,26,18,.85);color:#fff;font:400 24px 'Black Han Sans',sans-serif;cursor:pointer}
#vlWin .vlJoy{position:absolute;left:calc(env(safe-area-inset-left,0px) + 40px);bottom:36px;width:150px;height:150px;border-radius:50%;background:rgba(255,255,255,.25);display:none;touch-action:none}
#vlWin .vlJoy i{position:absolute;left:50%;top:50%;width:66px;height:66px;margin:-33px;border-radius:50%;background:rgba(255,255,255,.8)}
#vlWin .vlB svg{width:58%;height:58%;pointer-events:none}#vlWin .vlB{position:absolute;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.35);box-shadow:inset 0 0 0 3px rgba(255,255,255,.5);color:#fff;font:400 15px 'Black Han Sans','IBM Plex Sans KR',sans-serif;cursor:pointer}
#vlWin .vlAct{right:calc(env(safe-area-inset-right,0px) + 36px);bottom:40px;width:100px;height:100px}
#vlWin .vlAct.on{background:rgba(255,211,77,.6);box-shadow:inset 0 0 0 3px #ffd34d}
#vlWin .vlThrow{right:calc(env(safe-area-inset-right,0px) + 150px);bottom:30px;width:76px;height:76px}
#vlWin .vlEmo{right:calc(env(safe-area-inset-right,0px) + 60px);bottom:156px;width:70px;height:70px;font-size:13px}
#vlWin .vlEmos{position:absolute;right:140px;bottom:160px;display:flex;gap:8px;background:rgba(10,20,30,.75);padding:8px;border-radius:18px}
#vlWin .vlEmos[hidden],#vlWin .vlPan[hidden],#vlWin .vlPhoto[hidden]{display:none}
#vlWin .vlEmos button{width:48px;height:48px;border:0;border-radius:14px;background:#fff;font-size:24px;cursor:pointer}
body:not(.touchUi) #vlWin .vlJoy{display:none}body.touchUi #vlWin .vlJoy{display:block}
@media (max-height:520px){#vlWin .vlX{right:14px;top:16px;width:36px;height:36px;font-size:18px}}
#vlWin .vlPan{position:absolute;inset:0;background:rgba(6,10,20,.55);display:grid;place-items:center;padding:10px}
#vlWin .vlP{position:relative;width:min(840px,96vw);max-height:96vh;overflow:auto;background:linear-gradient(#1a3a2c,#0f2419);border-radius:24px;padding:0 24px 24px;color:#fff;font-family:'Black Han Sans','IBM Plex Sans KR',sans-serif}
#vlWin .vlP h2{margin:0 -24px 26px;padding:18px 0 26px;text-align:center;font-weight:400;font-size:clamp(26px,4vw,36px);background:#e8343a radial-gradient(circle at 22px 100%,#fff 11px,transparent 12px) 0 0/44px 100% repeat-x;border-radius:24px 24px 0 0}
#vlWin .vlPX{position:absolute;right:14px;top:14px;width:44px;height:44px;border:0;border-radius:22px;background:rgba(255,255,255,.18);color:#fff;font:400 24px 'Black Han Sans',sans-serif;cursor:pointer}
#vlWin .vlM{display:flex;gap:16px;flex-wrap:wrap}
#vlWin .vlPW{flex:1 1 240px;background:rgba(0,0,0,.3);border-radius:18px;display:grid;place-items:center;padding:8px}
#vlWin .vlPic{width:100%;max-width:330px;height:auto}
#vlWin .vlR{flex:1 1 280px;display:flex;flex-direction:column;gap:16px}
#vlWin .vlNum{background:rgba(0,0,0,.3);border-radius:18px;padding:20px 22px;text-align:center}
#vlWin .vlNum b{display:block;font-weight:400;font-size:clamp(22px,3vw,32px);margin-bottom:14px}
#vlWin .vlBar{height:22px;background:rgba(0,0,0,.35);border-radius:11px;overflow:hidden}#vlWin .vlBar i{display:block;height:100%;border-radius:11px;background:#3fd18a}
#vlWin .vlTop{flex:1;background:rgba(0,0,0,.3);border-radius:18px;padding:14px 20px;display:flex;flex-direction:column;justify-content:center;gap:10px;min-height:60px}
#vlWin .vlTop div{display:flex;justify-content:space-between;align-items:center;font-size:20px}#vlWin .vlTop b{font-weight:400;display:flex;align-items:center;gap:8px}
#vlWin .rwI{font-size:26px}
#vlWin .vlGv{display:flex;gap:16px;justify-content:center;margin-top:22px}
#vlWin .vlGv button{flex:1;max-width:240px;height:76px;border:0;border-radius:24px;background:#3fd18a;box-shadow:0 6px 0 #2a8a5a;color:#0d3a24;font:400 32px 'Black Han Sans',sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:14px}
#vlWin .vlGv button.gold{background:#ffd34d;box-shadow:0 6px 0 #b8862a;color:#3a2400}#vlWin .vlGv button:disabled{background:#3a4a40;box-shadow:0 6px 0 #2a3a30;color:#8aa;cursor:default}
#vlWin .vlDone{font-size:34px;color:#ffd34d}
#vlWin .vlPhoto{position:absolute;inset:0;background:rgba(6,10,20,.7);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
#vlWin .vlPhoto img{max-width:86vw;max-height:72vh;border:10px solid #fff;border-radius:6px;box-shadow:0 10px 30px #0008}
#vlWin .vlPhoto div{display:flex;gap:14px}#vlWin .vlPhoto a,#vlWin .vlPhoto button{border:0;border-radius:18px;padding:10px 26px;background:#3fd18a;color:#0d3a24;font:400 20px 'Black Han Sans',sans-serif;text-decoration:none;cursor:pointer}#vlWin .vlPhoto button{background:#fff}`; document.head.append(st); }
window.__vl = { st: () => VLS, cos: () => COS };      // test handle
