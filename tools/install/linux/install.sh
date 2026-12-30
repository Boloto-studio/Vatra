#!/usr/bin/env bash
# Installs Vatra on a Steam Deck (or another 64-bit PC with Linux): Prism Launcher in its own folder, so an existing Prism isn't touched, a "Vatra" instance in it,
# shortcuts, and Vatra in the Steam library. The pack itself is downloaded by the updater when the game starts. Running it again repairs the installation; worlds and
# settings stay. Players start it through Vatra-SteamDeck.desktop.
#   install.sh [--quiet]     quiet: no shortcuts, no Steam, doesn't start the game (for tests)
# For tests: VATRA_HOME (folder), VATRA_LIST (address of the file list), VATRA_FILES (address of the Steam pictures)
set -u
main(){ # read whole before anything runs
BASE=https://github.com/Boloto-studio/Vatra/releases/download/testers
LIST=${VATRA_LIST:-$BASE/vatra.txt}; FILES=${VATRA_FILES:-$BASE}; HOME_DIR=${VATRA_HOME:-$HOME/.local/share/Vatra}
PRISM=https://github.com/PrismLauncher/PrismLauncher/releases/download/12.0.0/PrismLauncher-Linux-x86_64.AppImage
PRISM_SHA=272c0a3278a8035dd3fcee9dc124783cc27d4c8b9f820684704034b0786b6863
quiet=; [ "${1:-}" = --quiet ] && quiet=1
say(){ printf '\n\033[1;33m%s\033[0m\n' "$*"; }
stop(){ printf '\n\033[1;31m%s\033[0m\n' "$*"; [ -n "$quiet" ] || read -rp "Press Enter to close. " </dev/tty; exit 1; }
get(){ curl -fL --retry 3 --connect-timeout 20 --progress-bar -o "$2.part" "$1" && mv "$2.part" "$2"; }

[ "$(id -u)" != 0 ] || stop "Run this as your normal user, without sudo."
[ "$(uname -m)" = x86_64 ] || stop "Vatra needs a 64-bit Intel or AMD processor."
for t in curl python3 sha256sum; do command -v $t >/dev/null || stop "This computer is missing '$t'. Install it and try again."; done
mkdir -p "$HOME_DIR" || stop "Couldn't create $HOME_DIR"
cd "$HOME_DIR" || exit 1
pgrep -f "^$HOME_DIR/(launcher|prism)/" >/dev/null && stop "Vatra or its launcher is open. Close it, then try again."
[ "$(df --output=avail -B1000000 . | tail -1)" -gt 6000 ] || stop "Vatra needs about 6 GB of free space."
say "Installing Vatra. Your worlds and settings stay if it was here before."

if [ "$(cat launcher/vatra-ready.txt 2>/dev/null)" != "$PRISM_SHA" ]; then
  say "Downloading the launcher"
  get "$PRISM" prism.AppImage || stop "Couldn't download the launcher. Check your internet connection."
  [ "$(sha256sum prism.AppImage | cut -c1-64)" = $PRISM_SHA ] || { rm -f prism.AppImage; stop "The launcher's download arrived damaged. Please try again."; }
  # unpacked, because not every system can run an AppImage directly
  chmod +x prism.AppImage; rm -rf squashfs-root
  ./prism.AppImage --appimage-extract >/dev/null && [ -x squashfs-root/AppRun ] || stop "The launcher couldn't be unpacked."
  rm -rf launcher prism.AppImage; mv squashfs-root launcher; echo $PRISM_SHA > launcher/vatra-ready.txt
fi

say "Setting up Vatra"
I=prism/instances/Vatra; mkdir -p $I/minecraft prism/icons
# only the first time: later it's the player's
[ -f prism/prismlauncher.cfg ] || printf '%s\n' '[General]' ConfigVersion=1.3 Language=en_US ApplicationTheme=dark IconTheme=pe_colored AutomaticJavaDownload=true AutomaticJavaSwitch=true \
  UserAskedAboutAutomaticJavaDownload=true IgnoreJavaWizard=true CloseAfterLaunch=false > prism/prismlauncher.cfg
curl -fsSL --retry 3 -o list.txt "$LIST" || stop "Couldn't reach the download server. Check your internet connection."
IFS=$'\t' read -r _ sha _ url _ < <(grep -m1 $'^U\t' list.txt | tr -d '\r'); rm -f list.txt
[ -n "${url:-}" ] || stop "The download server has no updater."
get "$url" updater.new || stop "Couldn't download the updater."
[ "$(sha1sum updater.new | cut -c1-40)" = "$sha" ] || stop "The updater's download arrived damaged. Please try again."
mv updater.new $I/vatra-updater.jar
python3 -I -c 'import sys,zipfile; open(sys.argv[2],"wb").write(zipfile.ZipFile(sys.argv[1]).read("logo.png"))' $I/vatra-updater.jar prism/icons/vatra.png
gb=$(awk '/MemTotal/{printf "%d",$2/1000000}' /proc/meminfo); mem=4096; [ "$gb" -gt 11 ] && mem=5120; [ "$gb" -gt 23 ] && mem=8192
[ -f $I/instance.cfg ] || cat > $I/instance.cfg <<CFG
[General]
ConfigVersion=1.3
InstanceType=OneSix
name=Vatra
iconKey=vatra
OverrideMemory=true
MinMemAlloc=1024
MaxMemAlloc=$mem
OverrideCommands=true
PreLaunchCommand="\"\$INST_JAVA\" -jar \"\$INST_DIR/vatra-updater.jar\" $LIST"
CFG
echo '{"components":[{"important":true,"uid":"net.minecraft","version":"1.20.1"},{"uid":"net.minecraftforge","version":"47.3.0"}],"formatVersion":1}' > $I/mmc-pack.json
cat > play.sh <<'PLAY'
#!/usr/bin/env bash
# Steam gives its games its own libraries, which don't fit the launcher
unset LD_PRELOAD LD_LIBRARY_PATH
cd "$(dirname "$(readlink -f "$0")")" && exec "$PWD/launcher/AppRun" -d "$PWD/prism" --launch Vatra
PLAY
chmod +x play.sh
[ -n "$quiet" ] && { echo "Installed in $HOME_DIR"; exit 0; }

apps=${XDG_DATA_HOME:-$HOME/.local/share}/applications; mkdir -p "$apps"
cat > "$apps/vatra-game.desktop" <<APP
[Desktop Entry]
Type=Application
Name=Vatra
Comment=Play Vatra
Exec="$HOME_DIR/play.sh"
Path=$HOME_DIR
Icon=$HOME_DIR/prism/icons/vatra.png
Categories=Game;
APP
chmod +x "$apps/vatra-game.desktop"
desk=$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop"); [ -d "$desk" ] && cp "$apps/vatra-game.desktop" "$desk/Vatra.desktop"

# every Steam account on the computer has its own list: look only at the one that's signed in now
who(){ python3 -I -c 'import re,sys
for i,b in re.findall(r"\"(\d{17})\"\s*\{(.*?)\}", open(sys.argv[1], encoding="utf-8", errors="replace").read(), re.S):
    if re.search(r"\"MostRecent\"\s+\"1\"", b, re.I): print(int(i) - 76561197960265728)' "$HOME/.local/share/Steam/config/loginusers.vdf" 2>/dev/null; }
steam=; listed(){ local id; id=$(who); grep -qaF "$HOME_DIR/play.sh" "$HOME"/.local/share/Steam/userdata/${id:-*}/config/shortcuts.vdf 2>/dev/null; }
if listed; then steam=1
elif command -v steamos-add-to-steam >/dev/null; then
  say "Adding Vatra to Steam"
  pgrep -x steam >/dev/null || { echo "Steam is starting..."; (setsid steam -silent >/dev/null 2>&1 &); sleep 20; }
  steamos-add-to-steam "$apps/vatra-game.desktop"
  for _ in $(seq 20); do listed && { steam=1; break; }; sleep 1; done
fi
if [ -n "$steam" ]; then
  for f in cover wide hero logo; do curl -fsSL --retry 2 -o "steam-$f.png" "$FILES/steam-$f.png" || rm -f "steam-$f.png"; done
  python3 -I - "$HOME_DIR" <<'PY'
# Steam keeps a number for every added game; its pictures are files named after that number
import glob, os, re, shutil, struct, sys
home = sys.argv[1]
for vdf in glob.glob(os.path.expanduser('~/.local/share/Steam/userdata/*/config/shortcuts.vdf')):
    d = open(vdf, 'rb').read(); at = d.find((home + '/play.sh').encode())
    ids = list(re.finditer(rb'\x02appid\x00(.{4})', d[:at] if at > 0 else b'', re.S | re.I))
    if not ids: continue
    n = struct.unpack('<I', ids[-1][1])[0]; grid = os.path.join(os.path.dirname(vdf), 'grid'); os.makedirs(grid, exist_ok=True)
    for pic, end in (('cover', 'p'), ('wide', ''), ('hero', '_hero'), ('logo', '_logo')):
        if os.path.exists(f'{home}/steam-{pic}.png'): shutil.copy(f'{home}/steam-{pic}.png', f'{grid}/{n}{end}.png')
    print('Pictures added. Steam shows them after its next restart.')
PY
  say "Vatra is in your Steam library, under Non-Steam."
elif command -v steam >/dev/null; then say "Vatra couldn't be added to Steam by itself. In Steam: Games > Add a Non-Steam Game, then pick Vatra."; fi

say "Done. Sign in with Microsoft when the launcher asks. The first start downloads about 1.5 GB."
(setsid "$HOME_DIR/play.sh" >"$HOME_DIR/launcher.log" 2>&1 &); sleep 3
read -rp "You can close this window now (Enter). " </dev/tty
}
main "$@"
