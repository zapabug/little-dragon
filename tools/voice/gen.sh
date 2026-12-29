#!/usr/bin/env bash
# Make every missing voice clip, both languages at once, and write src/assets/voice.json.
set -eu
cd "$(dirname "$0")/../.."
PY="${PY:-$HOME/ComfyUI/.venv/bin/python}"
TMP="$(mktemp -d)"
node tools/voice/lines.mjs > "$TMP/lines.json"
N="${N:-3}" # shares per language, one CPU thread each
pids=()
for i in $(seq 0 $((N - 1))); do for l in pt-PT en-CA; do
  OMP_NUM_THREADS=1 "$PY" -W ignore tools/voice/gen.py $l "$i/$N" < "$TMP/lines.json" & pids+=($!)
done; done
for p in "${pids[@]}"; do wait "$p"; done
"$PY" -W ignore tools/voice/gen.py pt-PT "$TMP/pt.json" < "$TMP/lines.json" & a=$!
"$PY" -W ignore tools/voice/gen.py en-CA "$TMP/en.json" < "$TMP/lines.json" & b=$!
wait $a; wait $b
node -e "const r=f=>JSON.parse(require('fs').readFileSync(f));require('fs').writeFileSync('src/assets/voice.json',JSON.stringify({'pt-PT':r('$TMP/pt.json'),'en-CA':r('$TMP/en.json')})+'\n')"
