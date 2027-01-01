#!/usr/bin/env bash
# Sends the last pushed commit to the testers: their game fetches it the next time they press Play. The owner allows it without asking, once the version is tested.
#   dev/publish-testers.sh           upload what changed, then switch testers to it
#   dev/publish-testers.sh --check   only say what would be uploaded
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
REPO=Boloto-studio/Vatra TAG=testers OUT="$HOME/.cache/vatra-testers"
BASE="https://github.com/$REPO/releases/download/$TAG/"

git fetch -q https://github.com/$REPO dev
[ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ] || { echo "The last commit isn't what's on GitHub's dev branch: push or pull first." >&2; exit 1; }
python3 tools/install/publish.py "$OUT" --base "$BASE"
git diff --quiet HEAD -- tools/install/sources.json || { echo "tools/install/sources.json got new addresses: commit and push it, then run this again." >&2; exit 1; }

have=$(gh release view $TAG -R $REPO --json assets -q '.assets[]|.name+" "+(.size|tostring)' 2>/dev/null || true)
new=()
while read -r f; do
  [ "$f" = vatra.txt ] && continue
  # names carry the content's checksum, except the updater's
  if [ "$f" = vatra-updater.jar ] || ! grep -qxF "$f $(stat -c %s "$OUT/$f")" <<<"$have"; then new+=("$OUT/$f"); fi
done < <(python3 -c 'import json,sys; print(*json.load(open(sys.argv[1])), sep="\n")' "$OUT/files.json")
du -ch "${new[@]}" | tail -1 | sed "s/total/to upload, ${#new[@]} files/"
[ "${1:-}" = --check ] && exit 0

gh release view $TAG -R $REPO >/dev/null 2>&1 || gh release create $TAG -R $REPO --target dev --prerelease --title "Vatra for testers" \
  --notes "An early test version of Vatra. Download **Vatra-Setup.exe** and run it (Windows 10 or 11), then sign in with the Microsoft account that owns Minecraft and press Play. On a Steam Deck, open this page in Desktop Mode, download **Vatra-SteamDeck.desktop** and double-click it. On a Mac, open **Terminal** and paste: \`curl -fsSL ${BASE}install-mac.sh | bash\` Vatra updates itself. The other files are for the updater."
run=$(gh run list -R $REPO --workflow installer.yml --status success --limit 1 --json databaseId -q '.[0].databaseId')
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
gh run download "$run" -R $REPO -n Vatra-Setup -D "$tmp"
gh release upload $TAG -R $REPO --clobber "$(find "$tmp" -name Vatra-Setup.exe | head -1)" "${new[@]}"
gh release upload $TAG -R $REPO --clobber tools/install/linux/* tools/install/mac/* # the Steam Deck's and the Mac's installers
# The list goes last: until then testers keep the version they have. Older files stay for anyone in the middle of an update.
gh release upload $TAG -R $REPO --clobber "$OUT/vatra.txt"
echo "Testers now get: $(head -1 "$OUT/vatra.txt" | cut -f2)"
