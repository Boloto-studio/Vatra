// The starter quests' checks that no advancement covers. Made by drafts/player-guide/build_quests.py: change it there.
const QuestSkills = Java.loadClass('net.puffish.skillsmod.api.SkillsAPI')
const QuestWaystones = Java.loadClass('net.blay09.mods.waystones.core.PlayerWaystoneManager')
const QuestRecruits = Java.loadClass('com.talhanation.recruits.RecruitEvents')
const QuestFactions = Java.loadClass('com.talhanation.recruits.FactionEvents')
const QuestCities = Java.loadClass('com.minecolonies.api.colony.IColonyManager')
const QuestBooks = Java.loadClass('studio.boloto.vatracolonies.books.SkillBooks')
const QuestClaims = Java.loadClass('com.talhanation.recruits.ClaimEvents')
const BEFORE_A_SCHOOL = ['gifted', 'strong_word', 'quick_tongue', 'deep_well', 'short_rest', 'morning_dew', 'initiation', 'living_water', 'sharp_mind', 'echo', 'word_of_power']

const questFaction = player => {
    let team = player.server.getScoreboard().getPlayersTeam(player.username)
    return team ? QuestFactions.recruitsFactionManager.getFactionByStringID(team.getName()) : null
}
const QUEST_CHECKS = {
    ready_for_winter: player => {
        let crates = 0
        player.inventory.allItems.forEach(stack => { if (stack.hasTag('vatra:crop_crates')) crates += stack.count })
        return crates >= 3
    },
    something_learned: player => QuestSkills.streamCategories().anyMatch(tree => tree.getSpentPoints(player) > 0),
    // the build tool doesn't tell the game that a hut was placed, so ask MineColonies whether the player's city has one
    town_hall: player => {
        let mine = String(player.uuid)
        return QuestCities.getInstance().getColonies(player.level).stream().anyMatch(city => String(city.getPermissions().getOwner()) == mine && city.getBuildingManager().hasTownHall())
    },
    // not player.persistentData: that is KubeJS's own store, our mod writes to the player's Forge data
    well_read: player => !QuestBooks.read(player).isEmpty(),
    chosen_school: player => {
        let molfar = QuestSkills.getCategory('vatra:molfar')
        return molfar.isPresent() && molfar.get().streamUnlockedSkills(player).anyMatch(skill => !BEFORE_A_SCHOOL.includes(String(skill.getId())))
    },
    been_here: player => QuestWaystones.getWaystones(player).size() >= 1,
    well_travelled: player => QuestWaystones.getWaystones(player).size() >= 3,
    at_your_service: player => QuestRecruits.recruitsPlayerUnitManager.getRecruitCount(player.uuid) >= 1,
    stronger_together: player => questFaction(player) != null,
    this_is_ours: player => {
        let faction = questFaction(player)
        return faction != null && QuestClaims.recruitsClaimManager.getAllClaims().stream().anyMatch(claim => claim.getOwnerFactionStringID() == faction.getStringID())
    }
}
const questBroken = {}

PlayerEvents.tick(event => {
    let player = event.player
    if (player.age % 60 != 0) return
    Object.keys(QUEST_CHECKS).forEach(id => {
        if (questBroken[id] || player.isAdvancementDone(`vatra:quest/${id}`)) return
        try {
            if (QUEST_CHECKS[id](player)) player.unlockAdvancement(`vatra:quest/${id}`)
        } catch (error) {
            questBroken[id] = true // one message, not one every three seconds
            console.error(`Quest check ${id} doesn't work: ${error}`)
        }
    })
})

ServerEvents.tags('item', event => {
    event.add('vatra:weapons', '#minecraft:swords')
    event.add('vatra:weapons', /^(magistuarmory|slavicarmory|epicfight|iceandfire):.*(sword|spear|pike|lance|axe|mace|halberd|flail|hammer|dagger|glaive|estoc|stiletto|sabre|saber|bow|tachi|morgenstern|ranseur|guisarme|zweihander|claymore|katzbalger|shestop).*$/)
    event.remove('vatra:weapons', /pickaxe/)
    event.add('vatra:ships', /^smallships:.*_(cog|brigg|galley|drakkar|dhow|rowboat)$/)
    event.add('vatra:crop_crates', /^vatra:.*_(crate|bale)$/)
    event.add('vatra:crop_crates', /^farmersdelight:.*_(crate|bale|bag)$/)
    event.add('vatra:crop_crates', 'minecraft:hay_block')
})
