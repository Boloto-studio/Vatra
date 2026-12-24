# Vatra

A Hutsul-folklore fantasy modpack by [Boloto Studio](https://boloto.studio) — village building, Souls-like combat, steam-era engineering, magic and armies, on Minecraft 1.20.1 (Forge).

This repository **is** the game folder. Clone it into a launcher instance and you're playing the current build.

- **Players:** grab Vatra from the Boloto launcher (or the download on the website) once Early Access is out.
- **Developers:** see [CONTRIBUTING.md](CONTRIBUTING.md) to get a dev copy running in about 15 minutes.
- **Roadmap:** [Vatra project board](https://github.com/orgs/Boloto-studio/projects/14) — each release stage is a milestone.

## Branches

| Branch | What it is |
|---|---|
| `release` | What players get. Only changes when a version ships. Every release is tagged (`v0.1.0`, ...). |
| `dev` | The working build. Everyday work lands here. |
| `feature/...` | Bigger or risky changes, merged into `dev` by pull request. |

## Where things live

| Path | Contents |
|---|---|
| `mods/` | Mod jars (Git LFS) |
| `config/`, `defaultconfigs/` | Mod configs |
| `kubejs/` | Recipes and scripts (`server_scripts`, `startup_scripts`, `client_scripts`) and global datapack data (`kubejs/data/`) |
| `customnpcs/` | Custom NPCs quests, dialogue and assets |
| `resourcepacks/`, `shaderpacks/` | Packs shipped with Vatra |
| `saves/Tutorial/` | The tutorial world |
| `prism/` | Prism Launcher instance files used by the dev setup scripts |
| `tools/` | Dev setup and helper scripts |

Big files (`*.jar`, `*.zip`, audio, FancyMenu art) are stored with Git LFS on `git.boloto.studio`.
