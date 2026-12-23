// The farmer's seed menu lists every crop found in the creative tabs, so taking the
// MineColonies duplicates out of the tabs also takes them out of that menu.
// Changes here need a game restart.
const HIDDEN_CROPS = ['minecolonies:onion', 'minecolonies:cabbage', 'minecolonies:tomato', 'minecolonies:rice']
const COLONY_TABS = ['minecolonies:mcfood', 'minecolonies:mcgeneral']

COLONY_TABS.forEach(tab => {
    StartupEvents.modifyCreativeTab(tab, event => event.remove(HIDDEN_CROPS))
})
