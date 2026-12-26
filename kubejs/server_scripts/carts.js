// Horse carts stay, but the cart mod's cheap plough, seed drill and reaper would let players farm by machine from day one.
ServerEvents.recipes(event => {
    event.remove({ output: /astikorcartsredux:.*_(plow|seed_drill|reaper)/ })
})
