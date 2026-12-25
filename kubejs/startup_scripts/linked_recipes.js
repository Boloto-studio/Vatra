// Items used by server_scripts/linked_recipes.js. Written by drafts/recipes/build.py.
StartupEvents.registry('item', event => {
    event.create('packed_iron').displayName('Coal-Packed Iron').texture('minecraft:item/raw_iron').color(0, 0x5a5a62)
    event.create('incomplete_arcane_ingot', 'create:sequenced_assembly').displayName('Unfinished Arcane Ingot').texture('irons_spellbooks:item/arcane_ingot').color(0, 0x9a90a8)
})
