const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx=await b.newContext();await ctx.addInitScript(()=>{window.__noIntro=1});const p = await ctx.newPage();
  await p.route('**/*',r=>{const u=r.request().url(); if(u.startsWith('file:'))r.continue(); else r.abort();});
  await p.goto('file:///tmp/guide/t3.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => window.__ev(`(()=>{
    const out={}; const fnS=v=>typeof v==='function'?undefined:v;
    for(const id of ROSTER){const h=HEROES[id]; const K=STAT_X*(h.xm||1)*(h.type!=='melee'?DMG_RANGED:1)*(BAL_DMG[id]||1);
      out[id]={name:h.name,wname:h.wname,type:h.type,hpReal:Math.round(h.hp*HP_SCALE*(BAL_HP[id]||1)),dmgReal:+(id==='arthur'?h.dmg:h.dmg*K).toFixed(1),count:h.count,burst:h.burst,cd:h.cd,range:h.range,spd:h.spd||h.speed||null,
        wdesc:h.w&&h.w.desc,p:h.p&&[h.p[0],dmgDesc(h,h.p[1])],ult:h.ult&&{name:h.ult.name,d:dmgDesc(h,h.ult.d)},skMul:h.skMul||1,cdMul:!!h.cdMul,ultr:h.ult&&h.ult.r,skills:(h.skills||[]).map(s=>({n:s.n,name:typeof s.name==='function'?null:s.name,k:s.k,d:dmgDesc(h,s.d),cd1:s.cd1||null,r:s.r})),
        aw:(typeof AW_NEED!=='undefined'?AW_NEED[id]:null), bal:[BAL_HP[id]||1,BAL_DMG[id]||1],
        skins:Object.entries(COSMETICS).filter(([k,v])=>v.cat==='skin'&&v.char===id).map(([k,v])=>JSON.parse(JSON.stringify({id:k,...v},(a,b)=>typeof b==='function'?'fn':b)))};}
    return {out,consts:{STAT_X,HP_SCALE,DMG_RANGED,CD1:typeof CD1!=='undefined'?CD1:null,CD2:typeof CD2!=='undefined'?CD2:null,ULT_CD,AWAKE_SEC,AW_CHG,T}};
  })()`));
  require('fs').writeFileSync('/tmp/guide/heroes.json',JSON.stringify(r,null,1)); await b.close();
})();
