#!/usr/bin/env python3
"""Giant ore veins (Large Ore Deposits mod). Change the table below, then run: python3 dev/ore-veins.py

Writes the vein settings in config/adlods/Deposits and the surface boulders in
global_packs/required_data/vatra_ore_veins. Only land that hasn't been generated yet is affected.
"""
import json, re, shutil
from pathlib import Path

PACK = Path(__file__).resolve().parent.parent
DEPOSITS = PACK / 'config/adlods/Deposits'
DATA = PACK / 'global_packs/required_data/vatra_ore_veins'

# How deep the middle of the vein is, in blocks below the ground.
SHALLOW, DEEP = (25, 60), (50, 100)

# name: (one vein per this many chunks, smallest, largest, depth, stone ore, deepslate ore)
VEINS = {
    'coal':     (3000, 2500, 4500, SHALLOW, 'minecraft:coal_ore', 'minecraft:deepslate_coal_ore'),
    'iron':     (3000, 2500, 4500, SHALLOW, 'minecraft:iron_ore', 'minecraft:deepslate_iron_ore'),
    'copper':   (3500, 2500, 4500, SHALLOW, 'minecraft:copper_ore', 'minecraft:deepslate_copper_ore'),
    'zinc':     (3500, 2000, 4000, SHALLOW, 'create:zinc_ore', 'create:deepslate_zinc_ore'),
    'silver':   (6000, 1000, 2000, SHALLOW, 'iceandfire:silver_ore', 'iceandfire:deepslate_silver_ore'),
    'gold':     (6000, 1000, 2000, DEEP, 'minecraft:gold_ore', 'minecraft:deepslate_gold_ore'),
    'redstone': (6000, 1000, 2000, DEEP, 'minecraft:redstone_ore', 'minecraft:deepslate_redstone_ore'),
    'lapis':    (8000, 600, 1200, DEEP, 'minecraft:lapis_ore', 'minecraft:deepslate_lapis_ore'),
    'sapphire': (10000, 200, 400, SHALLOW, 'iceandfire:sapphire_ore', None),
    'emerald':  (12000, 200, 400, DEEP, 'minecraft:emerald_ore', 'minecraft:deepslate_emerald_ore'),
    'diamond':  (12000, 200, 400, DEEP, 'minecraft:diamond_ore', 'minecraft:deepslate_diamond_ore'),
}

# What the boulders are made of: block and weight. The ore is added to this.
ROCK = {'minecraft:stone': 7, 'minecraft:andesite': 4, 'minecraft:cobblestone': 3, 'minecraft:mossy_cobblestone': 2}
ORE_WEIGHT = 5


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
print(f'{len(VEINS)} kinds of vein written.')
