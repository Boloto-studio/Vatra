# Shared by the other scripts in dev/. Source it; don't run it.
GAME_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)"
INSTANCE_ID="$(basename "$(dirname "$GAME_DIR")")"
LOG="$GAME_DIR/logs/latest.log"
LAUNCH_LOG="$GAME_DIR/logs/prism-launch.log"
PRISM="${PRISM:-$HOME/.local/bin/prismlauncher}"
export DISPLAY="${DISPLAY:-:0}"

# PID of this instance's game (a Java process running in this game folder),
# so a game started from CurseForge or another instance is never matched.
game_pid() {
  local p
  for p in $(pgrep -u "$(id -u)" -x java); do
    [ "$(readlink "/proc/$p/cwd" 2>/dev/null)" = "$GAME_DIR" ] && { echo "$p"; return 0; }
  done
  return 1
}

newest_crash() {
  find "$GAME_DIR/crash-reports" -maxdepth 1 -name 'crash-*.txt' -printf '%T@ %p\n' 2>/dev/null |
    sort -rn | head -1 | cut -d' ' -f2-
}
