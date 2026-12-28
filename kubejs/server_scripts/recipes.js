ServerEvents.recipes(e => {
    e.shapeless("create:rose_quartz", [
        "biomesoplenty:rose_quartz_chunk",
        "biomesoplenty:rose_quartz_chunk",
        "biomesoplenty:rose_quartz_chunk",
        "biomesoplenty:rose_quartz_chunk",
        "biomesoplenty:rose_quartz_chunk",
        "biomesoplenty:rose_quartz_chunk",
        "biomesoplenty:rose_quartz_chunk",
        "biomesoplenty:rose_quartz_chunk",
        "biomesoplenty:rose_quartz_chunk",
    ])
    e.shapeless(Item.of("biomesoplenty:rose_quartz_chunk", 4), [
        "biomesoplenty:rose_quartz_block"
    ])
    e.remove({id:"cold_sweat:hearth"})
    e.shaped("cold_sweat:hearth", [
        " A ",
        "BBB",
        "CDC"
    ], {
        A: "cold_sweat:smokestack",
        B: "minecraft:brick",
        C: "cataclysm:stone_tiles",
        D: "minecraft:iron_bars"
    })

    // The mod's own recipe needs a mithril ingot, which doesn't exist in this version.
    e.remove({id:"irons_spellbooks:curios/concentration_amulet"})
    e.shaped("irons_spellbooks:concentration_amulet", [
        " S ",
        "SXS",
        " M "
    ], {
        S: "minecraft:chain",
        X: "irons_spellbooks:arcane_salvage",
        M: "irons_spellbooks:arcane_ingot"
    }).id("vatra:concentration_amulet")
})
