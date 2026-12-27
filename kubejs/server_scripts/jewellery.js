// Rings and necklaces from Vatra Colonies: how they're made and which chests hold one. What they do when worn is in the mod (jewellery/).
ServerEvents.recipes(event => {
    const V = 'vatracolonies:', S = 'minecraft:string'

    // Rings: a gem on a band of four
    const ring = (id, gem, metal) => event.shaped(V + id, ['GM ', 'M M', ' M '], {G: gem, M: metal}).id('vatra:jewellery/' + id)
    ring('lapis_ring', 'minecraft:lapis_lazuli', '#forge:ingots/copper')
    ring('amethyst_ring', 'minecraft:amethyst_shard', '#forge:nuggets/silver')
    ring('emerald_ring', 'minecraft:emerald', '#forge:nuggets/gold')
    ring('sapphire_ring', 'iceandfire:sapphire_gem', '#forge:ingots/silver')
    event.custom({
        type: 'create:deploying',
        ingredients: [{item: 'create:brass_sheet'}, {item: 'create:polished_rose_quartz'}],
        results: [{item: V + 'rose_quartz_ring'}]
    }).id('vatra:jewellery/rose_quartz_ring')
    event.smithing(V + 'diamond_ring', 'create:golden_sheet', 'magistuarmory:steel_ring', 'minecraft:diamond').id('vatra:jewellery/diamond_ring')

    const necklace = (id, pattern, key) => event.shaped(V + id, pattern, key).id('vatra:jewellery/' + id)
    necklace('coral_necklace', [' S ', 'G G', 'GGG'], {S: S, G: 'minecraft:fire_coral'})
    necklace('emerald_necklace', [' S ', 'M M', 'GGG'], {S: S, M: '#forge:ingots/gold', G: 'minecraft:emerald'})
    necklace('pearl_necklace', [' S ', 'G G', ' G '], {S: S, G: 'minecraft:ender_pearl'})
    necklace('quartz_necklace', [' S ', 'G G', ' M '], {S: S, G: '#forge:gems/quartz', M: 'create:andesite_alloy'})
    necklace('sapphire_necklace', [' S ', 'E E', 'GEG'], {S: S, E: 'irons_spellbooks:arcane_essence', G: 'iceandfire:sapphire_gem'})
    necklace('diamond_necklace', [' C ', 'C C', 'GPG'], {C: 'minecraft:chain', G: 'minecraft:diamond', P: 'create:sturdy_sheet'})
})

// About one piece in 25 chests, only in places worth exploring: no village houses, barrels or supply chests.
// The number is the share: an early ring is four times as common as a diamond piece.
LootJS.modifiers(event => {
    event.addLootTableModifier(
        /minecraft:chests\/(simple_dungeon|abandoned_mineshaft|desert_pyramid|jungle_temple|stronghold_(corridor|crossing|library)|woodland_mansion|buried_treasure|shipwreck_treasure|underwater_ruin_big|pillager_outpost|ancient_city|nether_bridge|bastion_treasure|end_city_treasure)/,
        /dungeoncrawl:chests\/(secret_room|stage_\d|treasure)/,
        /dungeons_arise:chests\/(.*treasure.*|abandoned_temple\/abandoned_temple_(entrance|top))/,
        /valhelsia_structures:chests\/(castle|castle_ruin|spawner_dungeon|treasure)/,
        /irons_spellbooks:chests\/(catacombs\/(armory_loot|coffin_loot|crypt_loot|hidden_trough_treasure)|citadel\/wall_loot|evoker_fort|mountain_tower\/mountain_tower|generic_magic_treasure)/,
        /iceandfire:chest\/((fire|ice|lightning)_dragon_(female|male)_cave|cyclops_cave|hydra_cave|graveyard|mausoleum_chest)/,
        /terralith:(mage\/treasure|spire\/(rare|treasure)|underground\/chest)/,
        /bosses_of_mass_destruction:chests\/.*/,
        /cataclysm:chests\/.*treasure/
    ).randomChance(0.04).addWeightedLoot([
        LootEntry.of('vatracolonies:lapis_ring').withWeight(4),
        LootEntry.of('vatracolonies:amethyst_ring').withWeight(4),
        LootEntry.of('vatracolonies:emerald_ring').withWeight(4),
        LootEntry.of('vatracolonies:sapphire_ring').withWeight(3),
        LootEntry.of('vatracolonies:emerald_necklace').withWeight(3),
        LootEntry.of('vatracolonies:rose_quartz_ring').withWeight(2),
        LootEntry.of('vatracolonies:coral_necklace').withWeight(2),
        LootEntry.of('vatracolonies:pearl_necklace').withWeight(2),
        LootEntry.of('vatracolonies:quartz_necklace').withWeight(2),
        LootEntry.of('vatracolonies:sapphire_necklace').withWeight(2),
        LootEntry.of('vatracolonies:diamond_ring').withWeight(1),
        LootEntry.of('vatracolonies:diamond_necklace').withWeight(1)
    ])
})
