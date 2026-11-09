StartupEvents.registry('fluid', event => {
    // Molten Copper
    event.create('molten_copper')
      .thickTexture(0xff6600) // coppery-orange tint
      .bucketColor(0xff6600)
      .displayName('Molten Copper')
      .temperature(1350)
      .viscosity(6000)
      .density(8000)
  
    // Molten Silver
    event.create('molten_silver')
      .thickTexture(0xc0c0c0) // silvery-grey tint
      .bucketColor(0xc0c0c0)
      .displayName('Molten Silver')
      .temperature(960)
      .viscosity(5500)
      .density(10490)
  
    // Molten Gold
    event.create('molten_gold')
      .thickTexture(0xffd700) // gold tint
      .bucketColor(0xffd700)
      .displayName('Molten Gold')
      .temperature(1064)
      .viscosity(5700)
      .density(19300)
})

StartupEvents.registry('item', event => {
    event.create('coin_mold').displayName('Coin Mold').maxDamage(15) // 15 durability
    event.create('incomplete_copper_coin', 'create:sequenced_assembly').displayName('Molded Copper Karbovanec');
    event.create('incomplete_silver_coin', 'create:sequenced_assembly').displayName('Molded Silver Karbovanec');
    event.create('incomplete_gold_coin', 'create:sequenced_assembly').displayName('Molded Gold Karbovanec');
    event.create("copper_coin").displayName("Copper Karbovanec")
    event.create("gold_coin").displayName("Gold Karbovanec")
    event.create("silver_coin").displayName("Silver Karbovanec")
})  