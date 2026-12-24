#!/usr/bin/env bash
# Bring the dev server ("Vatra Test" in Crafty) up to date with the pushed dev branch.
#   dev/update-server.sh               update, restart, wait until players can join
#   dev/update-server.sh --new-world   also delete its world and start a fresh one
#   dev/update-server.sh --force       even if someone is playing or nothing changed
# Only server files that are committed and pushed are used, and only changed ones are sent.
# Works on the owner's PC: it needs SSH to the homelab and ~/.config/vatra/secrets.env.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
git -C "$here" fetch -q origin dev
exec "$here/with-secrets.sh" CRAFTY_URL,CRAFTY_API_TOKEN python3 -I "$here/update-server.py" "$@"
