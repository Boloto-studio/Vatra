// What only a Maister (engineer) can make. Each tag is a skill of the Maister tree, and Vatra Colonies refuses the recipe
// without it. To lock something else, add it to a tag: works for crafting table recipes, not for machines.
const MOULDS = ['very_small', 'small', 'medium', 'large', 'very_large', 'cannon_end', 'sliding_breech', 'screw_breech', 'autocannon_barrel', 'autocannon_breech', 'autocannon_recoil_spring']

ServerEvents.tags('item', event => {
    event.add('vatra:maister/field_machines', ['vatra:plan_saw', 'vatra:plan_harvester', 'vatra:plan_plough'])
    event.add('vatra:maister/heavy_machinery', 'vatra:plan_drill')
    event.add('vatra:maister/night_shift', 'vatra:plan_chunk_loader')
    event.add('vatra:maister/ship_cannon', 'vatra:plan_ship_cannon')
    event.add('vatra:maister/railway', ['create:track_station', 'create:controls'])
    event.add('vatra:maister/gun_mounts', ['createbigcannons:cannon_mount', 'createbigcannons:cannon_mount_extension', 'createbigcannons:fixed_cannon_mount', 'createbigcannons:cannon_carriage'])
    event.add('vatra:maister/moulds', MOULDS.map(m => `createbigcannons:${m}_cast_mould`))
})

ServerEvents.recipes(event => {
    // Two sheets of paper, blue ink and something that says what the machine is for
    const plan = (id, about) => event.shapeless(`vatra:plan_${id}`, ['2x minecraft:paper', 'minecraft:blue_dye', about]).id(`vatra:maister/plan_${id}`)
    plan('saw', '#minecraft:logs')
    plan('harvester', 'minecraft:wheat')
    plan('plough', 'minecraft:dirt')
    plan('drill', 'minecraft:flint')
    plan('chunk_loader', 'minecraft:ender_pearl')
    plan('ship_cannon', 'minecraft:gunpowder')

    // Moulds were cut by a Mechanical Saw, which works without a player. Now they are made by hand from a log and clay.
    const mould = (id, more) => {
        event.remove({ id: `createbigcannons:cutting/${id}_cast_mould` })
        event.shapeless(`createbigcannons:${id}_cast_mould`, ['#minecraft:logs'].concat(more)).id(`vatra:maister/${id}_cast_mould`)
    }
    mould('very_small', ['minecraft:clay_ball'])
    mould('small', ['2x minecraft:clay_ball'])
    mould('medium', ['3x minecraft:clay_ball'])
    mould('large', ['4x minecraft:clay_ball'])
    mould('very_large', ['5x minecraft:clay_ball'])
    mould('cannon_end', ['minecraft:clay_ball', 'minecraft:iron_nugget'])
    mould('sliding_breech', ['2x minecraft:clay_ball', 'minecraft:iron_nugget'])
    mould('screw_breech', ['2x minecraft:clay_ball', '2x minecraft:iron_nugget'])
    mould('autocannon_barrel', ['minecraft:clay_ball', 'minecraft:stick'])
    mould('autocannon_breech', ['2x minecraft:clay_ball', 'minecraft:stick'])
    mould('autocannon_recoil_spring', ['minecraft:clay_ball', 'minecraft:string'])
})
