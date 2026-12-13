/* ==========================================================================
   Supper Ledger — state, screens and taps.
   Everything is kept in this browser's localStorage under one key.
   ========================================================================== */
(function(SL){
  "use strict";

  var KEY = "supperLedger.v1";
  var DRAFT_KEY = "supperLedger.draft";   // a half-written meal, so a phone that closes the app doesn't lose it
  var $ = function(id){ return document.getElementById(id); };
  function clone(x){ return JSON.parse(JSON.stringify(x)); }
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function r0(x){ return Math.round(x); }

  /* ================================================================ state */
  function fresh(){ return { v: 1, settings: clone(SL.DEFAULTS), weeks: {}, off: {}, foods: {}, meals: [] }; }
  function normalise(s){
    if(!s || s.v !== 1) return null;
    s.settings = Object.assign(clone(SL.DEFAULTS), s.settings || {});
    s.weeks = s.weeks || {};
    s.off = s.off || {};
    var mine = SL.cleanMine(s.foods, s.meals);
    s.foods = mine.foods; s.meals = mine.meals;
    return s;
  }
  function load(){
    try{ var s = normalise(JSON.parse(localStorage.getItem(KEY))); if(s) return s; }catch(e){}
    return fresh();
  }
  var state = load();
  function applyMine(){ SL.setMine(state.foods, state.meals, S().saltSub); }
  applyMine();
  function save(){
    try{ localStorage.setItem(KEY, JSON.stringify(state)); }
    catch(e){ toast("Couldn't save — this browser's storage is full or blocked."); }
  }

  var thisWeek = SL.weekOf(new Date());
  var ui = { tab: "week", week: thisWeek, sheet: null };

  function S(){ return state.settings; }
  function library(){ return SL.MEALS.filter(function(m){ return !m.gone; }); }
  function rotation(){ return library().filter(function(m){ return !state.off[m.id]; }); }
  function newWeek(){
    return {
      days: S().template.map(function(t){ return { type: t, meal: null, locked: false }; }),
      checked: {}
    };
  }
  function recentFor(key){
    var r = {};
    [[SL.addDays(key, -14), 2], [SL.addDays(key, -7), 1]].forEach(function(p){
      var w = state.weeks[p[0]];
      if(w) w.days.forEach(function(d){ if(d.type === "cook" && d.meal) r[d.meal] = p[1]; });
    });
    return r;
  }
  function gen(w, key, extra){
    var o = { meals: rotation(), settings: S(), recent: recentFor(key), rng: Math.random };
    if(extra) for(var k in extra) o[k] = extra[k];
    w.days = SL.generate(w.days, o);
  }

  /* ============================================================ helpers */
  function dateOf(key, i){ return SL.parseIso(SL.addDays(key, i)); }
  function fmtShort(d){ return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); }
  function weekTitle(key){
    var a = dateOf(key, 0), b = dateOf(key, 6);
    return fmtShort(a) + " – " + (a.getMonth() === b.getMonth() ? b.getDate() : fmtShort(b));
  }
  function weekRel(key){
    var diff = Math.round((SL.parseIso(key) - SL.parseIso(thisWeek)) / 864e5 / 7);
    return diff === 0 ? "This week" : diff === 1 ? "Next week" : diff === -1 ? "Last week" : "";
  }
  function pClass(m){ return !m ? "" : SL.isRed(m) ? "red" : SL.isFish(m) ? "fish" : "other"; }

  function macChips(m, opts){ return chips(SL.nutrition(m), opts && opts.time ? SL.timeText(m) : ""); }
  function chips(v, time){
    var s = S();
    var h = '<span class="chip ' + (v.p >= s.proteinGoal - 0.5 ? "p" : "off") + '">' + r0(v.p) + " g protein</span>" +
      '<span class="chip">' + r0(v.kcal) + " cal</span>" +
      '<span class="chip">C ' + r0(v.c) + "</span>" +
      '<span class="chip">F ' + r0(v.f) + "</span>" +
      '<span class="chip' + (v.fib < s.fiberGoal - 0.5 ? " off" : "") + '">' + r0(v.fib) + " g fiber</span>" +
      '<span class="chip' + (v.na > s.sodiumMax + 0.5 ? " off" : "") + '">' + r0(v.na) + " mg Na</span>";
    if(time) h += '<span class="chip time">' + esc(time) + "</span>";
    return '<div class="mac">' + h + "</div>";
  }

  /* ============================================================= render */
  function render(){
    ["week", "shop", "meals"].forEach(function(t){
      document.querySelector('[data-tab="' + t + '"]').setAttribute("aria-pressed", String(ui.tab === t));
    });
    var v = $("view");
    v.innerHTML = ui.tab === "week" ? viewWeek() : ui.tab === "shop" ? viewShop() : viewMeals();
  }

  /* ---------------------------------------------------------------- week */
  function viewWeek(){
    var key = ui.week, w = state.weeks[key], s = S();
    var rel = weekRel(key);
    var h = '<div class="weekhead">' +
      '<button class="nav" data-act="wk" data-d="-7" aria-label="Previous week">‹</button>' +
      '<div class="mid"><h2>' + esc(weekTitle(key)) + "</h2>" +
      '<div class="sub">' + (rel ? "<b>" + rel + "</b> · " : "") + "Sunday to Saturday</div></div>" +
      '<button class="nav" data-act="wk" data-d="7" aria-label="Next week">›</button></div>';

    if(!w){
      return h + '<div class="empty"><h3>Nothing planned yet</h3>' +
        "<p>Seven suppers for two, cooked " + s.template.filter(function(t){ return t === "cook"; }).length +
        " times, leftovers on your gym nights, red meat capped at " + s.redMax + " and salmon at least " +
        s.salmonMin + "× a week.</p>" +
        '<button class="btn primary" data-act="plan">Plan ' + (rel ? rel.toLowerCase() : "this week") + "</button></div>";
    }

    var sum = SL.summary(w.days, s), a = sum.avg;
    var tile = function(v, unit, k, state){
      return '<div class="tile"' + (state === 1 ? ' data-ok="1"' : state === -1 ? ' data-off="1"' : "") + '>' +
        '<div class="v">' + v + (unit ? "<small> " + unit + "</small>" : "") + '</div><div class="k">' + k + "</div></div>";
    };
    h += '<div class="tiles">' +
      tile(r0(a.p), "g", "protein<br>per supper", a.p >= s.proteinGoal - 0.5 ? 1 : -1) +
      tile(r0(a.fib), "g", "fiber<br>per supper", a.fib >= s.fiberGoal - 0.5 ? 1 : -1) +
      tile(r0(a.na), "mg", "sodium<br>per supper", a.na <= s.sodiumMax + 0.5 ? 1 : -1) +
      tile(sum.red + "<small>/" + s.redMax + "</small>", "", "red-meat<br>dinners", sum.red <= s.redMax ? 1 : -1) +
      "</div>";
    h += '<p class="tiles-note">Salmon ×' + sum.salmon + " · fish " + sum.fish + " night" + (sum.fish === 1 ? "" : "s") +
      " · sat fat " + r0(a.sf) + " g · " + r0(a.kcal) + " cal avg · " + sum.nights + " of 7 nights planned</p>";

    h += '<div class="bar"><button class="btn primary" data-act="shuffle">Shuffle week</button>' +
      '<button class="btn" data-act="tab" data-tab="shop">Groceries</button></div>';

    var N = SL.nights(w.days);
    var todayIdx = key === thisWeek ? new Date().getDay() : -1;
    h += '<ol class="days">';
    N.forEach(function(x, i){
      var d = w.days[i], date = dateOf(key, i), gym = s.gym.indexOf(i) >= 0;
      h += '<li class="day" data-kind="' + x.kind + '" data-p="' + pClass(x.meal) + '"' + (i === todayIdx ? ' data-today="1"' : "") + ">" +
        '<div class="stripe"></div>' +
        '<button class="dlab" data-act="day" data-i="' + i + '" aria-label="Change ' + SL.DAY_NAMES[i] + '"><b>' + SL.DAY_SHORT[i] + "</b><span>" + date.getDate() + "</span>" +
        (gym ? "<i>Gym</i>" : "") + "</button>" +
        '<div class="dbody">';
      if(x.kind === "cook"){
        h += '<div class="dtag"><b>Cook</b> · ' + (x.nights === 2 ? "makes 2 nights → " + SL.DAY_SHORT[x.leftDay] : "tonight only") + "</div>";
        if(x.meal){
          h += '<button class="mealname" data-act="recipe" data-i="' + i + '">' + esc(x.meal.name) + "</button>" +
            macChips(x.meal, { time: true }) +
            '<div class="dbtns"><button class="edit" data-act="swap" data-i="' + i + '">Swap</button>' +
            '<button class="edit" data-act="lock" data-i="' + i + '" aria-pressed="' + !!d.locked + '">' + (d.locked ? "Locked" : "Lock") + "</button></div>";
        } else {
          h += '<p class="empty-night">No meal fits this night. Turn more meals on in the Meals tab, or tap the day to pick one.</p>';
        }
      } else if(x.kind === "left"){
        h += '<div class="dtag"><b>Leftovers</b>' + (x.from !== null ? " · from " + SL.DAY_NAMES[x.from] : "") + "</div>";
        if(x.meal){
          h += '<button class="mealname" data-act="recipe" data-i="' + x.from + '"><span class="arrow">↺</span> ' + esc(x.meal.name) + "</button>" + macChips(x.meal);
        } else {
          h += '<p class="empty-night">' + (x.from === null ? "Nothing's been cooked earlier this week to eat from. Tap the day to make it a cook night." : "Its cook night has no meal yet.") + "</p>";
        }
      } else {
        h += '<div class="dtag"><b>Out</b> · no cooking</div><p class="empty-night">Eating out, or a night off.</p>';
      }
      h += "</div></li>";
    });
    h += "</ol>";
    return h;
  }

  /* ----------------------------------------------------------- groceries */
  function viewShop(){
    var key = ui.week, w = state.weeks[key];
    var h = '<div class="ghead"><div><h2>Groceries</h2><div class="sub">Week of ' + esc(weekTitle(key)) + "</div></div>" +
      (w ? '<button class="edit" data-act="share">Share list</button>' : "") + "</div>";
    if(!w) return h + '<div class="empty"><h3>No plan yet</h3><p>Plan the week first and the shopping list builds itself.</p>' +
      '<button class="btn primary" data-act="tab" data-tab="week">Go to the week</button></div>';

    var g = SL.grocery(w.days), ck = w.checked || {};
    var item = function(it, staple){
      var buy = SL.buyAmount(it.food, it.amount);
      return '<li><label><input type="checkbox" data-act="check" data-id="' + it.id + '"' + (ck[it.id] ? " checked" : "") + ">" +
        '<span class="gt">' + esc(it.food.name) + "<small>" + esc(it.uses.join(" · ")) + "</small>" +
        (it.food.note && !staple ? "<small>" + esc(it.food.note) + "</small>" : "") + "</span>" +
        '<span class="ga">' + (staple ? '<small>' + esc(SL.amount(it.food, it.amount)) + "</small>" :
          esc(buy.text) + (buy.uses ? "<small>uses " + esc(buy.uses) + "</small>" : "")) + "</span></label></li>";
    };
    g.sections.forEach(function(sec){
      h += '<section class="gsec"><h3>' + esc(sec.label) + '</h3><ul class="glist">' +
        sec.items.map(function(it){ return item(it, false); }).join("") + "</ul></section>";
    });
    if(g.staples.length){
      h += '<section class="gsec"><h3>Check the pantry</h3><ul class="glist">' +
        g.staples.map(function(it){ return item(it, true); }).join("") + "</ul></section>";
    }
    h += '<div class="bar"><button class="btn" data-act="uncheck">Uncheck everything</button></div>';
    return h;
  }

  function shopText(){
    var w = state.weeks[ui.week], g = SL.grocery(w.days), ck = w.checked || {}, out = ["Groceries — week of " + weekTitle(ui.week)];
    g.sections.forEach(function(sec){
      var rows = sec.items.filter(function(it){ return !ck[it.id]; });
      if(!rows.length) return;
      out.push("", sec.label.toUpperCase());
      rows.forEach(function(it){ out.push("- " + SL.buyAmount(it.food, it.amount).text + "  " + it.food.name); });
    });
    return out.join("\n");
  }

  /* --------------------------------------------------------------- meals */
  function viewMeals(){
    var on = rotation().length, all = library();
    var h = '<div class="lhead"><h2>Meals</h2><p>' + on + " of " + all.length +
      " in rotation. Switch one off and the planner stops picking it. Tap a meal for the recipe. Every number is per serving — one plate.</p></div>" +
      '<div class="bar"><button class="btn primary" data-act="newMeal">Add a meal</button></div>';
    var group = function(title, ms){
      if(!ms.length) return;
      h += '<section class="lgroup"><h3>' + esc(title) + '</h3><ul class="llist">';
      ms.forEach(function(m){
        var off = !!state.off[m.id];
        h += '<li data-off="' + (off ? 1 : 0) + '"><button class="open" data-act="recipeMeal" data-id="' + m.id + '"><strong>' + esc(m.name) + "</strong>" +
          macChips(m, { time: true }) + "</button>" +
          '<button class="switch" role="switch" aria-checked="' + !off + '" aria-label="In rotation: ' + esc(m.name) + '" data-act="toggle" data-id="' + m.id + '"></button></li>';
      });
      h += "</ul></section>";
    };
    group("Added by you", all.filter(function(m){ return m.mine; }));
    SL.PROTEINS.forEach(function(p){
      group(p.label + (p.red ? " · red meat" : ""), all.filter(function(m){ return !m.mine && m.protein === p.id; }));
    });
    return h;
  }

  /* ============================================================== sheets */
  function openSheet(title, body){
    $("sheetTitle").textContent = title;
    $("sheetBody").innerHTML = body;
    $("scrim").hidden = false; $("sheet").hidden = false;
    $("sheetBody").scrollTop = 0;
  }
  function closeSheet(){ $("scrim").hidden = true; $("sheet").hidden = true; ui.sheet = null; }
  function refreshSheet(){
    if(!ui.sheet) return;
    var top = $("sheetBody").scrollTop;
    var r = ui.sheet.render();
    $("sheetTitle").textContent = r[0]; $("sheetBody").innerHTML = r[1];
    $("sheetBody").scrollTop = top;
  }
  /* opts.close: what the corner button, the scrim and Esc do instead of
     closing (go back a step, or check before losing work).
     opts.closeText: the corner button's label. opts.tall: hold full height. */
  function show(renderFn, opts){
    opts = opts || {};
    ui.sheet = { render: renderFn, close: opts.close };
    $("sheetClose").textContent = opts.closeText || "Done";
    $("sheet").toggleAttribute("data-tall", !!opts.tall);
    var r = renderFn(); openSheet(r[0], r[1]);
  }
  function dismiss(){ if(ui.sheet && ui.sheet.close) ui.sheet.close(); else closeSheet(); }

  /* ------------------------------------------------------------- recipe */
  function recipeSheet(meal, nights){
    var st = { nights: nights || 1 };
    ui.recipeState = st;
    show(function(){
      var v = SL.nutrition(meal), s = S(), n = st.nights;
      var cell = function(val, unit, k, flag){
        return "<div" + (flag === 1 ? ' data-ok="1"' : flag === -1 ? ' data-off="1"' : "") + "><b>" + val + (unit ? '<small style="font-size:11px;font-weight:500"> ' + unit + "</small>" : "") + "</b><span>" + k + "</span></div>";
      };
      var h = '<div class="rmeta"><span class="chip">' + esc(SL.protein(meal.protein).label) + '</span><span class="chip">' + esc(SL.timeText(meal)) + "</span>" +
        '<span class="chip">' + (meal.leftovers ? "Good as leftovers" : "Best eaten fresh") + "</span></div>" +
        (meal.blurb ? '<p class="blurb">' + esc(meal.blurb) + "</p>" : "") +
        '<div class="nut">' +
        cell(r0(v.kcal), "", "Calories") +
        cell(r0(v.p), "g", "Protein", v.p >= s.proteinGoal - 0.5 ? 1 : -1) +
        cell(r0(v.c), "g", "Carbs") +
        cell(r0(v.f), "g", "Fat") +
        cell(v.sf.toFixed(1), "g", "Sat fat") +
        cell(r0(v.fib), "g", "Fiber", v.fib >= s.fiberGoal - 0.5 ? 1 : -1) +
        cell(r0(v.na), "mg", "Sodium", v.na <= s.sodiumMax + 0.5 ? 1 : -1) +
        cell(meal.minutes, "min", meal.slow ? "Hands-on" : "Time") +
        "</div>" +
        '<p class="nut-cap">Per serving — one plate. Your goals: ' + s.proteinGoal + " g protein, " + s.fiberGoal + " g fiber, under " + s.sodiumMax + " mg sodium.</p>" +
        '<div class="scale"><span class="lab" style="margin:0">Ingredients · ' + (n * 2) + " servings</span>" +
        '<div class="seg" style="width:180px"><button data-act="nights" data-n="1" aria-pressed="' + (n === 1) + '">1 night</button>' +
        '<button data-act="nights" data-n="2" aria-pressed="' + (n === 2) + '">2 nights</button></div></div>' +
        '<ul class="ing">';
      meal.ing.forEach(function(row){
        var f = SL.FOODS[row[0]];
        h += '<li><span class="amt">' + esc(SL.amount(f, row[1] * n)) + '</span><span class="nm">' + esc(f.name) +
          (row[2] ? "<small>" + esc(row[2]) + "</small>" : "") + "</span></li>";
      });
      h += "</ul>";
      if(meal.steps.length) h += '<div><span class="lab">Method' + (n === 2 ? " · same steps, one bigger batch" : "") + '</span><ol class="steps">' +
        meal.steps.map(function(t){ return "<li>" + esc(t) + "</li>"; }).join("") + "</ol></div>";
      if(meal.tip) h += '<p class="tip"><b>Tip.</b> ' + esc(meal.tip) + "</p>";
      var notes = [];
      meal.ing.forEach(function(row){ var f = SL.FOODS[row[0]]; if(f.note && notes.indexOf(f.note) < 0) notes.push(f.note); });
      notes.forEach(function(t){ h += '<p class="tip"><b>Shopping.</b> ' + esc(t) + "</p>"; });
      if(!meal.gone) h += '<button class="btn" data-act="' + (meal.mine ? "editMeal" : "copyMeal") + '" data-id="' + meal.id + '">' +
        (meal.mine ? "Edit this meal" : "Make my own version") + "</button>";
      return [meal.name, h];
    });
  }

  /* ---------------------------------------------------------- day sheet */
  function daySheet(i){
    show(function(){
      var w = state.weeks[ui.week], d = w.days[i], s = S(), N = SL.nights(w.days), x = N[i];
      var gym = s.gym.indexOf(i) >= 0;
      var title = SL.DAY_NAMES[i] + " · " + fmtShort(dateOf(ui.week, i));
      var h = '<div><span class="lab">Tonight is</span><div class="seg">' +
        ["cook", "left", "out"].map(function(t){
          return '<button data-act="type" data-i="' + i + '" data-v="' + t + '" aria-pressed="' + (d.type === t) + '">' +
            { cook: "Cook", left: "Leftovers", out: "Out" }[t] + "</button>";
        }).join("") + "</div></div>";
      if(d.type === "left"){
        h += '<p class="hint">' + (x.from !== null && x.meal ? "Eats from <b>" + SL.DAY_NAMES[x.from] + "'s " + esc(x.meal.name) + "</b>. Each cook night covers one leftovers night; leftovers eat from the oldest one first."
          : "There's no earlier cook night this week with food left to eat from.") + "</p>";
      } else if(d.type === "out"){
        h += '<p class="hint">No supper planned. Nothing is bought for this night.</p>';
      } else {
        h += '<p class="hint">' + (x.nights === 2 ? "Makes <b>2 nights</b> — doubled, with " + SL.DAY_NAMES[x.leftDay] + " as leftovers." : "Makes <b>tonight only</b>.") +
          (gym ? " It's a gym night, so the planner keeps it to " + s.quickMax + " minutes." : "") +
          " Picking a meal here locks it, so Shuffle leaves it alone.</p>";
        h += '<div><span class="lab">Pick the meal</span><ul class="pick">';
        var on = rotation();
        SL.PROTEINS.forEach(function(p){
          on.filter(function(m){ return m.protein === p.id; }).forEach(function(m){
            var v = SL.nutrition(m), slow = gym && m.minutes > s.quickMax, cur = d.meal === m.id;
            h += '<li><button data-act="pick" data-i="' + i + '" data-id="' + m.id + '"' + (cur ? ' aria-current="true"' : "") + ">" +
              '<span class="nm' + (slow ? " dim" : "") + '">' + esc(m.name) + "<small>" +
              [p.label, SL.timeText(m), r0(v.p) + " g protein", r0(v.fib) + " g fiber", r0(v.na) + " mg Na"].concat(slow ? ["slow for a gym night"] : [])
                .map(function(t){ return esc(t).replace(/ /g, "&nbsp;"); }).join(" · ") + "</small></span></button></li>";
          });
        });
        h += "</ul></div>";
      }
      return [title, h];
    });
  }

  /* -------------------------------------------------------- meal editor */
  /* ui.draft is the meal being written: the same shape as a saved meal, but
     with the steps as one block of text. Typing updates the draft and the
     numbers in place; only adding or removing an ingredient re-renders, so
     the keyboard never loses its field. */
  var START = { lb: 1, cup: 0.5, tbsp: 1, tsp: 1, oz: 2, each: 2, slice: 2, link: 2, serving: 2, clove: 2, bunch: 0.5 };
  var STEP  = { lb: 0.25, cup: 0.25, tbsp: 0.5, tsp: 0.25, can: 0.5, bag: 0.5, pint: 0.5, pkg: 0.5, pouch: 0.5, bunch: 0.25, serving: 0.5, scoop: 0.5 };
  function newId(){ return "my_" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
  function amtText(x){ return String(Math.round(x * 1000) / 1000); }
  function selectHtml(attrs, opts, val){
    return "<select " + attrs + ">" + opts.map(function(o){
      return '<option value="' + esc(o[0]) + '"' + (o[0] === val ? " selected" : "") + ">" + esc(o[1]) + "</option>";
    }).join("") + "</select>";
  }

  function startDraft(meal, copy){
    var d = { id: null, from: null, name: "", protein: "", minutes: 30, slow: 0, leftovers: true, ing: [], steps: "", tip: "" };
    if(meal){
      d = { id: copy ? null : meal.id, from: copy ? meal.id : null, name: meal.name, protein: meal.protein, minutes: meal.minutes,
        slow: meal.slow || 0, leftovers: meal.leftovers, ing: clone(meal.ing), steps: meal.steps.join("\n"), tip: meal.tip || "" };
    }
    ui.draft = d; ui.draftWas = JSON.stringify(d);
    showEditor();
  }
  function keepDraft(){
    try{
      if(ui.draft && JSON.stringify(ui.draft) !== ui.draftWas) localStorage.setItem(DRAFT_KEY, JSON.stringify({ d: ui.draft, was: ui.draftWas }));
      else localStorage.removeItem(DRAFT_KEY);
    }catch(e){}
  }
  function endDraft(){ ui.draft = null; keepDraft(); }
  function resumeDraft(){
    try{
      var x = JSON.parse(localStorage.getItem(DRAFT_KEY));
      if(!x || !x.d || !Array.isArray(x.d.ing)) return;
      x.d.ing = x.d.ing.filter(function(r){ return SL.FOODS[r[0]] && r[1] > 0; });
      ui.draft = x.d; ui.draftWas = x.was; ui.tab = "meals";
      render(); showEditor(); toast("Picked up where you left off");
    }catch(e){ endDraft(); }
  }
  function showEditor(){
    show(editorView, { closeText: "Cancel", close: function(){
      if(JSON.stringify(ui.draft) !== ui.draftWas && !confirm("Leave without saving this meal?")) return;
      endDraft(); closeSheet();
    } });
    liveDraft();
  }

  function editorView(){
    var d = ui.draft;
    var h = '<div class="live" id="live"></div>';
    h += '<label class="fld"><span class="lab">Name</span><input type="text" data-f="name" maxlength="80" autocomplete="off" value="' + esc(d.name) + '" placeholder="Chicken quesadillas"></label>';
    h += '<label class="fld"><span class="lab">Main protein</span>' + selectHtml('data-f="protein"', (d.protein ? [] : [["", "Choose one"]]).concat(SL.PROTEINS.map(function(p){
      return [p.id, p.label + (p.red ? " (counts as red meat)" : "")];
    })), d.protein) + "</label>";
    h += '<div class="two"><label class="fld"><span class="lab">Minutes, hands-on</span><input type="number" inputmode="numeric" data-f="minutes" min="1" max="600" value="' + esc(d.minutes) + '"></label>' +
      '<label class="fld"><span class="lab">Slow cooker, hours</span><input type="number" inputmode="decimal" data-f="slow" min="0" max="24" step="0.5" value="' + esc(d.slow || "") + '" placeholder="none"></label></div>';
    h += '<div class="fld"><span class="lab">The next night</span><div class="seg">' +
      '<button data-act="dLeft" data-v="1" aria-pressed="' + !!d.leftovers + '">Good as leftovers</button>' +
      '<button data-act="dLeft" data-v="0" aria-pressed="' + !d.leftovers + '">Best fresh</button></div></div>';

    h += '<div class="fld"><span class="lab">Ingredients · enough for 2 plates</span>';
    if(d.ing.length){
      h += '<ul class="eing">' + d.ing.map(function(row, i){
        var f = SL.FOODS[row[0]], name = esc(f.name);
        return '<li data-row="' + i + '"><div class="en">' + name + "<small data-share></small></div>" +
          '<button class="rm" data-act="dRemove" data-i="' + i + '" aria-label="Remove ' + name + '">×</button>' +
          '<div class="num"><button data-act="dStep" data-i="' + i + '" data-s="-1" aria-label="Less ' + name + '">−</button>' +
          '<input type="text" inputmode="decimal" data-amt="' + i + '" autocomplete="off" aria-label="Amount of ' + name + '" value="' + amtText(row[1]) + '">' +
          '<button data-act="dStep" data-i="' + i + '" data-s="1" aria-label="More ' + name + '">+</button>' +
          '<span class="u">' + esc(f.unit === "each" ? "" : SL.unitLabel(f.unit)) + "</span></div></li>";
      }).join("") + "</ul>";
    } else h += '<p class="hint">Add everything that goes in, sauces and salt included. The nutrition adds itself up.</p>';
    h += '<button class="btn add" data-act="dPick">' + (d.ing.length ? "Add more ingredients" : "Add ingredients") + "</button></div>";

    h += '<label class="fld"><span class="lab">Method · one step per line, optional</span><textarea data-f="steps" rows="5">' + esc(d.steps) + "</textarea></label>";
    h += '<label class="fld"><span class="lab">Note to yourself, optional</span><textarea data-f="tip" rows="2">' + esc(d.tip) + "</textarea></label>";
    if(d.from && !d.id) h += '<p class="hint">This saves as your own version and takes the original out of rotation. You can switch it back on in the Meals tab.</p>';
    h += '<p class="err" id="err" role="alert" hidden></p><button class="btn primary" data-act="dSave">Save meal</button>';
    if(d.id) h += '<button class="edit danger" data-act="dDelete">Delete this meal</button>';
    return [d.id ? "Edit meal" : d.from ? "My own version" : "Add a meal", h];
  }

  /* The running totals, and what each ingredient adds to them. */
  function liveDraft(){
    var d = ui.draft, box = $("live"); if(!d || !box) return;
    var v = SL.sumIng(d.ing), over = v.na > S().sodiumMax + 0.5, top = -1, topNa = 0;
    var each = d.ing.map(function(row, i){ var x = SL.sumIng([row]); if(x.na > topNa){ topNa = x.na; top = i; } return x; });
    var h = d.ing.length ? chips(v) : '<p class="hint">Nutrition per plate shows here as you add ingredients.</p>';
    if(over) h += '<p class="why">' + r0(v.na - S().sodiumMax) + " mg over your sodium goal. Biggest source: " + esc(SL.FOODS[d.ing[top][0]].name) + ", " + r0(topNa) + " mg.</p>";
    box.innerHTML = h;
    document.querySelectorAll("#sheetBody [data-row]").forEach(function(li){
      var i = +li.getAttribute("data-row"), x = each[i]; if(!x) return;
      li.toggleAttribute("data-hot", over && i === top);
      li.querySelector("[data-share]").textContent = SL.FOODS[d.ing[i][0]].n ?
        "Per plate: " + r0(x.p) + " g protein · " + r0(x.na) + " mg sodium" : "No nutrition counted";
    });
  }
  function fail(msg){ var e = $("err"); e.textContent = msg; e.hidden = false; e.scrollIntoView({ block: "center" }); }

  function saveDraft(){
    var d = ui.draft;
    if(!d.name.trim()) return fail("Give the meal a name.");
    if(!d.protein) return fail("Choose the main protein. It's how the planner keeps to your red-meat limit.");
    if(!d.ing.length) return fail("Add at least one ingredient.");
    if(!(+d.minutes >= 1)) return fail("How many minutes does it take?");
    var at = -1;
    state.meals.forEach(function(m, i){ if(m.id === d.id) at = i; });
    var clean = SL.cleanMine(state.foods, [{
      id: d.id || newId(), name: d.name, protein: d.protein, minutes: d.minutes, slow: d.slow,
      leftovers: d.leftovers, ing: d.ing, steps: d.steps.split("\n"), tip: d.tip
    }]).meals[0];
    if(at >= 0) state.meals[at] = clean; else state.meals.push(clean);
    if(d.from && !d.id) state.off[d.from] = true;
    endDraft(); applyMine(); save(); render();
    recipeSheet(SL.meal(clean.id), 1);
    toast(at >= 0 ? "Saved" : d.from ? "Saved. The original is switched off" : "Saved and in your rotation");
  }
  function deleteDraft(){
    var id = ui.draft.id;
    if(!confirm("Delete this meal? Weeks you've already planned keep it.")) return;
    state.meals.forEach(function(m){ if(m.id === id) m.gone = true; });
    delete state.off[id];
    endDraft(); applyMine(); save(); closeSheet(); render(); toast("Deleted");
  }

  /* ---- picking ingredients: tap to add, tap again to take out */
  function showPicker(){
    show(function(){
      return [pickerTitle(), '<div class="find"><input type="search" id="find" autocomplete="off" placeholder="Search ingredients" aria-label="Search ingredients">' +
        '<button class="edit" data-act="fNew">Not listed? Add it from the label</button></div><div id="found"></div>'];
    }, { closeText: "Done", tall: true, close: showEditor });
    listFoods();
  }
  function pickerTitle(){ return "Ingredients · " + ui.draft.ing.length + " added"; }
  function listFoods(){
    var words = $("find").value.toLowerCase().split(/\s+/).filter(Boolean), has = {}, h = "";
    ui.draft.ing.forEach(function(r){ has[r[0]] = 1; });
    var hits = Object.keys(SL.FOODS).filter(function(id){
      var f = SL.FOODS[id], hay = (f.name + " " + (f.also || "")).toLowerCase();
      return !f.gone && words.every(function(w){ return hay.indexOf(w) >= 0; });
    });
    var group = function(title, ids){
      if(!ids.length) return;
      h += '<section><h4 class="fh">' + esc(title) + '</h4><ul class="pick">' + ids.map(function(id){
        var f = SL.FOODS[id], on = !!has[id], info = "No nutrition counted", per = f.g / 100;
        if(f.n) info = "1 " + (f.unit === "each" ? "" : SL.unitLabel(f.unit) + " ") + "= " +
          r0(f.n[0] * per) + " cal · " + r0(f.n[1] * per) + " g protein · " + r0(f.n[6] * per) + " mg sodium";
        return '<li><button data-act="fToggle" data-id="' + id + '" aria-pressed="' + on + '"><span class="tick" aria-hidden="true"></span><span class="nm">' + esc(f.name) + "<small>" + esc(info) + "</small></span></button>" +
          (f.mine ? '<button class="edit" data-act="fEdit" data-id="' + id + '" aria-label="Edit ' + esc(f.name) + '">Edit</button>' : "") + "</li>";
      }).join("") + "</ul></section>";
    };
    group("Added by you", hits.filter(function(id){ return SL.FOODS[id].mine; }));
    SL.SECTIONS.forEach(function(sec){
      group(sec[1], hits.filter(function(id){ return !SL.FOODS[id].mine && SL.FOODS[id].section === sec[0]; }));
    });
    $("found").innerHTML = h || '<p class="hint">Nothing by that name. Add it from the label and it stays on your list.</p>';
    $("sheetTitle").textContent = pickerTitle();
  }
  function addFood(id){
    var f = SL.FOODS[id];
    ui.draft.ing.push([id, f.start || START[f.unit] || 1]);
  }

  /* ---- an ingredient from its label. The order matches SL.NUTRIENT_KEYS;
     true = the planner judges by it, so a blank isn't taken as 0. */
  var LABEL = [["Calories", true], ["Protein, g", true], ["Carbs, g"], ["Fat, g"], ["Saturated fat, g"], ["Fiber, g", true], ["Sodium, mg", true]];
  function showLabel(id){
    var r = id ? state.foods[id] : null, typed = $("find").value.trim();
    ui.foodId = id || null;
    show(function(){
      var h = '<label class="fld"><span class="lab">Name</span><input type="text" id="fName" maxlength="80" autocomplete="off" value="' + esc(r ? r.name : typed) + '"></label>';
      h += '<label class="fld"><span class="lab">Where it is in the store</span>' + selectHtml('id="fSec"', SL.SECTIONS.map(function(x){
        return [x[0], x[0] === "pantry" ? "Pantry (you usually have it)" : x[1]];
      }), r ? r.section : "produce") + "</label>";
      h += '<div class="fld"><span class="lab">Serving size on the label</span><div class="two"><input type="text" inputmode="decimal" id="fPer" autocomplete="off" aria-label="Serving amount" value="' + (r ? amtText(r.per) : "1") + '">' +
        selectHtml('id="fUnit" aria-label="Serving unit"', SL.UNITS.map(function(u){ return [u, u === "each" ? "each (1 bun, 1 egg)" : SL.unitLabel(u)]; }), r ? r.unit : "each") +
        '</div><p class="hint">Recipes and the grocery list will use this unit.</p></div>';
      h += '<div class="two">' + LABEL.map(function(x, i){
        return '<label class="fld"><span class="lab">' + x[0] + '</span><input type="number" inputmode="decimal" min="0" step="any" id="fv' + i + '" value="' + (r ? r.vals[i] : "") + '"></label>';
      }).join("") + "</div>";
      h += '<p class="hint">Copy the numbers for one serving. Calories, protein, fiber and sodium are needed, so type 0 if the label says 0. Anything else left blank counts as 0.</p>';
      h += '<p class="err" id="err" role="alert" hidden></p><button class="btn primary" data-act="fSave">Save ingredient</button>';
      if(r) h += '<button class="edit danger" data-act="fDelete">Delete this ingredient</button>';
      return [r ? "Edit ingredient" : "New ingredient", h];
    }, { closeText: "Back", tall: true, close: showPicker });
  }
  function saveLabel(){
    var name = $("fName").value.trim(), per = SL.parseAmount($("fPer").value), vals = [];
    if(!name) return fail("Give the ingredient a name.");
    if(!per) return fail("The serving size needs a number, like 1 or 1/2.");
    for(var i = 0; i < LABEL.length; i++){
      var el = $("fv" + i), t = el.value.trim(), what = LABEL[i][0].split(",")[0].toLowerCase();
      if(el.validity.badInput || +t < 0) return fail("Check the " + what + " number.");
      if(!t && LABEL[i][1]) return fail("Fill in " + what + " from the label. Type 0 if it says 0.");
      vals.push(+t || 0);
    }
    var id = ui.foodId || newId();
    state.foods[id] = { name: name, section: $("fSec").value, unit: $("fUnit").value, per: per, vals: vals };
    applyMine(); save();
    if(!ui.draft.ing.some(function(r){ return r[0] === id; })) addFood(id);
    keepDraft(); render(); showPicker();
    toast(ui.foodId ? "Ingredient saved" : "Added to this meal and your list");
  }
  function deleteLabel(){
    var id = ui.foodId;
    if(!confirm("Delete this ingredient? Other meals that use it keep it.")) return;
    state.foods[id].gone = true;
    ui.draft.ing = ui.draft.ing.filter(function(r){ return r[0] !== id; });
    applyMine(); save(); keepDraft(); showPicker();
  }

  /* ------------------------------------------------------------ settings */
  function numRow(k, label, sub, step, unit, min, max){
    return '<div class="setrow"><div class="k">' + label + (sub ? "<small>" + sub + "</small>" : "") + "</div>" +
      '<div class="num"><button data-act="step" data-k="' + k + '" data-s="' + (-step) + '" data-min="' + min + '" data-max="' + max + '" aria-label="Less">−</button>' +
      '<input type="number" inputmode="numeric" data-k="' + k + '" data-min="' + min + '" data-max="' + max + '" value="' + S()[k] + '" aria-label="' + esc(label) + '">' +
      '<button data-act="step" data-k="' + k + '" data-s="' + step + '" data-min="' + min + '" data-max="' + max + '" aria-label="More">+</button>' +
      '<span class="u">' + unit + "</span></div></div>";
  }
  function settingsSheet(){
    show(function(){
      var s = S();
      var h = '<section class="group"><h4>Supper goals · per plate</h4>' +
        numRow("proteinGoal", "Protein", "Breakfast, lunch and snacks usually cover 105–155 g, so 60 g here keeps even a light day above 163 g.", 5, "g", 20, 120) +
        numRow("fiberGoal", "Fiber", "38 g a day is the usual target for men, 25 g for women.", 1, "g", 0, 40) +
        numRow("sodiumMax", "Sodium, at most", "The heart-health guideline is 1,500 mg a day; about a third of that at supper.", 50, "mg", 200, 2000) +
        '<div class="setrow tallrow"><div class="k">Cook with a salt substitute<small>Uses NoSalt in place of salt in every recipe and on the grocery list, and takes that sodium out of the numbers. ' +
        "It's potassium instead, so use regular salt when you're feeding anyone with kidney or heart disease or diabetes, or on blood pressure medicine, unless their doctor is fine with it.</small></div>" +
        '<button class="switch" role="switch" aria-checked="' + !!s.saltSub + '" aria-label="Cook with a salt substitute" data-act="saltSub"></button></div>' +
        "</section>";
      h += '<section class="group"><h4>Rotation</h4>' +
        numRow("redMax", "Red-meat dinners a week", "Beef, steak and pork together. A cook night with leftovers counts as 2.", 1, "", 0, 7) +
        numRow("salmonMin", "Salmon nights a week", "At least this many. The planner puts salmon on a one-night cook so it's eaten fresh.", 1, "", 0, 3) +
        numRow("quickMax", "Gym-night cooking limit", "Only for a gym night that's also a cook night.", 5, "min", 10, 90) +
        "</section>";
      h += '<section class="group"><h4>Your usual week</h4><p class="hint">New weeks start from this. Each cook night covers one leftovers night, oldest first. To change a single week, tap the day on the Week tab instead.</p>';
      for(var i = 0; i < 7; i++){
        h += '<div class="wk"><b>' + SL.DAY_SHORT[i] + '</b><div class="seg">' +
          ["cook", "left", "out"].map(function(t){
            return '<button data-act="tmpl" data-i="' + i + '" data-v="' + t + '" aria-pressed="' + (s.template[i] === t) + '">' + { cook: "Cook", left: "Leftover", out: "Out" }[t] + "</button>";
          }).join("") + "</div>" +
          '<button class="gymt" data-act="gym" data-i="' + i + '" aria-pressed="' + (s.gym.indexOf(i) >= 0) + '">Gym</button></div>';
      }
      h += "</section>";
      h += '<section class="group"><h4>Appearance</h4><div class="setrow"><div class="k">Theme</div><div class="seg">' +
        ["auto", "light", "dark"].map(function(t){ return '<button data-act="theme" data-v="' + t + '" aria-pressed="' + (s.theme === t) + '">' + t + "</button>"; }).join("") +
        "</div></div></section>";
      h += '<section class="group"><h4>Backup</h4><p class="hint" style="margin-bottom:10px">Plans live in this browser only. Save a backup now and then — it’s the copy that survives a new phone.</p>' +
        '<div class="rowbtns"><button class="btn" data-act="backup">Save backup</button><button class="btn" data-act="restore">Restore</button></div>' +
        '<input type="file" id="restoreFile" accept="application/json,.json" hidden>' +
        '<div class="setrow" style="border:0;margin-top:6px"><div class="k">Start over<small>Clears every planned week, puts the settings back and switches every meal on. Meals and ingredients you added stay.</small></div><button class="edit danger" data-act="reset">Reset</button></div></section>';
      h += '<p class="hint">Not medical advice — your doctor or a dietitian has the final word on red meat, sodium and saturated fat targets for you. Nutrition is from USDA data for the listed ingredients, so it moves if you swap brands or portions.</p>';
      return ["Settings", h];
    });
  }

  function setNum(k, val, min, max){
    val = Math.max(min, Math.min(max, Math.round(+val || 0)));
    S()[k] = val; save(); render();
    var inp = document.querySelector('#sheetBody input[data-k="' + k + '"]');
    if(inp) inp.value = val;
  }

  /* ============================================================== toast */
  var toastT;
  function toast(msg){
    var t = $("toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove("on"); }, 2400);
  }

  function applyTheme(){
    var t = S().theme;
    if(t === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", t);
  }

  /* ============================================================== events */
  function act(el){
    var a = el.getAttribute("data-act"), i = +el.getAttribute("data-i"), w = state.weeks[ui.week];
    switch(a){
      case "tab": ui.tab = el.getAttribute("data-tab"); closeSheet(); render(); window.scrollTo(0, 0); return;
      case "wk": ui.week = SL.addDays(ui.week, +el.getAttribute("data-d")); render(); return;
      case "plan":
        w = newWeek(); gen(w, ui.week); state.weeks[ui.week] = w; save(); render(); toast("Week planned"); return;
      case "shuffle":
        var before = w.days.map(function(d){ return d.meal; }).join();
        gen(w, ui.week); save(); render();
        toast(w.days.some(function(d){ return d.type === "cook" && !d.locked; }) ? (before === w.days.map(function(d){ return d.meal; }).join() ? "Same plan came up — try again" : "Shuffled — locked nights kept") : "Every cook night is locked");
        return;
      case "swap":
        var cur = w.days[i].meal;
        gen(w, ui.week, { only: i, exclude: [cur] });
        if(!w.days[i].meal){ w.days[i].meal = cur; toast("No other meal fits this night"); }
        else w.days[i].locked = false;
        save(); render(); return;
      case "lock": w.days[i].locked = !w.days[i].locked; save(); render(); return;
      case "recipe":
        var x = SL.nights(w.days)[i];
        if(x.meal) recipeSheet(x.meal, x.nights); return;
      case "recipeMeal": recipeSheet(SL.meal(el.getAttribute("data-id")), 1); return;
      case "nights": ui.recipeState.nights = +el.getAttribute("data-n"); refreshSheet(); return;
      case "day": daySheet(i); return;
      case "type":
        var t = el.getAttribute("data-v");
        if(w.days[i].type === t) return;
        w.days[i].type = t;
        if(t !== "cook"){ w.days[i].meal = null; w.days[i].locked = false; }
        else gen(w, ui.week, { only: i });
        save(); render(); refreshSheet(); return;
      case "pick":
        w.days[i].meal = el.getAttribute("data-id"); w.days[i].locked = true;
        save(); render(); closeSheet(); toast("Locked in for " + SL.DAY_NAMES[i]); return;
      case "newMeal": startDraft(); return;
      case "editMeal": startDraft(SL.meal(el.getAttribute("data-id"))); return;
      case "copyMeal": startDraft(SL.meal(el.getAttribute("data-id")), true); return;
      case "dLeft": ui.draft.leftovers = el.getAttribute("data-v") === "1"; keepDraft(); refreshSheet(); liveDraft(); return;
      case "dRemove": ui.draft.ing.splice(i, 1); keepDraft(); refreshSheet(); liveDraft(); return;
      case "dStep":
        var row = ui.draft.ing[i], st = STEP[SL.FOODS[row[0]].unit] || 1;
        // Go to the next whole step, so + on ⅓ cup gives ½ and not 0.583.
        var nx = +el.getAttribute("data-s") > 0 ? (Math.floor(row[1] / st + 1e-6) + 1) * st : (Math.ceil(row[1] / st - 1e-6) - 1) * st;
        if(nx <= 0) return;
        row[1] = nx;
        document.querySelector('#sheetBody [data-amt="' + i + '"]').value = amtText(nx);
        keepDraft(); liveDraft(); return;
      case "dPick": showPicker(); return;
      case "dSave": saveDraft(); return;
      case "dDelete": deleteDraft(); return;
      case "fToggle":
        var fid = el.getAttribute("data-id"), find = $("find"), had = ui.draft.ing.length;
        ui.draft.ing = ui.draft.ing.filter(function(r){ return r[0] !== fid; });
        if(ui.draft.ing.length === had) addFood(fid);
        keepDraft();
        if(find.value){ find.value = ""; find.focus(); $("sheetBody").scrollTop = 0; }
        listFoods(); return;
      case "fNew": showLabel(); return;
      case "fEdit": showLabel(el.getAttribute("data-id")); return;
      case "fSave": saveLabel(); return;
      case "fDelete": deleteLabel(); return;
      case "toggle":
        var id = el.getAttribute("data-id");
        if(state.off[id]) delete state.off[id]; else state.off[id] = true;
        save(); render(); return;
      case "uncheck": w.checked = {}; save(); render(); return;
      case "share":
        var text = shopText();
        if(navigator.share) navigator.share({ text: text }).catch(function(){});
        else if(navigator.clipboard) navigator.clipboard.writeText(text).then(function(){ toast("List copied"); }, function(){ toast("Couldn't copy"); });
        return;
      case "step":
        var k = el.getAttribute("data-k");
        setNum(k, S()[k] + +el.getAttribute("data-s"), +el.getAttribute("data-min"), +el.getAttribute("data-max")); return;
      case "tmpl": S().template[i] = el.getAttribute("data-v"); save(); render(); refreshSheet(); return;
      case "gym":
        var g = S().gym, at = g.indexOf(i);
        if(at >= 0) g.splice(at, 1); else { g.push(i); g.sort(); }
        save(); render(); refreshSheet(); return;
      case "saltSub": S().saltSub = !S().saltSub; applyMine(); save(); render(); refreshSheet(); return;
      case "theme": S().theme = el.getAttribute("data-v"); applyTheme(); save(); refreshSheet(); return;
      case "backup": backup(); return;
      case "restore": $("restoreFile").click(); return;
      case "reset":
        if(!confirm("Clear every planned week and reset the settings? Meals and ingredients you added stay.")) return;
        var mine = { foods: state.foods, meals: state.meals };
        state = fresh(); state.foods = mine.foods; state.meals = mine.meals; applyMine(); save(); applyTheme(); closeSheet(); render(); toast("Reset"); return;
    }
  }

  function backup(){
    var json = JSON.stringify(state, null, 1);
    var name = "supper-ledger-" + SL.iso(new Date()) + ".json";
    var file;
    try{ file = new File([json], name, { type: "application/json" }); }catch(e){}
    if(file && navigator.canShare && navigator.canShare({ files: [file] })){
      navigator.share({ files: [file], title: name }).catch(function(){});
      return;
    }
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  document.addEventListener("click", function(ev){
    var el = ev.target.closest("[data-act]");
    if(el && el.getAttribute("data-act") === "check") return; // handled by change
    if(el) act(el);
  });
  document.addEventListener("change", function(ev){
    var t = ev.target;
    if(t.getAttribute && t.getAttribute("data-act") === "check"){
      var w = state.weeks[ui.week]; w.checked = w.checked || {};
      if(t.checked) w.checked[t.getAttribute("data-id")] = true; else delete w.checked[t.getAttribute("data-id")];
      save(); return;
    }
    if(t.matches && t.matches('#sheetBody input[type="number"][data-k]')){
      setNum(t.getAttribute("data-k"), t.value, +t.getAttribute("data-min"), +t.getAttribute("data-max"));
      return;
    }
    if(t.id === "restoreFile" && t.files && t.files[0]){
      t.files[0].text().then(function(txt){
        var s = null; try{ s = normalise(JSON.parse(txt)); }catch(e){}
        if(!s){ toast("That isn't a Supper Ledger backup"); return; }
        state = s; applyMine(); save(); applyTheme(); closeSheet(); render(); toast("Backup restored");
      });
    }
  });
  document.addEventListener("input", function(ev){
    var t = ev.target;
    if(t.id === "find"){ listFoods(); return; }
    if(!ui.draft) return;
    var f = t.getAttribute("data-f"), a = t.getAttribute("data-amt");
    if(f) ui.draft[f] = t.value;
    else if(a !== null){
      var x = SL.parseAmount(t.value);
      t.toggleAttribute("data-bad", x === null);
      if(x === null) return;          // mid-typing ("1/"): keep the last good amount
      ui.draft.ing[+a][1] = x;
    } else return;
    keepDraft(); liveDraft();
  });
  /* Leaving an amount box that doesn't hold a number puts the last one back. */
  document.addEventListener("focusout", function(ev){
    var a = ev.target.getAttribute("data-amt");
    if(a === null || !ui.draft || !ui.draft.ing[+a]) return;
    ev.target.value = amtText(ui.draft.ing[+a][1]); ev.target.removeAttribute("data-bad");
  });
  document.querySelectorAll(".tabs button").forEach(function(b){
    b.addEventListener("click", function(){ ui.tab = b.getAttribute("data-tab"); render(); window.scrollTo(0, 0); });
  });
  $("gear").addEventListener("click", settingsSheet);
  $("sheetClose").addEventListener("click", dismiss);
  $("scrim").addEventListener("click", dismiss);
  document.addEventListener("keydown", function(e){ if(e.key === "Escape" && !$("sheet").hidden) dismiss(); });

  /* Coming back to the app on a new day or week moves "this week" along. */
  document.addEventListener("visibilitychange", function(){
    if(document.visibilityState !== "visible") return;
    var now = SL.weekOf(new Date());
    if(now !== thisWeek){ if(ui.week === thisWeek) ui.week = now; thisWeek = now; }
    render();
  });

  applyTheme();
  render();
  resumeDraft();

  if("serviceWorker" in navigator && /^https?:$/.test(location.protocol)){
    navigator.serviceWorker.register("sw.js").catch(function(){});
  }

  SL.app = { state: function(){ return state; }, ui: ui };
})(window.SL = window.SL || {});
