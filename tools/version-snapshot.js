/* Keeps an old game version playable at /seumarena/versions/v<ver>/ (the site's 버전 고르기 list opens these).
   Run on every version bump (\1 with a new number), BEFORE the new build replaces seumarena.html:
     node tools/version-snapshot.js <version> [<git commit, default HEAD>]
   It takes seumarena.html (the raw build, no <head>) from that commit and puts in front of it:
   - <base href="/seumarena/"> so the music files (arena-src/art/music/...) still load from the live folder,
   - ?offline=1, so an old copy never joins the live server's rooms (the server runs only the newest game),
   - its own save: every localStorage key gets a "v<ver>:" prefix, so an old copy never reads or overwrites the real save,
   - no account (ff-auth.js is not loaded), so an old copy never syncs a save, achievements or rank to the account.
   - no mastery points, karma, crystals, guild coins or event currency, and a band saying so (version-lock.js).
   Then add the version to VERSIONS in site/site.js (newest first). */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ver = process.argv[2], commit = process.argv[3] || 'HEAD';
if (!/^\d+\.\d+\.\d+$/.test(ver || '')) { console.error('usage: node tools/version-snapshot.js <x.y.z> [commit]'); process.exit(1); }
const ROOT = path.join(__dirname, '..');
let html = execFileSync('git', ['show', commit + ':seumarena.html'], { cwd: ROOT, maxBuffer: 64 << 20 }).toString('utf8');
const head = `<base href="/seumarena/"><script>(function(){var P='v${ver}:';
if(!/[?&]offline=1(&|$)/.test(location.search)){try{history.replaceState(null,'',location.pathname+(location.search?location.search+'&':'?')+'offline=1'+location.hash);}catch(e){}}
var S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;
S.getItem=function(k){return g.call(this,P+k);};S.setItem=function(k,v){return s.call(this,P+k,v);};S.removeItem=function(k){return r.call(this,P+k);};
document.title='SeumArena v${ver}';})();</script>`;
html = '<!doctype html><meta charset="utf-8">' + head + html.replace(/^\s*<!doctype html>/i, '').split('https://frenchfries777.com/games/ff-auth.js').join('data:text/javascript,0');
html = require('./version-lock.js').lockOld(html, ver).html;      // no mastery / karma / crystals / guild coins / event currency in old versions, with a band saying so
const out = path.join(ROOT, 'versions', 'v' + ver); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('versions/v' + ver + '/index.html', Math.round(html.length / 1024) + ' KB from', commit);
