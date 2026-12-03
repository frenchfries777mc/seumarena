/* 현상금 사냥꾼 / 흑기사 skins (approved 2026-12-03, mockups https://claude.ai/artifact/A2Ea78iCKeCGSP2p8zvowg and https://claude.ai/artifact/EBJTABGzU73QMQAYxZ4ajV):
   7 shop skins each (bhs1-7 / bks1-7) + the mastery skins mr0-2_<hero>. Each skin has its own look, bullet / swing effect and awakened layers.
   Drawing code is the mockup's (page.html in mockups/newchars-1203/skins), run with its own local c / T. */
{
let c = null, T = 0;
const C=(f,x,y,r)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,6.3);c.fill();};
const P=(f,p)=>{c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();};
const RR=(f,x,y,w,h,r)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r||0);c.fill();};
const L=(s,w,p)=>{c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke();};
const star=(f,x,y,r)=>{const p=[];for(let k=0;k<10;k++){const rr=k%2?r*.45:r,a=-1.5708+k*.6283;p.push(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}P(f,p);};
// ---- hunter
function hunterHat(S){const h=S.hat||['#8a5a2b','#6e4520','#3a2410'];
 c.fillStyle=h[0];c.beginPath();c.moveTo(-17,-57);c.quadraticCurveTo(0,-61,17,-57);c.lineTo(13,-54);c.lineTo(-13,-54);c.closePath();c.fill();
 RR(h[1],-9,-70,18,14,[6,6,1,1]);c.fillStyle=h[2];c.fillRect(-9,-60,18,3);if(S.hatfx)S.hatfx();
 P(S.band||'#d63a2f',[-7,-45,7,-45,0,-38]);}
function hunterBody(S){const p=S.poncho||['#c9853a','#e8b04a'];P(p[0],[-9,-41,9,-41,12,-28,-12,-28]);c.fillStyle=p[1];c.fillRect(-11,-32,22,2);if(S.ponchofx)S.ponchofx();}
function revolver(S){const g=S.gun||['#8a5a2e','#b07a46','#4a4d55','#6b6f78','#5a5e67','#8a8f99','#3a3c43','#2a2b30'];const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};
 c.fillStyle=g[0];c.beginPath();c.moveTo(-1,-1);c.lineTo(3.5,-1);c.quadraticCurveTo(3,4,4.5,8);c.lineTo(-.5,8.5);c.quadraticCurveTo(-2.5,4,-1,-1);c.closePath();c.fill();R(-.2,1,1.2,6,g[1]);
 R(-2,-3.8,8,4.4,g[2]);R(-2,-3.8,8,1.3,g[3]);RR(g[4],5,-4.6,6.5,6.2,2.4);c.fillStyle=g[7];for(const y of[-3,-.6]){c.beginPath();c.arc(8.2,y+.5,.9,0,6.3);c.fill();}R(5,-4.6,6.5,1.2,g[5]);
 R(11,-3.4,11,2.6,g[6]);R(11,-3.4,11,1,g[3]);P(g[7],[-2.5,-3.8,-4.5,-6,-2.8,-6.3,-.6,-3.8]);if(S.gunfx)S.gunfx();}
// ---- knight
function knightCape(S){const k=S.cape||['#1a1230','#5a2fa8'];P(k[0],[-4,-38,5,-38,-6,-4,-24,-2]);P(k[1],[-3,-37,4,-37,-8,-8,-20,-6]);if(S.capefx)S.capefx();}
function knightScarf(S,part){const s=S.scarf||['#2a1d5e','#1c1440','#fff3b0','#b98cff'];
 if(part==='back'){for(const[k,col,y0,len,wd]of[[0,s[0],-43,46,4.5],[1,s[1],-40,36,3.5]]){const pts=[];for(let i=0;i<=12;i++){const u=i/12;pts.push([-4-u*len,y0+Math.sin(T*7-u*5+k*1.3)*3.2*u+u*3*k]);}
  c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y-wd/2):c.moveTo(x,y-wd/2));for(let i=pts.length-1;i>=0;i--)c.lineTo(pts[i][0],pts[i][1]+wd/2*(1-i/20));c.closePath();c.fill();
  for(let i=2;i<=12;i+=2){const[x,y]=pts[i];c.fillStyle=(i+k)%4?s[2]:s[3];c.fillRect(x-.7,y-.7,1.4,1.4);}}}
 else{RR(s[0],-8,-45,16,5,2.5);RR(s[1],-9,-42,6,4,2);c.fillStyle=s[2];c.fillRect(2,-43.5,1.3,1.3);}}
function blade(S){const b=S.blade||['#3a2a55','#8a4cff','#b98cff','#e9d8ff'];c.fillStyle=b[0];c.fillRect(-8,-2,10,4);c.fillStyle=b[1];c.fillRect(2,-7,4,14);
 P(b[2],[6,-5,50,-3,58,0,50,3,6,5]);c.fillStyle=b[3];c.fillRect(6,-1,46,2);if(S.bladefx)S.bladefx();}
const dots=(n,col,x0,y0,w,h,r)=>{let s=3;for(let i=0;i<n;i++){s=s*16807%2147483647;const x=x0+(s%1000)/1000*w;s=s*16807%2147483647;const y=y0+(s%1000)/1000*h;C(col,x,y,r);}};

// shared mastery pieces (concepts fixed by the user: master = red cape + ruby crown, GM = ice-crystal wings, champion = sun halo + star cape)
const redCape=()=>{P('#7a0e14',[-7,-42,7,-42,13,1,-26,3]);P('#c8202c',[-5,-41,5,-41,8,-4,-21,-2]);P('#e8c040',[-8,-43,8,-43,7,-40,-7,-40]);};
const rubyCrown=()=>{P('#e8c040',[-8,-60,-8,-67,-5,-63,-2,-70,0,-64,2,-70,5,-63,8,-67,8,-60]);C('#c8102c',0,-62.5,1.8);C('#ff6a7a',-.5,-63,.6);C('#c8102c',-5,-62,1);C('#c8102c',5,-62,1);};
const iceWings=()=>{for(const sd of[-1,1]){c.save();c.scale(sd,1);const sh=[[4,-44,30,-72,22,-50],[4,-42,40,-56,24,-40],[4,-40,34,-34,20,-32],[6,-46,16,-80,14,-56]];sh.forEach((t,k)=>{P(k%2?'rgba(150,220,255,.85)':'rgba(210,240,255,.9)',t);});L('#ffffff',.6,[6,-45,28,-68]);L('#ffffff',.6,[6,-43,36,-55]);c.restore();}};
const sunHalo=()=>{c.save();c.globalAlpha=.9;const g=c.createRadialGradient(0,-52,6,0,-52,24);g.addColorStop(0,'rgba(255,240,160,.95)');g.addColorStop(1,'rgba(255,170,40,0)');c.fillStyle=g;c.beginPath();c.arc(0,-52,24,0,6.3);c.fill();c.restore();
 c.strokeStyle='#ffd34d';c.lineWidth=1.6;c.beginPath();c.arc(0,-52,15,0,6.3);c.stroke();for(let k=0;k<12;k++){const a=k*.5236;L('#ffd34d',1.2,[Math.cos(a)*17,-52+Math.sin(a)*17,Math.cos(a)*21,-52+Math.sin(a)*21]);}};
const starCape=()=>{P('#141a4a',[-7,-42,7,-42,15,2,-28,4]);P('#2a3a8a',[-5,-41,5,-41,9,-3,-22,-1]);for(const[x,y,r]of[[-14,-8,1.6],[-6,-18,1.2],[-18,-2,1],[2,-30,1],[-10,-26,.9],[4,-10,1.3]])star('#ffd34d',x,y,r);};
const sunBg=()=>{c.globalAlpha=.18;for(let i=0;i<16;i++){c.save();c.translate(600,270);c.rotate(i*.3927);P('#ffd34d',[0,0,-50,-700,50,-700]);c.restore();}c.globalAlpha=1;};
const frostBg=()=>{for(let i=0;i<40;i++){c.save();c.translate((i*211)%1280,(i*131)%720);c.rotate(i);L('rgba(220,245,255,.5)',2,[-8,0,8,0]);L('rgba(220,245,255,.5)',2,[0,-8,0,8]);c.restore();}};
const SK={
// ===== 현상금 사냥꾼 상점 7 (모양까지 다름)
bh1:{bg:['#e8a95a','#6a3a1a'],bgfx:()=>{for(const[x,h]of[[150,300],[1100,360],[980,220]]){RR('#3c8a3a',x-25,720-h,50,h,25);RR('#3c8a3a',x-70,720-h*.7,30,h*.35,15);RR('#3c8a3a',x+40,720-h*.8,30,h*.3,15);}},
 hatDraw:()=>{RR('#4f9a3a',-6,-82,12,26,6);RR('#4f9a3a',-13,-76,6,12,3);RR('#4f9a3a',7,-79,6,12,3);for(const[x,y]of[[-2,-78],[2,-70],[-2,-64],[9,-75],[-11,-72]])L('#e8f5d0',.6,[x,y,x+1.5,y-1]);C('#ff6fa0',0,-83,3);C('#ffd1e3',0,-83,1.2);},
 band:'#ff6fa0',poncho:['#d8a050','#3c8a3a'],ponchofx:()=>{for(let x=-10;x<=10;x+=4)P('#3c8a3a',[x,-30,x+2,-26,x+4,-30]);},
 gunDraw:()=>{RR('#8a6a3a',-1,-1,4.5,9,2);RR('#4f9a3a',-2,-4.5,24,5,2.5);for(const x of[3,9,15,20])L('#e8f5d0',.5,[x,-4.5,x+.8,-5.6]);C('#ff6fa0',23,-2,2.6);C('#ffd1e3',23,-2,1);}},
bh2:{bg:['#c42a36','#3a0610'],bgfx:()=>{for(let i=0;i<12;i++){c.fillStyle=i%2?'#e8c040':'#c42a36';c.beginPath();c.moveTo(600,-40);c.lineTo(i*110-40,720);c.lineTo(i*110+70,720);c.fill();}c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,1280,720);for(let i=0;i<50;i++)RR(['#ffd34d','#4dd0ff','#ff6fa0','#7fe36a'][i%4],(i*197)%1280,(i*89)%600,10,5,1);},
 hatDraw:()=>{RR('#16161c',-12,-58,24,3,1.5);RR('#16161c',-8,-82,16,25,2);RR('#c42a36',-8,-62,16,3);star('#e8c040',4,-75,2.4);},
 band:'#e8c040',poncho:['#c42a36','#e8c040'],ponchofx:()=>{P('#c42a36',[-10,-30,-14,-14,-8,-28]);P('#c42a36',[10,-30,14,-14,8,-28]);for(const y of[-38,-34,-30])C('#e8c040',0,y,.9);P('#e8c040',[-9,-41,-3,-41,0,-37]);P('#e8c040',[9,-41,3,-41,0,-37]);},
 gunfx:()=>{for(let k=0;k<6;k++){const a=k*1.047;L(['#ffd34d','#4dd0ff','#ff6fa0'][k%3],1,[24+Math.cos(a)*2,-2+Math.sin(a)*2,24+Math.cos(a)*6,-2+Math.sin(a)*6]);}},gun:['#e8c040','#fff0a0','#c42a36','#ff6a74','#e8c040','#fff6c0','#8a1a24','#3a0a10']},
bh3:{bg:['#2a3a4a','#05080c'],bgfx:()=>{c.strokeStyle='rgba(77,208,255,.15)';c.lineWidth=2;for(let x=0;x<1280;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x,720);c.stroke();}for(let y=0;y<720;y+=64){c.beginPath();c.moveTo(0,y);c.lineTo(1280,y);c.stroke();}},
 hatDraw:()=>{RR('#a8b4c0',-11,-63,22,18,4);RR('#0c1218',-9,-58,18,6,3);c.fillStyle='#4dd0ff';c.fillRect(-7,-56.5,14,2.5);L('#a8b4c0',1.2,[6,-63,9,-72]);C('#ff4a4a',9,-73,1.6);RR('#c8d2dc',-12,-66,24,3,1.5);star('#e8c040',-5,-49.5,1.8);},
 band:'#a8b4c0',poncho:['#7f8a96','#4dd0ff'],ponchofx:()=>{RR('#c8d2dc',-6,-40,12,8,2);C('#4dd0ff',0,-36,1.8);for(const x of[-11,11])C('#c8d2dc',x,-40,2.6);},
 gunDraw:()=>{RR('#7f8a96',-2,-1,4.5,8,1.5);RR('#c8d2dc',-3,-5,14,6.5,2);for(const x of[2,5,8])RR('#4dd0ff',x,-4,1.4,4.5,.5);RR('#a8b4c0',11,-4,10,4,1.5);c.globalAlpha=.7;C('#4dd0ff',22,-2,2.6);c.globalAlpha=1;}},
bh4:{bg:['#1f3a3a','#020808'],bgfx:()=>{c.globalAlpha=.2;for(let i=0;i<6;i++)C('#9affd8',(i*277)%1280,500+(i*53)%200,80);c.globalAlpha=1;},body:'rgba(170,255,220,.55)',
 legs:col=>{c.save();const g=c.createLinearGradient(0,-24,0,0);g.addColorStop(0,'rgba(170,255,220,.6)');g.addColorStop(1,'rgba(170,255,220,0)');c.fillStyle=g;c.beginPath();c.moveTo(-5,-24);c.quadraticCurveTo(-12,-10,-6,0);c.quadraticCurveTo(0,-6,4,2);c.quadraticCurveTo(10,-10,5,-24);c.fill();c.restore();},
 face:()=>{C('#e8fff6',0,-52,8.5);C('#0a1a1a',-3,-53,2.2);C('#0a1a1a',3,-53,2.2);c.fillStyle='#0a1a1a';for(let x=-3;x<=3;x+=2)c.fillRect(x-.4,-48,.8,2);},
 hat:['#2a3a3a','#1a2a2a','#9affd8'],band:'#2a3a3a',poncho:['rgba(40,70,70,.85)','#9affd8'],ponchofx:()=>{for(const[x,y]of[[-10,-29],[-4,-28.5],[3,-29],[9,-28]])P('rgba(40,70,70,.85)',[x-2,y,x+2,y,x,y+5]);L('#6a8a8a',.9,[-9,-40,-12,-34,-9,-30,-12,-26]);},
 gunDraw:()=>{c.globalAlpha=.85;revolver({gun:['#2a4a44','#3a6a5a','#4a8a7a','#9affd8','#3a7a6a','#c8fff0','#2a5a4a','#0a2a2a']});c.globalAlpha=.35;C('#9affd8',23,-2,4);c.globalAlpha=1;}},
bh5:{bg:['#3a2a1a','#0a0602'],bgfx:()=>{c.fillStyle='#2a1a0e';c.fillRect(0,0,140,720);c.fillRect(1140,0,140,720);c.fillRect(0,0,1280,90);for(let i=0;i<16;i++)C('#ffd34d',(i*251)%1280,620+(i*37)%90,6+i%3*3);},
 hatDraw:()=>{c.fillStyle='#e0a020';c.beginPath();c.arc(0,-58,10,Math.PI,0);c.fill();RR('#c88a10',-12,-59,24,3,1.5);RR('#5a3a10',-3,-68,6,4,1.5);C('#fff6c0',0,-65,2.6);c.globalAlpha=.3;P('#fff6c0',[2,-67,34,-78,34,-52]);c.globalAlpha=1;},
 back:()=>{L('#8a5a2e',1.8,[-8,-46,8,-14]);P('#a8b0b8',[-12,-46,-4,-50,4,-46,-4,-44]);},band:'#3a7ad6',poncho:['#4a6a9a','#e0a020'],ponchofx:()=>{L('#e0a020',1.2,[-7,-41,-7,-28]);L('#e0a020',1.2,[7,-41,7,-28]);C('#ffd34d',-4,-32,1.4);},gun:['#5a3a1a','#8a5a2e','#a8b0b8','#e8eef4','#8a929a','#ffffff','#e0a020','#3a2410']},
bh6:{bg:['#3a0a5a','#05020f'],bgfx:()=>{for(let i=0;i<10;i++){c.strokeStyle='rgba(255,80,200,'+(.15+i*.03)+')';c.lineWidth=2;c.beginPath();c.moveTo(0,560+i*14);c.lineTo(1280,560+i*14);c.stroke();}C('#ff4fd8',600,240,120);c.fillStyle='#3a0a5a';for(let i=0;i<5;i++)c.fillRect(480,230+i*22,240,7);},
 hatDraw:()=>{RR('#1a0a2a',-10,-56,20,5,2.5);c.fillStyle='#2de2ff';c.fillRect(-9,-55,18,1.4);c.fillStyle='#1a0a2a';c.beginPath();c.moveTo(-8,-60);c.quadraticCurveTo(0,-74,8,-60);c.fill();L('#ff4fd8',1.2,[-6,-62,6,-66]);},
 band:'#2de2ff',poncho:['#2a1a4a','#ff4fd8'],ponchofx:()=>{P('#2a1a4a',[-9,-41,-16,-39,-12,-34]);P('#2a1a4a',[9,-41,16,-39,12,-34]);L('#ff4fd8',.8,[-16,-39,-12,-34]);L('#2de2ff',.8,[16,-39,12,-34]);},
 gunDraw:()=>{RR('#2a1a4a',-1,-1,4,8,1.5);c.strokeStyle='#ff4fd8';c.lineWidth=1.6;c.beginPath();c.roundRect(-2,-4.5,12,6,2);c.stroke();c.strokeStyle='#2de2ff';c.beginPath();c.moveTo(10,-2);c.lineTo(22,-2);c.stroke();c.globalAlpha=.4;C('#2de2ff',22,-2,3);c.globalAlpha=1;}},
bh7:{bg:['#d8ecf8','#5a7a96'],bgfx:frostBg,
 hatDraw:()=>{c.fillStyle='#e8eef3';c.beginPath();c.arc(0,-59,11,Math.PI,0);c.fill();RR('#b08a5a',-11,-61,22,4,2);RR('#b08a5a',-12,-60,4,11,2);RR('#b08a5a',8,-60,4,11,2);for(let x=-10;x<=10;x+=3)C('#f4f8fb',x,-61,1.6);},
 back:()=>{for(const[k,y]of[[0,-43],[1,-40]])P(k?'#4a90c8':'#7ab8e8',[-4,y-2,-22,y+2-k*2,-24,y+6,-4,y+2]);},band:'#7ab8e8',poncho:['#f4f8fb','#7ab8e8'],ponchofx:()=>{RR('#7ab8e8',-9,-42,18,4,2);for(let x=-10;x<=10;x+=4)C('#ffffff',x,-28.5,1.6);},
 gunDraw:()=>{revolver({gun:['#7ab8e8','#c8e6fa','#a8c4d8','#ffffff','#bcd8ec','#ffffff','#90b0c8','#4a7090']});for(const x of[13,17,21])P('#e8f6ff',[x,-1,x+2,-1,x+1,3]);}},
// ===== 현상금 사냥꾼 마스터리 (정해진 컨셉)
bh8:{bg:['#6a1018','#160204'],back:redCape,hatDraw:()=>{hunterHat({hat:['#5a1a1a','#4a1010','#e8c040']});rubyCrown();},band:'#c8202c',poncho:['#8a1a1a','#e8c040'],gun:['#4a1a1a','#8a3a3a','#e8c040','#fff0a0','#c8202c','#ff6a7a','#e8c040','#3a1010']},
bh9:{bg:['#9ad4f0','#1a3a5a'],bgfx:frostBg,back:iceWings,hat:['#c8e6fa','#a8d0ec','#ffffff'],band:'#7ab8e8',poncho:['#d8eef8','#7ab8e8'],gun:['#7ab8e8','#c8e6fa','#bcdcf0','#ffffff','#a8d0ec','#ffffff','#9ac8e8','#4a7090'],gunfx:()=>{P('rgba(220,245,255,.9)',[12,-4,20,-6,22,-2,14,-1]);}},
bh10:{bg:['#6a3a0a','#120602'],bgfx:sunBg,back:()=>{sunHalo();starCape();},hat:['#2a2a6a','#1a1a4a','#ffd34d'],band:'#ffd34d',poncho:['#141a4a','#ffd34d'],ponchofx:()=>{star('#ffd34d',0,-35,3);},gun:['#1a1a4a','#3a3a8a','#ffd34d','#ffffff','#e0a020','#ffffff','#ffd34d','#ff7a2a']},
// ===== 흑기사 상점 7 (모양까지 다름)
bk1:{bg:['#ffb07a','#6a2a5a'],bgfx:()=>{C('rgba(255,230,170,.6)',600,720,260);},head:()=>{for(let k=0;k<5;k++){c.save();c.translate(0,-60);c.rotate(-.9+k*.25);P(['#ff5a3a','#ff8a3a','#ffc04a','#ff8a3a','#ff5a3a'][k],[-1.5,0,0,-16,1.5,0]);c.restore();}},cape:['#6a2a5a','#ff8a5a'],scarf:['#ffb36a','#e07a4a','#fff6d0','#ff5a7a'],
 bladeDraw:()=>{c.fillStyle='#6a2a5a';c.fillRect(-8,-2,10,4);for(let k=0;k<7;k++){c.save();c.translate(4,0);c.rotate(-1.4+k*.47);P('#ffc04a',[0,-1,9,0,0,1]);c.restore();}P('#ff8a5a',[6,-5,52,-2,60,0,52,2,6,5]);P('#fff2dc',[6,-1,54,-.3,54,.3,6,1]);}},
bk2:{bg:['#0f3a3a','#02100f'],bgfx:()=>{for(let i=0;i<4;i++){c.globalAlpha=.25;c.strokeStyle=['#3affb0','#3ae0ff','#7a5aff','#3affb0'][i];c.lineWidth=40;c.beginPath();c.moveTo(0,120+i*40);c.bezierCurveTo(400,40+i*30,800,220+i*30,1280,100+i*40);c.stroke();}c.globalAlpha=1;},cape:['#0a2a2a','#2ad6a0'],
 back:()=>{for(let k=0;k<3;k++){c.strokeStyle=['rgba(58,255,176,.8)','rgba(58,224,255,.7)','rgba(122,90,255,.7)'][k];c.lineWidth=2.4;c.beginPath();c.moveTo(-2,-44+k);for(let i=1;i<=10;i++)c.lineTo(-2-i*5.5,-44+k*2+Math.sin(i*.9+k)*4);c.stroke();}},scarf:['#1a6a6a','#0a3a3a','#c8fff0','#3affb0'],
 bladeDraw:()=>{c.fillStyle='#0a2a2a';c.fillRect(-8,-2,10,4);c.fillStyle='#2ad6a0';c.fillRect(2,-6,3,12);c.globalAlpha=.75;c.fillStyle='#7affd8';c.beginPath();c.moveTo(6,-4);for(let x=6;x<=56;x+=5)c.lineTo(x,-4+Math.sin(x*.25)*1.6);c.lineTo(60,0);for(let x=56;x>=6;x-=5)c.lineTo(x,4+Math.sin(x*.25)*1.6);c.fill();c.globalAlpha=1;}},
bk3:{bg:['#3a1a10','#0a0404'],bgfx:()=>{for(let i=0;i<30;i++)C('rgba(255,120,40,'+(.2+i%4*.15)+')',(i*173)%1280,(i*97)%720,2+i%3);},cape:['#141016','#2a1a1a'],capefx:()=>{L('#ff6a1a',.9,[-6,-30,-10,-20,-8,-12]);},
 head:()=>{for(const s of[-1,1]){P('#2a2226',[s*4,-44,s*13,-46,s*14,-38,s*6,-38]);L('#ff6a1a',.6,[s*8,-45,s*10,-41]);}},scarf:['#1a1416','#0c0a0c','#ff8a2a','#ff4a1a'],
 bladeDraw:()=>{c.fillStyle='#141016';c.fillRect(-8,-2,10,4);P('#2a1e22',[2,-8,6,-6,6,6,2,8]);P('#1c1618',[6,-5,14,-7,22,-4,30,-7,40,-3,48,-6,60,0,48,5,38,3,28,6,18,4,10,6,6,5]);L('#ff6a1a',.9,[8,0,16,-2,24,1,34,-1,46,1]);}},
bk4:{bg:['#0a2a5a','#020818'],bgfx:()=>{for(let i=0;i<25;i++){c.strokeStyle='rgba(160,220,255,.35)';c.lineWidth=2;c.beginPath();c.arc((i*173)%1280,(i*97)%720,4+i%4*3,0,6.3);c.stroke();}},cape:['#081a3a','#1a5ab0'],
 head:()=>{for(const s of[-1,1]){L('#ff7a6a',1.4,[s*5,-59,s*8,-66]);L('#ff7a6a',1,[s*7,-63,s*10,-64]);L('#ff7a6a',1,[s*8,-66,s*7,-70]);}},scarf:['#1a4a8a','#0a2a5a','#bfe8ff','#5ac8ff'],
 bladeDraw:()=>{c.fillStyle='#081a3a';c.fillRect(-8,-2,10,4);P('#2a8ad6',[2,-7,7,-4,7,4,2,7]);P('#5ac8ff',[7,-4,30,-3,62,0,30,3,7,4]);c.fillStyle='#d8f4ff';c.fillRect(8,-.8,40,1.6);for(const x of[14,26,38])C('rgba(200,240,255,.9)',x,-8,1.2);}},
bk5:{bg:['#3a1a3a','#0c040c'],bgfx:()=>{for(let i=0;i<40;i++){c.save();c.translate((i*211)%1280,(i*137)%720);c.rotate(i);c.fillStyle='rgba(255,170,200,.6)';c.beginPath();c.ellipse(0,0,9,5,0,0,6.3);c.fill();c.restore();}},cape:['#2a0e24','#c2507a'],
 head:()=>{for(let k=0;k<5;k++){const a=k*1.2566;c.fillStyle='#ffb8d0';c.beginPath();c.ellipse(6+Math.cos(a)*2,-59+Math.sin(a)*2,2,1.2,a,0,6.3);c.fill();}C('#ffe14d',6,-59,.9);},
 ponchofx:0,capefx:()=>{RR('#c2507a',-9,-34,18,4,1);P('#c2507a',[-9,-32,-16,-22,-12,-22,-6,-30]);},scarf:['#ff9ab8','#d86a8e','#ffffff','#ffd1e0'],
 bladeDraw:()=>{c.fillStyle='#2a0e24';c.fillRect(-8,-2,10,4);c.fillStyle='#ffc0d6';c.beginPath();c.ellipse(3,0,2.5,5,0,0,6.3);c.fill();c.fillStyle='#e8e6f0';c.beginPath();c.moveTo(5,-2);c.quadraticCurveTo(32,-7,60,-4);c.quadraticCurveTo(32,-2,5,2);c.fill();L('#ff7aa8',.6,[8,-1.5,56,-4.5]);}},
bk6:{bg:['#cfe6f5','#3a5a7a'],bgfx:frostBg,cape:['#5a7a9a','#e8f4ff'],head:()=>{for(const s of[-1,1]){P('#dff2ff',[s*5,-42,s*16,-50,s*12,-41]);P('#a8d8ff',[s*6,-41,s*14,-44,s*11,-38]);}},scarf:['#f4faff','#c8dcec','#7ab8e8','#ffffff'],
 bladeDraw:()=>{c.fillStyle='#5a7a9a';c.fillRect(-8,-2,10,4);P('#a8d8ff',[2,-8,7,-3,7,3,2,8]);P('#dff2ff',[7,-4,18,-6,26,-3,36,-6,46,-2,62,0,46,3,36,6,26,3,18,6,7,4]);for(const x of[16,28,40])P('#ffffff',[x,-5,x+2,-10,x+4,-5]);}},
bk7:{bg:['#1a1406','#000000'],bgfx:()=>{c.globalAlpha=.5;C('#ffd34d',600,240,170);c.globalAlpha=1;C('#ffd34d',600,240,150);C('#000000',612,236,146);},cape:['#000000','#2a2208'],capefx:()=>{L('#ffd34d',.8,[-4,-37,-20,-6]);},
 face:()=>{c.strokeStyle='#ffd34d';c.lineWidth=1.1;c.beginPath();c.arc(0,-52,9.2,-2.4,1);c.stroke();},scarf:['#0a0a0a','#1a1a1a','#ffd34d','#ffb020'],
 bladeDraw:()=>{c.fillStyle='#0a0a0a';c.fillRect(-8,-2,10,4);c.strokeStyle='#ffd34d';c.lineWidth=1.4;c.beginPath();c.arc(4,0,5,0,6.3);c.stroke();C('#000',4,0,3.6);P('#111111',[9,-4,52,-3,60,0,52,3,9,4]);L('#ffd34d',.7,[9,-3.6,56,-1.5]);L('#ffd34d',.7,[9,3.6,56,1.5]);}},
// ===== 흑기사 마스터리 (정해진 컨셉)
bk8:{bg:['#6a1018','#160204'],back:redCape,head:rubyCrown,cape:['#5a0a10','#c8202c'],scarf:['#8a1a20','#5a0a10','#ffd34d','#ff6a7a'],blade:['#5a0a10','#e8c040','#c8202c','#ff9aa4'],bladefx:()=>{C('#c8102c',4,0,2);}},
bk9:{bg:['#9ad4f0','#1a3a5a'],bgfx:frostBg,back:iceWings,cape:['#4a7a9a','#c8e6fa'],scarf:['#a8d0ec','#7ab8e8','#ffffff','#e0f4ff'],blade:['#4a7a9a','#a8d8ff','#dff2ff','#ffffff']},
bk10:{bg:['#6a3a0a','#120602'],bgfx:sunBg,back:()=>{sunHalo();starCape();},cape:['#141a4a','#2a3a8a'],capefx:()=>{for(const[x,y,r]of[[-14,-8,1.6],[-6,-18,1.2],[-18,-2,1],[-10,-26,.9]])star('#ffd34d',x,y,r);},scarf:['#2a3a8a','#141a4a','#ffd34d','#ffffff'],blade:['#141a4a','#ffd34d','#ffe9a0','#ffffff']},
};
const E=(f,x,y,rx,ry,a)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,a||0,0,6.3);c.fill();};
const glow=(col,x,y,r,a)=>{c.save();c.globalAlpha=a||1;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,6.3);c.fill();c.restore();};
const ring=(col,w,x,y,r)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,6.3);c.stroke();};
const orbit=(n,r,cy,fn)=>{for(let i=0;i<n;i++){const a=i*6.283/n+.3;c.save();c.translate(Math.cos(a)*r,cy+Math.sin(a)*r*.55);fn(i,a);c.restore();}};
const FX={
// ---------- bounty: shot = bullet (points +x), tr = trail piece, aw = awakened layers (figure space)
bh1:{shot:()=>{P('#3c8a3a',[-9,-2.6,7,-1.4,13,0,7,1.4,-9,2.6]);for(const x of[-5,-1,3])L('#e8f5d0',.7,[x,-2,x+2,-4.5]),L('#e8f5d0',.7,[x,2,x+2,4.5]);for(let k=0;k<5;k++)E('#ff6fa0',-9+Math.cos(k*1.256)*2.2,Math.sin(k*1.256)*2.2,1.8,1,k*1.256);C('#ffe14d',-9,0,1);},
 tr:i=>{E('#ff9fc0',0,(i%2?3:-3),2.2,1.1,i);},
 aw:{tint:'rgba(255,120,170,.18)',back:()=>{for(const[x,h,s]of[[-26,46,1],[24,52,-1]]){RR('#4f9a3a',x-4,-h,8,h,4);RR('#4f9a3a',x+s*4,-h*.7,10*s,4,2);RR('#4f9a3a',x+s*12-2,-h*.7-12,4,14,2);C('#ff6fa0',x,-h-2,4);C('#ffe14d',x,-h-2,1.5);}},
  front:()=>{for(const[x,y]of[[-14,-70],[16,-62],[-18,-30],[18,-24],[0,-88]]){for(let k=0;k<5;k++)E('#ff6fa0',x+Math.cos(k*1.256)*2,y+Math.sin(k*1.256)*2,1.8,1,k*1.256);C('#ffe14d',x,y,.9);}}}},
bh2:{shot:()=>{c.save();c.rotate(.4);star('#ffd34d',0,0,7);star('#c42a36',0,0,3.5);c.restore();L('#4dd0ff',1,[-6,-5,-14,-7]);L('#ff6fa0',1,[-6,5,-14,7]);},
 tr:i=>{RR(['#ffd34d','#4dd0ff','#ff6fa0','#7fe36a'][i%4],-1.5,(i%2?4:-4),3,1.6,.4);},
 aw:{tint:'rgba(0,0,0,.35)',back:()=>{c.save();c.globalAlpha=.35;P('#fff6c0',[-6,-130,6,-130,40,4,-40,4]);c.restore();for(const[x,y,col]of[[-24,-74,'#c42a36'],[-30,-60,'#4dd0ff'],[26,-80,'#ffd34d'],[32,-64,'#7fe36a']]){L('#fff',.4,[x,y+5,x*.5,-30]);E(col,x,y,4,5);}},
  front:()=>{for(let i=0;i<24;i++)RR(['#ffd34d','#4dd0ff','#ff6fa0','#7fe36a'][i%4],-36+(i*29)%72,-96+(i*37)%96,2.4,1.2,.3);}}},
bh3:{shot:()=>{RR('#4dd0ff',-10,-1.4,20,2.8,1.4);RR('#e8ffff',-8,-.6,16,1.2,.6);L('#4dd0ff',.8,[-12,-3,-12,3]);L('#4dd0ff',.8,[12,-3,12,3]);},
 tr:i=>{c.globalAlpha*=.8;c.fillStyle='#4dd0ff';c.fillRect(-1.4,(i%3-1)*3,2.8,2.8);},
 aw:{tint:'rgba(0,60,90,.3)',back:()=>{c.strokeStyle='rgba(77,208,255,.7)';c.lineWidth=.8;for(let i=0;i<14;i++){const a=i*.449;const x=Math.cos(a)*30,y=-40+Math.sin(a)*30;c.beginPath();for(let k=0;k<6;k++){const b=k*1.047;c.lineTo(x+Math.cos(b)*4.5,y+Math.sin(b)*4.5);}c.closePath();c.stroke();}},
  front:()=>{c.save();c.globalAlpha=.6;P('#4dd0ff',[-7,-56,-60,-80,-60,-70]);P('#4dd0ff',[7,-56,60,-80,60,-70]);c.restore();for(let i=0;i<10;i++){c.fillStyle='#e8ffff';c.fillRect(-30+i*6.5,-8+(i%2)*3,1.4,1.4);}}}},
bh4:{shot:()=>{c.save();c.globalAlpha=.85;c.fillStyle='#e8fff6';c.beginPath();c.arc(4,0,5,-1.57,1.57,true);c.lineTo(-10,5);c.lineTo(-7,2);c.lineTo(-11,0);c.lineTo(-7,-2);c.lineTo(-10,-5);c.closePath();c.fill();c.restore();C('#0a1a1a',4,-1.8,1);C('#0a1a1a',4,1.8,1);},
 tr:i=>{c.globalAlpha*=.5;C('#9affd8',0,0,2.6-i*.25);},
 aw:{tint:'rgba(0,30,30,.45)',back:()=>{orbit(6,30,-44,(i,a)=>{c.globalAlpha=.75;c.fillStyle='#e8fff6';c.beginPath();c.arc(0,-2,4,Math.PI,0);c.lineTo(4,4);c.lineTo(1.5,2.5);c.lineTo(0,4);c.lineTo(-1.5,2.5);c.lineTo(-4,4);c.fill();c.globalAlpha=1;C('#0a1a1a',-1.4,-2,.7);C('#0a1a1a',1.4,-2,.7);});},
  front:()=>{L('rgba(154,255,216,.8)',1,[-20,-10,-12,-16,-4,-12,4,-18,12,-12,20,-18]);glow('rgba(154,255,216,.6)',0,-52,16,.8);}}},
bh5:{shot:()=>{P('#e0a020',[-6,-4,2,-5,7,-2,6,3,0,5,-7,3]);P('#ffd34d',[-4,-3,2,-4,5,-1,0,1,-5,0]);C('#fff6c0',1,-2.5,.9);},
 tr:i=>{c.fillStyle=i%2?'#ffd34d':'#8a6a3a';c.fillRect(-1,(i%2?2.5:-2.5),2,2);},
 aw:{tint:'rgba(40,20,0,.4)',back:()=>{glow('rgba(255,220,120,.9)',0,-56,44,.7);orbit(5,32,-40,(i)=>{P(['#4dd0ff','#e8433a','#7fe36a','#b98cff','#ffd34d'][i],[0,-4,3.5,0,0,4,-3.5,0]);P('rgba(255,255,255,.6)',[0,-4,1.5,-1,0,0]);});},
  front:()=>{c.save();c.translate(-22,-20);c.rotate(-.7);L('#8a5a2e',2,[0,0,0,-22]);P('#a8b0b8',[-8,-22,0,-26,8,-22,0,-20]);c.restore();}}},
bh6:{shot:()=>{ring('#ff4fd8',1.6,0,0,4.5);ring('#2de2ff',1,0,0,2);L('#ff4fd8',1.2,[-5,0,-14,0]);},
 tr:i=>{L(i%2?'#ff4fd8':'#2de2ff',.9,[-3,(i%2?2:-2),3,(i%2?2:-2)]);},
 aw:{tint:'rgba(30,0,50,.45)',back:()=>{for(let i=0;i<9;i++){const h=8+((i*7)%5)*6;RR(i%2?'#ff4fd8':'#2de2ff',-34+i*8,-h,5,h,1);}},
  front:()=>{c.save();c.globalAlpha=.45;c.translate(-2.5,0);c.strokeStyle='#ff4fd8';c.lineWidth=1.2;c.beginPath();c.arc(0,-52,10,0,6.3);c.moveTo(0,-42);c.lineTo(0,-22);c.lineTo(-7,0);c.moveTo(0,-22);c.lineTo(7,0);c.stroke();c.translate(5,0);c.strokeStyle='#2de2ff';c.beginPath();c.arc(0,-52,10,0,6.3);c.moveTo(0,-42);c.lineTo(0,-22);c.lineTo(-7,0);c.moveTo(0,-22);c.lineTo(7,0);c.stroke();c.restore();}}},
bh7:{shot:()=>{C('#ffffff',0,0,5);C('#d8ecf8',1,1,3.4);C('#ffffff',-1,-1.4,2);for(const y of[-3,3])L('rgba(255,255,255,.7)',1,[-5,y,-13,y*1.4]);},
 tr:i=>{c.save();c.rotate(i);for(let k=0;k<3;k++){c.rotate(1.047);L('#ffffff',.5,[-2,0,2,0]);}c.restore();},
 aw:{tint:'rgba(200,230,255,.3)',back:()=>{c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.4;for(let k=0;k<4;k++){c.beginPath();c.arc(0,-40,22+k*6,k,k+2.4);c.stroke();}c.save();c.globalAlpha=.5;c.fillStyle='#4a6a8a';c.beginPath();c.moveTo(-14,-58);c.lineTo(-8,-78);c.lineTo(0,-66);c.lineTo(8,-78);c.lineTo(14,-58);c.fill();c.restore();},
  front:()=>{for(let i=0;i<18;i++){c.save();c.translate(-36+(i*31)%72,-96+(i*43)%100);for(let k=0;k<3;k++){c.rotate(1.047);L('#ffffff',.6,[-2,0,2,0]);}c.restore();}}}},
bh8:{shot:()=>{RR('#e8c040',-9,-2.4,9,4.8,1);P('#c8102c',[0,-3,7,-2,10,0,7,2,0,3]);P('#ff6a7a',[1,-2,6,-1.5,8,0,1,0]);},
 tr:i=>{E('#c8202c',0,(i%2?2.5:-2.5),2,1,i*.7);},
 aw:{tint:'rgba(80,0,10,.35)',back:()=>{P('#7a0e14',[-7,-42,7,-42,34,4,-42,6]);P('#c8202c',[-5,-41,5,-41,24,-2,-34,0]);for(let k=0;k<10;k++){const a=-1.57+(k-4.5)*.25;L('rgba(255,90,110,.7)',1,[Math.cos(a)*14,-66+Math.sin(a)*14,Math.cos(a)*26,-66+Math.sin(a)*26]);}},
  front:()=>{orbit(6,24,-40,()=>{P('#c8102c',[0,-3,2.4,0,0,3,-2.4,0]);P('#ff9aa4',[0,-3,1,-.5,0,0]);});}}},
bh9:{shot:()=>{P('#dff2ff',[-10,0,-2,-3.5,12,0,-2,3.5]);P('#a8d8ff',[-2,-3.5,12,0,-2,0]);L('#ffffff',.5,[-8,0,10,0]);},
 tr:i=>{P('rgba(200,236,255,.9)',[0,-1.6,1.2,0,0,1.6,-1.2,0]);},
 aw:{tint:'rgba(150,210,255,.25)',back:()=>{c.save();c.scale(1.6,1.4);c.translate(0,14);iceWings();c.restore();ring('rgba(220,245,255,.8)',1.4,0,-36,34);},
  front:()=>{orbit(8,34,-36,()=>{P('#dff2ff',[0,-3.5,1.5,0,0,3.5,-1.5,0]);});}}},
bh10:{shot:()=>{glow('rgba(255,220,100,1)',0,0,9);C('#fff6c0',0,0,3.6);star('#ffd34d',0,0,3);for(let k=0;k<8;k++){const a=k*.785;L('#ffd34d',.8,[Math.cos(a)*5,Math.sin(a)*5,Math.cos(a)*7,Math.sin(a)*7]);}},
 tr:i=>{star('#ffd34d',0,(i%2?3:-3),1.6);},
 aw:{tint:'rgba(40,20,0,.4)',back:()=>{glow('rgba(255,210,90,.95)',0,-52,60);C('#ffe58a',0,-52,22);c.strokeStyle='rgba(255,180,40,.8)';c.lineWidth=2;for(let k=0;k<16;k++){const a=k*.3927;L('#ffb020',1.6,[Math.cos(a)*25,-52+Math.sin(a)*25,Math.cos(a)*34,-52+Math.sin(a)*34]);}starCape();},
  front:()=>{const pts=[[-30,-20],[-22,-34],[-26,-48],[-12,-80],[18,-82],[28,-60],[22,-30]];L('rgba(255,230,140,.6)',.5,pts.flat());for(const[x,y]of pts)star('#fff6c0',x,y,2);}}},
// ---------- knight: sw = swing ring look, p = particle at ring point (local, tangent +x)
bk1:{sw:['rgba(255,140,60,.9)','rgba(255,90,60,.0)'],p:i=>{P(['#ff5a3a','#ff8a3a','#ffc04a'][i%3],[-6,-1.5,6,0,-6,1.5]);},
 aw:{tint:'rgba(80,20,40,.3)',back:()=>{for(const s of[-1,1])for(let k=0;k<7;k++){c.save();c.translate(s*4,-42);c.rotate(s*(-.2-k*.28));P(['#ff5a3a','#ff8a3a','#ffc04a'][k%3],[0,-2,s*(34-k*2),0,0,2]);c.restore();}},front:()=>{}}},
bk2:{sw:['rgba(58,255,176,.9)','rgba(122,90,255,0)'],p:i=>{L(['#3affb0','#3ae0ff','#7a5aff'][i%3],1.6,[-6,0,-2,-2,2,2,6,0]);},
 aw:{tint:'rgba(0,30,40,.4)',back:()=>{for(let k=0;k<3;k++){c.save();c.globalAlpha=.55;const g=c.createLinearGradient(0,-100,0,0);g.addColorStop(0,['#3affb0','#3ae0ff','#7a5aff'][k]);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.moveTo(-40,-90+k*6);for(let x=-40;x<=40;x+=8)c.lineTo(x,-90+k*6+Math.sin(x*.12+k)*6);c.lineTo(40,0);c.lineTo(-40,0);c.fill();c.restore();}},front:()=>{}}},
bk3:{sw:['rgba(255,90,20,.9)','rgba(40,20,20,0)'],p:i=>{C(i%2?'#ff6a1a':'#ffb04a',0,(i%3-1)*3,1.2);P('#1c1618',[-4,-1,0,-2.5,4,-1,1,1]);},
 aw:{tint:'rgba(30,5,0,.45)',back:()=>{glow('rgba(255,90,20,.7)',0,-36,40);},front:()=>{L('#ff6a1a',.8,[0,-44,-2,-38,1,-32,-1,-26]);L('#ff6a1a',.7,[-3,-56,-6,-50]);L('#ff6a1a',.7,[4,-57,6,-49]);for(const s of[-1,1])P('#ff8a2a',[s*5,-58,s*11,-74,s*8,-60]);}}},
bk4:{sw:['rgba(90,200,255,.85)','rgba(10,40,90,0)'],p:i=>{ring('rgba(220,245,255,.9)',.5,0,(i%2?3:-3),1.4+i%3*.5);},
 aw:{tint:'rgba(0,20,60,.4)',back:()=>{c.save();c.globalAlpha=.25;C('#5ac8ff',0,-40,44);c.restore();ring('rgba(200,240,255,.7)',1,0,-40,44);for(const[x,y]of[[-30,-76],[30,-70]]){c.save();c.globalAlpha=.8;c.fillStyle='#ff9ad8';c.beginPath();c.arc(x,y,5,Math.PI,0);c.fill();for(let k=-2;k<=2;k++)L('#ff9ad8',.5,[x+k*1.8,y,x+k*2,y+9]);c.restore();}},front:()=>{for(let i=0;i<12;i++)ring('rgba(220,245,255,.8)',.4,-34+(i*23)%68,-90+(i*41)%90,1+i%3*.6);}}},
bk5:{sw:['rgba(255,170,200,.85)','rgba(255,170,200,0)'],p:i=>{E(i%2?'#ffb8d0':'#ffd1e0',0,(i%3-1)*3,2.4,1.3,i);},
 aw:{tint:'rgba(40,0,30,.3)',back:()=>{L('#4a2a2a',2,[-40,-80,-20,-70,-4,-78]);L('#4a2a2a',1.5,[-24,-71,-26,-60]);L('#4a2a2a',2,[40,-86,22,-76,8,-84]);for(const[x,y]of[[-36,-80],[-28,-74],[-20,-72],[-26,-60],[-8,-78],[36,-86],[26,-78],[14,-82],[8,-86]])for(let k=0;k<5;k++)E('#ffb8d0',x+Math.cos(k*1.256)*2,y+Math.sin(k*1.256)*2,1.6,1,k*1.256);},front:()=>{for(let i=0;i<14;i++)E('#ffd1e0',-36+(i*29)%72,-60+(i*37)%60,1.6,.9,i);}}},
bk6:{sw:['rgba(200,235,255,.9)','rgba(120,170,210,0)'],p:i=>{P('#dff2ff',[-1.5,0,0,-6,1.5,0]);P('#ffffff',[-.5,0,0,-4,.5,0]);},
 aw:{tint:'rgba(180,220,255,.25)',back:()=>{orbit(7,30,-38,(i,a)=>{c.rotate(a);P('#dff2ff',[0,-6,2.2,0,0,6,-2.2,0]);P('#a8d8ff',[0,-6,2.2,0,0,0]);});},front:()=>{for(const s of[-1,1]){P('#dff2ff',[s*2,-30,s*10,-34,s*8,-26]);P('#dff2ff',[s*3,-6,s*9,-14,s*8,-4]);}}}},
bk7:{sw:['rgba(10,10,10,.95)','rgba(0,0,0,0)'],edge:'#ffd34d',p:i=>{L('#ffd34d',.7,[-4,-2,4,-2]);},
 aw:{tint:'rgba(0,0,0,.5)',back:()=>{glow('rgba(255,211,77,.9)',0,-60,40);C('#000',0,-60,26);ring('#ffd34d',1.2,0,-60,26);for(let k=0;k<12;k++){const a=k*.5236;L('rgba(255,211,77,.8)',.8,[Math.cos(a)*27,-60+Math.sin(a)*27,Math.cos(a)*(33+k%2*5),-60+Math.sin(a)*(33+k%2*5)]);}},front:()=>{for(let i=0;i<6;i++){c.save();c.globalAlpha=.7;c.fillStyle='#0a0a0a';c.beginPath();const x=-18+i*7;c.moveTo(x-3,0);c.quadraticCurveTo(x,-14-i%2*6,x+3,0);c.fill();c.restore();}}}},
bk8:{sw:['rgba(220,30,50,.9)','rgba(120,0,10,0)'],p:i=>{if(i%2)P('#c8102c',[0,-2.4,1.8,0,0,2.4,-1.8,0]);else C('#ffd34d',0,0,1);},
 aw:{tint:'rgba(80,0,10,.35)',back:()=>{P('#7a0e14',[-7,-42,7,-42,34,4,-42,6]);P('#c8202c',[-5,-41,5,-41,24,-2,-34,0]);},front:()=>{c.save();c.translate(0,-22);c.scale(1.8,1.8);rubyCrown();c.restore();for(let k=0;k<8;k++){const a=-1.57+(k-3.5)*.3;L('rgba(255,90,110,.7)',.8,[Math.cos(a)*16,-92+Math.sin(a)*16,Math.cos(a)*26,-92+Math.sin(a)*26]);}}}},
bk9:{sw:['rgba(180,230,255,.9)','rgba(180,230,255,0)'],p:i=>{P(i%2?'rgba(150,220,255,.95)':'rgba(220,245,255,.95)',[-5,0,4,-3,6,0,4,1]);},
 aw:{tint:'rgba(150,210,255,.25)',back:()=>{c.save();c.scale(1.7,1.5);c.translate(0,15);iceWings();c.restore();},front:()=>{for(let i=0;i<20;i++)C('rgba(255,255,255,.85)',-40+(i*37)%80,-100+(i*53)%100,.7+i%3*.3);}}},
bk10:{sw:['rgba(255,210,90,.95)','rgba(255,170,40,0)'],p:i=>{star(i%2?'#fff6c0':'#ffd34d',0,0,2.4);},
 aw:{tint:'rgba(40,20,0,.4)',back:()=>{glow('rgba(255,210,90,.95)',0,-52,60);C('#ffe58a',0,-52,22);for(let k=0;k<16;k++){const a=k*.3927;L('#ffb020',1.6,[Math.cos(a)*25,-52+Math.sin(a)*25,Math.cos(a)*34,-52+Math.sin(a)*34]);}},front:()=>{const pts=[[-30,-20],[-22,-34],[-26,-48],[-12,-80],[18,-82],[28,-60],[22,-30]];L('rgba(255,230,140,.6)',.5,pts.flat());for(const[x,y]of pts)star('#fff6c0',x,y,2);}}},
};
for(const k in FX)SK[k].aw=FX[k].aw;

const NS_NAMES = { bounty: ["선인장 총잡이", "서커스 단장", "로봇 보안관", "유령 무법자", "금광 광부", "네온 카우보이", "설원 사냥꾼"], nightknight: ["노을 기사", "오로라 기사", "흑요석 기사", "심해 기사", "벚꽃 기사", "서리 기사", "일식 기사"] };
const NS_PRE = { bounty: 'bh', nightknight: 'bk' };
for (const h in NS_NAMES) NS_NAMES[h].forEach((n, i) => { COSMETICS[NS_PRE[h] + 's' + (i + 1)] = { cat: 'skin', char: h, name: n, price: 1500, ns: NS_PRE[h] + (i + 1) }; });
const nsKey = sid => { const it = sid && COSMETICS[sid]; if (!it) return null; if (it.ns) return it.ns; if (it.mr && NS_PRE[it.char]) return NS_PRE[it.char] + (7 + it.mr); return null; };
let NS = null, NS_FACE = 1;      // the skin being drawn (set around drawStick)
const lay = (cc, fn, face) => { if (!fn) return; c = cc; T = performance.now() / 1000; cc.save(); cc.scale(face, 1); try { fn(); } catch (e) { quietErr(e); } cc.restore(); };
{ const ds = drawStick; drawStick = function (cc, id, col, ang, walk, swing, t, cos) {
    if (id !== 'bounty' && id !== 'nightknight') return ds.apply(this, arguments);
    const k = nsKey(skinOf(cos, id)); if (!k) return ds.apply(this, arguments);
    const S = SK[k], aw = !!TK_AW, face = Math.cos(ang) >= 0 ? 1 : -1;
    lay(cc, aw && S.aw && S.aw.back, face); lay(cc, S.back, face);
    const ns0 = NS; NS = S; NS_FACE = face; arguments[7] = Object.assign({}, cos, { skin: null });
    try { ds.apply(this, arguments); } finally { NS = ns0; }
    lay(cc, S.front, face); lay(cc, aw && S.aw && S.aw.front, face);
  }; }
NS_HOOK.with = (cos, id, fn) => { const k = nsKey(skinOf(cos, id)), ns0 = NS, nf0 = NS_FACE; NS = k ? SK[k] : null; NS_FACE = 1; try { return fn(); } finally { NS = ns0; NS_FACE = nf0; } };      // (the win and lose poses, gi block: draw with this skin's layers)
NS_HOOK.layer = (cc, part) => { if (!NS) return; lay(cc, part === 'back' ? NS.back : NS.front, 1); };
NS_HOOK.cape = (cc, face) => { if (!NS) return false; lay(cc, () => knightCape(NS), face); return true; };
NS_HOOK.scarf = (cc, face, part) => { if (!NS) return false; lay(cc, () => knightScarf(NS, part), face); return true; };
NS_HOOK.poncho = cc => { if (!NS) return false; lay(cc, () => hunterBody(NS), NS_FACE); return true; };
NS_HOOK.persona = (cc, wid) => { if (!NS) return false; const S = NS; lay(cc, () => { if (S.face) S.face(); if (wid === 'bounty') { if (S.hatDraw) S.hatDraw(); else hunterHat(S); } if (S.head) S.head(); }, NS_FACE); return true; };
NS_HOOK.held = (cc, id, flip) => { if (!NS) return false; const S = NS; c = cc; T = performance.now() / 1000; cc.save(); if (flip) cc.scale(1, -1); try { if (id === 'bounty') (S.gunDraw || revolver)(S); else (S.bladeDraw || blade)(S); } catch (e) { quietErr(e); } cc.restore(); return true; };
NS_HOOK.shot = b => { const o = b.owner && typeof b.owner === 'object' ? b.owner : null; const k = o && nsKey(skinOf(o.cos, 'bounty')); if (!k) return false;
    const F = FX[k], a = b.vx != null ? Math.atan2(b.vy, b.vx) : b.ang, s = (b.shape === 'bhbig' ? 2.2 : 1.15) * (b.o && b.o.awr || 1);
    c = ctx; ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.scale(s, s);
    try { for (let i = 6; i >= 1; i--) { ctx.save(); ctx.globalAlpha = 1 - i / 7; ctx.translate(-8 - i * 5, 0); F.tr(i); ctx.restore(); } F.shot(); } catch (e) { quietErr(e); } ctx.restore(); return true; };
NS_HOOK.swing = (f, k01, a0, dir) => { const key = nsKey(skinOf(f.cos, 'nightknight')); if (!key) return; const F = FX[key], R = 78, cx = f.x, cy = f.y + BODY - 22 * .6 * 0 - 6;
    const len = 6.2832 * k01 * .95; c = ctx; ctx.save();
    for (let j = 0; j < 30; j++) { const u = j / 30, s0 = a0 + dir * len * u, s1 = a0 + dir * len * (u + 1 / 30) + dir * .01; ctx.strokeStyle = F.sw[0]; ctx.globalAlpha = u * (1 - k01 * .4); ctx.lineWidth = 3 + 13 * u; ctx.beginPath(); ctx.arc(cx, cy, R, Math.min(s0, s1), Math.max(s0, s1)); ctx.stroke(); }
    if (F.edge) { ctx.globalAlpha = .9; ctx.strokeStyle = F.edge; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R + 9, Math.min(a0, a0 + dir * len), Math.max(a0, a0 + dir * len)); ctx.stroke(); }
    for (let i = 0; i < 12; i++) { const u = i / 12, a = a0 + dir * len * u; ctx.save(); ctx.globalAlpha = (.3 + .7 * u) * (1 - k01 * .4); ctx.translate(cx + Math.cos(a) * (R + (i % 3 - 1) * 8), cy + Math.sin(a) * (R + (i % 3 - 1) * 8)); ctx.rotate(a + 1.57 * dir); ctx.scale(2, 2); try { F.p(i); } catch (e) { quietErr(e); } ctx.restore(); }
    ctx.restore(); };
{ const dp = drawItemPreview; drawItemPreview = function (cv, id, nowMs) { const it = COSMETICS[id]; if (!it || it.cat !== 'skin' || !NS_PRE[it.char] || !nsKey(id)) return dp.apply(this, arguments);
    cv.width = cv.height = 112; const g = cv.getContext('2d'); g.clearRect(0, 0, 112, 112); g.translate(50, 104); g.scale(1.05, 1.05); try { drawStick(g, it.char, '#cfd3dc', .3, 0, 0, 0, { skin: id }); } catch (e) { quietErr(e); } }; }
}
