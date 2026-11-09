ServerEvents.recipes(event => {
	// event.remove({id:"minecolonies:pasta_tomato"})
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
	        '#forge:vegetables/onion',
			'minecolonies:chicken_broth',
			'minecraft:potato',
			'minecraft:beetroot'
		],
	    'minecolonies:borscht', // output
	    45, // exp
	    220, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
	        '#forge:vegetables/onion',
			'minecraft:chicken',
			'minecolonies:large_water_bottle',
		],
	    'minecolonies:chicken_broth', // output
	    15, // exp
	    100, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:cornmeal',
	        'minecolonies:cornmeal',
			'minecolonies:large_water_bottle',
		],
	    'minecolonies:polenta', // output
	    20, // exp
	    120, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
	        '#forge:vegetables/onion',
			'minecraft:potato',
		],
	    'minecolonies:potato_soup', // output
	    22, // exp
	    140, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        '#forge:milk',
		],
	    'minecolonies:yogurt', // output
	    5, // exp
	    60, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
			'#forge:vegetables/onion',
			'minecolonies:butternut_squash'
		],
	    'minecolonies:squash_soup', // output
	    20, // exp
	    200, // cookTime
	    'minecraft:bowl' // container
	)
	
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
			'#forge:vegetables/onion',
			'minecolonies:peas',
			'#forge:milk',
		],
	    'minecolonies:pea_soup', // output
	    25, // exp
	    200, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
			'#forge:vegetables/onion',
			'minecolonies:corn',
			'minecolonies:large_milk_bottle',
		],
	    'minecolonies:corn_chowder', // output
	    25, // exp
	    200, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
			'#forge:vegetables/onion',
			'minecolonies:corn',
			'minecolonies:large_soy_milk_bottle',
		],
	    'minecolonies:corn_chowder', // output
	    25, // exp
	    200, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
			'#forge:vegetables/onion',
			'minecolonies:durum',
			'minecraft:potato',
			'minecraft:carrot',
		],
	    'minecolonies:pottage', // output
	    25, // exp
	    200, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
			'minecolonies:raw_noodle',
			'minecolonies:butter',
		],
	    'minecolonies:pasta_plain', // output
	    25, // exp
	    600, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        '#forge:vegetables/onion',
			'#forge:vegetables/onion',
			'minecraft:egg',
			'minecraft:egg',
			'minecraft:chicken'
		],
	    'minecolonies:eggdrop_soup', // output
	    20, // exp
	    200, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
			'#forge:vegetables/onion',
			'create:dough',
			'#forge:cheese',
			'minecraft:potato'
		],
	    'minecolonies:pierogi', // output
	    40, // exp
	    260, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'minecolonies:garlic',
			'#forge:vegetables/onion',
			'minecolonies:garlic',
			'minecolonies:eggplant',
			'minecraft:carrot'
		],
	    'minecolonies:veggie_soup', // output
	    35, // exp
	    180, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        '#forge:milk',
			'minecraft:sweet_berries',
			'minecraft:sweet_berries',
			'minecraft:sweet_berries',
			'minecraft:sweet_berries'
		],
	    'minecolonies:yogurt_with_berries', // output
	    40, // exp
	    140, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        '#forge:vegetables/onion',
			'#forge:salad_ingredients/cabbage',
			'minecolonies:manchet_bread',
		],
	    'minecolonies:cabochis', // output
	    30, // exp
	    160, // cookTime
	    'minecraft:bowl' // container
	)
	event.remove({id:"minecolonies:sushi_roll"})
	event.recipes.farmersdelight.cooking(
	    [
	        '#forge:vegetables/onion',
			'minecolonies:raw_noodle',
			'minecolonies:garlic',
			'#forge:crops/tomato',
		],
	    'minecolonies:pasta_tomato', // output
	    45, // exp
	    200, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        '#forge:salad_ingredients/cabbage',
			'minecolonies:cooked_rice',
			'minecolonies:garlic',
		],
	    'minecolonies:congee', // output
	    30, // exp
	    160, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'farmersdelight:rice',
			'minecraft:potion',
		],
	    'minecolonies:cooked_rice', // output
	    5, // exp
	    40, // cookTime
	    'minecraft:bowl' // container
	)
	event.recipes.farmersdelight.cooking(
	    [
	        'farmersdelight:rice',
			'minecraft:potion',
		],
	    'minecolonies:cooked_rice', // output
	    5, // exp
	    40, // cookTime
	    'minecraft:bowl' // container
	)
})