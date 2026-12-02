// Draws each hero with the game's own drawPortrait and saves /tmp/guide/img/<id>.png
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  fs.mkdirSync('/tmp/guide/img', { recursive: true });
  const b = await chromium.launch(); const ctx = await b.newContext(); await ctx.addInitScript(() => { window.__noIntro = 1 }); const p = await ctx.newPage();
  await p.route('**/*', r => r.request().url().startsWith('file:') ? r.continue() : r.abort());
  await p.goto('file:///tmp/guide/t3.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => window.__ev(`(()=>{const o={};for(const id of ROSTER){const c=document.createElement('canvas');c.width=c.height=320;const x=c.getContext('2d'),k=c.width/200;x.translate(c.width/2-(id==='shade'?16*k:0),c.height*.78);x.scale(1.55*k,1.55*k);drawStick(x,id,'#3fe0c5',.3,0,0,0,null);o[id]=c.toDataURL('image/png');}return o;})()`));
  for (const [id, u] of Object.entries(r)) fs.writeFileSync('/tmp/guide/img/' + id + '.png', Buffer.from(u.split(',')[1], 'base64'));
  console.log('portraits', Object.keys(r).length); await b.close();
})();
