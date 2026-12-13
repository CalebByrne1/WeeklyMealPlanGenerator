/* ==========================================================================
   Supper Ledger — the rules. No DOM in here, so test/logic.mjs can run all of
   it in Node.

   - nutrition(meal)   per-serving macros from the ingredient table
   - link(days)        which cook night each leftovers night eats from
   - generate(...)     fills the week's cook nights
   - grocery(...)      the week's shopping, summed and grouped by aisle
   - setMine(...)      adds the meals and ingredients made in the app
   ========================================================================== */
(function(SL){
  "use strict";

  var BASE = 2;            // every recipe is written for one dinner for two
  SL.BASE_SERVINGS = BASE;

  SL.DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  SL.DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  /* Default settings. Supper goals are per serving (one person, one plate). */
  SL.DEFAULTS = {
    // Sunday → Saturday. Sun and Mon cooks cover Tue and Wed (gym nights);
    // Thu covers Fri; Saturday is a one-night cook — the salmon night.
    template: ["cook", "cook", "left", "left", "cook", "left", "cook"],
    gym: [2, 3],              // Tuesday, Wednesday
    quickMax: 25,             // minutes, for any cook night that's a gym night
    redMax: 2,                // red-meat dinners a week (beef, steak, pork)
    salmonMin: 1,             // salmon cook nights a week
    proteinGoal: 60,          // g per supper
    fiberGoal: 12,            // g per supper
    sodiumMax: 600,           // mg per supper
    saltSub: false,           // cook with a salt substitute in place of salt
    theme: "auto"
  };

  /* ---------------------------------------------------------------- lookup */
  var byId = null;
  SL.meal = function(id){
    if(!byId){ byId = {}; SL.MEALS.forEach(function(m){ byId[m.id] = m; }); }
    return byId[id] || null;
  };
  SL.protein = function(id){
    for(var i = 0; i < SL.PROTEINS.length; i++) if(SL.PROTEINS[i].id === id) return SL.PROTEINS[i];
    return { id: id, label: id };
  };
  SL.isRed  = function(m){ return !!SL.protein(m.protein).red; };
  SL.isFish = function(m){ return !!SL.protein(m.protein).fish; };

  /* ------------------------------------------------------------- nutrition */
  var KEYS = ["kcal", "p", "c", "f", "sf", "fib", "na"];
  SL.NUTRIENT_KEYS = KEYS;

  /* Per serving, for a list of ingredients. Ones with no nutrition (spices,
     herbs) add nothing. Not cached, so the meal editor can use it live. */
  SL.sumIng = function(ing){
    var t = { kcal: 0, p: 0, c: 0, f: 0, sf: 0, fib: 0, na: 0 };
    ing.forEach(function(row){
      var food = SL.FOODS[row[0]];
      if(!food) throw new Error("Unknown food '" + row[0] + "'");
      if(!food.n) return;
      var grams = row[1] * food.g;
      for(var k = 0; k < KEYS.length; k++) t[KEYS[k]] += food.n[k] * grams / 100;
    });
    KEYS.forEach(function(k){ t[k] /= BASE; });
    return t;
  };

  var cache = {};
  SL.nutrition = function(meal){
    return cache[meal.id] || (cache[meal.id] = SL.sumIng(meal.ing));
  };

  /* "35 min", or "20 min + 8 h slow cooker". */
  SL.timeText = function(m){
    return m.minutes + " min" + (m.slow ? " + " + m.slow + " h slow cooker" : "");
  };

  /* ------------------------------------------- meals and foods of your own */
  /* Made in the app and kept with the plans, as plain records:
       foods  { id: { name, section, unit, per, vals } }
              vals = what the label says (in NUTRIENT_KEYS order) for `per`
              units: a label that reads "4 oz" is per 4, unit "oz".
       meals  [ { id, name, protein, minutes, slow, leftovers, ing, steps, tip } ]
     `gone: true` = deleted. It's hidden everywhere you'd pick it, but weeks
     already planned can still show it. */
  var STOCK = { foods: SL.FOODS, meals: SL.MEALS };
  var MINE = /^my_[a-z0-9]+$/;

  SL.UNITS = ["each", "serving", "oz", "lb", "cup", "tbsp", "tsp", "slice", "link", "scoop", "can", "bag", "pkg"];
  SL.unitLabel = function(u){ return u === "pkg" ? "pack" : u; };

  SL.foodFromLabel = function(r){
    // One unit is treated as 100 "grams", so the per-100 g table maths works.
    return {
      name: r.name, section: r.section, unit: r.unit, g: 100, mine: true, gone: !!r.gone,
      staple: r.section === "pantry",
      n: r.vals.map(function(v){ return v / r.per; })
    };
  };

  function num(x, min, max, dflt){ x = +x; return isFinite(x) ? Math.max(min, Math.min(max, x)) : dflt; }
  function text(x, max){ return String(x == null ? "" : x).trim().slice(0, max); }

  /* Storage and backup files can hold anything. Keep what makes sense. */
  SL.cleanMine = function(foods, meals){
    var out = { foods: {}, meals: [] }, seen = {};
    Object.keys(foods || {}).forEach(function(id){
      var r = foods[id];
      if(!MINE.test(id) || !r || !text(r.name, 80) || !Array.isArray(r.vals) || r.vals.length !== KEYS.length) return;
      if(!(+r.per > 0) || SL.UNITS.indexOf(r.unit) < 0) return;
      if(!r.vals.every(function(v){ return typeof v === "number" && isFinite(v) && v >= 0; })) return;
      var known = SL.SECTIONS.some(function(s){ return s[0] === r.section; });
      out.foods[id] = { name: text(r.name, 80), section: known ? r.section : "pantry", unit: r.unit, per: +r.per, vals: r.vals.slice() };
      if(r.gone) out.foods[id].gone = true;
    });
    (Array.isArray(meals) ? meals : []).forEach(function(m){
      if(!m || !MINE.test(m.id) || seen[m.id] || !text(m.name, 80) || !Array.isArray(m.ing)) return;
      var ing = m.ing.filter(function(r){
        return Array.isArray(r) && (own(STOCK.foods, r[0]) || own(out.foods, r[0])) && +r[1] > 0 && isFinite(r[1]);
      }).map(function(r){ return r[2] ? [r[0], +r[1], text(r[2], 120)] : [r[0], +r[1]]; });
      if(!ing.length) return;
      seen[m.id] = 1;
      var c = {
        id: m.id, name: text(m.name, 80),
        protein: SL.PROTEINS.some(function(p){ return p.id === m.protein; }) ? m.protein : "chicken",
        minutes: Math.round(num(m.minutes, 1, 600, 30)), leftovers: m.leftovers !== false, mine: true, ing: ing,
        steps: (Array.isArray(m.steps) ? m.steps : []).map(function(t){ return text(t, 600); }).filter(Boolean)
      };
      var slow = num(m.slow, 0, 24, 0);
      if(slow) c.slow = slow;
      if(text(m.tip, 600)) c.tip = text(m.tip, 600);
      if(m.gone) c.gone = true;
      out.meals.push(c);
    });
    return out;
  };
  function own(o, k){ return Object.prototype.hasOwnProperty.call(o, k); }

  /* Put your meals and foods alongside the built-in ones. Call it again after
     any change: it also clears the worked-out nutrition.
     saltSub: the food "salt" becomes the salt substitute, so every recipe,
     number and grocery list follows without the meals changing. */
  SL.setMine = function(foods, meals, saltSub){
    var f = {}, id;
    for(id in STOCK.foods) f[id] = STOCK.foods[id];
    for(id in foods) f[id] = SL.foodFromLabel(foods[id]);
    if(saltSub){
      var sub = STOCK.foods.salt_sub;
      // No note here: Settings carries the warning, and it would repeat on every recipe.
      f.salt = { name: "Salt substitute (NoSalt)", section: sub.section, unit: sub.unit, g: sub.g, n: sub.n, staple: true, start: sub.start, also: sub.also };
      f.salt_sub = Object.assign({}, sub, { gone: true });   // one entry in the ingredient search, not two
    }
    SL.FOODS = f;
    SL.MEALS = STOCK.meals.concat(meals);
    byId = null; cache = {};
  };

  /* Amounts as people type them: "1.5", "1 1/2", "1½", "½", ",5".
     Returns null for anything that isn't an amount above zero. */
  var GLYPH = { "⅛": 1 / 8, "¼": 1 / 4, "⅓": 1 / 3, "⅜": 3 / 8, "½": 1 / 2, "⅝": 5 / 8, "⅔": 2 / 3, "¾": 3 / 4, "⅞": 7 / 8 };
  SL.parseAmount = function(str){
    var t = String(str).trim().replace(",", "."), x = null, m;
    if((m = t.match(/^(\d*)\s*([⅛¼⅓⅜½⅝⅔¾⅞])$/))) x = +(m[1] || 0) + GLYPH[m[2]];
    else if((m = t.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/))) x = +(m[1] || 0) + m[2] / m[3];
    else if(/^(\d+\.?\d*|\.\d+)$/.test(t)) x = +t;
    return x !== null && isFinite(x) && x > 0 ? x : null;
  };

  /* ---------------------------------------------------------- the schedule */
  /* days: [{ type: 'cook'|'left'|'out', meal, locked }] × 7, Sunday first.
     Each cook night can feed ONE later leftovers night. Leftovers eat the
     OLDEST unclaimed cook first, so nothing sits in the fridge longest.
     Returns per day:
       cook → { kind, nights: 1|2, leftDay: index|null }
       left → { kind, from: index|null }      (null = nothing to eat from)
       out  → { kind } */
  SL.link = function(days){
    var out = days.map(function(d){ return { kind: d.type }; });
    var open = [];
    days.forEach(function(d, i){
      if(d.type === "cook"){ out[i].nights = 1; out[i].leftDay = null; open.push(i); }
      else if(d.type === "left"){
        var src = open.length ? open.shift() : null;
        out[i].from = src;
        if(src !== null){ out[src].nights = 2; out[src].leftDay = i; }
      }
    });
    return out;
  };

  /* What each night of the week actually eats. */
  SL.nights = function(days){
    var L = SL.link(days);
    return days.map(function(d, i){
      var l = L[i];
      if(l.kind === "cook") return { kind: "cook", meal: d.meal ? SL.meal(d.meal) : null, nights: l.nights, leftDay: l.leftDay };
      if(l.kind === "left") return { kind: "left", from: l.from, meal: (l.from !== null && days[l.from].meal) ? SL.meal(days[l.from].meal) : null };
      return { kind: "out", meal: null };
    });
  };

  /* Supper averages across the nights that have a meal. */
  SL.summary = function(days, settings){
    var N = SL.nights(days);
    var n = 0, sum = { kcal: 0, p: 0, c: 0, f: 0, sf: 0, fib: 0, na: 0 }, red = 0, salmon = 0, fish = 0;
    N.forEach(function(x){
      if(!x.meal) return;
      var v = SL.nutrition(x.meal);
      KEYS.forEach(function(k){ sum[k] += v[k]; });
      n++;
      if(SL.isRed(x.meal)) red++;
      if(SL.isFish(x.meal)) fish++;
      if(x.meal.protein === "salmon") salmon++;
    });
    var avg = {};
    KEYS.forEach(function(k){ avg[k] = n ? sum[k] / n : 0; });
    return { nights: n, avg: avg, red: red, salmon: salmon, fish: fish, redMax: settings.redMax };
  };

  /* ---------------------------------------------------------- the generator */
  function shuffle(a, rng){
    for(var i = a.length - 1; i > 0; i--){
      var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* A seeded RNG, so tests (and "the same week again") are repeatable. */
  SL.rng = function(seed){
    var s = (seed >>> 0) || 1;
    return function(){
      s |= 0; s = s + 0x6D2B79F5 | 0;
      var t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };

  /* How bad a whole week's choice is. Lower is better.
     The hard rules (red-meat cap, quick meals on gym nights) are enforced
     while picking; this ranks the plans that already pass them. */
  function score(pick, slots, s, recent){
    var pts = 0, salmon = 0, count = {};
    var order = slots.map(function(sl){ return sl.i; });
    var prevProtein = null;
    order.forEach(function(i){
      var m = pick[i]; if(!m) return;
      var sl = slotOf(slots, i), v = SL.nutrition(m);
      if(m.protein === "salmon") salmon++;
      count[m.protein] = (count[m.protein] || 0) + 1;
      if(!m.leftovers && sl.nights === 2) pts += 30;           // best fresh, but would be reheated
      if(recent[m.id] === 1) pts += 25;                          // had it last week
      else if(recent[m.id] === 2) pts += 10;                     // two weeks ago
      if(prevProtein === m.protein) pts += 6;                    // same protein, next cook night
      prevProtein = m.protein;
      // nutrition, weighted by how many nights it feeds
      var w = sl.nights;
      if(v.p < s.proteinGoal) pts += (s.proteinGoal - v.p) * 0.8 * w;
      if(v.fib < s.fiberGoal) pts += (s.fiberGoal - v.fib) * 0.8 * w;
      if(v.na > s.sodiumMax) pts += (v.na - s.sodiumMax) * 0.05 * w;
    });
    for(var p in count) if(count[p] > 1) pts += (count[p] - 1) * 12; // variety
    if(salmon < s.salmonMin) pts += (s.salmonMin - salmon) * 60;
    return pts;
  }
  function slotOf(slots, i){ for(var k = 0; k < slots.length; k++) if(slots[k].i === i) return slots[k]; return null; }

  /* Fill the week's cook nights.
       days      this week's days (types + any locked meals)
       o.meals   meals in rotation
       o.settings
       o.recent  { mealId: weeksAgo } from the last two weeks
       o.rng     random source
       o.only    if set, re-pick just this day; everything else stays
       o.exclude meal ids not to pick (Swap excludes the current one)
     Returns a new days array. */
  SL.generate = function(days, o){
    var s = o.settings, rng = o.rng || Math.random, recent = o.recent || {};
    var L = SL.link(days);
    var slots = [];
    days.forEach(function(d, i){
      if(L[i].kind === "cook") slots.push({ i: i, nights: L[i].nights, gym: s.gym.indexOf(i) >= 0 });
    });

    var fixed = {};
    slots.forEach(function(sl){
      var d = days[sl.i];
      var keep = o.only != null ? sl.i !== o.only : d.locked;
      if(keep && d.meal && SL.meal(d.meal)) fixed[sl.i] = SL.meal(d.meal);
    });
    var free = slots.filter(function(sl){ return !(sl.i in fixed); });
    var exclude = o.exclude || [];
    var pool = o.meals.filter(function(m){ return exclude.indexOf(m.id) < 0; });

    var best = null, bestScore = Infinity, tries = free.length ? 500 : 1;
    for(var t = 0; t < tries; t++){
      var pick = {}, used = {}, red = 0, broke = 0;
      for(var k in fixed){
        pick[k] = fixed[k]; used[fixed[k].id] = 1;
        if(SL.isRed(fixed[k])) red += slotOf(slots, +k).nights;
      }
      var order = shuffle(free.slice(), rng);
      for(var j = 0; j < order.length; j++){
        var sl = order[j];
        var avail = pool.filter(function(m){ return !used[m.id]; });
        var ok = avail.filter(function(m){
          if(sl.gym && m.minutes > s.quickMax) return false;
          if(SL.isRed(m) && red + sl.nights > s.redMax) return false;
          return true;
        });
        // If the rules can't be met (too few meals in rotation), break one
        // rather than leave a night empty — and score it as very bad.
        var from = ok.length ? ok : avail;
        if(!from.length) continue;
        if(!ok.length) broke++;
        var m = from[Math.floor(rng() * from.length)];
        pick[sl.i] = m; used[m.id] = 1;
        if(SL.isRed(m)) red += sl.nights;
      }
      var sc = score(pick, slots, s, recent) + broke * 1000 + rng() * 15;
      if(sc < bestScore){ bestScore = sc; best = pick; }
    }

    return days.map(function(d, i){
      var n = { type: d.type, meal: d.meal, locked: !!d.locked };
      if(L[i].kind !== "cook"){ n.meal = null; n.locked = false; }
      else if(best && best[i]) n.meal = best[i].id;
      else if(!(i in fixed)) n.meal = null;
      return n;
    });
  };

  /* ---------------------------------------------------------- the groceries */
  /* Sum every ingredient over the week's cook nights (doubled for the ones
     that cover a leftovers night). Returns
       { sections: [{ key, label, items: [{ id, food, amount }] }], staples: [...] } */
  SL.grocery = function(days){
    var N = SL.nights(days), tot = {}, uses = {};
    N.forEach(function(x){
      if(x.kind !== "cook" || !x.meal) return;
      x.meal.ing.forEach(function(r){
        tot[r[0]] = (tot[r[0]] || 0) + r[1] * x.nights;
        (uses[r[0]] = uses[r[0]] || []).indexOf(x.meal.name) < 0 && uses[r[0]].push(x.meal.name);
      });
    });
    var sections = SL.SECTIONS.map(function(s){ return { key: s[0], label: s[1], items: [] }; });
    var staples = [];
    Object.keys(tot).forEach(function(id){
      var food = SL.FOODS[id], item = { id: id, food: food, amount: tot[id], uses: uses[id] };
      if(food.staple){ staples.push(item); return; }
      for(var i = 0; i < sections.length; i++) if(sections[i].key === food.section){ sections[i].items.push(item); break; }
    });
    sections.forEach(function(s){ s.items.sort(function(a, b){ return a.food.name.localeCompare(b.food.name); }); });
    staples.sort(function(a, b){ return a.food.name.localeCompare(b.food.name); });
    return { sections: sections.filter(function(s){ return s.items.length; }), staples: staples };
  };

  /* ------------------------------------------------------- amounts in words */
  var FR = [[0, ""], [0.125, "⅛"], [0.25, "¼"], [0.333, "⅓"], [0.5, "½"], [0.667, "⅔"], [0.75, "¾"], [1, ""]];
  SL.frac = function(x){
    var whole = Math.floor(x + 1e-6), rem = x - whole, best = FR[0], d = 9;
    FR.forEach(function(f){ var e = Math.abs(rem - f[0]); if(e < d){ d = e; best = f; } });
    if(best[0] === 1){ whole++; best = FR[0]; }
    if(!whole && !best[1]) return "0";
    return (whole ? String(whole) : "") + best[1];
  };

  var PLURAL = { can: "cans", clove: "cloves", cup: "cups", bag: "bags", pint: "pints", pkg: "packs", bunch: "bunches", pouch: "pouches",
                 serving: "servings", slice: "slices", link: "links", scoop: "scoops" };
  var COUNTED = { each: 1, can: 1, bag: 1, pkg: 1, pint: 1, bunch: 1, pouch: 1, link: 1, slice: 1 };

  /* As a recipe says it: "1½ lb", "3 cloves", "½ can", "2". */
  SL.amount = function(food, x){
    var u = food.unit, n = SL.frac(x);
    if(u === "each") return n;
    var many = x > 1.0001 ? (PLURAL[u] || u) : SL.unitLabel(u);
    return n + " " + many;
  };

  /* As a shopping list wants it: whole cans and bunches, meat to the ¼ lb. */
  SL.buyAmount = function(food, x){
    var u = food.unit;
    if(COUNTED[u]){
      var whole = Math.ceil(x - 1e-6);
      var base = u === "each" ? String(whole) : whole + " " + (whole > 1 ? (PLURAL[u] || u) : SL.unitLabel(u));
      return { text: base, uses: Math.abs(whole - x) > 0.01 ? SL.frac(x) : null };
    }
    if(u === "lb") return { text: SL.frac(Math.ceil(x * 4 - 1e-6) / 4) + " lb", uses: null };
    if(u === "oz") return { text: Math.ceil(x - 1e-6) + " oz", uses: null };
    if(u === "clove"){
      var heads = Math.max(1, Math.ceil(x / 10 - 1e-6));   // ~10 cloves to a head
      return { text: heads + (heads > 1 ? " heads" : " head"), uses: SL.amount(food, x) };
    }
    return { text: SL.amount(food, x), uses: null };
  };

  /* ---------------------------------------------------------------- dates */
  function pad(n){ return (n < 10 ? "0" : "") + n; }
  SL.iso = function(d){ return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  SL.parseIso = function(s){ var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  /* The Sunday that starts the week containing d. */
  SL.weekOf = function(d){ var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return SL.iso(x); };
  SL.addDays = function(iso, n){ var d = SL.parseIso(iso); d.setDate(d.getDate() + n); return SL.iso(d); };

})(window.SL = window.SL || {});
