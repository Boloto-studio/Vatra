#!/usr/bin/env bash
# Close the game: window close button, then SIGTERM, then SIGKILL as a last resort.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

pid=$(game_pid) || { echo "Not running."; exit 0; }
wait_gone() { for _ in $(seq "$1"); do kill -0 "$pid" 2>/dev/null || return 0; sleep 1; done; return 1; }

win=$(wmctrl -lp 2>/dev/null | awk -v p="$pid" '$3==p{print $1; exit}')
if [ -n "$win" ]; then
  wmctrl -i -c "$win"
  wait_gone 45 && { echo "Closed cleanly."; exit 0; }
fi
echo "Window close didn't finish; sending SIGTERM." >&2
kill -TERM "$pid" 2>/dev/null
wait_gone 20 && { echo "Stopped with SIGTERM."; exit 0; }
echo "Still running; force-killing." >&2
kill -KILL "$pid" 2>/dev/null
wait_gone 5 && { echo "Force-killed."; exit 0; }
echo "Could not stop PID $pid." >&2; exit 1
