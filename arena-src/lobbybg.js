/* lobby background: the season's still illustration (The Key of Turkey), painted once instead of the live map */
function paintLobby(W,H){const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
/* lobby background: season 1.1 "Knight of Night" still illustration + text logo (user 2026-12-03) */
let sd=13;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
c.scale(W/480,H/270);const C=(f,x,y,r)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,6.3);c.fill();};
const g=c.createLinearGradient(0,0,0,270);g.addColorStop(0,'#0a0620');g.addColorStop(1,'#3b1f6e');c.fillStyle=g;c.fillRect(0,0,480,270);
for(let i=0;i<180;i++){const x=R()*480,y=R()*240,b=R();c.fillStyle=b>.85?'#fff7d6':b>.5?'#c9b8ff':'#6f5fae';c.beginPath();c.arc(x+.5,y+.5,.18+R()*.22,0,6.3);c.fill();if(b>.96){c.fillStyle='rgba(255,247,214,.45)';c.fillRect(x-1.2,y+.42,3.4,.16);c.fillRect(x+.42,y-1.2,.16,3.4);}}
const shoot=(x,y,l)=>{const s=c.createLinearGradient(x,y,x+l,y-l*.45);s.addColorStop(0,'rgba(255,250,235,1)');s.addColorStop(1,'rgba(233,216,255,0)');c.strokeStyle=s;c.lineWidth=.5;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y-l*.45);c.stroke();C('#fffaf0',x,y,.5);};
shoot(30,20,14);shoot(120,34,17);shoot(210,28,20);shoot(420,70,18);
const mx=300,my=95,r=62;{const h=c.createRadialGradient(mx,my,r*.6,mx,my,r*2);h.addColorStop(0,'rgba(185,140,255,.3)');h.addColorStop(1,'rgba(185,140,255,0)');c.fillStyle=h;c.beginPath();c.arc(mx,my,r*2,0,6.3);c.fill();}
{const SC=6,o=document.createElement('canvas');o.width=o.height=(r*2+4)*SC;const q=o.getContext('2d');q.scale(SC,SC);q.fillStyle='#fff7d6';q.beginPath();q.arc(r+2,r+2,r,0,6.3);q.fill();q.fillStyle='#e9dcb0';q.beginPath();q.arc(r+2+r*.55,r+2+r*.35,r*.12,0,6.3);q.fill();q.beginPath();q.arc(r+2+r*.7,r+2-r*.3,r*.08,0,6.3);q.fill();q.globalCompositeOperation='destination-out';q.beginPath();q.arc(r+2-r*.42,r+2-r*.22,r*.88,0,6.3);q.fill();c.drawImage(o,mx-r-2,my-r-2,r*2+4,r*2+4);}
const tower=(x,base,w,h,col,win)=>{c.fillStyle=col;c.fillRect(x,base-h,w,h);for(let i=0;i<w;i+=4)c.fillRect(x+i,base-h-3,2,3);c.beginPath();c.moveTo(x-2,base-h-3);c.lineTo(x+w+2,base-h-3);c.lineTo(x+w/2,base-h-3-w*1.1);c.fill();if(win){c.fillStyle=win;c.fillRect(x+w/2-1,base-h+6,2,4);}};
c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,240,480,30);c.fillStyle='#120b2a';c.fillRect(0,246,480,24);for(let x=0;x<480;x+=24){c.fillStyle='#1c1340';c.fillRect(x,246,22,2);}
tower(10,246,22,110,'#120b2a','#b98cff');tower(448,246,22,130,'#120b2a','#b98cff');
/* text logo: "Knight of Night" with a gold crescent as the o */
const lx=232,ly=196,F='800 17px "Inter","Rajdhani","IBM Plex Sans KR",sans-serif';c.font=F;const w=s=>c.measureText(s).width;const x0=lx-(w('Knight ')+9+w('f ')+2+w('Night'))/2;
const txt=q=>{q.font=F;q.fillText('Knight',x0,ly);const x2=x0+w('Knight ')+9;q.fillText('f',x2,ly);q.fillText('Night',x2+w('f ')+2,ly);};
const ox=x0+w('Knight ')+3.8,oy=ly-5.6;const moon=q=>{q.beginPath();q.arc(ox,oy,5.1,0,6.3);q.fill();q.globalCompositeOperation='destination-out';q.beginPath();q.arc(ox-2.3,oy-1.7,4.5,0,6.3);q.fill();q.globalCompositeOperation='source-over';};
const lay=(fn,fill,blur,dy)=>{const o=document.createElement('canvas');o.width=W;o.height=H;const q=o.getContext('2d');q.scale(W/480,H/270);fn(q);q.globalCompositeOperation='source-in';q.setTransform(1,0,0,1,0,0);q.fillStyle=fill(q);q.fillRect(0,0,W,H);c.save();c.setTransform(1,0,0,1,0,0);if(blur){c.filter='blur('+(blur*W/1920)+'px)';c.globalAlpha=.8;}c.drawImage(o,0,(dy||0)*W/480);c.restore();};
const sx=W/480,sy=H/270;
lay(txt,()=> '#2b1a5e',6,4);lay(moon,()=> '#2b1a5e',6,4);
lay(txt,q=>{const t=q.createLinearGradient(0,(ly-17)*sy,0,ly*sy);t.addColorStop(0,'#ffffff');t.addColorStop(1,'#e9d8ff');return t;});
lay(moon,q=>{const t=q.createLinearGradient(0,(oy-5)*sy,0,(oy+5)*sy);t.addColorStop(0,'#ffe39a');t.addColorStop(1,'#f0a93a');return t;});
return cv;};

let LOBBY_ART = null;
function drawLobbyArt(g) {        // true when the lobby picture was drawn (render() then skips the map)
  if (!LOBBY_ART) { try { LOBBY_ART = paintLobby(1920, 1080); } catch (e) { quietErr(e); LOBBY_ART = false; } }
  if (!LOBBY_ART) return false;
  if (!cv.classList.contains('artBg')) cv.classList.add('artBg');      // (the picture is shown sharp and bright, not blurred and darkened like the map was)
  const phone = W > H && H <= 520 && touchUi();
  let s = Math.max(W / 1920, H / 1080), x, y;
  if (phone) { s *= 1.2; x = Math.max(W - 1920 * s, Math.min((W - 1920 * s) / 2, W * .5 - 1190 * s)); y = H - 1080 * s; }      // (2026-12-03: slid left so the Knight of Night logo is not under the menu buttons)      // phone sideways: bigger and lifted, so the bottom button row does not hide the table
  else { x = (W - 1920 * s) / 2; y = (H - 1080 * s) / 2; }
  g.imageSmoothingEnabled = true; g.drawImage(LOBBY_ART, x, y, 1920 * s, 1080 * s);
  return true;
}
