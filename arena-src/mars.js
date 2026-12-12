/* Christmas on Mars mockup art */
function mxSky(c){const g=c.createLinearGradient(0,0,0,270);g.addColorStop(0,'#1a0a1e');g.addColorStop(.55,'#5a1e2a');g.addColorStop(1,'#b5482c');c.fillStyle=g;c.fillRect(0,0,480,270);}
function paintLobby(W,H){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
let sd=29;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
c.scale(W/480,H/270);const C=(f,x,y,r)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,6.3);c.fill();};
mxSky(c);
for(let i=0;i<140;i++){const x=R()*480,y=R()*150,b=R();C(b>.8?'#ffe9d6':'#c98a8a',x,y,.2+R()*.25);}
/* Earth, far away */
{const h=c.createRadialGradient(70,48,4,70,48,26);h.addColorStop(0,'rgba(120,190,255,.35)');h.addColorStop(1,'rgba(120,190,255,0)');c.fillStyle=h;c.beginPath();c.arc(70,48,26,0,7);c.fill();
C('#3d7fd6',70,48,9);c.fillStyle='#5fc46a';c.beginPath();c.ellipse(67,45,4,2.6,.4,0,7);c.fill();c.beginPath();c.ellipse(74,52,2.6,1.8,-.3,0,7);c.fill();C('rgba(255,255,255,.85)',70,40.5,2.2);}
/* two moons */
C('#a8826a',395,40,7);C('#8f6c57',397,38,1.6);C('#8f6c57',392,43,1.1);C('#c79f86',430,70,3.2);
/* far ridge, near dunes */
c.fillStyle='#7a2a22';c.beginPath();c.moveTo(0,190);for(let x=0;x<=480;x+=20)c.lineTo(x,180-Math.sin(x*.025)*14-Math.sin(x*.07+1)*6);c.lineTo(480,270);c.lineTo(0,270);c.fill();
c.fillStyle='#9a3a26';c.beginPath();c.moveTo(0,215);for(let x=0;x<=480;x+=16)c.lineTo(x,210-Math.sin(x*.018+2)*10);c.lineTo(480,270);c.lineTo(0,270);c.fill();
c.fillStyle='#c4552e';c.beginPath();c.moveTo(0,240);for(let x=0;x<=480;x+=16)c.lineTo(x,236-Math.sin(x*.03+.5)*5);c.lineTo(480,270);c.lineTo(0,270);c.fill();
/* craters */
for(const [x,y,r] of [[60,250,14],[180,258,8],[420,252,12],[300,262,6]]){c.fillStyle='#a8442a';c.beginPath();c.ellipse(x,y,r,r*.3,0,0,7);c.fill();c.fillStyle='#d86a3a';c.beginPath();c.ellipse(x,y-r*.12,r*.75,r*.18,0,0,7);c.fill();}
/* habitat dome with a tree inside (left) */
{const dx=78,dy=214;c.fillStyle='#5b2a2a';c.fillRect(dx-44,dy-2,88,8);
 c.fillStyle='rgba(160,230,255,.18)';c.beginPath();c.arc(dx,dy,42,Math.PI,0);c.fill();
 const tr=(y,w,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(dx,y-22);c.lineTo(dx+w,y);c.lineTo(dx-w,y);c.fill();};
 c.fillStyle='#6b3b1e';c.fillRect(dx-2.5,dy-8,5,8);tr(dy-6,18,'#1f7a4a');tr(dy-16,14,'#26965a');tr(dy-26,10,'#2fb36a');
 const st=(x,y,r)=>{c.fillStyle='#ffd34d';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.fill();};st(dx,dy-49,4.5);
 for(const [x,y,col] of [[-8,-12,'#ff4d5a'],[6,-18,'#4dc3ff'],[-4,-28,'#ffd34d'],[9,-8,'#ff9a3d'],[-12,-5,'#c58cff'],[3,-36,'#ff4d5a']])C(col,dx+x,dy+y,1.6);
 c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(dx-20,dy-26,4,10,.7,0,7);c.fill();
 for(const [x,w,h,col,rb] of [[-30,9,7,'#ff4d5a','#ffd34d'],[22,8,9,'#4dc3ff','#fff'],[30,6,5,'#3fe0c5','#ff4d5a']]){c.fillStyle=col;c.fillRect(dx+x,dy-h,w,h);c.fillStyle=rb;c.fillRect(dx+x+w/2-1,dy-h,2,h);c.fillRect(dx+x,dy-h*.6,w,1.6);}}
/* rocket with a wreath (right) */
{const rx=420,ry=226;c.fillStyle='#e8e4ea';c.beginPath();c.moveTo(rx,ry-80);c.quadraticCurveTo(rx+14,ry-60,rx+13,ry-12);c.lineTo(rx-13,ry-12);c.quadraticCurveTo(rx-14,ry-60,rx,ry-80);c.fill();
 c.fillStyle='#d8323e';c.beginPath();c.moveTo(rx,ry-80);c.quadraticCurveTo(rx+8,ry-72,rx+10,ry-62);c.lineTo(rx-10,ry-62);c.quadraticCurveTo(rx-8,ry-72,rx,ry-80);c.fill();
 c.fillStyle='#d8323e';c.beginPath();c.moveTo(rx-13,ry-30);c.lineTo(rx-24,ry-6);c.lineTo(rx-13,ry-12);c.fill();c.beginPath();c.moveTo(rx+13,ry-30);c.lineTo(rx+24,ry-6);c.lineTo(rx+13,ry-12);c.fill();
 c.fillStyle='#2a8a52';c.beginPath();c.arc(rx,ry-46,8,0,7);c.fill();c.fillStyle='#e8e4ea';c.beginPath();c.arc(rx,ry-46,4.6,0,7);c.fill();for(let i=0;i<6;i++){const a=i*1.05;C('#ff4d5a',rx+Math.cos(a)*6.4,ry-46+Math.sin(a)*6.4,1.1);}
 c.fillStyle='#d8323e';c.beginPath();c.moveTo(rx-2,ry-39);c.lineTo(rx-5,ry-33);c.lineTo(rx,ry-37);c.lineTo(rx+5,ry-33);c.lineTo(rx+2,ry-39);c.fill();
 c.fillStyle='#5b2a2a';c.fillRect(rx-18,ry-12,36,6);}
/* light strings between dome and rocket poles */
for(const [x0,x1,y,s] of [[122,380,150,26],[150,360,172,18]]){for(let i=0;i<=24;i++){const t=i/24,x=x0+(x1-x0)*t,yy=y+Math.sin(t*Math.PI)*s;c.fillStyle='#3a1a1a';c.fillRect(x-.3,yy-.3,.6,.6);C(['#ff4d5a','#ffd34d','#3fe0c5','#4dc3ff','#c58cff'][i%5],x,yy+1.6,1.3);}}
c.fillStyle='#3a1a1a';c.fillRect(120,150,2,66);c.fillRect(379,150,2,80);
/* red dust falling like snow */
for(let i=0;i<120;i++){const x=R()*480,y=R()*260;c.fillStyle=R()>.5?'rgba(255,190,150,.75)':'rgba(255,130,90,.6)';c.beginPath();c.arc(x,y,.35+R()*.6,0,7);c.fill();}
/* text logo: "Christmas on Mars", the o of "on" is a little red planet with a santa hat */
const lx=232,ly=196,F='800 17px "Inter","Rajdhani","IBM Plex Sans KR",sans-serif';c.font=F;const w=s=>c.measureText(s).width;
const parts=['Christmas ','','n Mars'];const ow=11;const tot=w('Christmas ')+ow+w('n Mars');const x0=lx-tot/2;
c.fillStyle='rgba(40,8,14,.55)';c.fillText('Christmas ',x0+1.5,ly+2.5);c.fillText('n Mars',x0+w('Christmas ')+ow+1.5,ly+2.5);
const tg=c.createLinearGradient(0,ly-22,0,ly);tg.addColorStop(0,'#ffffff');tg.addColorStop(1,'#ffd9c8');c.fillStyle=tg;c.fillText('Christmas ',x0,ly);c.fillText('n Mars',x0+w('Christmas ')+ow,ly);
{const ox=x0+w('Christmas ')+ow/2,oy=ly-5.6;c.save();c.translate(ox,oy);c.scale(.66,.66);c.translate(-ox,-oy);C('#e0552e',ox,oy,7.4);c.fillStyle='#b8402a';c.beginPath();c.ellipse(ox-2,oy+2,3,1.4,.3,0,7);c.fill();c.beginPath();c.ellipse(ox+3,oy-2.5,1.8,1,0,0,7);c.fill();
 c.fillStyle='#d8323e';c.beginPath();c.moveTo(ox-7,oy-5.5);c.quadraticCurveTo(ox-1,oy-15,ox+9,oy-12);c.lineTo(ox+6,oy-5);c.fill();c.fillStyle='#fff';c.fillRect(ox-8,oy-7,15.5,3);C('#fff',ox+9.5,oy-12,2.2);c.restore();}
return cv;}
/* season pass backdrop: a red plain with gift pods coming down on parachutes */
function mxPassArt(W,H){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.scale(W/480,H/270);let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};const C=(f,x,y,r)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,6.3);c.fill();};
const g=c.createLinearGradient(0,0,0,270);g.addColorStop(0,'#2a0c16');g.addColorStop(.6,'#6a2224');g.addColorStop(1,'#a8402a');c.fillStyle=g;c.fillRect(0,0,480,270);
for(let i=0;i<90;i++)C('rgba(255,225,205,.7)',R()*480,R()*140,.25+R()*.2);
C('#d06a3a',380,60,34);c.fillStyle='#b8522e';c.beginPath();c.ellipse(370,52,10,5,.3,0,7);c.fill();c.beginPath();c.ellipse(392,72,7,4,-.2,0,7);c.fill();
c.fillStyle='#8a3020';c.beginPath();c.moveTo(0,200);for(let x=0;x<=480;x+=24)c.lineTo(x,196-Math.sin(x*.02)*10);c.lineTo(480,270);c.lineTo(0,270);c.fill();
c.fillStyle='#b44a2a';c.beginPath();c.moveTo(0,232);for(let x=0;x<=480;x+=16)c.lineTo(x,228-Math.sin(x*.035+1)*4);c.lineTo(480,270);c.lineTo(0,270);c.fill();
for(const [x,y,s,col,rb] of [[70,60,1,'#ff4d5a','#ffd34d'],[160,110,.8,'#3fe0c5','#ff4d5a'],[250,40,.9,'#4dc3ff','#fff'],[300,130,.7,'#ffd34d','#d8323e'],[120,170,.6,'#c58cff','#fff']]){
 c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(x,y-22*s,16*s,Math.PI,0);c.fill();c.fillStyle='#ff4d5a';c.beginPath();c.arc(x,y-22*s,16*s,Math.PI,Math.PI*1.33);c.lineTo(x,y-22*s);c.fill();c.beginPath();c.arc(x,y-22*s,16*s,Math.PI*1.66,0);c.lineTo(x,y-22*s);c.fill();
 c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x-14*s,y-22*s,.6,18*s);c.fillRect(x+13.4*s,y-22*s,.6,18*s);
 c.fillStyle=col;c.fillRect(x-7*s,y-5*s,14*s,12*s);c.fillStyle=rb;c.fillRect(x-1.2*s,y-5*s,2.4*s,12*s);c.fillRect(x-7*s,y,14*s,2.2*s);}
for(let i=0;i<70;i++){c.fillStyle='rgba(255,170,130,.6)';c.beginPath();c.arc(R()*480,R()*260,.3+R()*.5,0,7);c.fill();}
return cv;}
/* the five event skins: concept 'mx' */
const MX_SKINS=[['skin_gloves_mx','gloves','우주복 산타 복서','#ff5d5d'],['skin_wizard_mx','wizard','트리 성운 마법사','#3fe08a'],['skin_magiccard_mx','magiccard','선물 상자 마술사','#ffd34d'],['skin_grenade_mx','grenade','화성 루돌프 폭발광','#ff8a3d'],['skin_samurai_mx','samurai','붉은 먼지 사무라이','#e0552e']];
for(const [id,ch,nm,t] of MX_SKINS) COSMETICS[id]={cat:'skin',char:ch,name:nm,price:0,tint:t,fx:'sparkle',lux:1,seasonOnly:true,turkey:1,concept:'mx'};
function mxStar(c,x,y,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}c.fill();}
function mxPersona(c,wid,hx,hy,r,shy){
  const f=(typeof PERSONA_FACE!=='undefined'&&PERSONA_FACE)||1,t=performance.now()/1000;
  switch(wid){
    case 'gloves': c.fillStyle='rgba(190,235,255,.35)';c.beginPath();c.arc(hx,hy,r*1.45,0,7);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.ellipse(hx-f*r*.6,hy-r*.7,r*.25,r*.5,.6*f,0,7);c.fill();
      c.fillStyle='#d8323e';c.beginPath();c.moveTo(hx-r*1.1,hy-r*.6);c.lineTo(hx+r*1.1,hy-r*.6);c.quadraticCurveTo(hx+r*.3,hy-r*2.7,hx-r*1.9,hy-r*1.6);c.closePath();c.fill();
      c.fillStyle='#fff';c.fillRect(hx-r*1.25,hy-r*.85,r*2.5,r*.5);c.beginPath();c.arc(hx-r*1.95,hy-r*1.55,r*.4,0,7);c.fill();
      c.fillStyle='#fff';c.beginPath();c.ellipse(hx,shy+r*.25,r*1.1,r*.45,0,0,7);c.fill();return true;
    case 'wizard': { const b=hy-r*.7; c.fillStyle='#1f7a4a';c.beginPath();c.moveTo(hx,b-r*3.2);c.lineTo(hx+r*1.4,b);c.lineTo(hx-r*1.4,b);c.fill();c.fillStyle='#2fb36a';c.beginPath();c.moveTo(hx,b-r*3.2);c.lineTo(hx+r*.9,b-r*1.2);c.lineTo(hx-r*.9,b-r*1.2);c.fill();
      for(const [x,y,col] of [[-.6,-.3,'#ff4d5a'],[.5,-.7,'#4dc3ff'],[-.2,-1.6,'#ffd34d'],[.3,-2.2,'#c58cff'],[.8,-.15,'#ff9a3d']]){c.fillStyle=col;c.beginPath();c.arc(hx+x*r,b+y*r,r*.18,0,7);c.fill();}
      mxStar(c,hx,b-r*3.3,r*.55,'#ffd34d'); for(let i=0;i<3;i++){const a=t*1.2+i*2.1;c.fillStyle='rgba(180,140,255,.6)';c.beginPath();c.arc(hx+Math.cos(a)*r*2.2,hy+Math.sin(a)*r*1.1,r*.2,0,7);c.fill();} return true; }
    case 'magiccard': { const b=hy-r*.75; c.fillStyle='#d8323e';c.fillRect(hx-r*.95,b-r*1.7,r*1.9,r*1.7);c.fillRect(hx-r*1.4,b-r*.25,r*2.8,r*.35);
      c.fillStyle='#ffd34d';c.fillRect(hx-r*.15,b-r*1.7,r*.3,r*1.7);c.fillRect(hx-r*.95,b-r*1.05,r*1.9,r*.3);
      c.beginPath();c.ellipse(hx-r*.45,b-r*1.95,r*.45,r*.25,-.5,0,7);c.ellipse(hx+r*.45,b-r*1.95,r*.45,r*.25,.5,0,7);c.fill();return true; }
    case 'grenade': c.fillStyle='#7a4a24';for(const s of [-1,1]){c.save();c.translate(hx+s*r*.5,hy-r*.8);c.scale(s,1);c.fillRect(0,-r*1.4,r*.22,r*1.4);c.fillRect(0,-r*1.1,r*.6,r*.2);c.fillRect(r*.1,-r*1.55,r*.45,r*.2);c.restore();}
      { const nx=hx+f*r*.95,ny=hy+r*.1; c.fillStyle='rgba(255,60,60,.35)';c.beginPath();c.arc(nx,ny,r*.55+Math.sin(t*5)*r*.08,0,7);c.fill();c.fillStyle='#ff3b3b';c.beginPath();c.arc(nx,ny,r*.3,0,7);c.fill(); } return true;
    case 'samurai': c.fillStyle='#e0552e';c.beginPath();c.moveTo(hx-r*.9,shy+2);c.quadraticCurveTo(hx-f*r*2.2,shy+Math.sin(t*4)*2,hx-f*r*3.4,shy+r*.9);c.lineTo(hx-f*r*2.9,shy+r*1.4);c.quadraticCurveTo(hx-f*r*1.8,shy+r*.9,hx+r*.6,shy+r*.9);c.fill();
      c.fillStyle='#fff';c.fillRect(hx-r*1.05,hy-r*.95,r*2.1,r*.32);for(let i=0;i<5;i++){c.fillStyle='rgba(255,150,110,.55)';c.beginPath();c.arc(hx-f*(r*1.6+i*r*.7),shy+r*.4+Math.sin(t*3+i)*r*.4,r*(.18+.05*i),0,7);c.fill();} return true;
  }
  return false;
}

/* season 1.1.1 "Christmas on Mars" (user 2026-12-12 "적용", mockup https://claude.ai/artifact/FnQXG6qwxkt5UKjGF1JKYk).
   paintLobby above replaces lobbybg.js's (this file is built after it). The draw shop now sells the 5 mx skins (30 each, TEMP); night skins off sale, owners keep them. */
TK_SKINS.length = 0; for (const [id] of MX_SKINS) TK_SKINS.push([id, 30]);
function knMoon(sz) {      // the season picture (lobby button, draw box): a small red planet in a santa hat
  const cv = document.createElement('canvas'); cv.width = cv.height = sz * 2; cv.style.width = cv.style.height = sz + 'px'; const g = cv.getContext('2d'), s = sz * 2 / 200;
  g.scale(s, s); g.fillStyle = '#e0552e'; g.beginPath(); g.arc(100, 112, 56, 0, 7); g.fill(); g.fillStyle = '#b8402a'; g.beginPath(); g.ellipse(84, 128, 20, 9, .3, 0, 7); g.fill(); g.beginPath(); g.ellipse(124, 104, 11, 6, -.2, 0, 7); g.fill();
  g.fillStyle = '#d8323e'; g.beginPath(); g.moveTo(48, 78); g.lineTo(152, 78); g.quadraticCurveTo(120, 14, 56, 36); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(42, 70, 116, 18); g.beginPath(); g.arc(54, 36, 13, 0, 7); g.fill();
  return cv;
}
(function mxInit() {
  const b = document.getElementById('seasonBtn'); if (b) { b.setAttribute('aria-label', 'Christmas on Mars 시즌'); const sm = b.querySelector('.sT small'); if (sm) sm.textContent = 'Christmas on Mars'; }
  let url = ''; try { url = mxPassArt(960, 540).toDataURL('image/jpeg', .86); } catch (e) { quietErr(e); }
  const st = document.createElement('style');
  st.textContent = '#seasonBtn{border-color:#e0552e!important;background:linear-gradient(180deg,#7a2420,#2a0c10)!important;box-shadow:0 4px 0 #1a0608!important;color:#ffe0d4!important}#seasonBtn .sT small{color:#ffe0d4!important}'
    + '#lobbyPick,.keys{text-shadow:0 0 2px #2a0c10,0 0 3px #2a0c10,0 0 4px #2a0c10,0 0 8px #2a0c10,0 1px 4px rgba(0,0,0,.9)}'      // the lobby lines sit on the white rocket: a dark halo keeps them readable
    + '#tkScreen{background:radial-gradient(ellipse at 30% 0,#8a2a24 0,#3a1014 55%,#1e080a 100%)!important;border-color:#e0552e!important}#tkScreen .tkHead h2{color:#ffe8de}#tkScreen .tkHead h2 i{background:#e0552e;box-shadow:none}#tkScreen .tkHead .sub{color:#e8b4a4}'
    + '#tkScreen .tkBal span{background:#240a0c}#tkScreen .tkBox{background:rgba(36,8,10,.65)}#tkScreen .tkBox h3{color:#ffe8de}#tkScreen .tkBall{background:linear-gradient(160deg,#b03a30,#5a1618)}'
    + '#tkScreen .tkBtn{background:linear-gradient(180deg,#ff7a5c,#c8382c);color:#fff;box-shadow:0 3px 0 #5a1618}#tkScreen .tkBtn.alt{background:#3a1216;color:#ffc4b4;box-shadow:0 3px 0 #1e080a}#tkScreen .tkOdds .bar{background:#3a1216}#tkScreen .tkSk{background:#240a0c}#tkScreen .tkNew{background:#5a1a1e!important;color:#ffe0d4!important}'
    + '#tkScreen .tkSk canvas{background:radial-gradient(circle at 50% 60%,#ff8a5c44,transparent 60%),linear-gradient(180deg,#2a1030,#5a1e2a)}'
    + (url ? '#passScreen.active:not(.mrOn){background:linear-gradient(180deg,rgba(20,6,8,.55),rgba(20,6,8,.78)),url(' + url + ') center/cover no-repeat!important}' : '');
  document.head.append(st);
})();
