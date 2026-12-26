ServerEvents.recipes(event => {
    event.remove({id:"create_power_loader:crafting/empty_andesite_chunk_loader"})
    event.remove({id:"create_power_loader:crafting/empty_brass_chunk_loader"})
    event.recipes.createMechanicalCrafting('create_power_loader:empty_andesite_chunk_loader', [
        'AAAAA',
        'ACCCA',
        'ACBCA',
        'DEEED',
        'DDFDD',
        '  P  '
      ], {
        P: 'vatra:plan_chunk_loader',
        A: "valhelsia_structures:metal_framed_glass",
        B: 'minecraft:respawn_anchor',
        C: 'create:sturdy_sheet',
        D: 'create:railway_casing',
        E: 'create:precision_mechanism',
        F: 'create:shaft'
      })
})