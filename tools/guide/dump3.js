const { chromium } = require('playwright');
const NAMES=['APP_VER','XR','XR_L','A14','NEW_UNLOCK','KN_SEASON_END','GAME_VER','MODES','MODE_LIST','MODE_GROUPS','MODE_DAYS','MODE_EPOCH','MODE_TOP','OT_MAX','WIN_SCORE','DUEL_N','GUILD','G_LEAGUES','G_ROLE','G_COST','G_JOIN','GW_REWARD','KARMA_ROAD','KARMA_TABLE','BOX_LOOT','SEASONS','PASS','PASS_SKINS','PASS_STEP','PASS_WIN','TK_SKINS','TK_TIX','TK_DRAW','TK_SEASON_END','CHEF_PRICE','RK_TIERS','RK_REWARD','RK_STEP','RK_BAN_S','MK_TIERS','MK_WIN','MS_TIERS','MP_STEP','ACHS','ATT','TITLES','SK_PRICE','WIN_CR','LEAVE_K','NEW_SKIN_PRICE','PREMIUM_SKIN_PRICE','TIER_SKINS','SHOP_EMOTES','EMOTES','MORE_EMOTES','TUT_NAMES','AI_LV','HP_TABLE','DMG_MUL','ULT_CD','ULT_KILL','CD1','CD2','HP_SCALE','STAT_X','DMG_RANGED','BAL_HP','BAL_DMG','AWAKE_SEC','AW_CHG','AW_DUEL_K','COSMETICS','GC_CAP0','GC_WIN','GL_XP','GL_REW','GS_DISC0','GS_SLOTS0','GS_SK','GS_PRICE','GS_SKINS'];
(async () => {
  const b = await chromium.launch(); const ctx=await b.newContext();await ctx.addInitScript(()=>{window.__noIntro=1});const p = await ctx.newPage();
  await p.route('**/*',r=>{const u=r.request().url(); if(u.startsWith('file:'))r.continue(); else r.abort();});
  await p.goto('file:///tmp/guide/t3.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate((N) => window.__ev(`(()=>{const o={};for(const n of ${JSON.stringify(N)}){try{o[n]=JSON.parse(JSON.stringify(eval(n),(k,v)=>typeof v==='function'?'(함수)':v))}catch(e){o[n]='확인 못 함'}}
    try{o.GW_SRC=String(GW_REWARD)}catch(e){o.GW_SRC=null} try{o.MAPS_INFO=MAPS.map((m,i)=>({i,name:m.name||m.n||null,mode:m.mode||null,w:(m.rows||m.g||m.grid||[]).length?((m.rows||m.g||m.grid)[0]||'').length:null,h:(m.rows||m.g||m.grid||[]).length||null,keys:Object.keys(m)}))}catch(e){o.MAPS_INFO='확인 못 함'}
    return o;})()`), NAMES);
  require('fs').writeFileSync('/tmp/guide/tables.json',JSON.stringify(r)); await b.close();
})();
