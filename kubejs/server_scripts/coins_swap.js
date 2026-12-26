// Swapping coins by hand: 8 copper = 1 silver, both ways. Gold can't be swapped on purpose: it is minted late, and
// one gold ingot makes 5 gold coins, so gold that turned into silver would be the easiest money in the game.
// 8 and not 9 or 4, because the warehouse manager packs anything with a 9 or 4 recipe that can be undone.
ServerEvents.recipes(event => {
    event.shapeless('kubejs:silver_coin', ['8x kubejs:copper_coin']).id('vatra:swap_copper_for_silver')
    event.shapeless('8x kubejs:copper_coin', ['kubejs:silver_coin']).id('vatra:swap_silver_for_copper')
})
