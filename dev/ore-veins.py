#!/usr/bin/env python3
"""Giant ore veins (Large Ore Deposits mod) and how common normal ores are.
Change the numbers below, then run: python3 dev/ore-veins.py

Writes the vein settings in config/adlods/Deposits, and the surface boulders and normal ore amounts in
global_packs/required_data/vatra_ore_veins. Only land that hasn't been generated yet is affected.
It reads the original ore amounts from the Minecraft jar in Prism's folder and from the mods.
"""
import json, re, shutil, zipfile
from pathlib import Path

PACK = Path(__file__).resolve().parent.parent
DEPOSITS = PACK / 'config/adlods/Deposits'
DATA = PACK / 'global_packs/required_data/vatra_ore_veins'

# How deep the middle of the vein is, in blocks below the ground.
SHALLOW, DEEP = (25, 60), (50, 100)

# All kinds together: one vein per about 1,000 chunks, so roughly every 500 blocks.
# name: (one vein per this many chunks, smallest, largest, depth, stone ore, deepslate ore)
VEINS = {
    'coal':     (6200, 2500, 4500, SHALLOW, 'minecraft:coal_ore', 'minecraft:deepslate_coal_ore'),
    'iron':     (6200, 2500, 4500, SHALLOW, 'minecraft:iron_ore', 'minecraft:deepslate_iron_ore'),
    'copper':   (7200, 2500, 4500, SHALLOW, 'minecraft:copper_ore', 'minecraft:deepslate_copper_ore'),
    'zinc':     (7200, 2000, 4000, SHALLOW, 'create:zinc_ore', 'create:deepslate_zinc_ore'),
    'silver':   (12500, 1000, 2000, SHALLOW, 'iceandfire:silver_ore', 'iceandfire:deepslate_silver_ore'),
    'gold':     (12500, 1000, 2000, DEEP, 'minecraft:gold_ore', 'minecraft:deepslate_gold_ore'),
    'redstone': (12500, 1000, 2000, DEEP, 'minecraft:redstone_ore', 'minecraft:deepslate_redstone_ore'),
    'lapis':    (16500, 600, 1200, DEEP, 'minecraft:lapis_ore', 'minecraft:deepslate_lapis_ore'),
    'sapphire': (20000, 200, 400, SHALLOW, 'iceandfire:sapphire_ore', None),
    'emerald':  (25000, 200, 400, DEEP, 'minecraft:emerald_ore', 'minecraft:deepslate_emerald_ore'),
    'diamond':  (25000, 200, 400, DEEP, 'minecraft:diamond_ore', 'minecraft:deepslate_diamond_ore'),
}

# What the boulders are made of: block and weight. The ore is added to this.
ROCK = {'minecraft:stone': 7, 'minecraft:andesite': 4, 'minecraft:cobblestone': 3, 'minecraft:mossy_cobblestone': 2}
ORE_WEIGHT = 5

# Normal ores: how much is left, compared to Minecraft and the mods. Coal and the Nether are left alone.
NORMAL_SHARE = 0.5
MINECRAFT = Path.home() / '.local/share/PrismLauncher/libraries/com/mojang/minecraft/1.20.1/minecraft-1.20.1-client.jar'
NORMAL = [  # (jar, placements); a later line wins, like in the game
    (MINECRAFT, ['minecraft:ore_' + n for n in (
        'iron_upper iron_middle iron_small copper copper_large gold gold_lower gold_extra redstone redstone_lower '
        'lapis lapis_buried diamond diamond_large diamond_buried emerald').split()]),
    ('Terralith_*.jar', ['minecraft:ore_diamond_medium']),
    ('create-1.20.1-*.jar', ['create:zinc_ore']),
    ('iceandfire-*.jar', ['iceandfire:silver_ore', 'iceandfire:sapphire_ore']),
]


def scarcer(placement):
    """The same ore placement, but making NORMAL_SHARE as many veins."""
    for step in placement:
        if step['type'] == 'minecraft:count' and isinstance(step['count'], int) and step['count'] > 1:
            amount = step['count'] * NORMAL_SHARE
            low = int(amount)
            step['count'] = low if low == amount else {
                'type': 'minecraft:weighted_list', 'distribution': [
                    {'data': low, 'weight': round((low + 1 - amount) * 100)},
                    {'data': low + 1, 'weight': round((amount - low) * 100)}]}
            return placement
        if step['type'] == 'minecraft:rarity_filter':
            step['chance'] = round(step['chance'] / NORMAL_SHARE)
            return placement
    return [{'type': 'minecraft:rarity_filter', 'chance': round(1 / NORMAL_SHARE)}] + placement


def put(text, pattern, value):
    new, n = re.subn(pattern, lambda m: m[1] + value + m[2], text, count=1, flags=re.S)
    assert n == 1, pattern
    return new


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2) + '\n')


for path in sorted(DEPOSITS.glob('*.cfg')):
    name, text = path.stem, path.read_text()
    text = put(text, r'(B:enabled=)\w+(\n)', str(name in VEINS).lower())
    if name in VEINS:
        rarity, small, large, (top, bottom), ore, deep_ore = VEINS[name]
        text = put(text, r'(I:rarity=)\d+(\n)', str(rarity))
        text = put(text, r'(S:ores <\n).*?(\n     >)', f'        {ore}')
        text = put(text, r'(S:customReplacements <).*?(\n     >)',
                   f'\n        #minecraft:deepslate_ore_replaceables -> {deep_ore}' if deep_ore else '')
        text = put(text, r'(    Altitude \{.*?S:max=)[^\n]*(\n)', f'_-{top}_')
        text = put(text, r'(    Altitude \{.*?S:min=)[^\n]*(\n)', f'_-{bottom}_')
        text = put(text, r'(    Size \{.*?I:max=)\d+(\n)', str(large))
        text = put(text, r'(    Size \{.*?I:min=)\d+(\n)', str(small))
        text = put(text, r'(    Indicator \{.*?S:circles <).*?(\n         >)', '')
        text = put(text, r'(    Indicator \{.*?\n        S:id=)[^\n]*(\n)', f'vatra:ore_boulder/{name}')
    path.write_text(text)

shutil.rmtree(DATA, ignore_errors=True)
write_json(DATA / 'pack.mcmeta', {'pack': {'pack_format': 15, 'description': 'Vatra: boulders that mark giant ore veins'}})
for name, (_, _, _, _, ore, _) in VEINS.items():
    blocks = [{'data': {'Name': b}, 'weight': w} for b, w in {**ROCK, ore: ORE_WEIGHT}.items()]
    write_json(DATA / f'data/vatra/worldgen/configured_feature/ore_boulder/{name}.json', {
        'type': 'minecraft:random_patch',
        'config': {
            'tries': 110, 'xz_spread': 2, 'y_spread': 2,
            'feature': {
                'feature': {'type': 'minecraft:simple_block', 'config': {
                    'to_place': {'type': 'minecraft:weighted_state_provider', 'entries': blocks}}},
                # Only fill empty space that has a full block under it, so nothing floats.
                'placement': [{'type': 'minecraft:block_predicate_filter', 'predicate': {
                    'type': 'minecraft:all_of', 'predicates': [
                        {'type': 'minecraft:replaceable'},
                        {'type': 'minecraft:has_sturdy_face', 'offset': [0, -1, 0], 'direction': 'up'}]}}]}}})
    write_json(DATA / f'data/vatra/worldgen/placed_feature/ore_boulder/{name}.json',
               {'feature': f'vatra:ore_boulder/{name}', 'placement': []})
for jar, names in NORMAL:
    jar = jar if isinstance(jar, Path) else next((PACK / 'mods').glob(jar))
    with zipfile.ZipFile(jar) as z:
        for name in names:
            space, path = name.split(':')
            feature = json.loads(z.read(f'data/{space}/worldgen/placed_feature/{path}.json'))
            feature['placement'] = scarcer(feature['placement'])
            write_json(DATA / f'data/{space}/worldgen/placed_feature/{path}.json', feature)
print(f'{len(VEINS)} kinds of vein written.')
