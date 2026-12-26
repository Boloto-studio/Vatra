// Chests keep their emeralds, for jewellery, research and recipes, and get some coins as well. No gold: that has to be earned.
// Human-like enemies drop silver instead of emeralds, that's in Vatra Colonies (money/CoinTrades.java).
LootJS.modifiers(event => {
    event.addLootTypeModifier(LootType.CHEST).randomChance(0.35).addLoot(LootEntry.of('kubejs:copper_coin').limitCount([3, 10], [10, 10]))
    event.addLootTypeModifier(LootType.CHEST).randomChance(0.15).addLoot(LootEntry.of('kubejs:silver_coin').limitCount([1, 3], [3, 3]))
})
