#!/usr/bin/env python3
"""Says "city" and "citizen" where MineColonies and its add-ons say "colony" and "colonist" (issue 22).

Reads the English texts from the installed mods and writes the changed ones to global_packs/required_resources/vatra_names, which
Global Packs turns on for every player. (KubeJS can't do this: the mods' own texts load after its texts and win.)
Run it again after updating one of these mods.
"""
import json
import re
import zipfile
from pathlib import Path

GAME = Path(__file__).resolve().parent.parent
PACK = GAME / "global_packs/required_resources/vatra_names"
MODS = ["minecolonies", "minecolonies_compatibility", "minecolonies_tweaks", "rtscamera"]
STORIES = "assets/minecolonies/colony/stories/supplies.json"  # The note found in supply camps and ships
# Texts said in plainer words. The first camp's window also shows a story, and with the original text it ran past its buttons.
PLAIN = {"com.minecolonies.core.gui.supplies.guide": "This %s is the start of your city. Inside you'll find your first materials, a \u00a72town hall\u00a7r and a \u00a72build tool\u00a7r.",
         "com.minecolonies.core.gui.supplycamp.guide": "It needs flat, open land.", "com.minecolonies.core.gui.supplyship.guide": "It needs open water, wide enough for a ship.",
         "com.minecolonies.core.gui.supplies.selectstyle": "Choose a style"}
WORDS = {"colony": "city", "colonies": "cities", "colonist": "citizen", "colonists": "citizens"}
# Leaves the mod's name and commands such as /mc colony info alone
PATTERN = re.compile(r"(?<!/mc )(?<![\w/.:-])(colony|colonies|colonists?)(?![\w/])", re.IGNORECASE)


def rename(text):
    def swap(match):
        word = match.group(0)
        new = WORDS[word.lower()]
        return new.upper() if word.isupper() else new.capitalize() if word[0].isupper() else new
    return PATTERN.sub(swap, re.sub(r"\bMineColony\b", "City", text))


def rename_all(value):
    if isinstance(value, str):
        return rename(value)
    if isinstance(value, list):
        return [rename_all(v) for v in value]
    if isinstance(value, dict):
        return {k: rename_all(v) for k, v in value.items()}
    return value


def save(name, data):
    path = PACK / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


save("pack.mcmeta", {"pack": {"pack_format": 15, "description": "Vatra: cities and citizens instead of colonies and colonists"}})
found = set()
for jar in sorted((GAME / "mods").glob("*.jar")):
    with zipfile.ZipFile(jar) as z:
        names = set(z.namelist())
        for mod in MODS:
            lang = f"assets/{mod}/lang/en_us.json"
            if lang not in names:
                continue
            texts = json.loads(z.read(lang).decode("utf-8-sig"), strict=False)
            changed = {k: rename(v) for k, v in texts.items() if isinstance(v, str) and rename(v) != v}
            changed.update({k: v for k, v in PLAIN.items() if k in texts})
            save(lang, changed)
            found.add(mod)
            print(f"{mod}: {len(changed)} texts")
        if STORIES in names:
            save(STORIES, rename_all(json.loads(z.read(STORIES))))
missing = set(MODS) - found
if missing:
    raise SystemExit("Not found: " + ", ".join(sorted(missing)))
