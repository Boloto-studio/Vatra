// Bells had no recipe, but builders need one for the Caledonia school
ServerEvents.recipes(e => {
  e.shaped('minecraft:bell', ['SPS', ' G ', 'GGG'], {
    S: 'minecraft:stone_bricks', P: 'minecraft:stick', G: 'minecraft:gold_ingot'
  }).id('vatra:bell')
})
