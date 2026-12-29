// The pack has no tin, so Epic Knights' tin weapons and shields could never be made. client_scripts/no_tin.js hides them.

ServerEvents.recipes(event => {
  event.remove({ output: /^magistuarmory:tin_/ })
})
