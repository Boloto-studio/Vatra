// Giant mushrooms decorate the Cavern composter. Their blocks could only be collected with Silk Touch, so builders could not ask for them.
ServerEvents.recipes(e => {
  for (const colour of ['red', 'brown']) {
    e.shaped(`minecraft:${colour}_mushroom_block`, ['MM', 'MM'], { M: `minecraft:${colour}_mushroom` }).id(`vatra:${colour}_mushroom_block`)
  }
  e.shaped('minecraft:mushroom_stem', ['RB', 'BR'], { R: 'minecraft:red_mushroom', B: 'minecraft:brown_mushroom' }).id('vatra:mushroom_stem')
})
