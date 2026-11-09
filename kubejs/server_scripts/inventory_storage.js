ServerEvents.commandRegistry(event => {
  const { commands: Commands, arguments: Arguments } = event;

  event.register(
    Commands.literal("saveInventoryFor")
      .requires(s => s.hasPermission(2)) // Only ops can use this command
      .then(
        Commands.argument("target", Arguments.PLAYER.create(event)) // Target player argument
          .executes(ctx => {
            let targetPlayer = Arguments.PLAYER.getResult(ctx, "target");

            // Create an array to store the items
            let savedInventory = [];

            // Iterate over each slot in the player's inventory and save items with NBT data
            for (let i = 0; i < targetPlayer.inventory.getContainerSize(); i++) {
              let item = targetPlayer.inventory.getItem(i);
              if (!item.isEmpty()) {
                savedInventory.push({
                  id: item.getId(), // Corrected method to get the item ID
                  Count: item.getCount(), // Number of items in the stack
                  nbt: item.getNbt() ? item.getNbt().toString() : null // Save full NBT data as a string
                });
              }
            }

            // Store the saved items in the player's persistent data
            targetPlayer.persistentData.savedInventory = savedInventory;

            // Clear the player's inventory
            targetPlayer.inventory.clearContent();

            // Notify the op
            ctx.source.sendSuccess(`Inventory for ${targetPlayer.name.string} has been saved and cleared.`, false);
            return 1; // Command was successful
          })
      )
  );
});

ServerEvents.commandRegistry(event => {
  const { commands: Commands, arguments: Arguments } = event;

  event.register(
    Commands.literal("retrieveInventoryFor")
      .requires(s => s.hasPermission(2)) // Only ops can use this command
      .then(
        Commands.argument("target", Arguments.PLAYER.create(event)) // Target player argument
          .executes(ctx => {
            let targetPlayer = Arguments.PLAYER.getResult(ctx, "target");

            // Check if the player has saved inventory data
            if (targetPlayer.persistentData.savedInventory && targetPlayer.persistentData.savedInventory.length > 0) {
              targetPlayer.persistentData.savedInventory.forEach((itemData, index) => {
                try {
                  // Create the item with full NBT data
                  let itemStack = Item.of(itemData.id, itemData.Count);
                  if (itemData.nbt) {
                    itemStack.setNbt(itemData.nbt); // Restore NBT data
                  }

                  // Give the item to the player's inventory
                  targetPlayer.give(itemStack);

                } catch (error) {
                  console.log(`Error processing item at index ${index}:`, itemData, error);
                }
              });

              // Clear saved inventory to prevent duplicate restores
              targetPlayer.persistentData.savedInventory = null;

              // Notify the op
              ctx.source.sendSuccess(`Inventory for ${targetPlayer.name.string} has been restored to their inventory.`, false);
            } else {
              ctx.source.sendFailure(`${targetPlayer.name.string} has no saved inventory.`);
            }
            return 1; // Command was successful
          })
      )
  );
});