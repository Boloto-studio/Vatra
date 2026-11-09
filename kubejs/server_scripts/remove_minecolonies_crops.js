LootJS.modifiers(event => {
    event.addLootTableModifier(/.*/)
        .removeLoot('minecolonies:rice')
        .removeLoot('minecolonies:tomato')
        .removeLoot('minecolonies:onion')
        .removeLoot('minecolonies:cabbage')
});