// A regional crop harvested outside its region only gives its seed back, in case it
// ripened there anyway (a farmer's compost can do that). The growth rules are in
// kubejs/startup_scripts/crop_regions.js.
const REGION_HARVEST = {
    hot_dry: { 'minecolonies:chickpea': 'minecolonies:chickpea', 'minecolonies:durum': 'minecolonies:durum', 'minecolonies:nether_pepper': 'minecolonies:nether_pepper' },
    warm_wet: { 'farmersdelight:rice': 'farmersdelight:rice', 'farmersdelight:rice_panicles': null, 'minecolonies:soybean': 'minecolonies:soybean', 'minecolonies:eggplant': 'minecolonies:eggplant' },
    mild: { 'minecolonies:garlic': 'minecolonies:garlic', 'minecolonies:bell_pepper': 'minecolonies:bell_pepper' },
    cold: { 'minecolonies:mint': 'minecolonies:mint', 'minecolonies:butternut_squash': 'minecolonies:butternut_squash', 'createbb:ephedra_crop_block': 'createbb:ephedra_seeds' }
}

LootJS.modifiers(event => {
    Object.keys(REGION_HARVEST).forEach(region => {
        Object.keys(REGION_HARVEST[region]).forEach(crop => {
            const seed = REGION_HARVEST[region][crop]
            const modifier = event.addBlockLootModifier(crop)
                .not(where => where.biome(`#vatra:crops/${region}`))
                .removeLoot(Ingredient.all)
            if (seed) modifier.addLoot(seed)
        })
    })
})
