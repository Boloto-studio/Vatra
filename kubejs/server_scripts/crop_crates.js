// 9 crops make 1 crate or bale, and unpacking gives all 9 back. Blocks: startup_scripts/crop_crates.js.
const CRATED_CROPS = ['bell_pepper', 'butternut_squash', 'chickpea', 'corn', 'eggplant', 'garlic', 'mint', 'nether_pepper', 'peas', 'soybean']
const cratedBlock = crop => crop === 'durum' ? 'vatra:durum_bale' : `vatra:${crop}_crate`

ServerEvents.recipes(event => {
    CRATED_CROPS.concat('durum').forEach(crop => {
        event.shaped(cratedBlock(crop), ['###', '###', '###'], { '#': `minecolonies:${crop}` }).id(`vatra:pack_${crop}`)
        event.shapeless(`9x minecolonies:${crop}`, [cratedBlock(crop)]).id(`vatra:unpack_${crop}`)
    })
})

const tagCrates = event => {
    CRATED_CROPS.concat('durum').forEach(crop => {
        event.add('forge:storage_blocks', cratedBlock(crop))
        event.add(`forge:storage_blocks/${crop}`, cratedBlock(crop))
    })
}
ServerEvents.tags('item', tagCrates)
ServerEvents.tags('block', tagCrates)
