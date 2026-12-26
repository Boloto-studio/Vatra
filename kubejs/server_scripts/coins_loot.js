// Emeralds in chests and from raiders are money no more: they become silver coins, one for one.
// Ore, mining and archaeology still give emeralds, so the gem stays useful for research and recipes.
// Soldiers' and illagers' pay is handled in Vatra Colonies (money/CoinTrades.java).
LootJS.modifiers(event => {
    event.addLootTypeModifier(LootType.CHEST).replaceLoot('minecraft:emerald', 'kubejs:silver_coin', true)
})
