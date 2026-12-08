/* Writes site/awaken.js (각성 per character) from docs/seumarena-guide.md, which the daily guide job makes from the game.
   Run after the guide changes:  node site/tools/gen-aw.js */
const fs = require('fs'), path = require('path');
const md = fs.readFileSync(path.join(__dirname, '../../docs/seumarena-guide.md'), 'utf8');
const ids = {}; { const s = fs.readFileSync(path.join(__dirname, '../heroes.js'), 'utf8'); for (const m of s.matchAll(/"id": "([^"]+)",\s*"name": "([^"]+)"/g)) ids[m[2]] = m[1]; }
const out = {};
for (const part of md.split(/\n## /).slice(1)) {
  const name = part.split('\n')[0].trim(), id = ids[name]; if (!id) continue;
  const sec = h => { const m = part.match(new RegExp('\\n### ' + h + '[^\\n]*\\n([\\s\\S]*?)(?=\\n### |$)')); return m ? m[1] : ''; };
  const bul = s => [...s.matchAll(/^- (.+)$/gm)].map(m => m[1].replace(/\*\*/g, '').trim());
  const cond = (bul(sec('각성')).find(x => x.startsWith('조건:')) || '').replace(/^조건:\s*/, '');
  const basic = bul(sec('일반 공격'));
  const skills = []; for (const r of sec('스킬').split('\n')) { const c = r.split(' | '); if (c.length < 4 || !/^\| \*\*/.test(r)) continue; const n = c[0].match(/\*\*(.+?)\*\*/)[1], a = c[c.length - 1].replace(/\s*\|\s*$/, '').trim(); if (a && a !== '변화 없음') skills.push([n, a]); }
  const um = part.match(/\n### 궁극기 · ([^\n]+)/), ult = (bul(sec('궁극기')).find(x => x.startsWith('각성하면:')) || '').replace(/^각성하면:\s*/, '');
  out[id] = { cond, basic, skills, ult: ult ? [um[1].trim(), ult] : null };
}
const rule = (md.match(/^- \*\*각성\*\*: (.+)$/m) || [])[1] || '';
fs.writeFileSync(path.join(__dirname, '../awaken.js'), '/* made by site/tools/gen-aw.js from docs/seumarena-guide.md: do not edit by hand */\nconst AW_RULE = ' + JSON.stringify(rule) + ';\nconst AW_DATA = ' + JSON.stringify(out, null, 1) + ';\n');
console.log('awaken.js', Object.keys(out).length, 'characters');
