// MineColonies crops normally grow from their own farmland block, which Serene Seasons
// doesn't check. In Vatra they're planted on normal farmland (vanillaFarmland in
// defaultconfigs/minecolonies_tweaks-server.toml) and this makes them grow there,
// so Serene Seasons can slow them down out of season like any other crop.
// Changes here need a game restart.
const COLONY_CROPS = [
    'bell_pepper', 'butternut_squash', 'chickpea', 'corn', 'durum', 'eggplant',
    'garlic', 'mint', 'nether_pepper', 'peas', 'soybean'
]
// 1 in 6, so they ripen about as fast as potatoes and onions. Lower is faster.
// MineColonies itself uses 1 in 25.
const GROW_CHANCE = 6

BlockEvents.modification(event => {
    COLONY_CROPS.forEach(crop => {
        event.modify(`minecolonies:${crop}`, block => {
            block.randomTickCallback = tick => {
                if (global.isWrongCropRegion(`minecolonies:${crop}`, tick.level, tick.block.pos)) {
                    global.wiltCrop(tick.level, tick.block.pos)
                    return
                }
                // Older worlds may still use MineColonies farmland, which grows crops by itself.
                const soil = tick.block.down
                if (soil.id != 'minecraft:farmland' || soil.properties.moisture != '7') return
                if (tick.random.nextInt(GROW_CHANCE) != 0) return
                const state = tick.block.blockState
                state.block.attemptGrow(state, tick.level, tick.block.pos)
            }
        })
    })
})
