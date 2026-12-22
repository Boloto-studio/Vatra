#!/usr/bin/env bash
# Pack Vatra's server files into a zip that Crafty can import.
#   dev/build-server.sh OUTPUT.zip
# Forge's own files come from ~/Games/vatra-dev/server, where Forge 47.3.0's server is installed.
# Crafty only accepts eula.txt without a line break at the end.
# Mods listed in dev/server-exclude.txt (client-only) are left out.
set -euo pipefail
game=$(cd "$(dirname "$0")/.." && pwd)
exec python3 -I - "$game" "${VATRA_SERVER_DIR:-$HOME/Games/vatra-dev/server}" "${1:?output zip}" <<'PY'
import os, sys, zipfile
game, base, out = sys.argv[1:]
exclude = [l.strip().lower() for l in open(f"{game}/dev/server-exclude.txt") if l.strip() and not l.startswith("#")]
files = {}
def tree(root, sub, skip=()):
    for r, _, fs in os.walk(os.path.join(root, sub)):
        for f in fs:
            p = os.path.join(r, f); a = os.path.relpath(p, root)
            if not any(a == s or a.startswith(s + "/") for s in skip): files[a] = p
for f in ("eula.txt", "server.properties", "user_jvm_args.txt", "run.sh"): files[f] = f"{base}/{f}"
tree(base, "libraries")
for d in ("kubejs", "defaultconfigs", "global_packs", "customnpcs"): tree(game, d)
tree(game, "config", ("config/fancymenu", "config/debugbridge.json"))
mods = [f for f in os.listdir(f"{game}/mods") if f.endswith(".jar") and not any(f.lower().startswith(e) for e in exclude)]
for f in mods: files[f"mods/{f}"] = f"{game}/mods/{f}"
with zipfile.ZipFile(out, "w", zipfile.ZIP_STORED) as z:
    for a in sorted(files): z.write(files[a], a)
print(f"{len(mods)} mods, {len(files)} files, {os.path.getsize(out) >> 20} MB: {out}")
PY
