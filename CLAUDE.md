# Vatra dev instance

Vatra is a Minecraft **1.20.1** modpack on **Forge 47.3.0** (Java 17). "Echoes Untamed" is its old name.
This folder is both the game folder of a Prism instance and a clone of `Boloto-studio/Vatra`, on the branch `dev`.
Human setup guide: `CONTRIBUTING.md`. `release` is what players get: never commit to it directly.
Notes about the homelab, Crafty and `~/Games/vatra-dev` only apply on the owner's PC. The owner configures mods (KubeJS, configs) and doesn't write Java:
explain Java-specific things briefly.

## Layout
- `mods/`, `config/`, `kubejs/`, `customnpcs/`, `resourcepacks/`, `shaderpacks/`: the pack. Jars and zips use Git LFS.
- `kubejs/server_scripts`, `client_scripts`, `startup_scripts`: recipe and gameplay scripts.
- `global_packs/required_data/`: datapacks loaded into every world by the Global Packs mod. Put new datapacks here, never in a world's own `datapacks/` folder. KubeJS scripts in `kubejs/` already apply to every world.
- `tools/setup-dev.sh`, `.ps1` and `prism/`: set up a fresh copy in Prism.
- `dev/`: the scripts below (Linux only). `../instance.cfg`, `../mmc-pack.json`: Prism's instance settings.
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

- [vatra-dev-kit](https://github.com/Boloto-studio/vatra-dev-kit) (`~/Games/vatra-dev/vatra-dev-kit`): one tool to open screens, click, press keys, run code,
  take screenshots and record GIFs in a running dev game. Set `VATRA_PACK` to this folder.
- `dev/with-secrets.sh VARS command` runs a command with tokens from `~/.config/vatra/secrets.env` (outside the repo).
  crafty-mcp in `.mcp.json` uses it. Never print or copy that file. Ask before any Crafty call that changes the server.
- Dokploy (the homelab's container host) has its MCP config in `~/Games/vatra-dev/.mcp.json`, outside this repo. Its key has
  owner rights over everything hosted there: read only, and ask before any call that changes something.

- `dev/build-server.sh OUT.zip` packs the server files for a Crafty import, leaving out the client-only mods in
  `dev/server-exclude.txt`. Forge's server files are in `~/Games/vatra-dev/server` (outside the repo).

## Local server
`~/Games/vatra-dev/server` runs the same server on this PC (faster processor than the Crafty machine). Copy changed mods and
configs into it first. Bind it to `127.0.0.1` on a spare port in `server.properties`, start it with
`/usr/lib/jvm/java-17-openjdk-amd64/bin/java @user_jvm_args.txt @libraries/net/minecraftforge/forge/1.20.1-47.3.0/unix_args.txt nogui`,
wait for `Done (`, then join with `dev/launch.sh 127.0.0.1:PORT`. Its world is disposable. Put `server.properties` back afterwards
(port 25565, empty `server-ip`): `dev/build-server.sh` packs it.

## Test server
"Vatra Test" in Crafty (https://crafty.boloto.studio), address `192.168.1.74`. For multiplayer tests only; its world is disposable.
- Join with `dev/launch.sh 192.168.1.74`, once the server log shows `Done (`.
- After "stop" the server exits by itself, about 20 s with a player on it (`vatracolonies` 1.12.0 `CleanShutdown`; Custom NPCs, Recruits
  and Distant Horizons used to keep it open). The log names any threads that were left.
- `dev/update-server.sh` brings it up to the pushed `dev` branch: sends only changed files, restarts, waits until it can be joined.
  `--new-world` starts a fresh world. It refuses while someone is playing. Client-only mods come from `dev/server-exclude.txt`.
- Pack changes don't reach the server by themselves. Client and server need the same Distant Horizons major version.
- It's a throwaway: the owner allows any change to it without asking. That doesn't extend to anything else on the homelab.

## Logs
- `logs/latest.log` main log; `logs/debug.log` more detail; `logs/kubejs/*.log` script errors.
- `logs/console.log` everything printed, including crashes too early for `latest.log`. Check it if the game dies at once.
- `crash-reports/` crash reports; `logs/prism-launch.log` launcher output.

## Known state
- `factionterritoryconnector` is the owner's own mod. Source: `~/Games/vatra-dev/faction-territory-connector`, cloned from
  `/home/collert/Documents/FactionTerritoryConnector` (GitHub `Collert/FactionTerritoryConnector`, `main`; push over SSH)
  (build: `JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 ./gradlew --offline build`). Since 2.0.0 it draws land straight onto Xaero's
  maps, and Open Parties and Claims is gone from the pack:
  - Cities (MineColonies colonies) show their real border, colour and name; claims live in Recruits and show the faction.
  - Only faction leaders can claim, by dragging with right-click on the world map, within `maxClaimDistance` chunks (default 5,
    per world in `serverconfig/factionterritoryconnector-server.toml`), never over a city. Recruits' own map can't claim any more.
  - Explosions and cannon shots only damage claimed land during a siege, and outsiders can't use buckets there.
  - Create drills, saws, harvesters, ploughs and rollers only work on claimed land if they stand on, or were assembled on, land of the
    same faction (2.0.1). Claims protect the overworld only.
  - Siege rules, checked 26 December: ten attackers standing on the land start one, below ten it ends, about 8 minutes to win. Defenders
    standing there slow it (2.1.0): speed = attackers / (attackers + defenders). Stress test: 200 factions, 40,000 chunks, under 2 ms per tick, the same after restarts.
  - It hooks into Xaero's internals, so after updating either map, test the overlay, hover box and claim menu in game.
  Plans for city raids and shared colonies: `~/Games/vatra-dev/drafts/city-raids.md`.
- `showLoadWarnings = false` in `config/forge-client.toml` skips Forge's warning screen here. Loading errors still show.
- Worlds from before March 2025 use `biomesoplenty:clover_patch`, which Biomes O' Plenty 19 removed (also `lavender_forest`,
  `seasonal_orchard`). The datapack `global_packs/required_data/vatra_old_biomes` defines them again, so old chunks keep
  their biome; new terrain never uses them. The server needs the same folder and the Global Packs mod.
- "Collision box is too big!" spam comes from Recruits' arrow cleaner, which Valkyrien Skies blocks. `defaultconfigs/recruits-server.toml`
  turns the cleaner off in new worlds; older worlds need `AllowArrowCleaning = false` in their own `serverconfig/recruits-server.toml`.
- DebugBridge (in-game bridge, third-party Forge port) runs here, and mcdev-mcp from `.mcp.json` connects to it.
  ProbeJS is disabled as `mods/probejs-*.jar.disabled`, because both contain the Java-WebSocket library and Java
  refuses two copies. Git ignores the DebugBridge jar, so a fresh copy doesn't have it: `vatra-dev-kit` explains how to add it.
  - Works: `mc_snapshot`, `mc_screenshot`, `mc_nearby_entities`, `mc_nearby_blocks`, `mc_screen_inspect`, `mc_execute`.
  - `mc_execute` has no `player`/`level` shortcuts and needs Forge's coded (SRG) names, for example
    `def M = java.type("net.minecraft.client.Minecraft"); return M.m_91087_().f_91074_.m_21223_()` for player health.
  - Broken in this port: `mc_chat_history` (read chat from `latest.log`), `mc_get_item_texture`, `mc_record_video`.
  - Join, leave and quit aren't implemented: use `dev/launch.sh` and `dev/stop.sh`.
  - "joined the game" is logged before the loading screen clears: wait about 10 s before reading state or a screenshot.
- DebugBridge doesn't check who connects: don't browse unfamiliar sites while the game runs with it enabled.
  Never ship it to players.

- Visual mods were updated together in December 2026. Xaero's Minimap 26.6.0 and
  World Map 1.47.0 followed once Open Parties and Claims was removed. Oculus 1.8.0 and Embeddium 0.3.31 are the newest
  for 1.20.1. Immersive UI 0.3.0 needs OctoLib. Check version ranges in each jar's `META-INF/mods.toml` before updating: Forge
  enforces the range of an optional dependency too, if that mod is installed.
- Distant Horizons shares distant terrain: the server generates and stores it (`world/data/DistantHorizons.sqlite`) and sends it to
  players, up to 500 KB/s each. Without help, players often join without getting the server's settings (the reply
  arrives while the client is still loading) and then receive nothing;
  `kubejs/server_scripts/distant_horizons_resync.js` works around it. A client that logged "Set world gen queue for level" is receiving.
- Rarely, the game stops at a loading error naming Bosses of Mass Destruction with `ConcurrentModificationException`. It's a random
  clash while mods load side by side, not a pack change: launch again.
- `grep` in this shell may skip binary files. Use `LC_ALL=C command grep -a` to search jars and class files.
- KubeJS: `server.scheduleInTicks` can fire immediately when nothing was scheduled before. Count ticks in `ServerEvents.tick` instead.

- **Crops** (issue 56): seasons are tags in `global_packs/required_data/vatra_seasonal_crops`. MineColonies crops use normal farmland
  (`defaultconfigs/minecolonies_tweaks-server.toml`) and grow through `kubejs/startup_scripts/seasonal_colony_crops.js`; without that
  script they don't grow. Worlds made before this keep their own `serverconfig`. A farmer citizen hoes, plants,
  harvests and replants them there (tested with corn and bell pepper). Farmers revisit a field at most once a minute.
- **Regional crops:** 11 crops only grow in one of four biome regions (hot_dry, warm_wet, mild, cold). The biome lists are tags in
  `global_packs/required_data/vatra_crop_regions`. Rules: `startup_scripts/crop_regions.js` (growth, bone meal, wilting),
  `server_scripts/crop_regions_harvest.js` (wrong region only gives the seed back), `client_scripts/crop_region_tooltips.js`. Change all
  three when moving a crop. Rivers, beaches, oceans and caves have no region. The farmer's seed menu still offers crops that can't grow there.
- **Crop crates** (issue 57): `vatra:<crop>_crate` and `vatra:durum_bale` cover the crops Farmer's Delight doesn't pack. Blocks and recipes:
  `startup_scripts/crop_crates.js`, `server_scripts/crop_crates.js`, `kubejs/assets/vatra`. In `global_packs/required_data/vatra_crop_crates`,
  farmers pack from hut level 3 and bakers unpack from level 1. Don't give farmers the unpack recipe: huts keep some food for their worker,
  so the courier waits forever for a full 9. Only bakeries and restaurants don't keep food. A bakery needs a furnace and a chosen fuel.
- **Seasonal planting** (issue 58): `vatracolonies` is our own mod, source in `~/Games/vatra-dev/vatra-colonies`, GitHub `Boloto-studio/vatra-colonies` (build with `./gradlew build`,
  Java 17; see its README). From farm level 2 a field has a seed per season and a "Clear old crops" toggle, off by default. It swaps the
  field's normal seed when the season changes and pulls old plants during the farmer's harvest round. An empty season means the field rests.
- **Warehouse manager** (issue 59): also in `vatracolonies`. From warehouse level 3 one citizen packs loose items inside the racks
  (any crafting recipe that packs 9 or 4 of an item and can be undone) and unpacks for requests nobody can fill. Players set the
  loose stacks to keep (default 2, 0 packs everything) and switch items off. Minimum stock and courier orders are left alone.
  Two MineColonies traps when adding jobs: building modules must be created in the registry event, or client and server number them
  differently and menus come up empty on servers; and a job needs an entry in `ModSoundEvents.CITIZEN_SOUND_EVENTS`.
- **Shynkar** (issue 21): also in `vatracolonies`, package `tavern/`. From tavern level 1 one citizen brews beer in every DrinkBeer keg inside the
  tavern, asks for ingredients and empty mugs, and keeps the beer there. Player settings: mugs of each beer to keep (8), which beers to brew;
  beers needing the Nether, ice, bones or milk start off. Water needs no bucket. Test: `drafts/test-helpers/zz_tavern.js` in the workspace.
- **Tavern evenings** (issue 88): `vatracolonies` 1.51.0, `tavern/Evenings.java`. About a third of the adults, never more than the tavern's marked seats, sit there with a mug from dusk and go home at different times. Guards, children, sick,
  hurt and hungry citizens stay out. Share: `tavernEvenings` in each world's `serverconfig/vatracolonies-server.toml` (0 = off). From 3 seated guests on they sing every OGG in `assets/vatra/sounds/tavern/` of any resource pack; there are no recordings yet.
  A tavern built by a test script has no seat marks: write them with `te.readSchematicDataFromNBT`, or nobody comes.
- **Notice boards** (issue 89): the mod Bountiful with our own jobs, pay and window (`menus/NoticeBoard`). Jobs, pay and texts are written by `drafts/notice-boards/build.py` in the workspace; every board also has creatures to hunt. Carried jobs show in the quest journal.
  Every new village gets exactly one, placed by Vatra Colonies `world/VillageBoards.java` (1.53.2), so keep `boardGenFrequency` at 0 in `config/bountiful/bountiful.json`: left to chance most villages got none and one got four. Villages made before that have none, and the board has no recipe on purpose.
- **City and citizens** (issue 22): the game says "city" and "citizen" where MineColonies says "colony" and "colonist". The texts are
  in `global_packs/required_resources/vatra_names`, always on for every player. `dev/rename-colony.py` writes them; run it again
  after updating MineColonies, its add-ons or RTS Camera. `/mc colony` commands and the mod's name stay as they are. English only.
  To change other mods' texts, use a pack there too: `kubejs/assets/<mod>/lang` loses to the mods' own files.
- **KubeJS can crash the game:** in a random-tick callback any script error does. Don't call overloaded Java methods such as `biome.is(tag)`.
- **Testing crop growth:** nothing grows around a player in spectator mode; use creative. A test colony needs a town hall before citizens spawn.
  Stock a test hut before hiring: items added by script after a citizen asks for them don't fulfil the request. Level 1 huts only use wooden tools.

- **`vatra_fixes`** (issue 23), one data pack and one resource pack in `global_packs/`: the `filter` in each `pack.mcmeta` makes the game skip
  other mods' files for items the pack doesn't have, which only filled the log with errors. When adding a mod such as The Undergarden,
  Travelers Backpack or Wavey Capes, check whether its files are filtered there. They also add missing pine branch models and repair Cold Sweat's hearth advancement.
  Errors still in `dev/known-errors.txt` are harmless or come from this PC.
- **Skill trees** (issue 67): `global_packs/required_data/vatra_skills` (Pufferfish's Skills, key K). Don't edit those files by hand: the
  design is `drafts/skill-trees/hutsul.py` in the workspace and `build.py` there writes the pack's files and texts. Skills that need code give a
  player tag `vatra.skill.*` that `vatracolonies` checks (`skills/`). 3600 experience is about one minute of work; amounts for trees,
  ores, crops and fish are constants in that mod, walking is in `experience.json`. Test: `puffish_skills skills unlock @s vatra:hutsul wood`.
- **Kozak tree:** made by `drafts/skill-trees/build_deep.py kozak` in the workspace (don't edit the JSON by hand). Its skills live in Vatra Colonies `skills/KozakEvents.java`. One wrong item name in any tree stops **all** trees from loading, so check the log for `Data pack 'vatra' loaded successfully`. `data/c/tags/damage_type/is_magic.json` keeps fighting skills from boosting spells.
- **Plastun tree:** `build_deep.py plastun`, skills in `skills/PlastunEvents.java`. Skills the client must know about are attributes (`vatracolonies:bow_draw` and others), not tags. When testing at height 200, renew `cold_sweat:grace`, or the player freezes.
- **Molfar tree:** `drafts/skill-trees/build_molfar.py`, skills in `skills/MolfarEvents.java`. Mana discounts and extra spell levels are attributes (`vatracolonies:fire_cost`, `fire_level`), so the client shows them. The spell mod names the summoner, not the creature, as the attacker of a summoned creature's hit.
- **Maister tree:** `drafts/skill-trees/build_maister.py`, skills in `skills/MaisterEvents.java`. To lock a crafting table recipe behind a skill, add the item to a `vatra:maister/<skill>` tag in `kubejs/server_scripts/maister.js`. Mechanical Crafter recipes can't be locked that way (no player): give them an engineer's plan (`vatra:plan_*`) as an ingredient and lock the plan.
- **Fighting balance** (26 December): all weapons and most magic schools do about the same damage at the same stage. Table and test method in Vatra
  Colonies' README. Skill numbers sit in both the Java code and the texts in `deep.py`, so change them together.
- **Skill icons:** `drafts/skill-trees/icons.py` holds them for all five trees and tabs. Run it after any tree generator, which puts the plain ones back. An item name that doesn't exist stops every tree from loading.
- **Skill books** (issue 70): items `vatracolonies:<tree>_book_<n>`, code in Vatra Colonies `books/`. Texts are written in `drafts/skill-books/books.py` in the workspace, `to_mod.py` there puts them into the mod. How often chests hold one: the mod's `loot_modifiers/books_*.json`.
- **Our interface art** lives in `global_packs/required_resources/vatra_ui` (always on). Pictures larger than the screen's panel are drawn by
  `vatracolonies` 1.3.0 (package `screenart`): one file per screen in `vatra_ui/assets/vatra/ui_screens/`. The mod's own texture stays
  untouched, so JEI recipe pages keep working, and it doesn't need the Immersive Interfaces shader. Screens so far: Iron's Scroll Forge and the Cooking Pot,
  built by `scroll_forge_v3_build.py` and `cooking_pot_v1_build.py` in `~/Games/vatra-dev/ui-kit/generated/`.
- **Reusable menu parts** for FancyMenu: `vatra_ui/assets/vatra/textures/gui/kit/` (buttons, icon buttons, panels, divider, slots, tooltip, bar),
  drawn by `kit_v1_build.py`. Stretch as nine-slice: panels border 12, tooltip 6, buttons 20 wide and 4 high.
- **Stock buttons, sliders, checkboxes, tabs and menu backdrop** are replaced in `vatra_ui/assets/minecraft/textures/gui/`, also by
  `kit_v1_build.py`. JEI and some mods bring their own buttons and are not covered.
- **First-time hints** (`vatracolonies` 1.2.0, package `hints`): one file per screen in `vatra_ui/assets/vatra/ui_hints/`. Each step points at a
  `slot` (number in the menu) or an `area` [x, y, width, height], with a `text` and a `label` position, all counted from the panel's corner.
  `screen` is the menu's registered name, which can differ from the block's (`irons_spellbooks:scroll_forge_menu`). F3+T reloads the files.
  Off switch: `config/vatracolonies-client.toml`. Seen screens: `vatra_hints_seen.txt` (delete it to see hints again; not in Git).
  Works on item screens only, not on MineColonies windows.
- **Giant ore veins** (Large Ore Deposits, `adlods`): sizes, rarity, depth and the surface boulders all come from the table
  in `dev/ore-veins.py`; edit it and run it instead of editing `config/adlods/Deposits` or
  `global_packs/required_data/vatra_ore_veins`. Only new land gets them. Normal ores are halved there too, except
  coal and the Nether (`NORMAL_SHARE`). About one vein of any kind every 500 blocks. Nether veins are off.
  To look at one: `/lods spawn_deposit_underground iron`. To test many, set `globalSpawnRateMultiplier` to 8 in a copy.
- **Loading screens:** 90 pictures with an English and Ukrainian tip in `resourcepacks/vatra-loading-screens.zip`. Don't edit
  the zip: change the tips or pictures in `../../drafts/loading-screens/` (`make_tips.py`, `uk.txt`, `build.py`) and rebuild.

## Installing and updating for players (issue 26)
Testers get `Vatra-Setup.exe` (`tools/install/windows/`): its own Prism, a Vatra instance, shortcuts, then the sign-in page. GitHub's "Installer" workflow builds it and tries it on a clean Windows; its artifact holds the file and pictures.
Before every start `tools/install/src/VatraUpdater.java` compares the game with the list `vatra.txt` and downloads what changed. A file is only replaced when *our* version of it changed, so players' settings, own mods and worlds stay.
`python3 tools/install/publish.py OUT --base ADDRESS` makes a version from the last commit. Everyone else's mods come from their official addresses, kept in `tools/install/sources.json`; after adding a mod that isn't on
Modrinth, pass `--curseforge PROFILE/minecraftinstance.json` or write its address there. **Updates to testers may go out without asking once they're tested** (owner, 30 December); only things the owner approved go in.
`dev/publish-testers.sh` does it: it takes the pushed `dev` commit, uploads what changed to the GitHub pre-release `testers` and switches testers over last (`--check` only looks). Files whose maker isn't known, and leftovers, are on the `skip` list in `sources.json`.
Try it here: serve OUT with `python3 -m http.server` and use an instance whose pre-launch command is `"$INST_JAVA" -jar "$INST_DIR/vatra-updater.jar" http://127.0.0.1:PORT/vatra.txt` (`~/Games/vatra-dev/vatra-fresh`).

## Credits
`CREDITS.md` lists everyone whose work is in Vatra. **Whenever a mod, pack, song, sound, skin, font or picture is added, run `python3 tools/credits.py`**: it looks up mods and packs itself; everything else, and
anything our own work builds on, goes by hand into `tools/credits.json`. `--check` fails when something has no credit, and `dev/smoke.sh` runs it. Its "open" list holds things whose maker isn't known yet.
**Never ship:** `tools/never-ship.txt` lists 303 sounds from another game that were in the first story draft (enemy voices, jumpscares); the check fails if one comes back. The names `taken:*` are kept but silent until we make our own voices:
brief and private reference copy in `drafts/possessed-voices/` in the workspace.

## Rules
- Never modify or delete the original instance in `/home/collert/Documents/curseforge/minecraft/Instances`, or any world save.
  Treat `/home/collert/Games/vatra-new` as read-only too.
- Ask before installing system packages or downloading any jar; name the source and file first.
- Commit before and after each change to the pack. Commit files by name: each launch rewrites timestamps in a few
  configs (`indigo-renderer`, `oculus`, `packetfixer`, `fml.toml`, shader `.txt`); leave those out.
- Keep pack fixes in separate commits from `dev/` tooling, so they can be moved to `release` on their own.
- Pull before starting and push finished work to `dev`. Never put tokens or passwords in a tracked file.
- If a step fails twice, stop and say what was tried.
- **Building window** (issue 21): `vatracolonies`, `BuildMenu`. Style, variant, starting wood (24 woods), city view button. The wood is part of the pack's
  name (`Medieval Oak (Fir)`), so buildings keep it. The list and the plans' woods are made by `drafts/building-style/{starting_woods,catalogue,list}.py` in
  the workspace; run them again after updating MineColonies. Empty Workshop, Dams and Ports have no design yet and are greyed out. 72 redecorated buildings of the other European styles are in the mod since 1.53.0. **Style picker** (`StyleMenu`, 1.53.0, switch `newStylePicker`): ten styles, in place of Structurize's list everywhere. Its texts and first crates are in the code; keep the crates equal to `data/vatra/supply_crates.json`. The makers' pictures come from MineColonies' jar, ours from `textures/gui/styles`. Schools use Create's seats for pupils (`BuildingSchoolMixin`); citizens never sit down on a seat by accident (tag `create:ignore_seat`).
  Our decorated residences and taverns (Original style) are in the mod's `vatra_plans`. Test with a builder: `drafts/test-helpers/zz_build.js`.
  Since 1.43.0 every Original plan with an interior is our own redecorated version (281 plans, `vatra_plans/Minecolonies Original`). How to change or check them: `drafts/building-style/README.md` in the workspace.
  Builders place Cold Sweat's hearth as one piece (`plans/Hearths.java`, 1.43.1); before, upgrades lost it. A hearth that kept the data of the block before it crashed the game (`HearthLeftoversMixin`, 1.51.1). `drafts/test-helpers/upgrade-paste.py` pastes each level over the last and compares.
  Create machines in plans (`plans/Machines.java`, 1.44.0): the bakery's windmill starts by itself when its last sail is up (the bearing's plan data `VatraSails` = number of sails; an upgrade leaves a turning mill alone); the sawmill's large water wheel needs *flowing* water under it. A mechanical arm with plan data `VatraDepots` = n waits for n depots within 3 blocks, uses each as input and output, and carries a cogwheel between them for ever (mechanic's workshop, 1.46.0). Cased shafts cost a shaft and a casing.
  Training dummies (`plans/DummyStand.java`, mod MmmMmmMmmMmm + Moonlight): builders ask for a dummy and place our stand, which puts the dummy up. Guards in the combat academy train on it. Epic Fight has no dummy.
  City menus (1.45.0): MineColonies' own windows run with our layouts from `assets/vatracolonies/gui/city/`. Change them with `drafts/city-menus/layouts.py` and `check.py`, never by hand. Switches in the mod's config: `newCityBook`, `newCityStorage`, `newBuildingWindow`.
- **RTS camera** (issue 18): `rtscamera`, our own client-only mod, source in `~/Games/vatra-dev/RTSCamera`. It closes and refuses to open during
  raids. For that it needs `vatracolonies` 1.3.1 on the server: MineColonies itself doesn't tell players when a raid becomes active.
  Testing: a raid takes up to about 30 s to start after it is added, and removing one by force breaks that city's ticking (use a new world).
- **Linked recipes** (issue 20): recipes that tie the mods together, approved one by one by the owner. Source: `~/Games/vatra-dev/drafts/recipes/recipes.py`;
  `build.py ID...` there writes `kubejs/*/linked_recipes.js`, the `vatra_citizen_recipes` data pack and the food temperatures in
  `config/coldsweat/item.toml`. It rewrites all of them, so always pass every approved id, never edit the results by hand.
  Not in Vatra: ship engines, the brass chunk loader (the andesite one stays), Recruits' job blocks, balloons.
- **Faster early city** (issue 20): `global_packs/required_data/vatra_city_progress`. Its research files take the sawmill's lock off and lower the
  stonemason and blacksmith to miner level 2. `data/vatra/supply_crates.json` sets what the first supply camp's crate holds per building style
  (given by `vatracolonies` 1.5.0). Harvesting machines and the saw are Mechanical Crafter recipes on purpose: that puts brass in their path.
- **Building style notes** (issue 24): `vatra_names/assets/vatra/lang/en_us.json`, `vatra.style_note.<style name>` (needs `vatracolonies` 1.5.1).
  Temporary: the owner will reshuffle and rename the styles.
- **Memory climbing on Linux** (issue 23): glibc keeps memory the game has freed outside the Java heap, about 1.3 GB per long trip. `vatracolonies`
  1.4.0 calls `malloc_trim` every 30 s. To check a running game: `jcmd PID System.trim_native_heap` should return little. A real leak stays after that.
  `JDK_JAVA_OPTIONS` reaches the game through Prism (`JAVA_TOOL_OPTIONS` doesn't), e.g. for `-XX:NativeMemoryTracking=summary`.
- **Old worlds staying in memory** (issue 23): Valkyrien Skies, Distant Horizons, Cold Sweat, Fabric's chunk list and Dynamic Trees kept unloaded worlds,
  chunks and animals. `vatracolonies` 1.13.0 lets go of them (its README lists each). A 90-minute trip through dimensions that crashed at 5 GB after
  24 minutes now finishes, with memory level. Don't remove `OldWorlds`, `LeftAnimals`, `FamilyMixin` or `EntitySectionStorageMixin`.
- **New worlds freezing** (issue 20 work): AdLods reread its vein list on the client while a single-player world was generating (`ConcurrentModificationException`
  in `Anchors.map`). `vatracolonies` 1.4.1 skips that read; the log then says `Kept the ore vein list`. Keep that mixin while AdLods is in the pack.
- **ModernFix:** `mixin.perf.dynamic_dfu` must stay off (Structurize warns that buildings might paste wrong) and `dynamic_resources`
  must stay off (crashes with Better Foliage). The dev game's Java limit is 5 GB, set in Prism's `instance.cfg`, which isn't in Git;
  edit it only while Prism is closed.

## Creature animations (Fresh Animations)
The pack `FreshAnimations_v1.11.3` plus Entity Model Features and Entity Texture Features animate horses and most animals. Epic Fight has priority:
`vatracolonies` 1.14.0 hides the pack's files for the creatures Epic Fight animates (`FightersKeepLooks`), or they lose their eyes. When Epic Fight
starts animating another creature, add it there. Its terms allow use in a modpack but not sharing an edited copy, so never edit the zip.

## Horses and carts (Kindred, AstikorCarts Redux)
Bond with a tamed pet or horse in the Companions screen (I), hold J to call it: it walks from up to 30 blocks, otherwise teleports, and a saddled horse
arrives with the player riding it. O hitches a cart to the ridden horse, or the hand cart to a player on foot. The mods' own keys clashed, so these are set in
`options.default.txt`. The "wagon" in the cart settings doesn't exist as an item. Kindred's licence is unclear (jar: All Rights Reserved, page: open).
The cart mod's plough, seed drill and reaper have no recipe (`server_scripts/carts.js`): farming by machine must wait until mid game.

## Villagers trade in coins
- 10 copper = 1 silver = 1 old emerald, 10 silver = 1 gold. The fair rate is only at a **money changer**: a villager job, table crafted from 5 planks and 2 copper coins, or found in about 7 of 10 new
  villages. Every other villager with a job takes 15 copper for a silver and gives back only 7. Only money changers swap gold, and gold to silver just 2 per restock, because one gold ingot makes 5 coins.
  Swaps must lose money both ways, and never get a crafting recipe.
- Vatra Colonies `money/`: `CoinTrades.java` rewrites a trader's offers when a player opens it, so every mod's traders and old villagers are covered. Its `LIMITS` fix trades that made endless money. Prices
  are in `Price.java`, the job in `MoneyChanger.java`, the village houses in `VillageTables.java` (cartographers' houses with the table swapped, so all village styles are covered).
- Chests keep their emeralds (for jewellery) and also get copper and silver (`coins_loot.js`). Illagers and wild soldiers drop silver instead of emeralds. `drafts/coins/` has the loop check, made at a rate of 8.

## Living main menu
Vatra Colonies draws a MineColonies camp with the player's own character behind the title screen and the menus opened from it; FancyMenu's
buttons sit on top, so keep `show_background = false` in `title_screen_layout.txt` and no full-screen shapes in the Singleplayer layouts.
Joining a world or server first plays a 3-second walk-off (any key or click skips it). Settings: `[livingMenu]` in
`config/vatracolonies-client.toml`; `testKeys` adds W, L and J on the title screen. Camp, camera and lights: `menu_scene/campsite.json` in
the mod, read again with F3+T. If something fails it logs once and the ordinary panorama returns.

"Change skin" opens `SkinScreen` (FancyMenu's "open screen" action with the class name): drop a PNG or choose a file, the character tries it on, and only
"Yes" on a second step sends it to Minecraft's own service with the player's session. **It changes the owner's real skin**, so always test with
`skinUploadTest = true` in the same settings, which sends nothing. Picked skins are kept in `skins/` (not in Git).
Character movement can be filmed and measured without the game: `~/Games/vatra-dev/drafts/menu/viewer/run.sh check`.

## Logo
The owner's round logo and the wide one (campfire, name, campfire) are cut by `~/Games/vatra-dev/drafts/logo/make.py`. Used in: `config/fancymenu/assets/` (`logo_transparent.png` for the intro,
`logo_wide.png` for the main menu, `window_icon_*.png`) and Vatra Colonies `textures/gui/loading_logo.png`, drawn over Forge's start-up screen by `menu/LoadingLogo.java`. The first 15 seconds are
still Forge's own screen, black because of `darkMojangStudiosBackground:true` in the options.

## Jewellery
Six rings and six necklaces for the Curios slots (2 rings, 1 necklace; never two of the same). Bonuses: Vatra Colonies `jewellery/`. Recipes and the chest
chance (about 1 piece in 25 dungeon-like chests, none in villages): `kubejs/server_scripts/jewellery.js`.

## City raids
- City borders on the map: name, "City of <owner>", faction. They grow with the city and go when it's deleted or abandoned (connector 2.4.0; players and server need the same version). A Recruits claim holds up to 50 chunks and is besieged as one piece; 2.4.1 fills one before starting the next.
- New worlds open without mod messages: Terralith's is emptied in `global_packs/required_data/vatra_fixes`, Distant Horizons' is `showGarbageCollectorWarning = false`.
- Faction connector (since 2.3.0), `Raids.java`: right-click a city on Xaero's map, "Raid". 1 minute of warning, then 10 minutes in which raiders can open doors and chests and fight; no breaking or placing. Numbers are
  in each world's `serverconfig/factionterritoryconnector-server.toml` under `[raids]`. Nothing is written into MineColonies' own permissions, so a crash can't leave a city open.
- The owner's rules: one raider is enough, only enemy factions (a city whose owner has no faction can always be raided), at most half the citizens die. While nobody from the city is online it's safe,
  unless all its members have been away for `offlineProtectionDays` (10 real days; 0 = never safe, -1 = always safe). `drafts/city-raids/seen.groovy` fakes when members were last online.
- Outside raids, soldiers and other cities' guards can't hurt citizens, and machines and cannons can't damage cities. Test script: `drafts/city-raids/raid_probe.js`.
- The tutorial world gives an endless "no world map" effect **on purpose** (the owner wants no map there), so never remove it from the tutorial. In a test copy: `effect clear @p xaeroworldmap:no_world_map`.

## Butchering
Butchercraft: a normal kill gives scraps, its butcher's knife gives a carcass to cut up on a meat hook or butcher block. A fully butchered cow gives about 20 pieces of meat, pig 14,
sheep and goat 10, chicken 6, rabbit 4. The amounts are the data pack `global_packs/required_data/vatra_butchering`, written by `drafts/butchering.py` in the workspace: change them there and run it again.
Its two breeding settings do nothing (the code never reads them). Not tested yet: the Butcher citizen, and whether cities still get enough meat.

## Villager Recruits 1.15.2 (30 December)
- Checked: claims (also ones saved by 1.14), sieges (9 attackers start nothing, 10 do, defenders slow it), alliances, prices in gold, soldiers' looks and moves, village guards, both maps, an older world, the server. To go back: tag `before-recruits-1.15`.
- Soldiers and workers never keep land loaded (`soldiersLoadNoLand` in each world's `serverconfig/vatracolonies-server.toml`).
- After updating Recruits: the connector hooks into its siege tick and claim messages, `vatra_names` renames "faction" to "alliance" (compare the new texts), and every new kind of soldier needs a file in `vatra_npc_epicfight/data/recruits`.
- Villager Workers is not in the pack: miner and builder get stuck, and outposts (issue 35) aren't designed yet.
- After `/reload` in single player Epic Fight used to crash on the next hit on a soldier; Vatra Colonies 1.49.2 prevents it.

## Starter quests (FTB Quests)
32 quests in 7 lines plus a root, for players without the story. **Never edit the results by hand:** change
`drafts/player-guide/quests.py` (texts, picture) or `build_quests.py` (goals, rewards) in the workspace, then run both. They write
`config/ftbquests/quests`, `global_packs/required_data/vatra_quests` (hidden advancements) and `kubejs/server_scripts/quests.js`
(checks no event covers). In a running world: `reload`, then `ftbquests reload`. Test helper: `drafts/quest_test_probe.js`.
FTB Quests, Library and Teams are "All Rights Reserved": check permission before a release. FTB Teams groups are separate from factions.

## Music
Vatra's song list is `resourcepacks/VatraMusic/ReactiveMusic.yaml`, its songs go in `music/` there (names without `.mp3`). Songs not in that
folder come from Reactive Music itself, thanks to Vatra Colonies. Names starting with `minecraft/` (`minecraft/game/calm1`)
play Minecraft's own soundtrack from the player's own game files (Vatra Colonies 1.46.2, `music/SoundtrackPlayer`). **Never copy Mojang's songs into the pack.** The list is read only when the game starts. Main menu: `Vatra-ByTheFire`, `Vatra-StarsOverTheCarpathians` (Suno), `Vatra-TheDreamWalksBy`. Every song needs the owner's OK first.
Reactive Music is **1.3.5 for Forge** since 31 December 2026 (needs Vatra Colonies 1.57.0 or newer). Scenario names: `MAIN_MENU CREDITS HOME DAY NIGHT SUNRISE SUNSET RAIN SNOW STORM UNDERWATER UNDERGROUND DEEP_UNDERGROUND HIGH_UP MINECART BOAT HORSE PIG FISHING DYING VILLAGE NEARBY_MOBS BOSS`, plus `BIOME=part of a name`, `BIOMETAG=group`, `DIM=name`, `BLOCK=name,count`; several in one list must all fit, `||` means or. Guide: `docs/MAKING_SONGPACKS.md` in its GitHub. `HOME` is within 45 blocks of the last bed slept in. Vatra Colonies adds: `SNOW` for lying snow, and Minecraft's own groups for `BIOMETAG` (`IS_FOREST`, `IS_BEACH`, `IS_RIVER`...). The first entry that fits wins. A song fades out after 2 minutes in another kind of place (`musicSwitchSpeed: "LONG"`). Biomes go by group: snow, mountain, cold, dry, beach, river, forest. `NEARBY_MOBS` starts at one monster and can't be changed, so we don't use it (owner, 31 December); `BOSS` neither, our battle music does that. Bosses are the entity type tag `vatracolonies:boss_music`; anything else with 80 health or more gets the big-fight songs. `DYING` holds for a minute (Vatra Colonies 1.58.0). `alwaysPlay`/`alwaysStop` are old and switch the list to an old mode: use `forceStopMusicOnChanged`, `forceStartMusicOnValid`.
Battle songs are listed in `resourcepacks/VatraMusic/battle.json` by kind of battle and by boss (Vatra Colonies 1.55.0, see its README). Songs go in at -16.5 LUFS, MP3 192 kbit/s without tags.

## Warmth
`config/coldsweat/world.toml`, `Block Temperatures`. The explorer's tent warms like a small campfire within 3 blocks (checked at night in snow) and stops at a comfortable temperature. Read at game start.

## Bug reports (issue 28)
- **Report a bug** in the pause menu opens `ReportScreen` in Vatra Colonies 1.21.0 (package `report`); FancyMenu opens it by class name, so don't rename it.
  After a crash the next main menu offers `CrashScreen`. Both clean names, addresses, chat and tokens out of logs (`LogCleaner`). The picture isn't cleaned.
- Reports go to `https://reports.boloto.studio/report` (setting `[bugReports] address`), a small service on node 3 that files them as issues in the private repo
  `Boloto-studio/vatra-reports`; its code is in that repo's `mailbox/`. Real bugs are copied to the Vatra issues by hand.
- Unsent reports wait in `vatra-reports/` and go out at the next start. To test the crash prompt: give `vatra-reports/last-look` a date older than the newest crash report.
- The service's GitHub token runs out on 28 December 2027. `config/vatra-version.txt` is the version shown in reports: raise it with every release.

## Player HUD, fighting and world rules (28 December)
All in `vatracolonies` since 1.27.1, details in its README. RPG-HUD is gone from the pack.
- **HUD:** our own (package `hud`), off switch `[hud] newHud` in `config/vatracolonies-client.toml`.
- **HUD size:** `[hud] panelSize` 75. **Slabs:** the architect's cutter and building plans give the ordinary block where one exists (`PlainShapes`); `dev/plank-names.py` writes the "Plank Slab" names
  into `vatra_names`. **Village guards:** after two warnings 4 soldiers come outside plus everyone already there (`guardsWhenAngry`; worlds made earlier keep 0). Soldiers without Epic Fight moves in EFMCompat (noble, captain, patrol leader, scout, messenger) get them from `vatra_npc_epicfight`.
- **Battle mode** follows the held item; axes that chop only hurt creatures after R. Weapons can't leave battle mode. **Stamina:** a run costs 15% to start, a jump 15%, the rest lasts 15 seconds of running, all in points of the starting maximum (150); recovery after 3 seconds, full in a new life: `config/vatracolonies-common.toml`,
  which players and server need in the same version.
- **Raiders and recruits:** Epic Fight moves and whole skins. After updating Epic Fight, Recruits or MineColonies, look at a barbarian, a pirate and a recruit.
- **Spawners, big trees, village chests:** each world's `serverconfig/vatracolonies-server.toml`. A spawner sends 5 to 7 waves whatever the light, then breaks by itself; until then it's half as hard as obsidian (`{VatraEndless:1b}`
  exempts one). Trees over 32 logs take longer for players only, thick trunks far longer: a giant fir is a minute with an iron axe (`thickTrunks`), 45 s with Hutsul's skills. Don't raise Dynamic Trees' `maxTreeHardness`: foresters read it. Emptying village chests makes villagers and guards angry for a day or two.
- **Water** never makes new sources (`noEndlessWater`, set at every start). **Tin** doesn't exist: `no_tin.js` removes the 27 recipes that need it.
- **Citizens' food:** any cooked food before house level 3, then variety and proper dishes of any mod. A restaurant serves only what's on its menu, and players pick the menu. Hungry cooks used to wait for themselves
  and starve the city (`EntityAIEatTaskMixin`, 1.40.4). Test city: `drafts/test-helpers/zz_food.js`; in a script-built city restaurants need a menu and stock.
- **Carts** in every vanilla and Biomes O' Plenty wood; Terralith has no wood of its own.
- **Maps** show no creatures: `display_radar` and `display_minimap_radar` are off in Xaero's profiles. The skull is the player's last death.

- **HUD looks** (1.31.0): the title a player picked decides the decoration of HUD, minimap and hotbar (kozak, plastun, molfar, hutsul, maister); `/vatra_look PLAYERS LOOK|title` is for admins and
  stories. Art: `ui-kit/generated/hud_v5/themes.py` in the workspace. After updating Xaero's Minimap, check the ring sits on the map.
- **Temperature:** ice or flames on the strip are the air, the filling face is the body's core. A test player who knows every skill never heats up: that is Hutsul's last skill.
- **Citizens' movement** (1.32.0) comes from Fresh Animations: Player Extension by FreshLX, read by Vatra Colonies from the unchanged `resourcepacks/FA+Player-v1.1.zip`. Keep that file, but never switch it on
  in the resource packs (it would change real players, who belong to Epic Fight), never edit it, and credit FreshLX in the pack's credits. Off switch: `[citizens] livelyMovement`. To seat a citizen in a test: `SittingEntity.sitDown`.
- **Chairs of Valhelsia Furniture** seat any creature that steps on them, for good. Vatra Colonies `citizens/Chairs.java` (1.46.1) lets only players and pets sit.
- **Parties** (issue 65): Vatra Colonies `party/` (in the pack since 1.48.0; members can't hurt each other). `Parties` = members and rules on the server, `PartyQuests` = Custom NPCs quests kept
  equal for all members, `mixin/npcs/` = its hooks. To test with one PC, add simulated players: `drafts/test-helpers/party/`.
- **Crafting guide:** opens from the recipe book button in the inventory and at crafting tables, and as a whole book from the pause menu. JEI does the work behind it, its item list is hidden by default. Tabs at the right edge are the places an item can be made at.
  FTB's corner buttons in the inventory only show in creative mode.

## Our own menus (28 December)
Main menu, pause menu and settings are Vatra Colonies' own screens (1.28.0, package `menus`), not FancyMenu's. FancyMenu's layouts for them stay as the fallback: `[menus]` in
`config/vatracolonies-client.toml` has a switch for each, read when the game starts. A menu that fails is logged once ("menu failed") and the old one is used until a restart.
- Worlds, New game and the quest journal are ours too (1.33.0: `newWorlds`, `newJournal`). The journal (P) shows the Custom NPCs story quests and the FTB first steps in one book; in FTB's editing mode its own window opens.
- **Story structure** (1.34.0): quest line > quest > objective > task. A Custom NPCs quest is one *objective* and its goals are the *tasks*; the levels above are in the world's `customnpcs/storylines.json`.
  Write stories in the workshop's Story tab, then `dashboard/to_game.py saves/dev-NAME --write` (disposable copies only). What each task needs (which item, how many) is still set in the game. Players and server need the same version.
  After updating FTB Quests or Custom NPCs, open the journal and take a reward. Story in New game is switched off until the story ships.
- **Inventory tabs, factions and alliances, skill trees** (1.35.0: `newTabs`, `newFactions`, `newSkills`) are ours too. **Alliances** are groups of players (Recruits calls them factions), **factions** are the
  game's own groups (Custom NPCs). There is no treasury and there are no officers: Recruits has neither. After updating Recruits, Custom NPCs or Pufferfish's Skills, open the book and learn a skill. Each path has its own ink drawing and frame (1.35.1).
- **Starting or changing an alliance** (1.36.0) is a page in the same book, with a banner maker and nine symbols of our own (`vatra_fire` and others, never rename them). 10 gold coins to start and for each change, at most 5 players: both are
  Recruits' defaults, and the owner chose to keep the 5. The nine symbols can't be made at a loom.
- **Statistics and the Almanac** (1.49.0) open from the pause menu. The Almanac is one book with a bookmark per part: creatures (Alex's Mobs' own pages, read from its jar) and fighting (Epic Fight's moves, shown by the player's character).
  How to add a part: Vatra Colonies' README.
- "All of Minecraft's settings" at the bottom of Interface opens the old options.
- Settings reach into Oculus, Distant Horizons, Xaero's Minimap, JEI and the voice chat (`OtherMods.java`): after updating one of them, try its rows. The log says `Could not use` when one broke.
- **Interface size** (1.53.3): "Automatic" (0, the pack's default) is ours: 3 at 1080p, 4 at 1440p and on 3:2 laptops, 6 in 4K and 5K (`menus/AutoSize`). It sits in `Window.calculateScale`, because FancyMenu asks again for every screen; ask with `AutoSize.LARGEST` for the maximum. Checked from 1280x800 to 5120x2160. To imitate a size, call Window's resize callbacks: `drafts/test-helpers/shape.sh W H NAME`.
- **Graphics choices** (1.37.0): Potato, Light, Balanced, Beautiful; on a Steam Deck "Steam Deck" replaces Light (1.54.0), with our edited Mellow shaders (`tools/mellow`, measured in `drafts/speed-test/lake-deck.tsv`). The first start picks one from the graphics card; `vatra_graphics.txt` remembers it. Distant Horizons' threads matter most on slow processors.
  On weak graphics it's the horizon's effects (1.40.2: off on Potato and Light), not its distance. Potato must keep *fancy* graphics, or Better Foliage's leaves turn into green panes. The HP test PC is run with `drafts/test-helpers/hp.sh`.
  Speed test: `drafts/speed-test/run.sh ROUNDS.txt [CORES]` in the workspace (cores `12-15` imitate an old processor); it puts the owner's settings back from `my-settings/`. How it works: Vatra Colonies' README.
- Titles are picked under the name in the pause menu and decide the pose. Forest Keeper and Master Engineer come from learning every skill of Hutsul or Maister.
- FancyMenu's editing bar is off (`show_customization_overlay`); Ctrl+Alt+C shows it.
- Players and server need the same version from 1.28.0 on.
- The kit's `click` runs as a queued task, a real click doesn't: a screen built twice only shows when opened from a render tick (1.37.1, doubled main menu boards after leaving a world).
- Test tools: open the pause menu with the Escape key, never with `setScreen` from `run`, which breaks the game. `import` screenshots go stale while the monitor sleeps; use the kit's.
- **Macs** (1.66.1): `install-mac.sh` on the `testers` release, tested by `.github/workflows/mac.yml` on Apple chip and Intel without a graphics card, so shaders there can't be judged. `menus/MacShaders` turns shaders off after a start that got stuck with them on.
- **Steam Deck controls** (1.67.0): our own, no mapping in Steam needed. Code and testing without hands: "Steam Deck controls" in the vatra-colonies README.
- **Windmills and mill dams** (1.68.0): every plan has an outlet shaft at the edge, at the same spot on each level. Test: `drafts/test-helpers/zz_mill_server.js`, `zz_dam_server.js`; every plan in the mod: `zz_plans_server.js` (workspace, not in Git).
