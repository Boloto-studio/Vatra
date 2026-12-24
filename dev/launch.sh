#!/usr/bin/env bash
# Start the game in the background.
#   dev/launch.sh                   main menu
#   dev/launch.sh play.example.com  join a server (host or host:port)
#   dev/launch.sh --world NAME      open a singleplayer world (folder name in saves/)
set -euo pipefail
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

args=(-l "$INSTANCE_ID")
case "${1:-}" in
  "") ;;
  -h|--help) sed -n '2,5p' "$0"; exit 0 ;;
  --world)
    [ -n "${2:-}" ] && [ -d "$GAME_DIR/saves/$2" ] || { echo "No such world in saves/: ${2:-}" >&2; exit 2; }
    args+=(-w "$2") ;;
  -*) echo "Unknown option: $1" >&2; exit 2 ;;
  *) args+=(-s "$1") ;;
esac

if pid=$(game_pid); then echo "Already running (PID $pid)." >&2; exit 1; fi
mkdir -p "$GAME_DIR/logs"
setsid nohup "${PRISM_CMD[@]}" "${args[@]}" >"$LAUNCH_LOG" 2>&1 </dev/null &

for _ in $(seq 120); do
  if pid=$(game_pid); then echo "Started $INSTANCE_ID (PID $pid)."; exit 0; fi
  sleep 1
done
echo "The game didn't start within 120 s. Last launcher output:" >&2
tail -20 "$LAUNCH_LOG" >&2
exit 1
