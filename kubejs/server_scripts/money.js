ServerEvents.tags('item', event => {
    // Create a new tag 'forge:coins' and add all coin items to it
    event.add('forge:coins', [
      'kubejs:copper_coin',
      'kubejs:silver_coin',
      'kubejs:gold_coin'
      // Add other coin items here as needed
    ]);
});

ServerEvents.recipes(event => {
    // Chizzling first coin
    event.smithing(
        "kubejs:gold_coin",
        "minecraft:magma_block",
        "create:golden_sheet",
        "farmersdelight:diamond_knife"
    )
    
    // Melting Copper Ingot
    event.recipes.createMixing(
        Fluid.of('kubejs:molten_copper', 500),
        ['#forge:ingots/copper']
    ).superheated()
    
    // Melting Copper Nugget
    event.recipes.createMixing(
        Fluid.of('kubejs:molten_copper', 55),
        ['#forge:nuggets/copper']
    ).superheated()
    
    // Melting Silver Ingot
    event.recipes.createMixing(
        Fluid.of('kubejs:molten_silver', 500),
        ['#forge:ingots/silver']
    ).superheated()
    
    // Melting Silver Nugget
    event.recipes.createMixing(
        Fluid.of('kubejs:molten_silver', 55),
        ['#forge:nuggets/silver']
    ).superheated()
    
    // Melting Gold Ingot
    event.recipes.createMixing(
        Fluid.of('kubejs:molten_gold', 500),
        ['#forge:ingots/gold']
    ).superheated()
    
    // Melting Gold Nugget
    event.recipes.createMixing(
        Fluid.of('kubejs:molten_gold', 55),
        ['#forge:nuggets/gold']
    ).superheated()

    event.shaped("kubejs:coin_mold", [
        " A ",
        " B ",
        " C "
    ], {
        A:"#forge:coins",
        B:"minecraft:clay_ball",
        C:"create:sturdy_sheet"
    }).keepIngredient('#forge:coins');
    // Casting by hand: one bucket of molten metal in the mould makes 10 coins (100 mB each, like the
    // machine line below). The mould has 15 durability and loses 5 per bucket, so it lasts 3 buckets.
    ;['copper', 'silver', 'gold'].forEach(metal => {
        event.shapeless(`10x kubejs:${metal}_coin`, ['kubejs:coin_mold', `kubejs:molten_${metal}_bucket`])
            .damageIngredient('kubejs:coin_mold', 5)
            .replaceIngredient(`kubejs:molten_${metal}_bucket`, 'minecraft:bucket')
            .id(`vatra:cast_${metal}_coins`)
    })

    event.recipes.createSequencedAssembly([
        Item.of('kubejs:copper_coin').withChance(90.0)
      ],
      Item.of('kubejs:coin_mold'),
      [
        event.recipes.create.filling('kubejs:incomplete_copper_coin', [
          Item.of('kubejs:coin_mold'),
          Fluid.of('kubejs:molten_copper', 100)
        ]),
        event.recipes.create.pressing('kubejs:incomplete_copper_coin', 'kubejs:incomplete_copper_coin'),
        event.recipes.create.filling('kubejs:incomplete_copper_coin', [
          'kubejs:incomplete_copper_coin',
          Fluid.of('minecraft:water', 250)
        ])
    ])
    .transitionalItem('kubejs:incomplete_copper_coin')
    .loops(1)
    event.recipes.createSequencedAssembly([
        Item.of('kubejs:gold_coin').withChance(90.0)
      ],
      Item.of('kubejs:coin_mold'),
      [
        event.recipes.create.filling('kubejs:incomplete_gold_coin', [
          Item.of('kubejs:coin_mold'),
          Fluid.of('kubejs:molten_gold', 100)
        ]),
        event.recipes.create.pressing('kubejs:incomplete_gold_coin', 'kubejs:incomplete_gold_coin'),
        event.recipes.create.filling('kubejs:incomplete_gold_coin', [
          'kubejs:incomplete_gold_coin',
          Fluid.of('minecraft:water', 250)
        ])
    ])
    .transitionalItem('kubejs:incomplete_gold_coin')
    .loops(1)
    event.recipes.createSequencedAssembly([
        Item.of('kubejs:silver_coin').withChance(90.0)
      ],
      Item.of('kubejs:coin_mold'),
      [
        event.recipes.create.filling('kubejs:incomplete_silver_coin', [
          Item.of('kubejs:coin_mold'),
          Fluid.of('kubejs:molten_silver', 100)
        ]),
        event.recipes.create.pressing('kubejs:incomplete_silver_coin', 'kubejs:incomplete_silver_coin'),
        event.recipes.create.filling('kubejs:incomplete_silver_coin', [
          'kubejs:incomplete_silver_coin',
          Fluid.of('minecraft:water', 250)
        ])
    ])
    .transitionalItem('kubejs:incomplete_silver_coin')
    .loops(1)
})      