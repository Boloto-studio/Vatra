// Says where each regional crop grows. The rules are in kubejs/startup_scripts/crop_regions.js.
const REGION_TEXT = {
    hot_dry: 'Only grows in hot, dry biomes: deserts, savannas, badlands',
    warm_wet: 'Only grows in warm, wet biomes: jungles, swamps, wetlands',
    mild: 'Only grows in mild biomes: plains, meadows, forests',
    cold: 'Only grows in cold biomes: taiga, mountains, snowy lands'
}
const REGION_ITEMS = {
    hot_dry: ['minecolonies:chickpea', 'minecolonies:durum', 'minecolonies:nether_pepper'],
    warm_wet: ['farmersdelight:rice', 'minecolonies:soybean', 'minecolonies:eggplant'],
    mild: ['minecolonies:garlic', 'minecolonies:bell_pepper'],
    cold: ['minecolonies:mint', 'minecolonies:butternut_squash', 'createbb:ephedra', 'createbb:ephedra_seeds']
}

ItemEvents.tooltip(event => {
    Object.keys(REGION_ITEMS).forEach(region => {
        event.add(REGION_ITEMS[region], Text.gold(REGION_TEXT[region]))
    })
})
