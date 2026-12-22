# Vatra — notes for AI coding assistants

This repo is the game folder of a Minecraft 1.20.1 Forge 47.x modpack (~150 mods), checked out inside a Prism Launcher instance at `<Prism data>/instances/Vatra-dev/minecraft`.

## Running the game

- Launch: `prismlauncher --launch Vatra-dev` (Flatpak: `flatpak run org.prismlauncher.PrismLauncher --launch Vatra-dev`).
- Log: `logs/latest.log`; crash reports: `crash-reports/`; KubeJS logs: `logs/kubejs/`.
- After changing a KubeJS server script, `/reload` in game is usually enough; startup scripts need a restart.

## Where to change things

- Recipes and data: `kubejs/server_scripts/*.js`; global datapack files: `kubejs/data/<namespace>/...` (applies to every world).
- Mod settings: `config/` (client + common), `defaultconfigs/` (copied into new worlds' serverconfig).
- Quests and dialogue: `customnpcs/`.
- Mods: `mods/*.jar` (Git LFS). Don't edit jars; our own mods live in separate Boloto-studio repos.

## Rules

- Work on `dev` or a `feature/...` branch, never directly on `release`.
- Commit messages: short, imperative, mention the issue (`Fixes #23`).
- Keep `.gitignore` an allow-list. Don't commit worlds other than `saves/Tutorial`, logs, caches, `options.txt` or `servers.dat`.
- When fixing a crash, quote the relevant `latest.log` / crash-report lines in the commit or PR description.
