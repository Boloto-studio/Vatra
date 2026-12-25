// Vatra's ships sail: the Eureka ship engine can't be made. It's hidden from JEI in client_scripts/add_minecolonies_tooltips.js.
ServerEvents.recipes(event => {
    event.remove({output: 'vs_eureka:engine'})
})
