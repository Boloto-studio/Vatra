#!/usr/bin/env bash
# Launch, wait for the main menu (or a world), scan the log, print a summary.
# Exit 0 = pass, 1 = fail.
#   dev/smoke.sh                    main menu
#   dev/smoke.sh --world NAME       load a singleplayer world
#   dev/smoke.sh --keep             leave the game running afterwards
#   dev/smoke.sh --accept-errors    save this run's ERROR lines as known noise
# TIMEOUT=seconds overrides the 300 s limit.
. "$(dirname "${BASH_SOURCE[0]}")/lib.sh"
DEV="$GAME_DIR/dev"; KNOWN="$DEV/known-errors.txt"; TIMEOUT="${TIMEOUT:-300}"
world=""; keep=0; accept=0
while [ $# -gt 0 ]; do case "$1" in
  --world) world="${2:?--world needs a name}"; shift ;;
  --keep) keep=1 ;;
  --accept-errors) accept=1 ;;
  -h|--help) sed -n '2,8p' "$0"; exit 0 ;;
  *) echo "Unknown option: $1" >&2; exit 2 ;;
esac; shift; done

fails=(); fail() { fails+=("$1"); }
# Drop times, thread names, numbers and object ids so the same error always looks the same.
normalise() { sed -E 's/^\[[^]]*\] \[[^]]*\/(ERROR|FATAL|WARN)\]:? ?/\1 /; s/@[0-9a-f]{4,}/@ID/g; s/[0-9]+/N/g' | cut -c1-220; }

old_head=$(head -1 "$LOG" 2>/dev/null); old_crash=$(newest_crash); start=$(date +%s)
if [ -n "$world" ]; then
  "$DEV/launch.sh" --world "$world" || exit 1; ready='joined the game'
else
  "$DEV/launch.sh" || exit 1; ready='ScreenCustomizationLayer registered: title_screen'
fi

state=timeout
while [ $(( $(date +%s) - start )) -lt "$TIMEOUT" ]; do
  sleep 2
  if [ -f "$LOG" ] && [ "$(head -1 "$LOG")" != "$old_head" ]; then
    grep -q "$ready" "$LOG" && { state=ready; break; }
    grep -q 'registered: net.minecraftforge.client.gui.LoadingErrorScreen' "$LOG" && { state=loaderror; break; }
  fi
  game_pid >/dev/null || { state=exited; break; }
done
took=$(( $(date +%s) - start ))
[ "$state" = ready ] && sleep 5   # let late errors reach the log

case "$state" in
  timeout)   fail "Not ready after ${TIMEOUT}s" ;;
  exited)    fail "The game exited while loading. From logs/console.log:
$(grep -E '^(Caused by|java\.|.*(Exception|Error):)' "$GAME_DIR/logs/console.log" 2>/dev/null | cut -c1-300 | tail -5)" ;;
  loaderror) fail "Forge is showing its mod-loading error/warning screen" ;;
esac
[ "$(newest_crash)" != "$old_crash" ] && fail "New crash report: $(newest_crash)"

errors=0; new=""
if [ -f "$LOG" ] && [ "$(head -1 "$LOG")" != "$old_head" ]; then
  fatal=$(grep -c '/FATAL\]' "$LOG"); errors=$(grep -c '/ERROR\]' "$LOG")
  [ "$fatal" -gt 0 ] && fail "$fatal FATAL line(s)"
  modfail=$(grep -E 'ModLoadingException|LoadingFailedException|Missing or unsupported mandatory|Failed to create mod instance|has failed to load correctly|(MixinApply|InvalidMixin|InvalidInjection|InjectionError)[A-Za-z]*(Exception|Error)' "$LOG" | normalise | sort -u)
  if [ "$accept" = 1 ] && [ -n "$modfail" ]; then echo "$modfail" >> "$KNOWN"; fi
  modfail=$(grep -vxFf <(cat "$KNOWN" 2>/dev/null) <<<"$modfail" | sed '/^$/d' | head -10)
  [ -n "$modfail" ] && fail "Mod-loading failure:
$modfail"
  kjs=$(grep -hE 'KubeJS .*scripts.* with [1-9][0-9]* errors' "$LOG" "$GAME_DIR"/logs/kubejs/*.log 2>/dev/null | sort -u)
  [ -n "$kjs" ] && fail "KubeJS script errors (see logs/kubejs/):
$kjs"
  if [ "$accept" = 1 ]; then
    { cat "$KNOWN" 2>/dev/null; grep '/ERROR\]' "$LOG" | normalise; } | sort -u > "$KNOWN.tmp" && mv "$KNOWN.tmp" "$KNOWN"
    echo "Saved $(wc -l < "$KNOWN") known error patterns to dev/known-errors.txt"
  fi
  new=$(grep '/ERROR\]' "$LOG" | normalise | sort -u | grep -vxFf <(cat "$KNOWN" 2>/dev/null))
  [ -n "$new" ] && fail "$(wc -l <<<"$new") new kind(s) of ERROR not in dev/known-errors.txt:
$(head -15 <<<"$new")"
else
  fail "No new latest.log was written"
fi

credit=$(cd "$DEV/.." && python3 tools/credits.py --check 2>&1) || fail "Something has no credit yet (run tools/credits.py):
$credit"

echo; echo "== Smoke test: $state after ${took}s, $errors ERROR line(s) in total"
if [ "$keep" = 0 ]; then "$DEV/stop.sh"; fi
if [ ${#fails[@]} -eq 0 ]; then echo "PASS"; exit 0; fi
printf 'FAIL: %s\n' "${fails[@]}"; echo "Full log: $LOG"; exit 1
