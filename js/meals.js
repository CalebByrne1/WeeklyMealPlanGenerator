/* ==========================================================================
   Supper Ledger — the meal library.

   Every recipe is written for ONE dinner for TWO (2 servings). A cook night
   that also covers a leftovers night is simply doubled — the app does that
   and says so.

   ing:  [ foodId, amount in that food's unit, optional prep note ]
   minutes: hands-on + cooking, start to plate.
   slow: hours in the slow cooker, if it uses one. Then minutes is only the
         hands-on part, and the app shows both.
   leftovers: false = best eaten the night it's made. The planner puts those
              on a one-night cook (Saturday by default) whenever it can.
              All the salmon is here: reheated salmon is the fishiest
              salmon there is, and that's the opposite of the goal.

   Macros are NOT typed in here — they're worked out from js/foods.js.
   Meals added in the app (Meals tab → Add a meal) are kept with your plans,
   not in this file. To add one here instead, copy a meal, give it a new id,
   and change the ingredients.
   ========================================================================== */
(function(SL){
  "use strict";

  SL.PROTEINS = [
    { id: "chicken", label: "Chicken" },
    { id: "turkey",  label: "Turkey" },
    { id: "beef",    label: "Lean beef", red: true },
    { id: "steak",   label: "Steak",     red: true },
    { id: "pork",    label: "Pork",      red: true },
    { id: "salmon",  label: "Salmon",    fish: true },
    { id: "seafood", label: "Shrimp & white fish", fish: true },
    { id: "eggs",    label: "Eggs & breakfast" }
  ];

  SL.MEALS = [

    /* ---------------------------------------------------------------- CHICKEN */
    {
      id: "chk_fajita", name: "Sheet-pan chicken fajita bowls", protein: "chicken",
      minutes: 35, leftovers: true,
      blurb: "Everything roasts on one pan while the rice cooks.",
      ing: [
        ["chicken_breast", 1, "sliced into strips"],
        ["bell_pepper", 2, "sliced"],
        ["onion", 1, "sliced"],
        ["olive_oil", 1],
        ["chili_powder", 2], ["cumin", 1], ["smoked_paprika", 1], ["garlic_powder", 1],
        ["salt", 0.25],
        ["brown_rice", 0.5],
        ["black_beans", 1, "rinsed"],
        ["lime", 1],
        ["greek_yogurt", 0.5, "in place of sour cream"],
        ["cilantro", 0.5]
      ],
      steps: [
        "Start the brown rice (about 40 min on the stove, or use the rice cooker).",
        "Heat the oven to 425°F. Toss the chicken, peppers and onion with the oil, spices and salt on a sheet pan.",
        "Roast 20–22 min, until the chicken reaches 165°F and the peppers char at the edges.",
        "Warm the beans. Build bowls: rice, beans, fajita mix, a spoon of yogurt, lime juice and cilantro."
      ]
    },
    {
      id: "chk_greek", name: "Greek chicken & quinoa bowls", protein: "chicken",
      minutes: 30, leftovers: true,
      blurb: "Lemon, garlic and a yogurt-dill sauce do the work salt usually does.",
      ing: [
        ["chicken_breast", 1],
        ["lemon", 1, "juice + zest"],
        ["garlic", 2, "minced"],
        ["olive_oil", 1],
        ["oregano", 1],
        ["salt", 0.25],
        ["quinoa", 0.5, "rinsed"],
        ["chickpeas", 1, "rinsed"],
        ["cucumber", 1, "diced"],
        ["cherry_tom", 0.5, "halved"],
        ["red_onion", 0.25, "finely diced"],
        ["feta", 1],
        ["greek_yogurt", 0.5],
        ["dill", 1]
      ],
      steps: [
        "Simmer the quinoa in 1 cup water, covered, 15 min. Rest 5 min and fluff.",
        "Toss the chicken with half the lemon juice, the zest, garlic, oil, oregano and salt. Sear or grill 5–6 min a side, to 165°F. Rest, then slice.",
        "Stir the yogurt with the dill and the rest of the lemon juice for the sauce.",
        "Bowls: quinoa, chickpeas, cucumber, tomatoes, red onion, chicken, a little feta, sauce on top."
      ]
    },
    {
      id: "chk_broccoli", name: "Chicken & broccoli stir-fry", protein: "chicken",
      minutes: 25, leftovers: true,
      blurb: "Better than takeout, at about a quarter of the sodium.",
      ing: [
        ["chicken_breast", 1, "bite-size pieces"],
        ["broccoli", 1, "florets"],
        ["bell_pepper", 1, "sliced"],
        ["garlic", 3, "minced"],
        ["ginger", 1],
        ["soy_sauce", 1],
        ["honey", 1],
        ["rice_vinegar", 1],
        ["cornstarch", 1],
        ["olive_oil", 1],
        ["sesame_oil", 1],
        ["rice_pouch", 1],
        ["edamame", 0.75]
      ],
      steps: [
        "Whisk the soy sauce, honey, vinegar, cornstarch and ¼ cup water for the sauce.",
        "Sear the chicken in the oil over high heat, 5–6 min, until cooked through. Move it to a plate.",
        "Add the broccoli, pepper and edamame with 2 tbsp water; cover and steam 3 min. Add the garlic and ginger for 30 sec.",
        "Return the chicken, pour in the sauce and toss until glossy. Finish with the sesame oil. Serve over the rice."
      ]
    },
    {
      id: "chk_thighs", name: "Lemon-garlic chicken thighs, sweet potatoes & green beans", protein: "chicken",
      minutes: 40, leftovers: true,
      blurb: "Thighs stay juicy reheated — the best leftovers in the rotation.",
      ing: [
        ["chicken_thigh", 1.25],
        ["sweet_potato", 2, "1-inch cubes"],
        ["green_beans", 1, "trimmed"],
        ["lemon", 1],
        ["garlic", 4, "minced"],
        ["olive_oil", 1],
        ["smoked_paprika", 1],
        ["thyme", 1],
        ["black_pepper", 0.5],
        ["salt", 0.125]
      ],
      steps: [
        "Heat the oven to 425°F. Toss the sweet potatoes with half the oil; roast 10 min.",
        "Rub the thighs with the garlic, lemon zest, paprika, thyme, pepper and salt.",
        "Add the thighs and the green beans (tossed in the rest of the oil) to the pan. Roast 20–22 min, until the thighs reach 175°F.",
        "Squeeze the lemon over everything before serving."
      ]
    },
    {
      id: "chk_white_chili", name: "White chicken chili", protein: "chicken",
      minutes: 40, leftovers: true,
      blurb: "The highest-fiber meal in the library, and even better the next day.",
      ing: [
        ["chicken_breast", 1],
        ["white_beans", 1.5, "rinsed"],
        ["onion", 1, "diced"],
        ["jalapeno", 1, "seeded, minced"],
        ["garlic", 3, "minced"],
        ["stock", 1.5],
        ["olive_oil", 0.5],
        ["cumin", 1.5], ["oregano", 1],
        ["salt", 0.25],
        ["lime", 1],
        ["greek_yogurt", 0.5],
        ["avocado", 0.5],
        ["cilantro", 0.5]
      ],
      steps: [
        "Soften the onion and jalapeño in the oil, 5 min. Add the garlic, cumin and oregano for 1 min.",
        "Add the stock, the whole chicken breasts and the beans. Simmer covered 18–20 min, until the chicken reaches 165°F.",
        "Shred the chicken with two forks. Mash a few beans against the pot to thicken it.",
        "Off the heat, stir in the lime juice. Top with yogurt, avocado and cilantro."
      ]
    },
    {
      id: "chk_tikka", name: "Chicken tikka with chickpeas & spinach", protein: "chicken",
      minutes: 35, leftovers: true,
      blurb: "A yogurt marinade and big spices — no cream, all the flavor.",
      ing: [
        ["chicken_breast", 1, "bite-size pieces"],
        ["greek_yogurt", 0.25, "for the marinade"],
        ["garam_masala", 2], ["cumin", 1], ["turmeric", 0.5],
        ["garlic", 3, "minced"],
        ["ginger", 1],
        ["onion", 1, "diced"],
        ["olive_oil", 1],
        ["crushed_tom", 0.5],
        ["chickpeas", 1, "rinsed"],
        ["spinach", 1],
        ["salt", 0.25],
        ["brown_rice", 0.5]
      ],
      steps: [
        "Start the brown rice. Stir the chicken with the yogurt, half the garam masala, and the turmeric; let it sit while you prep.",
        "Soften the onion in the oil, 5 min. Add the garlic, ginger, cumin and the rest of the garam masala for 1 min.",
        "Add the tomatoes, chickpeas and salt; simmer 5 min. Add the chicken and simmer 10–12 min, until cooked through.",
        "Stir in the spinach until it wilts. Serve over the rice."
      ]
    },
    {
      id: "chk_tacos", name: "Chicken street tacos with lime slaw", protein: "chicken",
      minutes: 25, leftovers: true,
      blurb: "Corn tortillas keep taco night low in sodium.",
      ing: [
        ["chicken_breast", 1],
        ["chili_powder", 2], ["cumin", 1], ["garlic_powder", 1],
        ["olive_oil", 1],
        ["salt", 0.25],
        ["corn_tortilla", 6],
        ["slaw_mix", 0.5],
        ["lime", 2],
        ["greek_yogurt", 0.33],
        ["black_beans", 1, "rinsed, warmed, on the side"],
        ["avocado", 0.5],
        ["cilantro", 0.5]
      ],
      steps: [
        "Rub the chicken with the spices and salt. Sear in the oil, 5–6 min a side, to 165°F. Rest, then chop.",
        "Toss the slaw with the juice of 1 lime and a pinch of cumin.",
        "Stir the yogurt with the rest of the lime juice for a crema.",
        "Warm the tortillas in a dry pan. Fill with chicken, slaw, avocado and crema; beans on the side."
      ],
      tip: "As leftovers, keep the chicken and slaw separate and warm fresh tortillas."
    },
    {
      id: "chk_quesadilla", name: "Chicken & black bean quesadillas", protein: "chicken",
      minutes: 25, leftovers: true,
      blurb: "Corn tortillas instead of flour, and beans mashed in so less cheese still holds it together.",
      ing: [
        ["chicken_breast", 1, "cooked and shredded"],
        ["taco_mix", 1],
        ["salt", 0.125],
        ["olive_oil", 1],
        ["corn_tortilla", 6],
        ["black_beans", 1, "rinsed, half of them mashed"],
        ["mozzarella", 1.5],
        ["bell_pepper", 1, "thinly sliced"],
        ["onion", 0.5, "thinly sliced"],
        ["roma_tomato", 2, "diced"],
        ["lime", 1],
        ["greek_yogurt", 0.33, "in place of sour cream"],
        ["cilantro", 0.25]
      ],
      steps: [
        "Rub the chicken with the taco seasoning and salt. Sear in half the oil, 5–6 min a side, to 165°F. Shred it.",
        "Soften the pepper and onion in the same pan, 4 min.",
        "Spread the mashed beans on half of each tortilla. Add the chicken, peppers and cheese, and fold.",
        "Crisp in the rest of the oil, 2 min a side.",
        "Mix the tomato, cilantro and lime for a quick salsa. Serve with the yogurt and the rest of the beans."
      ],
      tip: "Reheat in a dry skillet or the air fryer so they go crisp again."
    },
    {
      id: "chk_gnocchi", name: "Creamy chicken gnocchi soup", protein: "chicken",
      minutes: 40, leftovers: true,
      blurb: "Blended white beans and evaporated milk make it creamy without the heavy cream.",
      ing: [
        ["chicken_breast", 1],
        ["gnocchi", 5],
        ["white_beans", 1, "rinsed, half of them blended smooth"],
        ["onion", 1, "diced"],
        ["carrots", 2, "diced"],
        ["celery", 1, "diced"],
        ["garlic", 3, "minced"],
        ["olive_oil", 0.5],
        ["stock", 2.5],
        ["evap_milk", 0.5],
        ["cornstarch", 1],
        ["thyme", 1],
        ["black_pepper", 0.5],
        ["spinach", 0.5],
        ["parmesan", 1]
      ],
      steps: [
        "Soften the onion, carrots and celery in the oil, 6 min. Add the garlic and thyme for 1 min.",
        "Add the stock and the whole chicken breasts. Simmer covered 15–18 min, to 165°F. Take the chicken out and shred it.",
        "Blend half the beans with a ladle of the broth and stir them in with the whole beans.",
        "Whisk the cornstarch into the evaporated milk and stir it in. Add the gnocchi and simmer 3 min, until they float.",
        "Return the chicken. Stir in the spinach, pepper and parmesan. The gnocchi and parmesan bring enough salt."
      ],
      tip: "Gnocchi soak up broth overnight. Cook the leftovers night's gnocchi fresh, or add a splash of stock."
    },
    {
      id: "chk_crispy", name: "Crispy oven chicken & sweet potato fries", protein: "chicken",
      minutes: 40, leftovers: true,
      blurb: "Chicken strips and fries from the oven or air fryer, with honey mustard for dipping.",
      ing: [
        ["chicken_breast", 1, "cut into strips"],
        ["oats", 0.5, "blitzed to crumbs"],
        ["parmesan", 1.5],
        ["smoked_paprika", 1], ["garlic_powder", 1],
        ["salt", 0.125],
        ["eggs", 1, "beaten"],
        ["olive_oil", 1],
        ["sweet_potato", 1.5, "cut into fries"],
        ["broccoli", 1, "florets"],
        ["greek_yogurt", 0.25],
        ["mustard", 1],
        ["honey", 0.5]
      ],
      steps: [
        "Heat the oven to 425°F (air fryer: 400°F). Toss the sweet potato fries with half the oil and start them roasting.",
        "Mix the oat crumbs, parmesan, paprika, garlic powder and salt. Dip the chicken in the egg, then press it into the crumbs.",
        "Drizzle the chicken with the rest of the oil. Roast 16–18 min (air fryer: 10–12), turning once, to 165°F.",
        "Roast the broccoli on the same pan for the last 12 min.",
        "Stir the yogurt, mustard and honey together for the dip."
      ],
      tip: "Reheat in the oven or air fryer. The microwave makes the crumb soft."
    },
    {
      id: "chk_parm", name: "Lighter chicken parmesan & spaghetti", protein: "chicken",
      minutes: 40, leftovers: true,
      blurb: "Baked, not fried, with a no-salt-added sauce that takes ten minutes.",
      ing: [
        ["chicken_breast", 1, "pounded thin"],
        ["oats", 0.25, "blitzed to crumbs"],
        ["parmesan", 1.5],
        ["italian", 2],
        ["eggs", 1, "beaten"],
        ["olive_oil", 1],
        ["garlic", 3, "minced"],
        ["crushed_tom", 0.5],
        ["salt", 0.125],
        ["mozzarella", 1],
        ["ww_spaghetti", 4],
        ["spinach", 1]
      ],
      steps: [
        "Heat the oven to 425°F. Mix the oat crumbs, parmesan and half the Italian seasoning. Dip the chicken in the egg, then the crumbs.",
        "Drizzle with half the oil and bake 15 min, until golden.",
        "Meanwhile cook the garlic in the rest of the oil, 1 min. Add the tomatoes, salt and the rest of the seasoning; simmer 10 min. Wilt in the spinach.",
        "Spoon some sauce on the chicken, add the mozzarella and bake 5 min more, to 165°F.",
        "Boil the spaghetti (no salt in the water) and toss it with the rest of the sauce."
      ]
    },
    {
      id: "chk_bbq_potato", name: "BBQ chicken stuffed sweet potatoes", protein: "chicken",
      minutes: 25, leftovers: true,
      blurb: "The BBQ sauce is homemade in five minutes and has almost no sodium of its own.",
      ing: [
        ["chicken_breast", 1],
        ["sweet_potato", 2, "whole, pricked"],
        ["tomato_sauce", 1],
        ["tomato_paste", 1],
        ["maple_syrup", 1],
        ["cider_vinegar", 1],
        ["smoked_paprika", 1], ["garlic_powder", 1], ["onion_powder", 0.5],
        ["salt", 0.25],
        ["olive_oil", 0.5],
        ["black_beans", 0.5, "rinsed"],
        ["slaw_mix", 0.5],
        ["lime", 1],
        ["greek_yogurt", 0.33],
        ["green_onion", 0.25]
      ],
      steps: [
        "Microwave the sweet potatoes 8–10 min, turning once, until soft.",
        "Sear the chicken in the oil 2 min a side. Add the tomato sauce, paste, maple, vinegar, spices and salt. Cover and simmer 12 min, to 165°F.",
        "Shred the chicken into the sauce and stir in the beans.",
        "Toss the slaw with the lime juice and half the yogurt.",
        "Split the potatoes and fill with the chicken. Top with slaw, yogurt and green onion."
      ]
    },
    {
      id: "chk_tortilla_soup", name: "Chicken tortilla soup", protein: "chicken",
      minutes: 35, leftovers: true,
      blurb: "One pot, with your own taco seasoning as the base and crisp baked tortilla strips on top.",
      ing: [
        ["chicken_breast", 1],
        ["onion", 1, "diced"],
        ["jalapeno", 1, "seeded, minced"],
        ["garlic", 3, "minced"],
        ["olive_oil", 0.5],
        ["taco_mix", 1.5],
        ["stock", 2.5],
        ["diced_tom", 1],
        ["black_beans", 1, "rinsed"],
        ["frozen_corn", 0.5],
        ["salt", 0.25],
        ["corn_tortilla", 3, "cut into strips"],
        ["lime", 1],
        ["avocado", 0.5],
        ["greek_yogurt", 0.25],
        ["cilantro", 0.5]
      ],
      steps: [
        "Soften the onion and jalapeño in the oil, 5 min. Add the garlic and taco seasoning for 1 min.",
        "Add the stock, tomatoes, salt and whole chicken breasts. Simmer covered 18 min, to 165°F, then shred the chicken.",
        "Bake the tortilla strips at 400°F for 8 min, until crisp.",
        "Return the chicken with the beans and corn; simmer 5 min. Stir in the lime juice.",
        "Top with the strips, avocado, yogurt and cilantro."
      ],
      tip: "Keep the tortilla strips separate until you eat."
    },

    /* ----------------------------------------------------------------- TURKEY */
    {
      id: "tky_taco_bowl", name: "Turkey taco bowls", protein: "turkey",
      minutes: 20, leftovers: true,
      blurb: "The fastest meal in the library: one skillet, rice from a pouch.",
      ing: [
        ["turkey_99", 1],
        ["onion", 0.5, "diced"],
        ["olive_oil", 1],
        ["chili_powder", 2], ["cumin", 1], ["garlic_powder", 1], ["onion_powder", 0.5], ["oregano", 0.5], ["smoked_paprika", 0.5],
        ["salt", 0.25],
        ["black_beans", 1, "rinsed"],
        ["frozen_corn", 0.5],
        ["rice_pouch", 1],
        ["roma_tomato", 2, "diced"],
        ["lime", 1],
        ["avocado", 0.5],
        ["greek_yogurt", 0.33]
      ],
      steps: [
        "Brown the turkey and onion in the oil, 6–7 min, breaking it up.",
        "Add the spices, salt and ¼ cup water; simmer 2 min.",
        "Stir in the beans and corn until hot. Microwave the rice.",
        "Bowls: rice, turkey mix, tomatoes, avocado, yogurt and lime."
      ]
    },
    {
      id: "tky_chili", name: "Turkey & two-bean chili", protein: "turkey",
      minutes: 45, leftovers: true,
      blurb: "Make it Sunday; it's better Tuesday.",
      ing: [
        ["turkey_93", 1],
        ["onion", 1, "diced"],
        ["bell_pepper", 1, "diced"],
        ["garlic", 3, "minced"],
        ["olive_oil", 0.5],
        ["chili_powder", 3], ["cumin", 2], ["smoked_paprika", 1], ["oregano", 1],
        ["tomato_paste", 1],
        ["crushed_tom", 0.5],
        ["kidney_beans", 0.5, "rinsed"],
        ["black_beans", 0.5, "rinsed"],
        ["stock", 0.5],
        ["salt", 0.25],
        ["greek_yogurt", 0.25],
        ["green_onion", 0.25]
      ],
      steps: [
        "Brown the turkey in the oil, 6 min. Add the onion and pepper; cook 5 min.",
        "Add the garlic, spices and tomato paste; stir 1 min.",
        "Add the tomatoes, beans, stock and salt. Simmer uncovered 25–30 min, stirring now and then.",
        "Top with yogurt and green onion."
      ]
    },
    {
      id: "tky_meatballs", name: "Turkey meatballs & whole-wheat spaghetti", protein: "turkey",
      minutes: 40, leftovers: true,
      blurb: "Oats instead of breadcrumbs: same tender meatball, no added salt, more fiber.",
      ing: [
        ["turkey_93", 1],
        ["eggs", 1],
        ["oats", 0.33],
        ["parmesan", 2],
        ["garlic", 3, "minced"],
        ["onion", 0.5, "grated"],
        ["italian", 2],
        ["olive_oil", 1],
        ["crushed_tom", 0.5],
        ["pepper_flakes", 0.25],
        ["spinach", 1],
        ["ww_spaghetti", 4],
        ["salt", 0.125]
      ],
      steps: [
        "Mix the turkey, egg, oats, parmesan, half the garlic, the onion and 1 tsp Italian seasoning. Roll into 12 meatballs.",
        "Brown the meatballs in the oil, 5 min, turning.",
        "Add the tomatoes, the rest of the garlic and seasoning, pepper flakes and salt. Cover and simmer 15 min, until the meatballs reach 165°F.",
        "Boil the spaghetti meanwhile (no salt in the water). Stir the spinach into the sauce to wilt. Serve."
      ]
    },
    {
      id: "tky_walking", name: "Walking tacos with protein chips", protein: "turkey",
      minutes: 20, leftovers: true,
      blurb: "One single-serve bag each. The chips bring the salt, so the filling doesn't need any.",
      ing: [
        ["turkey_99", 0.75],
        ["onion", 0.5, "diced"],
        ["olive_oil", 0.5],
        ["taco_mix", 1.5],
        ["tomato_paste", 1],
        ["black_beans", 1, "rinsed"],
        ["protein_chips", 2],
        ["romaine", 0.5, "shredded"],
        ["roma_tomato", 2, "diced"],
        ["avocado", 0.5],
        ["greek_yogurt", 0.33, "in place of sour cream"],
        ["lime", 1]
      ],
      steps: [
        "Brown the turkey and onion in the oil, 6–7 min, breaking it up.",
        "Add the taco seasoning, tomato paste and ⅓ cup water; simmer 2 min. Stir in the beans until hot.",
        "Crush the chips in their bags and cut the bags open along the side.",
        "Spoon in the turkey. Top with lettuce, tomato, avocado, yogurt and lime."
      ],
      tip: "As leftovers, keep just the turkey and beans. Open new bags and cut the toppings fresh."
    },
    {
      id: "tky_chili_fries", name: "Air-fryer chili cheese fries", protein: "turkey",
      minutes: 40, leftovers: true,
      blurb: "Your air-fried potatoes under a thick turkey and bean chili. Sharp cheddar, so a little is enough.",
      ing: [
        ["russet", 1, "cut into fries"],
        ["olive_oil", 1],
        ["smoked_paprika", 1],
        ["turkey_99", 1],
        ["onion", 0.5, "diced"],
        ["garlic", 2, "minced"],
        ["chili_powder", 2], ["cumin", 1],
        ["tomato_sauce", 1],
        ["tomato_paste", 1],
        ["kidney_beans", 1, "rinsed"],
        ["salt", 0.25],
        ["cheddar", 1],
        ["greek_yogurt", 0.25],
        ["green_onion", 0.25]
      ],
      steps: [
        "Soak the cut fries in cold water while you start the chili, then dry them well. Toss with half the oil and the paprika.",
        "Air-fry at 390°F for 18–20 min, shaking twice, until crisp.",
        "Brown the turkey and onion in the rest of the oil, 6 min. Add the garlic, chili powder and cumin for 1 min.",
        "Add the tomato sauce, paste, beans and salt. Simmer 12 min, until thick.",
        "Pile the chili on the fries. Cheese first, then yogurt and green onion."
      ],
      tip: "The chili keeps, the fries don't. Cut and air-fry new potatoes for the leftovers night."
    },
    {
      id: "tky_brats", name: "Turkey brat patties, maple baked beans & green beans", protein: "turkey",
      minutes: 35, leftovers: true,
      blurb: "Brat night with the brat spices in lean turkey, and baked beans without the canned-sauce salt.",
      ing: [
        ["turkey_93", 1.25],
        ["nutmeg", 0.25], ["caraway", 0.5, "crushed"], ["sage", 0.5], ["black_pepper", 0.5], ["onion_powder", 1],
        ["salt", 0.25],
        ["olive_oil", 0.5],
        ["onion", 0.5, "diced"],
        ["white_beans", 1, "rinsed"],
        ["tomato_paste", 1.5],
        ["maple_syrup", 1.5],
        ["cider_vinegar", 1],
        ["mustard", 2, "1 tsp for the beans, the rest to serve"],
        ["smoked_paprika", 0.5],
        ["green_beans", 0.75, "trimmed"]
      ],
      steps: [
        "Mix the turkey with the nutmeg, caraway, sage, pepper, onion powder and salt. Shape into 4 flat patties.",
        "Soften the onion in half the oil, 5 min. Add the beans, tomato paste, maple, vinegar, 1 tsp mustard, paprika and ½ cup water. Simmer 12–15 min, until thick.",
        "Sear the patties in the rest of the oil, 4–5 min a side, to 165°F.",
        "Steam the green beans 4–5 min. Serve with the rest of the mustard."
      ],
      tip: "Mashed potatoes instead: mash 1 lb gold potatoes with ⅓ cup Greek yogurt and black pepper, no butter or salt needed."
    },
    {
      id: "tky_sloppy", name: "Sloppy joes with homemade sauce & slaw", protein: "turkey",
      minutes: 30, leftovers: true,
      blurb: "Homemade sauce instead of the can. A few red lentils melt in and nobody can tell.",
      ing: [
        ["turkey_99", 1],
        ["olive_oil", 1],
        ["onion", 0.5, "finely diced"],
        ["bell_pepper", 1, "finely diced"],
        ["garlic", 2, "minced"],
        ["lentils_red", 0.25],
        ["tomato_sauce", 1],
        ["tomato_paste", 1],
        ["brown_sugar", 0.5],
        ["cider_vinegar", 1],
        ["mustard", 1],
        ["worcestershire", 2],
        ["chili_powder", 1],
        ["ww_bun", 2],
        ["slaw_mix", 0.5],
        ["greek_yogurt", 0.25]
      ],
      steps: [
        "Brown the turkey with the onion and pepper in the oil, 7 min. Add the garlic for 30 sec.",
        "Add the lentils, tomato sauce, paste, sugar, half the vinegar, the mustard, Worcestershire, chili powder and 1 cup water. The bun brings enough salt.",
        "Simmer 18–20 min, stirring, until thick and the lentils are soft.",
        "Toss the slaw with the yogurt and the rest of the vinegar. Toast the buns and pile it on."
      ],
      tip: "Lean beef works too. Make your own version of this meal and set the main protein to beef, so it counts toward your red-meat limit."
    },
    {
      id: "tky_eggroll", name: "Egg roll in a bowl", protein: "turkey",
      minutes: 20, leftovers: true,
      blurb: "Everything in an egg roll except the wrapper and the fryer. One pan, 20 minutes.",
      ing: [
        ["turkey_99", 1],
        ["sesame_oil", 3],
        ["garlic", 3, "minced"],
        ["ginger", 1],
        ["slaw_mix", 1],
        ["carrots", 1, "shredded"],
        ["edamame", 0.75],
        ["soy_sauce", 1],
        ["rice_vinegar", 1],
        ["pepper_flakes", 0.25],
        ["rice_pouch", 0.75],
        ["green_onion", 0.5]
      ],
      steps: [
        "Brown the turkey in half the sesame oil over high heat, 6 min.",
        "Add the garlic and ginger for 30 sec, then the slaw mix, carrot and edamame. Stir-fry 4–5 min, until the cabbage wilts.",
        "Add the soy sauce, vinegar and pepper flakes; toss 1 min.",
        "Serve over the rice with the rest of the sesame oil and the green onion."
      ]
    },
    {
      id: "tky_shepherd", name: "Turkey shepherd's pie", protein: "turkey",
      minutes: 50, leftovers: true,
      blurb: "Half the mash is cauliflower. It reheats better than almost anything here.",
      ing: [
        ["turkey_99", 1.1],
        ["olive_oil", 1],
        ["onion", 1, "diced"],
        ["carrots", 2, "diced"],
        ["garlic", 2, "minced"],
        ["tomato_paste", 2],
        ["worcestershire", 2],
        ["thyme", 1],
        ["stock", 0.75],
        ["cornstarch", 1],
        ["frozen_peas", 1],
        ["potatoes", 0.75, "cubed"],
        ["cauliflower", 0.5, "florets"],
        ["greek_yogurt", 0.25],
        ["salt", 0.125],
        ["black_pepper", 0.5]
      ],
      steps: [
        "Heat the oven to 400°F. Boil the potatoes and cauliflower together 12–14 min, until soft (no salt in the water).",
        "Brown the turkey in the oil, 6 min. Add the onion and carrots; cook 6 min. Add the garlic, tomato paste and thyme for 1 min.",
        "Whisk the cornstarch into the stock and stir it in with the Worcestershire. Simmer until thick, then add the peas.",
        "Drain and mash the potatoes and cauliflower with the yogurt, salt and pepper.",
        "Spread the mash over the turkey and bake 15–20 min, until the edges bubble."
      ]
    },

    /* ------------------------------------------------------------- LEAN BEEF */
    {
      id: "beef_bolognese", name: "Lean beef & lentil spaghetti bolognese", protein: "beef",
      minutes: 40, leftovers: true,
      blurb: "Half the beef is swapped for red lentils — you won't spot them, your fiber will.",
      ing: [
        ["beef_95", 0.75],
        ["lentils_red", 0.33, "rinsed"],
        ["onion", 1, "finely diced"],
        ["carrots", 1, "finely diced"],
        ["mushrooms", 0.5, "finely chopped"],
        ["garlic", 3, "minced"],
        ["olive_oil", 0.5],
        ["tomato_paste", 1],
        ["crushed_tom", 0.5],
        ["italian", 2],
        ["salt", 0.25],
        ["ww_spaghetti", 4],
        ["parmesan", 2]
      ],
      steps: [
        "Brown the beef in the oil, 5 min. Add the onion, carrot and mushrooms; cook 6–7 min until soft.",
        "Add the garlic, Italian seasoning and tomato paste; stir 1 min.",
        "Add the tomatoes, lentils, salt and 1 cup water. Simmer partly covered 20 min, until the lentils melt into the sauce.",
        "Boil the spaghetti meanwhile (no salt in the water). Toss with the sauce; a tablespoon of parmesan each."
      ]
    },
    {
      id: "beef_broccoli", name: "Sirloin beef & broccoli", protein: "beef",
      minutes: 25, leftovers: true,
      blurb: "Takeout's most-ordered dish, made with a lean cut and a light sauce.",
      ing: [
        ["sirloin", 1, "sliced thin against the grain"],
        ["broccoli", 1, "florets"],
        ["garlic", 3, "minced"],
        ["ginger", 1],
        ["soy_sauce", 1],
        ["honey", 1],
        ["rice_vinegar", 1],
        ["cornstarch", 1],
        ["olive_oil", 1],
        ["sesame_oil", 1],
        ["rice_pouch", 1],
        ["edamame", 1]
      ],
      steps: [
        "Whisk the soy sauce, honey, vinegar, cornstarch and ⅓ cup water.",
        "Sear the beef in batches in very hot oil, 1–2 min a side. Set aside.",
        "Steam the broccoli and edamame in the pan with 3 tbsp water, covered, 3 min. Add the garlic and ginger for 30 sec.",
        "Return the beef, add the sauce and toss until glossy. Sesame oil to finish; serve over the rice."
      ]
    },
    {
      id: "beef_peppers", name: "Stuffed peppers with lean beef & black beans", protein: "beef",
      minutes: 50, leftovers: true,
      blurb: "Built to reheat — the pepper keeps the filling moist.",
      ing: [
        ["bell_pepper", 4, "tops off, seeded"],
        ["beef_95", 0.75],
        ["onion", 0.5, "diced"],
        ["garlic", 2, "minced"],
        ["olive_oil", 0.5],
        ["cumin", 1], ["chili_powder", 1], ["oregano", 0.5],
        ["black_beans", 1, "rinsed"],
        ["rice_pouch", 0.5],
        ["diced_tom", 1],
        ["mozzarella", 1],
        ["salt", 0.25],
        ["greek_yogurt", 0.33, "to top"]
      ],
      steps: [
        "Heat the oven to 400°F. Stand the peppers in a baking dish and bake empty 10 min while you make the filling.",
        "Brown the beef and onion in the oil, 6 min. Add the garlic and spices for 1 min.",
        "Stir in the beans, rice, tomatoes and salt; simmer 3 min.",
        "Fill the peppers, cover with foil and bake 20 min. Uncover, add the cheese, bake 5 min more. A spoon of yogurt on each."
      ]
    },
    {
      id: "beef_tacos", name: "Lean beef tacos with homemade seasoning", protein: "beef",
      minutes: 20, leftovers: true,
      blurb: "Taco night with your own seasoning. The store packet alone is about 1,100 mg of sodium a plate.",
      ing: [
        ["beef_95", 1],
        ["taco_mix", 2],
        ["salt", 0.25],
        ["tomato_paste", 1],
        ["corn_tortilla", 6],
        ["black_beans", 1, "rinsed, warmed, on the side"],
        ["romaine", 0.5, "shredded"],
        ["roma_tomato", 2, "diced"],
        ["cheddar", 0.5],
        ["greek_yogurt", 0.33, "in place of sour cream"],
        ["lime", 1]
      ],
      steps: [
        "Brown the beef, 6 min, breaking it up.",
        "Add the taco seasoning, salt, tomato paste and ½ cup water. Simmer 4–5 min, until saucy.",
        "Warm the tortillas in a dry pan.",
        "Fill with beef, lettuce, tomato, cheese, yogurt and lime. Beans on the side."
      ],
      tip: "A jar of seasoning: 4 tbsp salt-free chili powder, 2 tbsp cumin, 1 tbsp smoked paprika, 1 tbsp garlic powder, 2 tsp onion powder, 2 tsp oregano. Use 2 tbsp per pound of meat. Check the chili powder label, because many have salt in them."
    },
    {
      id: "beef_pot_roast", name: "Slow-cooker pot roast with root vegetables", protein: "beef",
      minutes: 20, slow: 8, leftovers: true,
      blurb: "A lean roast instead of chuck, cooked low all day until it gives in.",
      ing: [
        ["bottom_round", 1.25],
        ["black_pepper", 1],
        ["olive_oil", 0.5],
        ["potatoes", 0.75, "halved"],
        ["carrots", 3, "in chunks"],
        ["celery", 2, "in chunks"],
        ["onion", 1, "in wedges"],
        ["mushrooms", 1],
        ["garlic", 4, "smashed"],
        ["stock", 1.5],
        ["tomato_paste", 2],
        ["worcestershire", 2],
        ["thyme", 1.5],
        ["salt", 0.125],
        ["cornstarch", 1.5],
        ["green_beans", 0.5, "steamed, on the side"]
      ],
      steps: [
        "Rub the roast with the pepper and salt. Brown it in the oil, 3 min a side.",
        "Put the vegetables in the slow cooker with the roast on top. Whisk the stock, tomato paste, Worcestershire, garlic and thyme and pour it over.",
        "Cook on low 8 hours, until it pulls apart.",
        "Whisk the cornstarch with a little cold water, stir it into the juices and cook on high 10 min for gravy.",
        "Slice across the grain. Steam the green beans to go with it."
      ],
      tip: "Lean roasts dry out in the open air. Store the leftovers in the gravy."
    },

    /* ------------------------------------------------------------------ STEAK */
    {
      id: "steak_potatoes", name: "Sirloin, crispy potatoes & asparagus", protein: "steak",
      minutes: 35, leftovers: true,
      blurb: "Steak night, with a garlic-dill yogurt sauce instead of butter.",
      ing: [
        ["sirloin", 1],
        ["potatoes", 1, "halved"],
        ["asparagus", 1.25, "trimmed"],
        ["olive_oil", 1],
        ["garlic", 3, "minced"],
        ["black_pepper", 1],
        ["thyme", 0.5],
        ["salt", 0.25],
        ["greek_yogurt", 0.5],
        ["lemon", 0.5],
        ["dill", 1]
      ],
      steps: [
        "Heat the oven to 425°F. Toss the potatoes with half the oil and roast 25 min, adding the asparagus for the last 10.",
        "Season the steak with pepper, thyme, half the garlic and the salt. Sear in a hot pan with the rest of the oil, 4–5 min a side, to 130–135°F for medium-rare. Rest 5 min.",
        "Stir the yogurt with the lemon juice, dill and the rest of the garlic.",
        "Slice the steak against the grain and serve with the vegetables and sauce."
      ],
      tip: "Leftover steak: slice it cold over greens, or warm it gently in a covered pan so it stays pink."
    },
    {
      id: "steak_bowl", name: "Steak burrito bowls", protein: "steak",
      minutes: 30, leftovers: true,
      blurb: "Three-quarters of a pound of steak goes further with beans doing half the lifting.",
      ing: [
        ["sirloin", 0.75],
        ["chili_powder", 2], ["cumin", 1], ["garlic_powder", 1],
        ["olive_oil", 1],
        ["salt", 0.25],
        ["black_beans", 1, "rinsed"],
        ["rice_pouch", 1],
        ["frozen_corn", 0.5],
        ["roma_tomato", 2, "diced"],
        ["red_onion", 0.25, "diced"],
        ["lime", 1],
        ["avocado", 0.5],
        ["greek_yogurt", 0.33],
        ["cilantro", 0.5]
      ],
      steps: [
        "Rub the steak with the spices and salt. Sear in the oil 4–5 min a side, to 135°F. Rest, then slice thin.",
        "Char the corn in the same pan, 3 min. Warm the beans and rice.",
        "Toss the tomato, red onion, cilantro and half the lime for a quick pico.",
        "Bowls: rice, beans, corn, steak, pico, avocado, yogurt, more lime."
      ]
    },

    /* ------------------------------------------------------------------- PORK */
    {
      id: "pork_pulled", name: "Pulled pork sandwiches with homemade BBQ sauce", protein: "pork",
      minutes: 20, slow: 5, leftovers: true,
      blurb: "Tenderloin instead of shoulder: the same sandwich with a fraction of the saturated fat.",
      ing: [
        ["pork_tenderloin", 1.25],
        ["tomato_sauce", 1],
        ["tomato_paste", 2],
        ["maple_syrup", 1.5],
        ["cider_vinegar", 3],
        ["mustard", 1],
        ["smoked_paprika", 2], ["garlic_powder", 1], ["onion_powder", 1], ["black_pepper", 0.5],
        ["pinto_beans", 0.75, "rinsed"],
        ["ww_bun", 2],
        ["slaw_mix", 0.5],
        ["greek_yogurt", 0.25]
      ],
      steps: [
        "Whisk the tomato sauce, paste, maple, 2 tbsp of the vinegar, the mustard and spices in the slow cooker. The buns bring enough salt.",
        "Add the pork and turn it to coat. Cook on low 4–5 hours, until it pulls apart.",
        "Shred the pork into the sauce. Warm the beans with a spoonful of it.",
        "Toss the slaw with the yogurt and the rest of the vinegar.",
        "Toast the buns and pile on the pork and slaw. Beans on the side."
      ],
      tip: "Pork counts as red meat, so the planner includes this in your weekly limit. Chicken breast works the same way if you've used it up."
    },

    /* ----------------------------------------------------------------- SALMON */
    {
      id: "sal_honey", name: "Honey-garlic glazed salmon, rice & broccoli", protein: "salmon",
      minutes: 20, leftovers: false,
      blurb: "The gateway salmon: sweet, sticky and garlicky.",
      ing: [
        ["salmon", 1],
        ["honey", 1.5],
        ["soy_sauce", 1],
        ["garlic", 3, "minced"],
        ["lime", 0.5],
        ["rice_pouch", 1],
        ["broccoli", 1, "florets"],
        ["olive_oil", 0.5],
        ["edamame", 1],
        ["green_onion", 0.25]
      ],
      steps: [
        "Heat the oven to 400°F (or air fryer to 390°F). Whisk the honey, soy sauce, garlic and lime juice.",
        "Toss the broccoli with the oil and roast 8 min. Microwave the edamame.",
        "Add the salmon, brush with half the glaze and cook 10–12 min (air fryer: 7–9), until it flakes.",
        "Brush on the rest of the glaze. Serve with the rice and edamame; scatter the green onion."
      ],
      tip: "Not a salmon fan yet? Buy skinless center-cut fillets and stop at the first flake — overcooked salmon is where the strong taste comes from."
    },
    {
      id: "sal_tacos", name: "Blackened salmon tacos with mango slaw", protein: "salmon",
      minutes: 25, leftovers: false,
      blurb: "Bold spice crust plus sweet mango — salmon for people who aren't sure about salmon.",
      ing: [
        ["salmon", 1, "skinless, in 4 pieces"],
        ["blackening", 4],
        ["olive_oil", 0.5],
        ["salt", 0.25],
        ["corn_tortilla", 6],
        ["slaw_mix", 0.5],
        ["mango", 1, "diced"],
        ["red_onion", 0.25, "finely diced"],
        ["jalapeno", 0.5, "minced"],
        ["lime", 2],
        ["greek_yogurt", 0.33],
        ["black_beans", 0.5, "rinsed, warmed, on the side"],
        ["cilantro", 0.5]
      ],
      steps: [
        "Toss the slaw with the mango, red onion, jalapeño, cilantro and the juice of 1 lime.",
        "Coat the salmon in the blackening seasoning and salt. Sear in a hot oiled pan, 3 min a side, until just flaking.",
        "Stir the yogurt with the rest of the lime juice.",
        "Flake the salmon into warm tortillas; top with slaw and crema. Beans on the side."
      ],
      tip: "This is the salmon to try first if you're not sure about it: the crust and the mango carry it."
    },
    {
      id: "sal_bites", name: "Teriyaki salmon bites rice bowls", protein: "salmon",
      minutes: 20, leftovers: false,
      blurb: "Cubed and crisped in the air fryer: more crust, less \"fillet\".",
      ing: [
        ["salmon", 1, "skinless, 1-inch cubes"],
        ["soy_sauce", 1],
        ["honey", 1],
        ["ginger", 1],
        ["garlic", 2, "minced"],
        ["rice_vinegar", 1],
        ["cornstarch", 0.33],
        ["rice_pouch", 1],
        ["edamame", 1.5],
        ["cucumber", 1, "sliced"],
        ["carrots", 1, "shredded"],
        ["sesame_oil", 1],
        ["green_onion", 0.25]
      ],
      steps: [
        "Simmer the soy sauce, honey, ginger, garlic, vinegar, cornstarch and 3 tbsp water until thick, 2 min.",
        "Air-fry the salmon cubes at 400°F for 6–8 min (or sear them in a hot pan), until crisp-edged.",
        "Toss the salmon in half the sauce. Warm the rice and edamame.",
        "Bowls: rice, edamame, cucumber, carrot, salmon; drizzle with the rest of the sauce and the sesame oil."
      ]
    },
    {
      id: "sal_maple", name: "Maple-dijon salmon, sweet potatoes & Brussels sprouts", protein: "salmon",
      minutes: 30, leftovers: false,
      blurb: "Maple and mustard mellow salmon down more than anything else.",
      ing: [
        ["salmon", 1],
        ["maple_syrup", 1],
        ["dijon", 1],
        ["garlic", 2, "minced"],
        ["lemon", 0.5],
        ["sweet_potato", 1.5, "1-inch cubes"],
        ["brussels", 1, "halved"],
        ["olive_oil", 1],
        ["black_pepper", 0.5]
      ],
      steps: [
        "Heat the oven to 425°F. Roast the sweet potatoes in half the oil for 15 min.",
        "Whisk the maple syrup, dijon, garlic and lemon juice.",
        "Add the Brussels sprouts (in the rest of the oil) and the salmon to the pan; spoon the glaze over the salmon.",
        "Roast 10–12 min more, until the salmon just flakes."
      ]
    },

    /* --------------------------------------------------- SHRIMP & WHITE FISH */
    {
      id: "shr_stirfry", name: "Garlic shrimp & veggie stir-fry", protein: "seafood",
      minutes: 20, leftovers: true,
      blurb: "Shrimp cooks in 3 minutes — this is the 20-minute night.",
      ing: [
        ["shrimp", 1.25],
        ["stirfry_veg", 1],
        ["garlic", 4, "minced"],
        ["ginger", 1],
        ["soy_sauce", 0.5],
        ["honey", 0.67],
        ["rice_vinegar", 1],
        ["cornstarch", 0.5],
        ["olive_oil", 1],
        ["sesame_oil", 1],
        ["pepper_flakes", 0.25],
        ["rice_pouch", 1],
        ["edamame", 1]
      ],
      steps: [
        "Whisk the soy sauce, honey, vinegar, cornstarch and ¼ cup water.",
        "Sear the shrimp in half the oil over high heat, 1–2 min a side, until pink. Set aside.",
        "Stir-fry the vegetables and edamame in the rest of the oil, 4–5 min. Add the garlic, ginger and pepper flakes for 30 sec.",
        "Return the shrimp, add the sauce, toss until glossy. Sesame oil, then serve over the rice."
      ],
      tip: "For the leftovers night, reheat covered at half power so the shrimp stays tender."
    },
    {
      id: "shr_pasta", name: "Lemon shrimp pasta with white beans & spinach", protein: "seafood",
      minutes: 20, leftovers: true,
      blurb: "Scampi flavors, but the beans and whole-wheat pasta bring 15 g of fiber.",
      ing: [
        ["shrimp", 1],
        ["ww_spaghetti", 4],
        ["white_beans", 1, "rinsed"],
        ["spinach", 1],
        ["garlic", 4, "sliced"],
        ["olive_oil", 1],
        ["lemon", 1, "juice + zest"],
        ["pepper_flakes", 0.25],
        ["parmesan", 2],
        ["parsley", 0.5]
      ],
      steps: [
        "Boil the spaghetti (no salt in the water). Save ½ cup of the pasta water.",
        "Cook the garlic and pepper flakes gently in the oil, 1 min. Add the shrimp; 1–2 min a side until pink.",
        "Add the beans, spinach, lemon zest and juice, and a splash of the pasta water; toss until the spinach wilts.",
        "Toss in the spaghetti, more pasta water if dry, the parmesan and parsley."
      ],
      tip: "Leftovers: add a splash of water and reheat covered at half power so the shrimp stays tender."
    },
    {
      id: "cod_lemon", name: "Lemon-herb cod, quinoa & roasted broccoli", protein: "seafood",
      minutes: 25, leftovers: false,
      blurb: "Cod is the mildest fish there is. Best fresh, so it comes up in weeks with a spare one-night cook.",
      ing: [
        ["cod", 1.25],
        ["lemon", 1],
        ["garlic", 3, "minced"],
        ["olive_oil", 1.5],
        ["dill", 1],
        ["smoked_paprika", 0.5],
        ["salt", 0.25],
        ["quinoa", 0.5, "rinsed"],
        ["broccoli", 1, "florets"],
        ["chickpeas", 0.5, "rinsed"],
        ["parsley", 0.5]
      ],
      steps: [
        "Simmer the quinoa in 1 cup water, covered, 15 min.",
        "Heat the oven to 425°F. Roast the broccoli and chickpeas in 1 tbsp of the oil for 10 min.",
        "Add the cod to the pan; top with the garlic, dill, paprika, salt, lemon zest and the rest of the oil. Roast 10–12 min, until it flakes.",
        "Squeeze the lemon over everything; parsley on top."
      ]
    },

    /* ------------------------------------------------------- EGGS & BREAKFAST */
    {
      id: "egg_pancakes", name: "Breakfast for supper: protein pancakes, eggs & sausage", protein: "eggs",
      minutes: 30, leftovers: true,
      blurb: "Blender pancakes, and sausage patties you season yourself. That's where most of the salt was.",
      ing: [
        ["turkey_99", 0.5],
        ["sage", 1], ["fennel_seed", 0.5, "crushed"], ["black_pepper", 0.5],
        ["oats", 1],
        ["whey", 1],
        ["greek_yogurt", 0.5],
        ["egg_whites", 0.5, "for the batter"],
        ["banana", 1],
        ["baking_powder", 0.75],
        ["cinnamon", 1],
        ["eggs", 2],
        ["olive_oil", 1],
        ["strawberries", 1, "sliced"],
        ["flaxseed", 1],
        ["maple_syrup", 1]
      ],
      steps: [
        "Mix the turkey with the sage, fennel and pepper. Shape into 4 thin patties.",
        "Blend the oats, protein powder, yogurt, egg whites, banana, flaxseed, baking powder and cinnamon. Rest 5 min.",
        "Cook the patties in a third of the oil, 3–4 min a side, to 165°F.",
        "Cook the pancakes over medium-low heat, 2–3 min a side.",
        "Fry or scramble the eggs. Serve with the strawberries and maple syrup."
      ],
      tip: "Pancakes and patties reheat well. Cook the eggs fresh on the leftovers night."
    },
    {
      id: "egg_bagels", name: "Breakfast bagels with homemade turkey sausage", protein: "eggs",
      minutes: 20, leftovers: true,
      blurb: "The bagels you already make, on a whole-wheat thin with a patty you season yourself.",
      ing: [
        ["turkey_99", 0.75],
        ["sage", 1], ["fennel_seed", 0.5, "crushed"], ["smoked_paprika", 0.5], ["black_pepper", 0.5],
        ["olive_oil", 1],
        ["eggs", 2],
        ["egg_whites", 0.5],
        ["spinach", 0.5],
        ["swiss", 1],
        ["bagel_thin", 2],
        ["strawberries", 1],
        ["raspberries", 0.5]
      ],
      steps: [
        "Mix the turkey with the sage, fennel, paprika and pepper. Shape into 2 wide patties.",
        "Cook in half the oil, 4 min a side, to 165°F.",
        "Beat the eggs with the whites. Scramble softly in the rest of the oil with the spinach.",
        "Toast the bagel thins. Stack the patty, cheese and eggs. Berries on the side."
      ],
      tip: "Swiss has about a third of the sodium of mozzarella or cheddar."
    }
  ];

})(window.SL = window.SL || {});
