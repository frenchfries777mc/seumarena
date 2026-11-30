#!/bin/bash
# Rebuilds docs/characters-ai.md from the current game source. Usage: bash run.sh
set -e
mkdir -p /tmp/guide
cd /mnt/project-files/seumarena/arena-src && node build.js >/dev/null
sed 's/window.__arena = {/window.__ev = s => eval(s); window.__arena = {/' t.html > /tmp/guide/t3.html
cp /mnt/project-files/seumarena/docs/characters-ai.md /tmp/guide/old.md 2>/dev/null || true
cd /tmp/guide && node /mnt/project-files/seumarena/tools/guide/dump2.js && python3 /mnt/project-files/seumarena/tools/guide/gen.py && node /mnt/project-files/seumarena/tools/guide/dump3.js && python3 /mnt/project-files/seumarena/tools/guide/gen_all.py
diff <(grep -v '^작성 ' /tmp/guide/old.md) <(grep -v '^작성 ' /mnt/project-files/seumarena/docs/characters-ai.md) | head -200 || true
