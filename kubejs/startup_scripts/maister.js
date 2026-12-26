// Engineer's plans: a machine made in Mechanical Crafters uses one up. Only a Maister can draw them (server_scripts/maister.js).
StartupEvents.registry('item', event => {
    const plan = (id, name, color) => event.create(`vatra:plan_${id}`).displayName(`Engineer's Plan: ${name}`).texture('create:item/schematic').color(0, color).tooltip('Used up when the machine is made in Mechanical Crafters')
    plan('saw', 'Mechanical Saw', 0xe8c89a)
    plan('harvester', 'Mechanical Harvester', 0xf0e080)
    plan('plough', 'Mechanical Plough', 0xc8a080)
    plan('drill', 'Mechanical Drill', 0xd0d0d8)
    plan('chunk_loader', 'Chunk Loader', 0x90e0c8)
    plan('ship_cannon', 'Ship Cannon', 0xe09090)
})
