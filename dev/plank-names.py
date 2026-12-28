#!/usr/bin/env python3
"""Calls the slabs and stairs cut from planks "Oak Plank Slab" and "Oak Plank Stairs", so they can't be mistaken for the
architect's "Oak Wood Slab" (issue 82). Covers every mod with planks. Writes to global_packs/required_resources/vatra_names,
keeping whatever texts are already there. Run it again after adding a mod with new woods."""
import json
import zipfile
from pathlib import Path

GAME = Path(__file__).resolve().parent.parent
PACK = GAME / "global_packs/required_resources/vatra_names/assets"
CLIENT = next((Path.home() / ".local/share/PrismLauncher/libraries/com/mojang/minecraft/1.20.1").glob("*client.jar"))
total = 0
for jar in [CLIENT, *sorted((GAME / "mods").glob("*.jar"))]:
    with zipfile.ZipFile(jar) as z:
        for name in z.namelist():
            if not (name.startswith("assets/") and name.endswith("/lang/en_us.json")):
                continue
            try:
                texts = json.loads(z.read(name))
            except ValueError:
                continue
            changed = {}
            for key, planks in texts.items():
                if not (key.startswith("block.") and key.endswith("_planks") and isinstance(planks, str) and planks.endswith(" Planks")):
                    continue
                wood = planks[:-7]
                for end, word in (("_slab", "Slab"), ("_stairs", "Stairs")):
                    for base in (key[:-7], key[:-1], key):
                        if texts.get(base + end) in (f"{wood} {word}", f"{wood} Planks {word}"):
                            changed[base + end] = f"{wood} Plank {word}"
            if changed:
                target = PACK / name.split("/")[1] / "lang/en_us.json"
                old = json.loads(target.read_text()) if target.exists() else {}
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(json.dumps({**old, **changed}, indent=2, ensure_ascii=False) + "\n")
                total += len(changed)
                print(name.split("/")[1], len(changed))
print(total, "names")
