#!/usr/bin/env bash
# Sets up a Vatra dev instance in Prism Launcher (Linux / macOS).
#   bash setup-dev.sh                        clones the dev branch
#   BRANCH=release bash setup-dev.sh
#   PRISM_DIR=/path/to/PrismLauncher bash setup-dev.sh   if Prism's data folder isn't found
set -euo pipefail

REPO="${REPO:-https://github.com/Boloto-studio/Vatra.git}"
BRANCH="${BRANCH:-dev}"
INSTANCE="${INSTANCE:-Vatra-dev}"

for cmd in git git-lfs; do
  command -v "$cmd" >/dev/null || { echo "Missing $cmd. Install Git and Git LFS first (see CONTRIBUTING.md)."; exit 1; }
done

# Find Prism's data folder
PRISM="${PRISM_DIR:-}"
if [[ -z "$PRISM" ]]; then
  for d in "$HOME/.local/share/PrismLauncher" \
           "$HOME/.var/app/org.prismlauncher.PrismLauncher/data/PrismLauncher" \
           "$HOME/Library/Application Support/PrismLauncher"; do
    if [[ -f "$d/prismlauncher.cfg" ]]; then PRISM="$d"; break; fi
  done
fi
if [[ ! -f "$PRISM/prismlauncher.cfg" ]]; then
  echo "Couldn't find Prism Launcher's data folder. Open Prism once, then run this again,"
  echo "or set it yourself: PRISM_DIR=/path/to/PrismLauncher bash setup-dev.sh"
  exit 1
fi

# Prism can keep instances somewhere else (Settings > Launcher > Folders)
INSTANCES="$(sed -n 's/^InstanceDir=//p' "$PRISM/prismlauncher.cfg" | tr -d '\r' | tail -1)"
INSTANCES="${INSTANCES:-instances}"
[[ "$INSTANCES" == /* ]] || INSTANCES="$PRISM/$INSTANCES"

DEST="$INSTANCES/$INSTANCE"
if [[ -e "$DEST" ]]; then
  echo "$DEST already exists. Delete or rename it first if you want a fresh setup."
  exit 1
fi

echo "Cloning $BRANCH into $DEST/minecraft ..."
mkdir -p "$DEST"
git lfs install --skip-repo >/dev/null
GIT_LFS_SKIP_SMUDGE=1 git clone -b "$BRANCH" "$REPO" "$DEST/minecraft"

cp "$DEST/minecraft/prism/instance.cfg" "$DEST/instance.cfg"
cp "$DEST/minecraft/prism/mmc-pack.json" "$DEST/mmc-pack.json"
if [[ "$(uname)" == Linux ]]; then
  # Saves everything the game prints to logs/console.log; dev/smoke.sh reads it
  printf 'OverrideCommands=true\nWrapperCommand=%s\n' "$DEST/minecraft/dev/console-wrapper.sh" >> "$DEST/instance.cfg"
fi

# First-install defaults
cd "$DEST/minecraft"
[[ -f options.txt ]] || cp options.default.txt options.txt
[[ -f servers.dat ]] || cp servers.default.dat servers.dat

echo
echo "Downloading the mods and other big files (about 1.7 GB). If Git asks for a login,"
echo "use your git.boloto.studio account, not your GitHub one."
if ! git lfs pull; then
  echo
  echo "The big files didn't download, so the game won't start yet. Check your git.boloto.studio"
  echo "login, then finish with:  git -C \"$DEST/minecraft\" lfs pull"
  exit 1
fi

echo
echo "Done. Restart Prism Launcher and launch \"Vatra (dev)\"."
echo "Your working copy: $DEST/minecraft"
