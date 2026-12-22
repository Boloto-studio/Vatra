# Working on Vatra

## 1. Install the tools (once)

| Tool | Why |
|---|---|
| [Git](https://git-scm.com/downloads) | Get and share the pack |
| [Git LFS](https://git-lfs.com) | Mod jars and other big files (`git lfs install` once after installing) |
| [Prism Launcher](https://prismlauncher.org) | Runs the dev build; can be started from the command line |
| Java 17 | Minecraft 1.20.1 needs it. Prism can download it for you. |

Open Prism once and sign in with your Microsoft account.

## 2. Set up the dev instance

**Linux / macOS**

```bash
curl -fsSLO https://raw.githubusercontent.com/Boloto-studio/Vatra/dev/tools/setup-dev.sh
bash setup-dev.sh
```

**Windows (PowerShell)**

```powershell
iwr https://raw.githubusercontent.com/Boloto-studio/Vatra/dev/tools/setup-dev.ps1 -OutFile setup-dev.ps1
powershell -ExecutionPolicy Bypass -File setup-dev.ps1
```

The script clones the repo into Prism's instances folder as **Vatra (dev)**, pulls the mod jars, and sets the right Minecraft and Forge versions. Restart Prism and it shows up.

Your working copy is then at:

| OS | Path |
|---|---|
| Linux | `~/.local/share/PrismLauncher/instances/Vatra-dev/minecraft` (Flatpak: `~/.var/app/org.prismlauncher.PrismLauncher/data/PrismLauncher/instances/Vatra-dev/minecraft`) |
| Windows | `%APPDATA%\PrismLauncher\instances\Vatra-dev\minecraft` |

## 3. Everyday loop

```bash
cd <working copy>
git checkout dev
git pull              # get everyone's latest work (also pulls LFS jars)
# ...play, change configs, write scripts...
git add -A
git commit -m "Short description of what changed"
git push
```

- **Pull before you start, push when you stop.** Every push is also a backup.
- Small changes go straight to `dev`. For something big or risky, make a branch (`git checkout -b feature/barracks-mobilization`), push it, and open a pull request into `dev`.
- Close issues from commits: `Fixes #23` in the commit message closes issue 23 when it lands on the default branch.

Launch from the command line (handy for scripts and AI tools):

```bash
prismlauncher --launch Vatra-dev
# Flatpak:
flatpak run org.prismlauncher.PrismLauncher --launch Vatra-dev
```

Logs: `logs/latest.log`, crashes: `crash-reports/` (inside the working copy).

## 4. Adding or updating a mod

1. Drop the jar into `mods/` (remove the old version).
2. Launch and check `logs/latest.log` for errors.
3. Commit with the mod name and version: `Add Waystones 14.1.3`.

Jars are tracked by Git LFS automatically (see `.gitattributes`).

**Our own mods** (RTSCamera, the territory connector, ...) each live in their own repo under Boloto-studio. Build or download the jar from that repo's release and commit it here like any other mod.

## 5. Shipping a version

1. Make sure `dev` launches cleanly and the milestone's issues are closed.
2. Open a pull request `dev` → `release`, merge it.
3. Tag it: `git tag v0.1.0 && git push --tags`.

## What not to commit

The `.gitignore` is an allow-list: only folders the pack owns are tracked, so worlds, caches and personal settings stay local. Your `options.txt` and `servers.dat` are yours; `options.default.txt` / `servers.default.dat` are the first-install defaults. If you add a new top-level folder that should ship, add a `!/folder/` line to `.gitignore`.
