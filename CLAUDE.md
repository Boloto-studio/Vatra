# Vatra dev instance

Vatra is a Minecraft **1.20.1** modpack on **Forge 47.3.0** (Java 17). "Echoes Untamed" is its old name.
This folder is both the game folder of the Prism instance `vatra` and a clone of `Boloto-studio/Vatra`,
on the local branch `dev-instance`. The owner configures mods (KubeJS, configs) and doesn't write Java:
explain Java-specific things briefly.

## Layout
- `mods/`, `config/`, `kubejs/`, `customnpcs/`, `resourcepacks/`, `shaderpacks/`: the pack. Jars and zips use Git LFS.
- `kubejs/server_scripts`, `client_scripts`, `startup_scripts`: recipe and gameplay scripts.
- `dev/`: the scripts below. `../instance.cfg`, `../mmc-pack.json`: Prism's instance settings.
- `saves/dev-test`: disposable copy of the Tutorial world for testing. Untracked.
- `.gitignore` is an allow-list: a new top-level file or folder is ignored until it's added there.

## Commands
- `dev/launch.sh` main menu; `dev/launch.sh HOST[:PORT]` joins a server; `dev/launch.sh --world dev-test` opens a world.
- `dev/status.sh` running or not, last 50 log lines, newest crash report.
- `dev/stop.sh` closes the window, then SIGTERM, then force-kill.
- `dev/smoke.sh` launches, waits for the menu, scans the log, closes the game. Exit 0 = pass. About 45 s.
  Options: `--world NAME`, `--keep` (leave it running), `--accept-errors` (add this run's errors to
  `dev/known-errors.txt`; review them first).
- Screenshot of the game window: `import -window "$(wmctrl -lp | awk -v p=PID '$3==p{print $1;exit}')" out.png`

## Logs
- `logs/latest.log` main log; `logs/debug.log` more detail; `logs/kubejs/*.log` script errors.
- `logs/console.log` everything printed, including crashes too early for `latest.log`. Check it if the game dies at once.
- `crash-reports/` crash reports; `logs/prism-launch.log` launcher output.

## Known state
- `factionterritoryconnector` has no `pack.mcmeta`, so Forge shows a warning screen that needs a click.
  `showLoadWarnings = false` in `config/forge-client.toml` skips it here. Loading errors still show.
- DebugBridge (in-game bridge, third-party Forge port) is installed but disabled as `mods/*.jar.disabled`:
  it and ProbeJS both contain the Java-WebSocket library, and Java refuses to start with two copies.
  Until that's resolved, mcdev-mcp's in-game tools can't connect.
- DebugBridge doesn't check who connects: don't browse unfamiliar sites while the game runs with it enabled.
  Never ship it to players.

## Rules
- Never modify or delete the original instance in `/home/collert/Documents/curseforge/minecraft/Instances`, or any world save.
  Treat `/home/collert/Games/vatra-new` as read-only too.
- Ask before installing system packages or downloading any jar; name the source and file first.
- Commit before and after each change to the pack. Commit files by name: each launch rewrites timestamps in a few
  configs (`indigo-renderer`, `oculus`, `packetfixer`, `fml.toml`, `xaerominimap_entities`, shader `.txt`); leave those out.
- Keep pack fixes in separate commits from `dev/` tooling, so they can be moved to `release` on their own.
- Don't push unless asked. Never put tokens or passwords in a tracked file.
- If a step fails twice, stop and say what was tried.
