// Recipes that got in each other's way, found by comparing every recipe in the pack (26 December 2026)
ServerEvents.recipes(e => {
    // Three white wool in a row is also Epic Knights' woolen fabric. A string underneath makes it a sleeping bag.
    e.remove({id: "valhelsia_structures:white_sleeping_bag"})
    e.shaped("valhelsia_structures:white_sleeping_bag", [
        "AAA",
        " B "
    ], {
        A: "minecraft:white_wool",
        B: "minecraft:string"
    })

    // Washing 1 ice gave 1 packed ice, which cuts into 9 ice again. Nine ice still make packed ice in the crafting table.
    e.remove({id: "create:splashing/ice"})
})
