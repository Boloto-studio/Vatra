// Onion, cabbage, tomato and rice exist in both MineColonies and Farmer's Delight.
// Vatra keeps the Farmer's Delight ones, which grow wild. The MineColonies ones are
// removed from loot in remove_minecolonies_crops.js. Citizens' own recipes are
// switched in global_packs/required_data/vatra_crop_cleanup.
const DUPLICATE_CROPS = ['onion', 'cabbage', 'tomato', 'rice']

ServerEvents.recipes(event => {
    DUPLICATE_CROPS.forEach(crop => {
        event.replaceInput({ input: `minecolonies:${crop}` }, `minecolonies:${crop}`, `farmersdelight:${crop}`)
    })
})

// Tags let recipes accept "any onion". Swapping them stops citizens from requesting a crop nobody can get.
ServerEvents.tags('item', event => {
    const tags = {
        onion: ['crops/onion', 'onion', 'onions/onion', 'vegetables/onion'],
        cabbage: ['cabbage', 'crops/cabbage', 'salad_ingredients/cabbage', 'vegetables/cabbage'],
        tomato: ['crops/tomato', 'salad_ingredients/tomato', 'tomato', 'tomatoes', 'vegetables/tomato', 'vinegar_ingredients/tomato'],
        rice: ['crops/rice', 'grain/rice', 'rice', 'vinegar_ingredients/rice']
    }
    DUPLICATE_CROPS.forEach(crop => {
        tags[crop].forEach(tag => {
            event.remove(`forge:${tag}`, `minecolonies:${crop}`)
            event.add(`forge:${tag}`, `farmersdelight:${crop}`)
        })
    })
})
