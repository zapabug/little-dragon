#!/usr/bin/env bash
# Generate the little-dragon picture set with FLUX.2 Klein via confyctl (one GPU session).
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="${WORK:-$(mktemp -d)}"
STYLE="children's picture book illustration, soft rounded shapes, gentle gouache and colored pencil texture, warm friendly colors, one object centered with space around it, isolated on a plain pure white background, no text, no letters, no frame"
LOG="$WORK/gen.log"
: > "$LOG"
confyctl session start >>"$LOG" 2>&1 || { echo "session start failed" >>"$LOG"; exit 1; }
trap 'confyctl session end >>"$LOG" 2>&1' EXIT
while IFS=$'\t' read -r name desc; do
  [ -z "$name" ] && continue
  if ls ~/Pictures/ComfyUI/little-dragon/${name}_0*.png >/dev/null 2>&1 && [ "${FORCE:-}" != 1 ]; then continue; fi
  seed=$(printf '%s' "$name" | cksum | cut -d' ' -f1)
  sed "s#little-dragon/pic#little-dragon/$name#" "$HERE/wf-api.json" > "$WORK/wf-$name.json"
  start=$(date +%s)
  CONFYCTL_SEED=$seed confyctl image --workflow "$WORK/wf-$name.json" --prompt "$desc, $STYLE" >>"$LOG" 2>&1
  rc=$?
  echo "DONE $name seed=$seed secs=$(( $(date +%s) - start )) rc=$rc" >>"$LOG"
done < "${1:-$HERE/subjects.tsv}"
echo "ALL DONE" >>"$LOG"
