/* ==========================================================================
   Supper Ledger — the ingredient table.

   Every meal's macros are worked out from this table, so a number on screen
   can always be traced back to an ingredient and an amount.

   n = per 100 g:  [ kcal, protein g, carbs g, fat g, sat fat g, fiber g, sodium mg ]
   Values are USDA FoodData Central figures (raw weights for meat and fish,
   dry weights for rice, pasta, quinoa and lentils, drained weights for beans).
   Canned goods are the NO-SALT-ADDED versions on purpose — that one choice is
   most of the sodium difference between these meals and the usual ones.

   unit / g = the unit a recipe and the grocery list speak in, and how many
   grams one of it is. Recipes say "1 lb chicken" or "2 cloves garlic"; the
   maths turns that into grams.

   staple: true = spices, oil, salt, vinegar. Listed under "check the pantry"
   on the grocery list instead of being bought every week. A staple with
   n: null adds nothing worth counting (a teaspoon of cumin).

   The "usual versions" (flour tortillas, brats, a taco packet…) aren't in any
   recipe here. They're for meals added in the app, so a meal made the regular
   way gets its real sodium instead of a flattering one. A few packaged foods
   USDA doesn't cover are from the label; those lines say so.

   also: extra words the ingredient search should find it by.
   start: the amount the meal editor begins with, when the unit's usual
   starting amount would be silly (a teaspoon of salt).
   ========================================================================== */
(function(SL){
  "use strict";

  SL.SECTIONS = [
    ["produce", "Produce"],
    ["meat",    "Meat & seafood"],
    ["dairy",   "Dairy & eggs"],
    ["grains",  "Rice, grains & pasta"],
    ["canned",  "Cans & jars"],
    ["frozen",  "Frozen"],
    ["sauces",  "Sauces & sweeteners"],
    ["pantry",  "Pantry"]
  ];

  function F(name, section, unit, g, n, extra){
    var f = { name: name, section: section, unit: unit, g: g, n: n };
    if(extra) for(var k in extra) f[k] = extra[k];
    return f;
  }
  var LB = 453.6, OZ = 28.35;

  SL.FOODS = {
    /* ---- meat & seafood ---------------------------------------------- */
    chicken_breast: F("Chicken breast, boneless skinless", "meat", "lb", LB, [120, 22.5, 0, 2.6, 0.6, 0, 45]),
    chicken_thigh:  F("Chicken thighs, boneless skinless", "meat", "lb", LB, [121, 19.7, 0, 4.1, 1.0, 0, 95]),
    turkey_99:      F("Ground turkey breast, 99% lean", "meat", "lb", LB, [107, 23.2, 0, 1.3, 0.4, 0, 55]),
    turkey_93:      F("Ground turkey, 93% lean", "meat", "lb", LB, [150, 18.7, 0, 8.3, 2.2, 0, 69]),
    beef_95:        F("Ground beef, 95% lean", "meat", "lb", LB, [137, 21.4, 0, 5.0, 2.3, 0, 66]),
    sirloin:        F("Top sirloin steak, fat trimmed", "meat", "lb", LB, [143, 22.0, 0, 5.6, 2.1, 0, 54]),
    salmon:         F("Salmon fillets, skin on or off", "meat", "lb", LB, [208, 20.4, 0, 13.4, 3.1, 0, 59]),
    shrimp:         F("Shrimp, raw, peeled & deveined", "meat", "lb", LB, [85, 20.1, 0, 0.5, 0.1, 0, 120],
                      { note: "Check the bag: no sodium tripolyphosphate / no salt added. Treated shrimp can carry 5× the sodium." }),
    cod:            F("Cod fillets", "meat", "lb", LB, [82, 17.8, 0, 0.7, 0.1, 0, 54]),
    tilapia:        F("Tilapia fillets", "meat", "lb", LB, [96, 20.1, 0, 1.7, 0.6, 0, 52]),
    bottom_round:   F("Bottom round / rump roast, fat trimmed", "meat", "lb", LB, [128, 22.2, 0, 4.3, 1.5, 0, 59], { also: "beef pot roast" }),
    pork_tenderloin: F("Pork tenderloin, silverskin trimmed", "meat", "lb", LB, [109, 21.0, 0, 2.2, 0.7, 0, 53],
                      { note: "Get plain pork tenderloin. The pre-marinated and \"enhanced\" ones are injected with salt water." }),
    pork_chop:      F("Pork loin chops, boneless, fat trimmed", "meat", "lb", LB, [127, 22.4, 0, 3.4, 1.2, 0, 49]),
    /* usual versions */
    beef_90:        F("Ground beef, 90% lean", "meat", "lb", LB, [176, 20.0, 0, 10.0, 3.9, 0, 66], { also: "hamburger" }),
    beef_80:        F("Ground beef, 80% lean", "meat", "lb", LB, [254, 17.2, 0, 20.0, 7.6, 0, 66], { also: "hamburger" }),
    chuck_roast:    F("Chuck roast", "meat", "lb", LB, [196, 19.2, 0, 13.3, 5.7, 0, 76], { also: "beef pot roast" }),
    pork_shoulder:  F("Pork shoulder / Boston butt", "meat", "lb", LB, [186, 17.4, 0, 12.4, 4.3, 0, 61], { also: "pulled pork" }),
    bratwurst:      F("Bratwurst, pork", "meat", "link", 82, [317, 17.1, 2.4, 25.6, 9.8, 0, 829], { also: "brats sausage" }),              // label: Johnsonville Original, 1 grilled link
    italian_sausage: F("Italian sausage, pork", "meat", "lb", LB, [290, 13.9, 3.0, 24.3, 8.6, 0, 563]),
    bacon:          F("Bacon", "meat", "slice", 8, [548, 35.7, 1.4, 43.3, 14.2, 0, 2193]),                                                  // per cooked slice
    turkey_sausage: F("Turkey breakfast sausage patties, store-bought", "meat", "each", 34, [196, 23.9, 0, 10.4, 2.3, 0, 665]),             // per cooked patty or link
    rotisserie:     F("Rotisserie chicken breast, no skin", "meat", "oz", OZ, [137, 28.0, 0, 2.8, 0.8, 0, 313]),
    ham:            F("Ham, sliced", "meat", "oz", OZ, [107, 16.9, 0.7, 4.0, 1.2, 0, 945]),

    /* ---- dairy & eggs ------------------------------------------------- */
    greek_yogurt:   F("Plain nonfat Greek yogurt", "dairy", "cup", 245, [59, 10.2, 3.6, 0.4, 0.1, 0, 36]),
    feta:           F("Feta, crumbled", "dairy", "oz", OZ, [264, 14.2, 4.1, 21.3, 14.9, 0, 917], { also: "cheese" }),
    parmesan:       F("Parmesan, grated", "dairy", "tbsp", 5, [421, 28.4, 13.9, 27.8, 15.4, 0, 1804], { also: "cheese" }),
    mozzarella:     F("Part-skim mozzarella, shredded", "dairy", "oz", OZ, [254, 24.3, 2.8, 15.9, 10.1, 0, 619], { also: "cheese" }),
    eggs:           F("Eggs, large", "dairy", "each", 50, [143, 12.6, 0.7, 9.5, 3.1, 0, 142]),
    egg_whites:     F("Liquid egg whites", "dairy", "cup", 243, [52, 10.9, 0.7, 0.2, 0, 0, 166]),
    swiss:          F("Swiss cheese", "dairy", "oz", OZ, [393, 27.0, 1.4, 31.0, 18.2, 0, 187],
                      { note: "Swiss has about 55 mg of sodium an ounce. Cheddar and mozzarella have about 180." }),
    cheddar:        F("Sharp cheddar cheese", "dairy", "oz", OZ, [403, 22.9, 3.4, 33.3, 18.9, 0, 653]),
    cheddar_light:  F("Reduced-fat cheddar cheese", "dairy", "oz", OZ, [316, 27.4, 2.7, 20.4, 12.6, 0, 628]),
    mexican_cheese: F("Mexican-blend shredded cheese", "dairy", "oz", OZ, [384, 23.5, 0.1, 32.1, 16.1, 0, 607]),
    cottage:        F("Cottage cheese, 2%", "dairy", "cup", 226, [81, 10.5, 4.8, 2.3, 1.2, 0, 308]),
    cottage_nosalt: F("Cottage cheese, 1%, no salt added", "dairy", "cup", 226, [72, 12.4, 2.7, 1.0, 0.6, 0, 13]),
    milk:           F("Milk, 1%", "dairy", "cup", 244, [42, 3.4, 5.0, 1.0, 0.6, 0, 44]),
    sour_cream:     F("Sour cream", "dairy", "tbsp", 12, [198, 2.4, 4.6, 19.4, 10.1, 0, 31]),
    cream_cheese:   F("Cream cheese", "dairy", "oz", OZ, [350, 6.2, 5.5, 34.4, 20.2, 0, 314]),
    heavy_cream:    F("Heavy cream", "dairy", "cup", 238, [340, 2.8, 2.8, 36.1, 23.0, 0, 27]),
    butter:         F("Butter, unsalted", "dairy", "tbsp", 14.2, [717, 0.9, 0.1, 81.1, 50.5, 0, 11]),

    /* ---- rice, grains & pasta ------------------------------------------ */
    brown_rice:     F("Brown rice (dry)", "grains", "cup", 185, [370, 7.9, 77.2, 2.9, 0.6, 3.5, 7]),
    rice_pouch:     F("Brown rice, 90-second pouch", "grains", "pouch", 240, [148, 3.3, 28.3, 2.1, 0.4, 1.7, 8],
                      { note: "Pick a plain one with under 20 mg sodium — the flavored ones are salted." }),
    quinoa:         F("Quinoa (dry)", "grains", "cup", 170, [368, 14.1, 64.2, 6.1, 0.7, 7.0, 5]),
    ww_spaghetti:   F("Whole-wheat spaghetti", "grains", "oz", OZ, [348, 14.6, 71.0, 2.5, 0.4, 9.0, 6]),
    lentils_red:    F("Red lentils (dry)", "grains", "cup", 192, [358, 24.0, 63.1, 2.2, 0.3, 10.8, 7]),
    oats:           F("Old-fashioned oats", "grains", "cup", 81, [379, 13.2, 67.7, 6.5, 1.1, 10.1, 6]),
    corn_tortilla:  F("Corn tortillas, 6 in", "grains", "each", 26, [218, 5.7, 44.6, 2.9, 0.4, 6.3, 45],
                      { note: "Corn tortillas run ~10 mg sodium each; flour tortillas are 300–450 mg." }),
    gnocchi:        F("Potato gnocchi, shelf-stable", "grains", "oz", OZ, [150, 3.3, 33.0, 0.2, 0, 1.5, 217],                              // label: Gia Russa
                      { note: "Compare gnocchi labels: some have about 260 mg of sodium a serving, others over 600." }),
    ww_bun:         F("Whole-wheat burger buns", "grains", "each", 50, [269, 12.4, 44.9, 4.4, 0.9, 6.1, 477], { also: "hamburger roll bread" }),
    bagel_thin:     F("Whole-wheat bagel thins", "grains", "each", 46, [239, 13.0, 52.0, 2.2, 0, 10.9, 435]),                               // label: Thomas' 100% Whole Wheat
    ww_bread:       F("Whole-wheat bread", "grains", "slice", 32, [252, 12.5, 42.7, 3.5, 0.7, 6.0, 455]),
    protein_chips:  F("Protein tortilla chips, single bag", "grains", "bag", 32, [438, 59.4, 15.6, 15.6, 3.1, 3.1, 906],                    // label: Quest Loaded Taco
                      { also: "quest doritos", note: "A single bag has about 290 mg of sodium before anything goes in it, so the filling gets no salt." }),
    white_rice:     F("White rice (dry)", "grains", "cup", 185, [365, 7.1, 80.0, 0.7, 0.2, 1.3, 5]),
    pasta:          F("Regular pasta", "grains", "oz", OZ, [371, 13.0, 74.7, 1.5, 0.3, 3.2, 6], { also: "spaghetti noodles" }),
    egg_noodles:    F("Egg noodles", "grains", "oz", OZ, [384, 14.2, 71.3, 4.4, 1.2, 3.3, 21]),
    /* usual versions */
    flour_tortilla: F("Flour tortillas, 8 in", "grains", "each", 49, [306, 8.2, 49.4, 8.0, 2.9, 3.5, 736]),
    ww_tortilla:    F("Whole-wheat tortillas, 8 in", "grains", "each", 45, [310, 9.8, 45.9, 9.8, 4.9, 9.8, 617]),
    bun:            F("White burger or hot dog buns", "grains", "each", 50, [279, 9.8, 50.1, 3.9, 0.8, 1.8, 494], { also: "hamburger roll bread" }),
    bagel:          F("Plain bagels", "grains", "each", 105, [264, 10.6, 52.4, 1.3, 0.4, 1.6, 422]),
    corn_chips:     F("Corn chips, single 1 oz bag", "grains", "bag", OZ, [539, 6.2, 57.3, 33.4, 4.3, 4.0, 514], { also: "fritos" }),
    tortilla_chips: F("Tortilla chips", "grains", "oz", OZ, [472, 7.1, 67.8, 20.7, 2.8, 5.4, 328]),

    /* ---- cans & jars -------------------------------------------------- */
    black_beans:    F("Black beans, no salt added", "canned", "can", 250, [132, 8.9, 23.7, 0.5, 0.1, 8.7, 15]),
    kidney_beans:   F("Kidney beans, no salt added", "canned", "can", 250, [127, 8.7, 22.8, 0.5, 0.1, 6.4, 15]),
    white_beans:    F("Cannellini / white beans, no salt added", "canned", "can", 250, [118, 8.3, 21.1, 0.4, 0.1, 7.0, 15]),
    chickpeas:      F("Chickpeas, no salt added", "canned", "can", 250, [139, 7.0, 22.5, 2.3, 0.2, 6.5, 15]),
    crushed_tom:    F("Crushed tomatoes, no salt added (28 oz)", "canned", "can", 794, [32, 1.6, 7.3, 0.3, 0.04, 1.9, 20]),
    diced_tom:      F("Diced tomatoes, no salt added (14.5 oz)", "canned", "can", 411, [18, 0.9, 4.0, 0.1, 0.02, 1.0, 15]),
    tomato_paste:   F("Tomato paste, no salt added", "canned", "tbsp", 16, [82, 4.3, 18.9, 0.5, 0.1, 4.1, 59]),
    stock:          F("Unsalted chicken stock", "canned", "cup", 240, [8, 1.2, 0.4, 0.1, 0, 0, 35], { also: "broth" }),
    tomato_sauce:   F("Tomato sauce, no salt added (8 oz)", "canned", "can", 227, [24, 1.2, 5.3, 0.3, 0.04, 1.5, 11]),
    pinto_beans:    F("Pinto beans, no salt added", "canned", "can", 250, [114, 7.0, 20.2, 0.9, 0.2, 5.5, 15]),
    evap_milk:      F("Fat-free evaporated milk", "canned", "cup", 256, [78, 7.6, 11.4, 0.2, 0.1, 0, 115]),
    tuna:           F("Tuna in water, no salt added", "canned", "can", 113, [116, 25.5, 0, 0.8, 0.2, 0, 50]),
    /* usual versions */
    beans_regular:  F("Canned beans, regular, rinsed", "canned", "can", 250, [121, 8.1, 20.8, 0.9, 0.3, 6.0, 208], { also: "black kidney pinto" }),
    baked_beans:    F("Baked beans, canned", "canned", "cup", 254, [94, 4.8, 21.1, 0.4, 0.1, 4.1, 343]),
    refried_beans:  F("Refried beans, fat-free", "canned", "cup", 240, [79, 5.3, 13.5, 0.5, 0.1, 4.7, 350]),
    marinara:       F("Jarred pasta sauce", "canned", "cup", 257, [50, 1.4, 7.4, 1.6, 0.2, 1.8, 437], { also: "marinara spaghetti sauce" }),
    salsa:          F("Salsa, jarred", "canned", "tbsp", 16, [29, 1.5, 6.6, 0.2, 0, 1.9, 711]),
    broth_regular:  F("Chicken broth, regular", "canned", "cup", 240, [6, 0.6, 0.4, 0.2, 0, 0, 371], { also: "stock" }),
    cream_soup:     F("Condensed cream of chicken soup", "canned", "can", 298, [90, 2.4, 7.2, 5.8, 1.7, 0, 702]),

    /* ---- sauces & sweeteners ------------------------------------------ */
    soy_sauce:      F("Low-sodium soy sauce", "sauces", "tbsp", 16, [53, 8.1, 4.9, 0.1, 0, 0.8, 3600],
                      { note: "Still ~575 mg a tablespoon. Coconut aminos is about half that." }),
    honey:          F("Honey", "sauces", "tbsp", 21, [304, 0.3, 82.4, 0, 0, 0.2, 4]),
    maple_syrup:    F("Pure maple syrup", "sauces", "tbsp", 20, [260, 0, 67, 0.1, 0, 0, 12]),
    dijon:          F("Dijon mustard", "sauces", "tbsp", 15, [66, 4.4, 5.8, 4.0, 0.2, 3.3, 2400]),
    mustard:        F("Yellow mustard", "sauces", "tsp", 5, [60, 3.7, 5.8, 3.3, 0.2, 4.0, 1104]),
    worcestershire: F("Worcestershire sauce", "sauces", "tsp", 5.7, [77, 0, 19.2, 0, 0, 0, 1300]),
    ketchup_nosalt: F("Ketchup, no salt added", "sauces", "tbsp", 17, [101, 1.0, 27.4, 0.1, 0, 0.3, 20]),
    peanut_butter:  F("Peanut butter, no salt added", "sauces", "tbsp", 16, [598, 22.2, 22.3, 51.4, 10.3, 5.0, 17]),
    /* usual versions */
    ketchup:        F("Ketchup, regular", "sauces", "tbsp", 17, [101, 1.0, 27.4, 0.1, 0, 0.3, 907]),
    bbq_sauce:      F("BBQ sauce, bottled", "sauces", "tbsp", 18, [192, 1.0, 46.1, 0.4, 0, 1.3, 765], { also: "barbecue" }),
    mayo:           F("Mayonnaise", "sauces", "tbsp", 13.8, [680, 1.0, 0.6, 74.9, 11.7, 0, 635]),
    ranch:          F("Ranch dressing", "sauces", "tbsp", 15, [430, 1.3, 5.9, 44.5, 7.0, 0, 901]),
    hot_sauce:      F("Hot sauce", "sauces", "tsp", 5, [11, 0.5, 1.8, 0.4, 0.1, 0.3, 2643]),
    cider_vinegar:  F("Apple cider vinegar", "sauces", "tbsp", 15, null, { staple: true }),
    rice_vinegar:   F("Rice vinegar, unseasoned", "sauces", "tbsp", 15, null, { staple: true }),

    /* ---- produce ------------------------------------------------------- */
    broccoli:       F("Broccoli crowns", "produce", "lb", LB, [34, 2.8, 6.6, 0.4, 0.04, 2.6, 33]),
    brussels:       F("Brussels sprouts", "produce", "lb", LB, [43, 3.4, 9.0, 0.3, 0.06, 3.8, 25]),
    green_beans:    F("Green beans", "produce", "lb", LB, [31, 1.8, 7.0, 0.2, 0.05, 2.7, 6]),
    asparagus:      F("Asparagus", "produce", "lb", LB, [20, 2.2, 3.9, 0.1, 0.04, 2.1, 2]),
    bell_pepper:    F("Bell peppers", "produce", "each", 120, [31, 1.0, 6.0, 0.3, 0.03, 2.1, 4]),
    onion:          F("Yellow onions", "produce", "each", 110, [40, 1.1, 9.3, 0.1, 0.04, 1.7, 4]),
    red_onion:      F("Red onions", "produce", "each", 110, [40, 1.1, 9.3, 0.1, 0.04, 1.7, 4]),
    garlic:         F("Garlic", "produce", "clove", 3, [149, 6.4, 33, 0.5, 0.1, 2.1, 17]),
    ginger:         F("Fresh ginger, grated", "produce", "tbsp", 6, [80, 1.8, 17.8, 0.8, 0.2, 2.0, 13]),
    spinach:        F("Baby spinach (5 oz bag)", "produce", "bag", 142, [23, 2.9, 3.6, 0.4, 0.06, 2.2, 79]),
    zucchini:       F("Zucchini", "produce", "each", 200, [17, 1.2, 3.1, 0.3, 0.08, 1.0, 8]),
    mushrooms:      F("Mushrooms (8 oz pack)", "produce", "pkg", 227, [22, 3.1, 3.3, 0.3, 0.05, 1.0, 5]),
    carrots:        F("Carrots", "produce", "each", 61, [41, 0.9, 9.6, 0.2, 0.04, 2.8, 69]),
    slaw_mix:       F("Coleslaw mix (14 oz bag)", "produce", "bag", 397, [25, 1.3, 5.8, 0.1, 0.01, 2.5, 18]),
    roma_tomato:    F("Roma tomatoes", "produce", "each", 62, [18, 0.9, 3.9, 0.2, 0.03, 1.2, 5]),
    cherry_tom:     F("Cherry tomatoes", "produce", "pint", 300, [18, 0.9, 3.9, 0.2, 0.03, 1.2, 5]),
    cucumber:       F("Cucumbers", "produce", "each", 300, [15, 0.7, 3.6, 0.1, 0.04, 0.5, 2]),
    avocado:        F("Avocados", "produce", "each", 136, [160, 2.0, 8.5, 14.7, 2.1, 6.7, 7]),
    lime:           F("Limes", "produce", "each", 44, [25, 0.4, 8.4, 0.1, 0, 0.4, 2]),
    lemon:          F("Lemons", "produce", "each", 48, [22, 0.4, 6.9, 0.2, 0, 0.3, 1]),
    jalapeno:       F("Jalapeños", "produce", "each", 14, [29, 0.9, 6.5, 0.4, 0.1, 2.8, 3]),
    green_onion:    F("Green onions", "produce", "bunch", 100, [32, 1.8, 7.3, 0.2, 0.03, 2.6, 16]),
    sweet_potato:   F("Sweet potatoes, medium", "produce", "each", 200, [86, 1.6, 20.1, 0.1, 0.02, 3.0, 55]),
    potatoes:       F("Baby / gold potatoes", "produce", "lb", LB, [77, 2.0, 17.5, 0.1, 0.03, 2.1, 6]),
    mango:          F("Mangoes", "produce", "each", 200, [60, 0.8, 15.0, 0.4, 0.1, 1.6, 1]),
    russet:         F("Russet potatoes", "produce", "lb", LB, [79, 2.1, 18.1, 0.1, 0.03, 1.3, 5]),
    cauliflower:    F("Cauliflower", "produce", "lb", LB, [25, 1.9, 5.0, 0.3, 0.1, 2.0, 30]),
    celery:         F("Celery, stalks", "produce", "each", 40, [14, 0.7, 3.0, 0.2, 0.04, 1.6, 80]),
    romaine:        F("Romaine hearts", "produce", "each", 170, [17, 1.2, 3.3, 0.3, 0.04, 2.1, 8], { also: "lettuce salad" }),
    kale:           F("Kale", "produce", "bunch", 200, [35, 2.9, 4.4, 1.5, 0.2, 4.1, 53]),
    butternut:      F("Butternut squash, cubed", "produce", "lb", LB, [45, 1.0, 11.7, 0.1, 0.02, 2.0, 4]),
    tofu:           F("Firm tofu (14 oz)", "produce", "pkg", 397, [144, 17.3, 2.8, 8.7, 1.3, 2.3, 14]),
    strawberries:   F("Strawberries", "produce", "lb", LB, [32, 0.7, 7.7, 0.3, 0.02, 2.0, 1], { also: "berries fruit" }),
    blueberries:    F("Blueberries", "produce", "pint", 290, [57, 0.7, 14.5, 0.3, 0.03, 2.4, 1], { also: "berries fruit" }),
    raspberries:    F("Raspberries (6 oz)", "produce", "pkg", 170, [52, 1.2, 11.9, 0.7, 0.02, 6.5, 1], { also: "berries fruit" }),
    apple:          F("Apples", "produce", "each", 182, [52, 0.3, 13.8, 0.2, 0.03, 2.4, 1], { also: "fruit" }),
    banana:         F("Bananas", "produce", "each", 118, [89, 1.1, 22.8, 0.3, 0.1, 2.6, 1], { also: "fruit" }),
    orange:         F("Oranges", "produce", "each", 131, [47, 0.9, 11.8, 0.1, 0.02, 2.4, 0], { also: "fruit" }),
    cilantro:       F("Cilantro", "produce", "bunch", 30, null),
    parsley:        F("Parsley", "produce", "bunch", 30, null),

    /* ---- frozen -------------------------------------------------------- */
    edamame:        F("Shelled edamame", "frozen", "cup", 155, [121, 11.9, 8.9, 5.2, 0.6, 5.2, 6]),
    frozen_corn:    F("Corn kernels", "frozen", "cup", 145, [88, 3.0, 20.7, 0.8, 0.1, 2.1, 1]),
    stirfry_veg:    F("Stir-fry vegetables, plain (16 oz bag)", "frozen", "bag", LB, [29, 1.7, 5.6, 0.2, 0.03, 2.3, 25],
                      { note: "The plain bag, not one with a sauce packet." }),
    frozen_peas:    F("Green peas", "frozen", "cup", 134, [77, 5.2, 13.6, 0.4, 0.1, 4.5, 108]),
    frozen_berries: F("Frozen berries, unsweetened", "frozen", "cup", 150, [51, 0.4, 12.2, 0.6, 0.1, 2.7, 1], { also: "fruit blueberries strawberries" }),
    riced_caul:     F("Riced cauliflower (12 oz bag)", "frozen", "bag", 340, [24, 2.0, 4.7, 0.3, 0.04, 2.3, 24]),
    fries:          F("French fries, frozen", "frozen", "oz", OZ, [147, 2.2, 24.8, 4.7, 1.0, 1.9, 332]),

    /* ---- pantry staples ------------------------------------------------ */
    olive_oil:      F("Olive oil", "pantry", "tbsp", 13.5, [884, 0, 0, 100, 13.8, 0, 2], { staple: true }),
    sesame_oil:     F("Toasted sesame oil", "pantry", "tsp", 4.5, [884, 0, 0, 100, 14.2, 0, 0], { staple: true }),
    cornstarch:     F("Cornstarch", "pantry", "tbsp", 8, [381, 0.3, 91.3, 0.1, 0, 0.9, 9], { staple: true }),
    salt:           F("Salt", "pantry", "tsp", 6, [0, 0, 0, 0, 0, 0, 38758], { staple: true, start: 0.25 }),
    salt_sub:       F("Salt substitute (NoSalt, potassium chloride)", "pantry", "tsp", 5, null, { staple: true, start: 0.25, also: "no salt",
                      note: "Salt substitute is potassium instead of sodium. Ask a doctor or pharmacist first if either of you takes blood pressure or heart medicine or has kidney trouble." }),
    taco_mix:       F("Homemade taco seasoning, salt-free", "pantry", "tbsp", 8, null, { staple: true, start: 2 }),
    chili_powder:   F("Chili powder, salt-free", "pantry", "tsp", 2.7, null, { staple: true }),
    cumin:          F("Ground cumin", "pantry", "tsp", 2, null, { staple: true }),
    smoked_paprika: F("Smoked paprika", "pantry", "tsp", 2.3, null, { staple: true }),
    garlic_powder:  F("Garlic powder", "pantry", "tsp", 3, null, { staple: true }),
    onion_powder:   F("Onion powder", "pantry", "tsp", 2.4, null, { staple: true }),
    oregano:        F("Dried oregano", "pantry", "tsp", 1, null, { staple: true }),
    italian:        F("Italian seasoning", "pantry", "tsp", 1, null, { staple: true }),
    thyme:          F("Dried thyme", "pantry", "tsp", 1, null, { staple: true }),
    dill:           F("Dried dill", "pantry", "tsp", 1, null, { staple: true }),
    garam_masala:   F("Garam masala", "pantry", "tsp", 2, null, { staple: true }),
    turmeric:       F("Ground turmeric", "pantry", "tsp", 3, null, { staple: true }),
    blackening:     F("Blackening / Cajun seasoning, salt-free", "pantry", "tsp", 2.5, null, { staple: true }),
    black_pepper:   F("Black pepper", "pantry", "tsp", 2.3, null, { staple: true }),
    pepper_flakes:  F("Red pepper flakes", "pantry", "tsp", 1, null, { staple: true }),
    sage:           F("Rubbed sage", "pantry", "tsp", 0.7, null, { staple: true }),
    nutmeg:         F("Ground nutmeg", "pantry", "tsp", 2.2, null, { staple: true }),
    caraway:        F("Caraway seed", "pantry", "tsp", 2.1, null, { staple: true }),
    fennel_seed:    F("Fennel seed", "pantry", "tsp", 2, null, { staple: true }),
    cinnamon:       F("Cinnamon", "pantry", "tsp", 2.6, null, { staple: true }),
    baking_powder:  F("Baking powder", "pantry", "tsp", 4.6, [53, 0, 27.7, 0, 0, 0.2, 10600], { staple: true }),
    brown_sugar:    F("Brown sugar", "pantry", "tbsp", 13.8, [380, 0.1, 98.1, 0, 0, 0, 28], { staple: true }),
    ww_flour:       F("Whole-wheat flour", "pantry", "cup", 120, [340, 13.2, 72.0, 2.5, 0.4, 10.7, 2], { staple: true }),
    whey:           F("Protein powder, whey, vanilla", "pantry", "scoop", 31, [352, 78.1, 6.3, 1.6, 0.8, 3.1, 156], { staple: true }),
    flaxseed:       F("Ground flaxseed", "pantry", "tbsp", 7, [534, 18.3, 28.9, 42.2, 3.7, 27.3, 30], { staple: true }),
    chia:           F("Chia seeds", "pantry", "tbsp", 12, [486, 16.5, 42.1, 30.7, 3.3, 34.4, 16], { staple: true }),
    /* usual versions */
    taco_packet:    F("Taco seasoning packet, store-bought", "pantry", "each", 28, [322, 4.5, 58.0, 0, 0, 13.3, 8040], { staple: true, start: 0.5 })   // sodium from the label: McCormick Original
  };

})(window.SL = window.SL || {});
