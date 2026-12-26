// Recipes that link the mods together (issue 20). Written by drafts/recipes/build.py: change recipes.py there and run it.
ServerEvents.tags('item', event => {
    event.add('vatra:dragon_scales', ["iceandfire:dragonscales_red", "iceandfire:dragonscales_green", "iceandfire:dragonscales_bronze", "iceandfire:dragonscales_gray", "iceandfire:dragonscales_blue", "iceandfire:dragonscales_white", "iceandfire:dragonscales_sapphire", "iceandfire:dragonscales_silver", "iceandfire:dragonscales_electric", "iceandfire:dragonscales_amythest", "iceandfire:dragonscales_copper", "iceandfire:dragonscales_black"])
    event.add('vatra:rusted_armor', ["magistuarmory:rustedbarbute", "magistuarmory:rustedhalfarmor_chestplate", "magistuarmory:rustedgreathelm", "magistuarmory:rustedcrusader_chestplate", "magistuarmory:rustedcrusader_boots", "magistuarmory:rustednorman_helmet", "magistuarmory:rustedchainmail_helmet", "magistuarmory:rustedchainmail_chestplate", "magistuarmory:rustedchainmail_leggings", "magistuarmory:rustedchainmail_boots", "magistuarmory:rustedkettlehat"])
})

ServerEvents.recipes(event => {
    event.remove({ id: 'magistuarmory:furnace/steel_ingot_blasting' })
    event.remove({ id: 'magistuarmory:steel_ingot_blasting' })
    event.remove({ id: 'create:crafting/kinetics/mechanical_harvester' })
    event.remove({ id: 'create:crafting/kinetics/mechanical_plough' })
    event.remove({ id: 'create:crafting/kinetics/mechanical_drill' })
    event.remove({ id: 'create:crafting/kinetics/mechanical_saw' })
    event.remove({ id: 'smallships:cannon' })
    event.remove({ id: 'smallships:bamboo_galley' })
    event.remove({ id: 'waystones:warp_stone' })
    event.remove({ id: 'iceandfire:dragonforge/dragonsteel_fire_ingot' })
    event.remove({ id: 'iceandfire:dragonforge/dragonsteel_ice_ingot' })
    event.remove({ id: 'iceandfire:dragonforge/dragonsteel_lightning_ingot' })
    event.remove({ id: 'minecolonies:mint_tea' })

    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_oak_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:oak_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_oak')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_spruce_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:spruce_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_spruce')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_birch_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:birch_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_birch')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_jungle_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:jungle_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_jungle')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_acacia_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:acacia_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_acacia')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_dark_oak_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:dark_oak_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_dark_oak')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_mangrove_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:mangrove_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_mangrove')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_cherry_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:cherry_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_cherry')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_crimson_stem"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:crimson_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_crimson')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "minecraft:stripped_warped_stem"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "minecraft:warped_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_minecraft_warped')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_fir_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:fir_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_fir')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_pine_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:pine_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_pine')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_maple_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:maple_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_maple')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_redwood_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:redwood_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_redwood')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_mahogany_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:mahogany_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_mahogany')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_jacaranda_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:jacaranda_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_jacaranda')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_palm_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:palm_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_palm')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_willow_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:willow_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_willow')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_dead_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:dead_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_dead')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_magic_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:magic_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_magic')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_umbran_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:umbran_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_umbran')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_hellbark_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:hellbark_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_hellbark')
    // Hand-sawn planks
    event.custom({"type": "farmersdelight:cutting", "ingredients": [{"item": "biomesoplenty:stripped_empyreal_log"}], "tool": {"type": "farmersdelight:tool_action", "action": "axe_strip"}, "sound": "minecraft:item.axe.strip", "result": [{"item": "biomesoplenty:empyreal_planks", "count": 6}]}).id('vatra:linked/hand_sawn_planks_biomesoplenty_empyreal')
    // Polish a rusty sword
    event.custom({"type": "create:sandpaper_polishing", "ingredients": [{"item": "magistuarmory:rusted_bastardsword"}], "results": [{"item": "magistuarmory:steel_bastardsword"}]}).id('vatra:linked/polish_rusty_sword')
    // Steel by hand, step 1
    event.custom({"type": "minecraft:crafting_shapeless", "ingredients": [{"item": "minecraft:iron_ingot"}, {"tag": "minecraft:coals"}, {"tag": "minecraft:coals"}], "result": {"item": "kubejs:packed_iron"}}).id('vatra:linked/steel_by_hand_1')
    // Steel by hand, step 2
    event.custom({"type": "minecraft:blasting", "ingredient": {"item": "kubejs:packed_iron"}, "result": "magistuarmory:steel_ingot", "experience": 0.5, "cookingtime": 400}).id('vatra:linked/steel_by_hand_2')
    // Bokken
    event.custom({"type": "minecraft:crafting_shaped", "pattern": [" P", "P ", "S "], "key": {"P": {"tag": "minecraft:planks"}, "S": {"item": "minecraft:stick"}}, "result": {"item": "epicfight:bokken", "count": 1}}).id('vatra:linked/bokken')
    // Mechanical Harvester
    event.custom({"type": "create:mechanical_crafting", "pattern": ["ASA", "STS", "LB "], "key": {"L": {"item": "vatra:plan_harvester"}, "A": {"item": "create:andesite_alloy"}, "S": {"tag": "forge:ingots/steel"}, "T": {"item": "create:electron_tube"}, "B": {"item": "create:andesite_casing"}}, "result": {"item": "create:mechanical_harvester", "count": 1}, "acceptMirrored": true}).id('vatra:linked/mechanical_harvester')
    // Mechanical Plough
    event.custom({"type": "create:mechanical_crafting", "pattern": ["SSS", "ATA", "LB "], "key": {"L": {"item": "vatra:plan_plough"}, "A": {"item": "create:andesite_alloy"}, "S": {"tag": "forge:ingots/steel"}, "T": {"item": "create:electron_tube"}, "B": {"item": "create:andesite_casing"}}, "result": {"item": "create:mechanical_plough", "count": 1}, "acceptMirrored": true}).id('vatra:linked/mechanical_plough')
    // Mechanical Drill
    event.custom({"type": "create:mechanical_crafting", "pattern": ["LS ", "SPS", " B "], "key": {"L": {"item": "vatra:plan_drill"}, "S": {"tag": "forge:ingots/steel"}, "P": {"item": "create:precision_mechanism"}, "B": {"item": "create:andesite_casing"}}, "result": {"item": "create:mechanical_drill", "count": 1}, "acceptMirrored": true}).id('vatra:linked/mechanical_drill')
    // Mechanical Saw
    event.custom({"type": "create:mechanical_crafting", "pattern": ["LA ", "AIA", " C "], "key": {"L": {"item": "vatra:plan_saw"}, "A": {"tag": "forge:plates/iron"}, "I": {"tag": "forge:ingots/iron"}, "C": {"item": "create:andesite_casing"}}, "result": {"item": "create:mechanical_saw", "count": 1}, "acceptMirrored": true}).id('vatra:linked/mechanical_saw')
    // Crush rusted armour
    event.custom({"type": "create:crushing", "ingredients": [{"tag": "vatra:rusted_armor"}], "processingTime": 250, "results": [{"item": "magistuarmory:steel_nugget", "count": 9}, {"item": "magistuarmory:steel_nugget", "count": 9, "chance": 0.5}]}).id('vatra:linked/crush_rusted_armor')
    // Ship cannon
    event.custom({"type": "create:mechanical_crafting", "pattern": ["N  S ", "CCCCC", "PLLLP", "A   A"], "key": {"N": {"item": "vatra:plan_ship_cannon"}, "S": {"item": "minecraft:string"}, "C": {"item": "createbigcannons:cast_iron_block"}, "P": {"tag": "forge:plates/iron"}, "L": {"tag": "minecraft:logs"}, "A": {"item": "create:shaft"}}, "result": {"item": "smallships:cannon", "count": 1}, "acceptMirrored": true}).id('vatra:linked/ship_cannon')
    // Bamboo Galley (a fix)
    event.custom({"type": "minecraft:crafting_shaped", "pattern": ["LLL", "CSC", "BBB"], "key": {"L": {"item": "minecraft:lead"}, "C": {"item": "minecraft:chest"}, "S": {"item": "smallships:sail"}, "B": {"item": "minecraft:bamboo_raft"}}, "result": {"item": "smallships:bamboo_galley", "count": 1}}).id('vatra:linked/bamboo_galley')
    // Warp Stone
    event.custom({"type": "minecraft:crafting_shaped", "pattern": ["AEA", "EIE", "AEA"], "key": {"A": {"item": "minecraft:amethyst_shard"}, "E": {"item": "minecraft:ender_pearl"}, "I": {"item": "irons_spellbooks:arcane_ingot"}}, "result": {"item": "waystones:warp_stone", "count": 1}}).id('vatra:linked/warp_stone')
    // Arcane Essence from soul fire
    event.custom({"type": "create:haunting", "ingredients": [{"item": "minecraft:amethyst_shard"}], "results": [{"item": "irons_spellbooks:arcane_essence", "chance": 0.25}]}).id('vatra:linked/haunted_essence')
    // Arcane Ingots on an assembly line
    event.custom({"type": "create:sequenced_assembly", "ingredient": {"tag": "irons_spellbooks:arcane_ingot_base"}, "loops": 4, "transitionalItem": {"item": "kubejs:incomplete_arcane_ingot"}, "results": [{"item": "irons_spellbooks:arcane_ingot"}], "sequence": [{"type": "create:deploying", "ingredients": [{"item": "kubejs:incomplete_arcane_ingot"}, {"item": "irons_spellbooks:arcane_essence"}], "results": [{"item": "kubejs:incomplete_arcane_ingot"}]}, {"type": "create:deploying", "ingredients": [{"item": "kubejs:incomplete_arcane_ingot"}, {"item": "minecraft:amethyst_shard"}], "results": [{"item": "kubejs:incomplete_arcane_ingot"}]}, {"type": "create:pressing", "ingredients": [{"item": "kubejs:incomplete_arcane_ingot"}], "results": [{"item": "kubejs:incomplete_arcane_ingot"}]}]}).id('vatra:linked/arcane_ingot_line')
    // Dragonskin from dragon scales
    event.custom({"type": "minecraft:crafting_shaped", "pattern": ["SSS", "SIS", "SSS"], "key": {"S": {"tag": "vatra:dragon_scales"}, "I": {"item": "irons_spellbooks:arcane_ingot"}}, "result": {"item": "irons_spellbooks:dragonskin", "count": 1}}).id('vatra:linked/dragonskin')
    // Dragonsteel needs steel
    event.custom({"type": "iceandfire:dragonforge", "dragon_type": "fire", "cook_time": 1000, "input": {"tag": "forge:ingots/steel"}, "blood": {"item": "iceandfire:fire_dragon_blood"}, "result": {"item": "iceandfire:dragonsteel_fire_ingot"}}).id('vatra:linked/dragonsteel_1')
    // Dragonsteel needs steel
    event.custom({"type": "iceandfire:dragonforge", "dragon_type": "ice", "cook_time": 1000, "input": {"tag": "forge:ingots/steel"}, "blood": {"item": "iceandfire:ice_dragon_blood"}, "result": {"item": "iceandfire:dragonsteel_ice_ingot"}}).id('vatra:linked/dragonsteel_2')
    // Dragonsteel needs steel
    event.custom({"type": "iceandfire:dragonforge", "dragon_type": "lightning", "cook_time": 1000, "input": {"tag": "forge:ingots/steel"}, "blood": {"item": "iceandfire:lightning_dragon_blood"}, "result": {"item": "iceandfire:dragonsteel_lightning_ingot"}}).id('vatra:linked/dragonsteel_3')
    // Decrepit Flamberge
    event.custom({"type": "cataclysm:weapon_fusion", "base": {"item": "magistuarmory:steel_flamebladedsword"}, "addition": {"item": "cataclysm:ignitium_ingot"}, "result": {"item": "irons_spellbooks:keeper_flamberge"}}).id('vatra:linked/keeper_flamberge')
    // Uchigatana
    event.custom({"type": "minecraft:smithing_transform", "template": {"item": "minecraft:leather"}, "base": {"item": "epicfight:iron_tachi"}, "addition": {"tag": "forge:ingots/steel"}, "result": {"item": "epicfight:uchigatana"}}).id('vatra:linked/uchigatana')
    // Ice Mint
    event.custom({"type": "minecraft:crafting_shapeless", "ingredients": [{"item": "minecolonies:mint"}, {"item": "minecolonies:mint"}, {"item": "minecraft:packed_ice"}], "result": {"item": "drinkbeer:spice_ice_mint", "count": 2}}).id('vatra:linked/ice_mint')
    // Blaze Paprika
    event.custom({"type": "create:milling", "ingredients": [{"item": "minecolonies:nether_pepper"}], "processingTime": 100, "results": [{"item": "drinkbeer:spice_blaze_paprika"}, {"item": "drinkbeer:spice_blaze_paprika", "chance": 0.25}]}).id('vatra:linked/blaze_paprika')
    // Dried Eglia Bud
    event.custom({"type": "minecraft:campfire_cooking", "ingredient": {"item": "biomesoplenty:goldenrod"}, "result": "drinkbeer:spice_dried_eglia_bud", "experience": 0.1, "cookingtime": 600}).id('vatra:linked/eglia_dried')
    // Smoked Eglia Bud
    event.custom({"type": "minecraft:smoking", "ingredient": {"item": "drinkbeer:spice_dried_eglia_bud"}, "result": "drinkbeer:spice_smoked_eglia_bud", "experience": 0.1, "cookingtime": 100}).id('vatra:linked/eglia_smoked')
    // Glace Goji Berries
    event.custom({"type": "create:filling", "ingredients": [{"item": "minecraft:sweet_berries"}, {"fluidTag": "forge:honey", "amount": 250}], "results": [{"item": "drinkbeer:spice_glace_goji_berries"}]}).id('vatra:linked/glace_berries')
    // Golden Cinnamon
    event.custom({"type": "create:deploying", "ingredients": [{"item": "farmersdelight:tree_bark"}, {"tag": "forge:nuggets/gold"}], "results": [{"item": "drinkbeer:spice_golden_cinnamon_powder"}]}).id('vatra:linked/golden_cinnamon')
    // Mint Tea that cools you
    event.custom({"type": "farmersdelight:cooking", "ingredients": [{"item": "minecolonies:mint"}, {"item": "minecolonies:mint"}, {"item": "minecolonies:large_water_bottle"}, {"item": "minecraft:honey_bottle"}], "result": {"item": "minecolonies:mint_tea", "count": 2}, "experience": 0.35, "cookingtime": 200, "recipe_book_tab": "drinks"}).id('vatra:linked/mint_tea')
    // Spicy Chicken that warms you
    event.custom({"type": "farmersdelight:cooking", "ingredients": [{"item": "minecolonies:nether_pepper"}, {"item": "minecolonies:nether_pepper"}, {"tag": "forge:raw_chicken"}, {"item": "minecolonies:garlic"}], "container": {"item": "minecraft:bowl"}, "result": {"item": "minecolonies:spicy_grilled_chicken"}, "experience": 0.35, "cookingtime": 200, "recipe_book_tab": "meals"}).id('vatra:linked/spicy_chicken')
})
