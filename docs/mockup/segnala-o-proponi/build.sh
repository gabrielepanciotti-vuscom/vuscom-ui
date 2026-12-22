#!/usr/bin/env bash
# build.sh <out.html> [extra mockup_build.mjs flags]. KIT needs `etichetta` on PulsanteSegnala (branch wt/foundations3).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
source "$HOME/.claude/paths.sh"
out="$1"; shift
node "$HOME/.claude/skills/ui-mockup-review/scripts/mockup_build.mjs" \
  --kit "${KIT:-$PATH_VUSCOM_UI}" --node "${NODE_DIR:-$PATH_AREA_CLIENTI}" "$here/SegnalaProponi.jsx" "$out" \
  --title "Pulsante «Segnala o proponi»" --data esempio --inventory "$here/inventory.md" \
  --notes "$here/notes.html" --questions "$here/questions.json" "$@"
