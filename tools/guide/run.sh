#!/bin/bash
# Rebuilds the SeumArena guide from the current game source.
#   bash run.sh            -> /mnt/project-files/seumarena/docs/characters-ai.md (+ docs/img/heroes/*.png)
#   REPO=/path bash run.sh -> also copies it to $REPO/docs/seumarena-guide.md, $REPO/docs/img/heroes, $REPO/tools/guide
# Format rules (user 2026-12-01): wiki style for players. No process wording ("코드에서 확인", "확인 못 함", TEMP);
# rows that cannot be filled are left out; one section per character with its picture at the top; tables, not long lists.
# New awakening notes need a Korean line in aw_ko.json (untranslated notes are skipped).
set -e
G=/mnt/project-files/seumarena/tools/guide; S=/mnt/project-files/seumarena
mkdir -p /tmp/guide "$S/docs/img/heroes"
cd $S/arena-src && node build.js >/dev/null
sed 's/window.__arena = {/window.__ev = s => eval(s); window.__arena = {/' t.html > /tmp/guide/t3.html
cp $S/docs/characters-ai.md /tmp/guide/old.md 2>/dev/null || true
cd /tmp/guide && node $G/dump2.js && node $G/portraits.js && python3 $G/gen.py && node $G/dump3.js && python3 $G/gen_all.py
cp /tmp/guide/img/*.png $S/docs/img/heroes/
diff <(grep -v '기준 · 숫자는' /tmp/guide/old.md) <(grep -v '기준 · 숫자는' $S/docs/characters-ai.md) | head -200 || true
if [ -n "$REPO" ]; then mkdir -p "$REPO/docs/img/heroes" "$REPO/tools/guide"; cp $S/docs/characters-ai.md "$REPO/docs/seumarena-guide.md"; cp /tmp/guide/img/*.png "$REPO/docs/img/heroes/"; cp $G/{dump2.js,dump3.js,portraits.js,gen.py,gen_all.py,aw_ko.json,run.sh} "$REPO/tools/guide/"; fi
