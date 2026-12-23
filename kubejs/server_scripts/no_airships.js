// Vatra has no airships: remove every recipe that makes a Eureka balloon (plain and dyed).
ServerEvents.recipes(event => {
    event.remove({output: /^vs_eureka:(.+_)?balloon$/})
})
