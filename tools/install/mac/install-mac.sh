#!/bin/bash
# Installs Vatra on a Mac (Apple or Intel chip, macOS 12 or newer): Prism Launcher in its own folder, so an existing Prism isn't touched, a "Vatra" instance in it and
# a Vatra app. The pack itself is downloaded by the updater when the game starts. Running it again repairs the installation; worlds and settings stay.
# Players start it in Terminal:  curl -fsSL https://github.com/Boloto-studio/Vatra/releases/download/testers/install-mac.sh | bash
# (a downloaded app would be blocked by macOS, because only paying Apple developers can have theirs approved; files fetched in Terminal aren't)
#   install-mac.sh [--quiet]     quiet: no app, doesn't start the game (for tests)
# For tests: VATRA_HOME (folder), VATRA_LIST (address of the file list), VATRA_APPS (folder for the app)
# Keep to what every Mac has: bash 3.2, no python3, no sha256sum.
set -u
main(){ # read whole before anything runs
BASE=https://github.com/Boloto-studio/Vatra/releases/download/testers
LIST=${VATRA_LIST:-$BASE/vatra.txt}; HOME_DIR=${VATRA_HOME:-$HOME/Library/Application Support/Vatra}
PRISM=https://github.com/PrismLauncher/PrismLauncher/releases/download/12.0.0/PrismLauncher-macOS-12.0.0.zip
PRISM_SHA=b39642404030a6200d3b064a5975a47c3dc32bc863e13554c46149a79d6b808b
quiet=; [ "${1:-}" = --quiet ] && quiet=1
say(){ printf '\n\033[1;33m%s\033[0m\n' "$*"; }
stop(){ printf '\n\033[1;31m%s\033[0m\n' "$*"; exit 1; }
get(){ curl -fL --retry 3 --connect-timeout 20 --progress-bar -o "$2.part" "$1" && mv "$2.part" "$2"; }

[ "$(uname -s)" = Darwin ] || stop "This installer is for Macs."
[ "$(id -u)" != 0 ] || stop "Run this as your normal user, without sudo."
[ "$(sw_vers -productVersion | cut -d. -f1)" -ge 12 ] || stop "Vatra needs macOS 12 or newer. Yours is $(sw_vers -productVersion)."
mkdir -p "$HOME_DIR" || stop "Couldn't create $HOME_DIR"
cd "$HOME_DIR" || exit 1
ps -axo command= | grep -F "$HOME_DIR/" | grep -vF -e grep -e install-mac >/dev/null && stop "Vatra or its launcher is open. Close it, then try again."
[ "$(df -m . | awk 'END{print $4}')" -gt 6000 ] || stop "Vatra needs about 6 GB of free space."
say "Installing Vatra. Your worlds and settings stay if it was here before."

if [ "$(cat launcher/vatra-ready.txt 2>/dev/null)" != "$PRISM_SHA" ]; then
  say "Downloading the launcher"
  get "$PRISM" prism.zip || stop "Couldn't download the launcher. Check your internet connection."
  [ "$(shasum -a 256 prism.zip | cut -c1-64)" = $PRISM_SHA ] || { rm -f prism.zip; stop "The launcher's download arrived damaged. Please try again."; }
  rm -rf launcher.new; mkdir launcher.new; ditto -xk prism.zip launcher.new || stop "The launcher couldn't be unpacked."
  app=$(find launcher.new -maxdepth 2 -name '*.app' | head -1); [ -n "$app" ] || stop "The launcher couldn't be unpacked."
  [ "$app" = launcher.new/Prism.app ] || mv "$app" launcher.new/Prism.app
  rm -rf launcher prism.zip; mv launcher.new launcher; echo $PRISM_SHA > launcher/vatra-ready.txt
fi

say "Setting up Vatra"
I=prism/instances/Vatra; mkdir -p $I/minecraft prism/icons
# only the first time: later it's the player's
[ -f prism/prismlauncher.cfg ] || printf '%s\n' '[General]' ConfigVersion=1.3 Language=en_US ApplicationTheme=dark IconTheme=pe_colored AutomaticJavaDownload=true AutomaticJavaSwitch=true \
  UserAskedAboutAutomaticJavaDownload=true IgnoreJavaWizard=true CloseAfterLaunch=false > prism/prismlauncher.cfg
curl -fsSL --retry 3 -o list.txt "$LIST" || stop "Couldn't reach the download server. Check your internet connection."
line=$(grep -m1 '^U	' list.txt | tr -d '\r'); rm -f list.txt
sha=$(printf %s "$line" | cut -f2); url=$(printf %s "$line" | cut -f4)
[ -n "$url" ] || stop "The download server has no updater."
get "$url" updater.new || stop "Couldn't download the updater."
[ "$(shasum updater.new | cut -c1-40)" = "$sha" ] || stop "The updater's download arrived damaged. Please try again."
mv updater.new $I/vatra-updater.jar
unzip -p $I/vatra-updater.jar logo.png > prism/icons/vatra.png
gb=$(( $(sysctl -n hw.memsize) / 1000000000 )); mem=4096; [ "$gb" -gt 11 ] && mem=5120; [ "$gb" -gt 23 ] && mem=8192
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
[ -n "$quiet" ] && { echo "Installed in $HOME_DIR"; exit 0; }

# The Vatra app only opens the launcher, so the launcher itself is what macOS asks about the microphone for voice chat
apps=${VATRA_APPS:-/Applications}; [ -w "$apps" ] || { apps=$HOME/Applications; mkdir -p "$apps"; }
V=$apps/Vatra.app
if [ -e "$V" ] && ! grep -qs studio.boloto.vatra "$V/Contents/Info.plist"; then stop "There already is another app called Vatra in $apps."; fi
rm -rf "$V"; mkdir -p "$V/Contents/MacOS" "$V/Contents/Resources"
set=$(mktemp -d)/vatra.iconset; mkdir -p "$set"
for s in 16 32 128 256 512; do
  sips -z $s $s prism/icons/vatra.png --out "$set/icon_${s}x$s.png" >/dev/null 2>&1; sips -z $((s*2)) $((s*2)) prism/icons/vatra.png --out "$set/icon_${s}x$s@2x.png" >/dev/null 2>&1
done
iconutil -c icns -o "$V/Contents/Resources/vatra.icns" "$set" 2>/dev/null; rm -rf "$(dirname "$set")"
cat > "$V/Contents/Info.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Vatra</string>
<key>CFBundleIdentifier</key><string>studio.boloto.vatra</string>
<key>CFBundleExecutable</key><string>Vatra</string>
<key>CFBundleIconFile</key><string>vatra</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>0.1</string>
<key>LSMinimumSystemVersion</key><string>12.0</string>
<key>LSArchitecturePriority</key><array><string>arm64</string><string>x86_64</string></array>
</dict></plist>
PLIST
printf '#!/bin/bash\nD=%q\nexec /usr/bin/open -n "$D/launcher/Prism.app" --args -d "$D/prism" --launch Vatra\n' "$HOME_DIR" > "$V/Contents/MacOS/Vatra"
chmod +x "$V/Contents/MacOS/Vatra"

say "Done. Vatra is in your Applications. Sign in with Microsoft when the launcher asks. The first start downloads about 1.5 GB."
open "$V"
}
main "$@"
