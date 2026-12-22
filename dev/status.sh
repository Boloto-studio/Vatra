#!/usr/bin/env bash
# Is the game running, the last 50 log lines, and the newest crash report.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

if pid=$(game_pid); then
  echo "RUNNING: PID $pid, up $(ps -o etime= -p "$pid" | tr -d ' ')"
else
  echo "NOT RUNNING"
fi
echo; echo "== Last 50 lines of $LOG"
if [ -f "$LOG" ]; then tail -50 "$LOG"; else echo "(no log yet)"; fi
echo; echo "== Newest crash report"
crash=$(newest_crash)
if [ -n "$crash" ]; then echo "$crash"; head -40 "$crash"; else echo "(none)"; fi
