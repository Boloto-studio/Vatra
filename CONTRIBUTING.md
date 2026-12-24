# Working on Vatra

## 1. Install the tools (once)

| Tool | Why |
|---|---|
| [Git](https://git-scm.com/downloads) | Get and share the pack |
| [Git LFS](https://git-lfs.com) | Mod jars and other big files (`git lfs install` once after installing) |
| [Prism Launcher](https://prismlauncher.org) | Runs the dev build; can be started from the command line |
| Java 17 | Minecraft 1.20.1 needs it. Prism can download it for you. |

Open Prism once and sign in with your Microsoft account.

You also need an account on [git.boloto.studio](https://git.boloto.studio), our own server for the big files (mods, resource packs, sounds). It's private and sign-ups are closed, so ask the owner to make you one. This is separate from GitHub.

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

The script clones the repo into Prism's instances folder as **Vatra (dev)**, sets the right Minecraft and Forge versions, and downloads the big files (about 1.7 GB). Git asks for a login during that download: use your **git.boloto.studio** account, not GitHub. Restart Prism and the instance shows up.

If the download stops halfway, run `git lfs pull` in the working copy to continue.

Your working copy is then at:

| OS | Path |
|---|---|
| Linux | `~/.local/share/PrismLauncher/instances/Vatra-dev/minecraft` (Flatpak: `~/.var/app/org.prismlauncher.PrismLauncher/data/PrismLauncher/instances/Vatra-dev/minecraft`) |
| Windows | `%APPDATA%\PrismLauncher\instances\Vatra-dev\minecraft` |

If you moved Prism's instance folder in its settings, the script uses that one instead.

## 3. Everyday loop

```bash
cd <working copy>
git checkout dev
git pull              # get everyone's latest work (also pulls LFS jars)
# ...play, change configs, write scripts...
git status            # see what changed
git add mods/some-mod.jar kubejs/   # only what you meant to change
git commit -m "Short description of what changed"
git push
```

- **Pull before you start, push when you stop.** Every push is also a backup.
- **Don't use `git add -A`.** Some mods rewrite the date in their config files on every launch, so those always show as changed. Undo them with `git checkout -- <file>`.
- To push big files, you need write access on both GitHub and git.boloto.studio.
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
2. Launch and check `logs/latest.log` for errors. On Linux, `dev/smoke.sh` does both.
3. Commit with the mod name and version: `Add Waystones 14.1.3`.

Jars are tracked by Git LFS automatically (see `.gitattributes`).

**Our own mods** (RTSCamera, the territory connector, ...) each live in their own repo under Boloto-studio. To update one in the pack:

1. In the mod's repo, raise `mod_version` in `gradle.properties` and push.
2. Tag it with the same number: `git tag v1.2.3 && git push origin v1.2.3`. GitHub builds the jar and attaches it to a release.
3. Download that jar into `mods/` here, delete the old one, test and commit.

## 5. The dev server

"Vatra dev (home network)" in the server list runs the `dev` branch. It only answers on the studio's home network or VPN. The owner updates it with `dev/update-server.sh`; join with the same version of `dev`.

## 6. Shipping a version

1. Make sure `dev` launches cleanly and the milestone's issues are closed.
2. Take the home-network server out of `servers.default.dat`.
3. Open a pull request `dev` → `release`, merge it.
4. Tag it: `git tag v0.1.0 && git push --tags`.

## What not to commit

The `.gitignore` is an allow-list: only folders the pack owns are tracked, so worlds, caches and personal settings stay local. Your `options.txt` and `servers.dat` are yours; `options.default.txt` / `servers.default.dat` are the first-install defaults. If you add a new top-level folder that should ship, add a `!/folder/` line to `.gitignore`.
