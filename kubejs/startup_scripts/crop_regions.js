// Regional crops: each one only grows in its own kind of biome, so towns have a reason to trade.
// The biome lists are in global_packs/required_data/vatra_crop_regions. The tooltips are in
// kubejs/client_scripts/crop_region_tooltips.js; change both when moving a crop.
// Changes here need a game restart.
const REGION_OF = {
    'minecolonies:chickpea': 'hot_dry',
    'minecolonies:durum': 'hot_dry',
    'minecolonies:nether_pepper': 'hot_dry',
    'farmersdelight:rice': 'warm_wet',
    'farmersdelight:rice_panicles': 'warm_wet',
    'minecolonies:soybean': 'warm_wet',
    'minecolonies:eggplant': 'warm_wet',
    'minecolonies:garlic': 'mild',
    'minecolonies:bell_pepper': 'mild',
    'minecolonies:mint': 'cold',
    'minecolonies:butternut_squash': 'cold',
    'createbb:ephedra_crop_block': 'cold'
}

const $BiomeTagKey = Java.loadClass('net.minecraft.tags.TagKey')
const $BiomeRegistries = Java.loadClass('net.minecraft.core.registries.Registries')
const REGION_TAGS = {}
Object.keys(REGION_OF).forEach(crop => {
    const region = REGION_OF[crop]
    REGION_TAGS[crop] = $BiomeTagKey.create($BiomeRegistries.BIOME, new ResourceLocation('vatra', `crops/${region}`))
})

// True when this crop can't grow at this spot. Crops without a region grow anywhere.
global.isWrongCropRegion = (cropId, level, pos) => {
    const tag = REGION_TAGS[cropId]
    // Not biome.is(tag): it has several versions and KubeJS can't pick one, which crashes the game.
    return tag != null && !level.getBiome(pos).tags().anyMatch(t => t.equals(tag))
}

// A farmer's compost pushes crops forward directly and can't be stopped from a script,
// so a crop in the wrong region wilts back to a seedling instead.
global.wiltCrop = (level, pos) => {
    const block = level.getBlock(pos)
    if (block.properties.age != null && block.properties.age != '0') block.set(block.id, { age: '0' })
}

// Normal growth and Farmer's Delight rich soil (rice and ephedra). MineColonies crops
// are handled in seasonal_colony_crops.js.
ForgeEvents.onEvent('net.minecraftforge.event.level.BlockEvent$CropGrowEvent$Pre', event => {
    const id = String(event.state.block.id)
    if (REGION_TAGS[id] == null || !global.isWrongCropRegion(id, event.level, event.pos)) return
    event.setResult('deny')
    if (id != 'farmersdelight:rice') global.wiltCrop(event.level, event.pos)
})

// Bone meal
ForgeEvents.onEvent('net.minecraftforge.event.entity.player.BonemealEvent', event => {
    const id = String(event.block.block.id)
    if (REGION_TAGS[id] != null && global.isWrongCropRegion(id, event.level, event.pos)) event.setCanceled(true)
})
