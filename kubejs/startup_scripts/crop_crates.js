// Crates and a bale for the crops Farmer's Delight doesn't pack. 9 crops make 1 block.
// Recipes: server_scripts/crop_crates.js. Citizens: global_packs/required_data/vatra_crop_crates (farmers pack, bakers unpack).
// Textures and models: kubejs/assets/vatra. Changes here need a game restart.
const CROP_CRATES = {
    bell_pepper: 'Bell Pepper', butternut_squash: 'Butternut Squash', chickpea: 'Chickpea', corn: 'Corn', eggplant: 'Eggplant',
    garlic: 'Garlic', mint: 'Mint', nether_pepper: 'Nether Pepper', peas: 'Pea', soybean: 'Soybean'
}

StartupEvents.registry('block', event => {
    Object.keys(CROP_CRATES).forEach(crop => {
        event.create(`vatra:${crop}_crate`).displayName(`${CROP_CRATES[crop]} Crate`).model(`vatra:block/${crop}_crate`)
            .soundType('wood').mapColor('wood').hardness(2).resistance(3).tagBlock('minecraft:mineable/axe')
    })
    event.create('vatra:durum_bale').displayName('Durum Bale').model('vatra:block/durum_bale')
        .soundType('grass').mapColor('color_yellow').hardness(0.5).resistance(0.5).tagBlock('minecraft:mineable/hoe')
})
