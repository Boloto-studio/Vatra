#!/usr/bin/env bash
# Sets up a Vatra dev instance in Prism Launcher (Linux / macOS).
#   bash setup-dev.sh            # clones the dev branch
#   BRANCH=release bash setup-dev.sh
set -euo pipefail

REPO="https://github.com/Boloto-studio/Vatra.git"
BRANCH="${BRANCH:-dev}"
INSTANCE="Vatra-dev"

for cmd in git git-lfs; do
  command -v "$cmd" >/dev/null || { echo "Missing $cmd. Install Git and Git LFS first (see CONTRIBUTING.md)."; exit 1; }
done

# Find Prism's data folder
CANDIDATES=(
  "$HOME/.local/share/PrismLauncher"
  "$HOME/.var/app/org.prismlauncher.PrismLauncher/data/PrismLauncher"
  "$HOME/Library/Application Support/PrismLauncher"
)
PRISM=""
for d in "${CANDIDATES[@]}"; do [[ -d "$d" ]] && { PRISM="$d"; break; }; done
if [[ -z "$PRISM" ]]; then
  echo "Couldn't find Prism Launcher's data folder. Open Prism once, then run this again,"
  echo "or set it yourself: PRISM_DIR=/path/to/PrismLauncher bash setup-dev.sh"
  exit 1
fi
PRISM="${PRISM_DIR:-$PRISM}"

DEST="$PRISM/instances/$INSTANCE"
if [[ -e "$DEST" ]]; then
  echo "$DEST already exists. Delete or rename it first if you want a fresh setup."
  exit 1
fi

echo "Cloning $BRANCH into $DEST/minecraft ..."
mkdir -p "$DEST"
git lfs install --skip-repo >/dev/null
git clone -b "$BRANCH" "$REPO" "$DEST/minecraft"
git -C "$DEST/minecraft" lfs pull

cp "$DEST/minecraft/prism/instance.cfg" "$DEST/instance.cfg"
cp "$DEST/minecraft/prism/mmc-pack.json" "$DEST/mmc-pack.json"

# First-install defaults
cd "$DEST/minecraft"
[[ -f options.txt ]] || cp options.default.txt options.txt
[[ -f servers.dat ]] || cp servers.default.dat servers.dat

echo
echo "Done. Restart Prism Launcher and launch \"Vatra (dev)\"."
echo "Your working copy: $DEST/minecraft"
