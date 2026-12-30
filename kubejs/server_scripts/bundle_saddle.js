// Saddles could only be found or fished, and bundles are switched off in 1.20.1. Both can be made by hand.
ServerEvents.recipes(e => {
  e.shaped('minecraft:saddle', ['LLL', 'LRL', 'I I'], {
    L: 'minecraft:leather', R: 'farmersdelight:rope', I: 'minecraft:iron_ingot'
  }).id('vatra:saddle')
  e.shaped('minecraft:bundle', [' R ', 'CLC', 'CCC'], {
    R: 'farmersdelight:rope', C: 'farmersdelight:canvas', L: 'minecraft:leather'
  }).id('vatra:bundle')
})
