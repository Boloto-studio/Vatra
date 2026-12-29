// The beer sign hangs in the taverns of level 2 and up. The beer mod only hands it out at random from a package,
// so builders could not ask for it. Planks, paper and an empty mug make one.
ServerEvents.recipes(e => {
  e.shaped('drinkbeer:recipe_board_beer_mug', ['PSP', 'PMP'], {
    P: '#minecraft:planks', S: 'minecraft:paper', M: 'drinkbeer:empty_beer_mug'
  }).id('vatra:beer_sign')
})
