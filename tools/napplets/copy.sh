#!/bin/bash
# Copies the built napplets that come with the app (NAP-03). Build them first in their own repos (`soyli build`).
set -euo pipefail
from="${NAPPLETS:-$HOME/Work/napplets}"
cd "$(dirname "$0")/../../public/napplets"
for id in number-pods duck-duel winniegolf; do
  cp "$from/$id/dist/index.html" "$id.html"
  echo "$id  $(git -C "$from/$id" rev-parse --short HEAD)  $(sha256sum "$id.html" | cut -c1-16)"
done
