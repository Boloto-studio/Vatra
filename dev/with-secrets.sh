#!/usr/bin/env bash
# Run a command with only the named variables from ~/.config/vatra/secrets.env, so
# tokens never go into the repo.  dev/with-secrets.sh VAR[,VAR...] command [args...]
set -euo pipefail
file="$HOME/.config/vatra/secrets.env"
IFS=, read -ra names <<<"${1:?variable names}"; shift
for n in "${names[@]}"; do
  v=$(sed -n "s/^$n=//p" "$file" | tail -1 | sed -E 's/[[:space:]]+$//; s/^"(.*)"$/\1/')
  [ -n "$v" ] || { echo "$n is empty in $file" >&2; exit 1; }
  export "$n=$v"
done
export PATH="$HOME/.local/bin:$PATH"
exec "$@"
