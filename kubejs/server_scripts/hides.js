// Animal hides lie as rugs in many city buildings. Until butchering is in the pack (issue 73) no animal gives them, so leather makes them.
ServerEvents.recipes(e => {
  const extra = { cow: 'minecraft:brown_dye', goat: 'minecraft:rabbit_hide', pig: 'minecraft:pink_dye', sheep: '#minecraft:wool' }
  Object.keys(extra).forEach(k => e.shaped(`butchercraft:${k}_hide`, ['LXL', 'L L'], { L: 'minecraft:leather', X: extra[k] }).id(`vatra:${k}_hide`))
})
