ItemEvents.tooltip(event => {
    event.add('minecolonies:rice', [
        Text.red('Sterile - Not suitable for farming'),
        Text.gray('Still edible and usable in recipes')
    ]);
    event.add('minecolonies:onion', [
        Text.red('Infertile - Cannot be planted'),
        Text.gray('Can still be used in cooking')
    ]);
    event.add('minecolonies:cabbage', [
        Text.red('Does not grow in soil'),
        Text.gray('Better suited for eating')
    ]);
    event.add('minecolonies:tomato', [
        Text.red('Lacks viable seeds'),
        Text.gray('Only useful for food')
    ]);
});

// These are duplicates of Farmer's Delight crops and can't be obtained in Vatra.
JEIEvents.hideItems(event => {
    event.hide(['minecolonies:rice', 'minecolonies:onion', 'minecolonies:cabbage', 'minecolonies:tomato'])
})

// Soldiers will come from citizens, not from job blocks placed next to villagers.
JEIEvents.hideItems(event => {
    event.hide(['recruits:recruit_block', 'recruits:bowman_block', 'recruits:recruit_shield_block', 'recruits:crossbowman_block', 'recruits:horseman_block', 'recruits:nomad_block'])
})


// Not part of Vatra: ship engines, and the brass chunk loader (the andesite one stays).
JEIEvents.hideItems(event => {
    // The carts' farming machines (server_scripts/carts.js)
    event.hide(/astikorcartsredux:.*_(plow|seed_drill|reaper)/)
    event.hide(['vs_eureka:engine', 'create_power_loader:empty_brass_chunk_loader', 'create_power_loader:brass_chunk_loader'])
})
