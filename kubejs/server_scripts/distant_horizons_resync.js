// Works around a Distant Horizons problem (seen in 3.3.3 and 3.4.1): players often join without receiving the
// server's settings, and then get no distant terrain from the server for the whole session.
// Changing any server setting makes the mod send them all again, so for two minutes after each login one is
// nudged every 10 seconds (a slow PC can need a while before it is ready to receive them).
// It counts ticks itself: KubeJS's scheduleInTicks can fire at once if nothing else was scheduled before.
// If realTimeUpdateDistanceRadiusInChunks is changed in config/DistantHorizons.toml, change it here too.
const DH_REALTIME_DISTANCE = 256
const DH_RESYNC_INTERVAL = 200 // ticks, 20 per second
const DH_RESYNC_COUNT = 12

let dhResyncsLeft = 0
let dhResyncTicks = 0

PlayerEvents.loggedIn(event => {
  dhResyncsLeft = DH_RESYNC_COUNT
  dhResyncTicks = 0
})

ServerEvents.tick(event => {
  if (dhResyncsLeft <= 0) return
  dhResyncTicks++
  if (dhResyncTicks < DH_RESYNC_INTERVAL) return
  dhResyncTicks = 0
  dhResyncsLeft--
  event.server.runCommandSilent(`dh config realTimeUpdates.playerDistance ${DH_REALTIME_DISTANCE + 1}`)
  event.server.runCommandSilent(`dh config realTimeUpdates.playerDistance ${DH_REALTIME_DISTANCE}`)
})
