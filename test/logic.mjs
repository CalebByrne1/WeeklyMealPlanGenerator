/* The rules, run in Node with no browser:  node test/logic.mjs
   Loads the same files the page loads into a bare context and checks the
   planner keeps its promises across hundreds of random weeks. */
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {}, Math, JSON, Date, console };
ctx.window.window = ctx.window;
vm.createContext(ctx);
for (const f of ["js/foods.js", "js/meals.js", "js/plan.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
}
const SL = ctx.window.SL;

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) pass++; else { fail++; console.error("  ✗ " + msg); } }
function section(name) { console.log("• " + name); }
const settings = () => JSON.parse(JSON.stringify(SL.DEFAULTS));
const blank = (tmpl) => tmpl.map((t) => ({ type: t, meal: null, locked: false }));

/* ------------------------------------------------------------------ data */
section("every meal's ingredients exist and its macros are numbers");
const ids = new Set();
for (const m of SL.MEALS) {
  ok(!ids.has(m.id), "duplicate meal id " + m.id); ids.add(m.id);
  ok(SL.PROTEINS.some((p) => p.id === m.protein), m.id + ": unknown protein " + m.protein);
  for (const r of m.ing) ok(!!SL.FOODS[r[0]], m.id + ": unknown food " + r[0]);
  const v = SL.nutrition(m);
  for (const k of SL.NUTRIENT_KEYS) ok(Number.isFinite(v[k]) && v[k] >= 0, m.id + ": bad " + k);
  ok(m.steps.length >= 2, m.id + ": needs steps");
}

section("the starter meals meet the default supper goals");
for (const m of SL.MEALS) {
  const v = SL.nutrition(m);
  ok(v.p >= 55, `${m.id}: protein ${v.p.toFixed(0)} g is under 55`);
  ok(v.na <= 600, `${m.id}: sodium ${v.na.toFixed(0)} mg is over 600`);
  ok(v.fib >= 10, `${m.id}: fiber ${v.fib.toFixed(1)} g is under 10`);
}

section("nutrition sums the ingredient table (spot check)");
{
  const m = { id: "_t", ing: [["chicken_breast", 1], ["salt", 0.25]] };
  const v = SL.nutrition(m);
  ok(Math.abs(v.p - 22.5 * 4.536 / 2) < 0.01, "1 lb chicken breast for 2 = 51 g protein each");
  ok(Math.abs(v.na - (45 * 4.536 + 38758 * 0.015) / 2) < 0.5, "¼ tsp salt + chicken sodium");
}

/* -------------------------------------------------------------- linking */
section("leftovers eat from the oldest unclaimed cook night");
{
  const L = SL.link(blank(SL.DEFAULTS.template));
  ok(L[0].nights === 2 && L[0].leftDay === 2, "Sunday feeds Tuesday");
  ok(L[1].nights === 2 && L[1].leftDay === 3, "Monday feeds Wednesday");
  ok(L[4].nights === 2 && L[4].leftDay === 5, "Thursday feeds Friday");
  ok(L[6].nights === 1 && L[6].leftDay === null, "Saturday is one night");
  ok(L[2].from === 0 && L[3].from === 1 && L[5].from === 4, "the leftovers point back");
  const L2 = SL.link(blank(["left", "cook", "left", "left", "out", "cook", "cook"]));
  ok(L2[0].from === null, "leftovers with nothing before them have no source");
  ok(L2[2].from === 1 && L2[3].from === null, "one cook covers one leftovers night only");
}

/* ------------------------------------------------------------ generator */
section("500 random weeks keep every rule");
{
  const s = settings();
  let freshInDouble = 0, seen = {};
  for (let seed = 1; seed <= 500; seed++) {
    const days = SL.generate(blank(s.template), { meals: SL.MEALS, settings: s, rng: SL.rng(seed) });
    const N = SL.nights(days);
    const cooks = N.filter((x) => x.kind === "cook");
    ok(cooks.every((x) => x.meal), `seed ${seed}: every cook night has a meal`);
    const used = cooks.map((x) => x.meal.id);
    ok(new Set(used).size === used.length, `seed ${seed}: no meal twice in a week`);
    const red = N.filter((x) => x.meal && SL.isRed(x.meal)).length;
    ok(red <= s.redMax, `seed ${seed}: ${red} red-meat dinners`);
    ok(cooks.some((x) => x.meal.protein === "salmon"), `seed ${seed}: has salmon`);
    for (const x of cooks) if (!x.meal.leftovers && x.nights === 2) freshInDouble++;
    for (const id of used) seen[id] = (seen[id] || 0) + 1;
    ok(N[2].meal && N[2].meal.id === N[0].meal.id, `seed ${seed}: Tuesday is Sunday's leftovers`);
  }
  ok(freshInDouble === 0, `best-fresh meals were put on 2-night cooks ${freshInDouble} times`);
  // Best-fresh meals other than salmon need a spare one-night cook, which
  // the default week doesn't have — they're checked in the next section.
  const never = SL.MEALS.filter((m) => !seen[m.id] && (m.leftovers || m.protein === "salmon")).map((m) => m.id);
  ok(never.length === 0, "some meals never came up: " + never.join(", "));
}

section("with two one-night cooks, the other best-fresh meals come up too");
{
  const s = settings();
  const tmpl = ["cook", "cook", "left", "left", "cook", "cook", "cook"]; // Fri + Sat one-night
  const seen = {};
  for (let seed = 1; seed <= 300; seed++) {
    SL.generate(blank(tmpl), { meals: SL.MEALS, settings: s, rng: SL.rng(seed) }).forEach((d) => { if (d.meal) seen[d.meal] = 1; });
  }
  ok(seen.cod_lemon, "cod comes up when there's room for it");
}

section("a gym night that's a cook night only gets quick meals");
{
  const s = settings();
  const tmpl = ["cook", "out", "cook", "cook", "cook", "left", "cook"]; // Tue + Wed cook
  for (let seed = 1; seed <= 300; seed++) {
    const days = SL.generate(blank(tmpl), { meals: SL.MEALS, settings: s, rng: SL.rng(seed) });
    for (const i of s.gym) {
      const m = SL.meal(days[i].meal);
      ok(m && m.minutes <= s.quickMax, `seed ${seed}: ${SL.DAY_NAMES[i]} got ${m && m.id} (${m && m.minutes} min)`);
    }
  }
}

section("the red-meat cap follows the setting");
{
  const s = settings(); s.redMax = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const days = SL.generate(blank(s.template), { meals: SL.MEALS, settings: s, rng: SL.rng(seed) });
    ok(SL.nights(days).every((x) => !x.meal || !SL.isRed(x.meal)), `seed ${seed}: red meat with cap 0`);
  }
}

section("locked nights survive a shuffle; Swap changes one night");
{
  const s = settings();
  let days = SL.generate(blank(s.template), { meals: SL.MEALS, settings: s, rng: SL.rng(7) });
  days[1].locked = true;
  const keep = days[1].meal;
  for (let seed = 1; seed <= 50; seed++) {
    const d2 = SL.generate(days, { meals: SL.MEALS, settings: s, rng: SL.rng(seed) });
    ok(d2[1].meal === keep, "locked Monday kept");
  }
  const before = days.map((d) => d.meal);
  const after = SL.generate(days, { meals: SL.MEALS, settings: s, rng: SL.rng(3), only: 4, exclude: [before[4]] });
  ok(after[4].meal && after[4].meal !== before[4], "Thursday swapped");
  ok([0, 1, 6].every((i) => after[i].meal === before[i]), "the other cook nights untouched");
}

section("last week's meals are avoided");
{
  const s = settings();
  let repeats = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const w1 = SL.generate(blank(s.template), { meals: SL.MEALS, settings: s, rng: SL.rng(seed) });
    const recent = {}; w1.forEach((d) => { if (d.meal) recent[d.meal] = 1; });
    const w2 = SL.generate(blank(s.template), { meals: SL.MEALS, settings: s, rng: SL.rng(seed + 9999), recent });
    repeats += w2.filter((d) => d.meal && recent[d.meal] && SL.meal(d.meal).protein !== "salmon").length;
  }
  ok(repeats < 20, `${repeats} non-salmon repeats from the week before across 200 pairs`);
}

section("too few meals in rotation still fills what it can");
{
  const s = settings();
  const few = SL.MEALS.filter((m) => ["chk_fajita", "beef_bolognese"].includes(m.id));
  const days = SL.generate(blank(s.template), { meals: few, settings: s, rng: SL.rng(1) });
  ok(days.filter((d) => d.meal).length === 2, "two meals, two cook nights filled, no crash");
}

/* -------------------------------------------------------------- grocery */
section("the grocery list doubles 2-night cooks and keeps staples apart");
{
  const days = blank(SL.DEFAULTS.template);
  days[0].meal = "chk_fajita";    // 2 nights
  days[6].meal = "sal_honey";     // 1 night
  const g = SL.grocery(days);
  const find = (id) => g.sections.flatMap((s) => s.items).concat(g.staples).find((x) => x.id === id);
  ok(find("chicken_breast").amount === 2, "1 lb × 2 nights = 2 lb chicken");
  ok(find("salmon").amount === 1, "1 lb salmon for one night");
  ok(find("lime").amount === 2.5, "limes: 1×2 + ½");
  ok(g.staples.some((x) => x.id === "salt") && !g.sections.some((s) => s.items.some((x) => x.id === "salt")), "salt is a staple");
  ok(find("chicken_breast").uses.length === 1, "it says what each item is for");
}

section("amounts read like a recipe");
{
  const F = SL.FOODS;
  ok(SL.frac(0.25) === "¼" && SL.frac(1.5) === "1½" && SL.frac(0.33) === "⅓" && SL.frac(2) === "2", "fractions");
  ok(SL.amount(F.garlic, 3) === "3 cloves", "3 cloves");
  ok(SL.amount(F.bell_pepper, 2) === "2", "2 (peppers)");
  ok(SL.amount(F.chicken_breast, 1.25) === "1¼ lb", "1¼ lb");
  ok(SL.buyAmount(F.black_beans, 1.5).text === "2 cans" && SL.buyAmount(F.black_beans, 1.5).uses === "1½", "buy whole cans");
  ok(SL.buyAmount(F.chicken_breast, 2.1).text === "2¼ lb", "meat to the ¼ lb");
  ok(SL.buyAmount(F.ww_spaghetti, 8).text === "8 oz", "pasta in oz");
  ok(SL.buyAmount(F.garlic, 24).text === "3 heads" && SL.buyAmount(F.garlic, 24).uses === "24 cloves", "garlic by the head");
}

/* ------------------------------------------------------ your own meals */
section("meals and ingredients made in the app work like the built-in ones");
{
  const K = SL.NUTRIENT_KEYS.length;
  const foods = {
    my_beans: { name: "Baked beans", section: "canned", unit: "cup", per: 0.5, vals: [140, 6, 29, 0, 0, 5, 550] },
    my_rub: { name: "Rub", section: "pantry", unit: "tsp", per: 1, vals: [0, 0, 0, 0, 0, 0, 300] }
  };
  const meals = [{ id: "my_brats", name: " Brats ", protein: "pork", minutes: "25", slow: "", leftovers: true, ing: [["bratwurst", 2], ["my_beans", 1], ["my_rub", 1]], steps: ["Grill.", " ", "Eat."], tip: "" }];
  const c = SL.cleanMine(foods, meals);
  ok(c.meals[0].name === "Brats" && c.meals[0].minutes === 25 && c.meals[0].steps.length === 2 && !("slow" in c.meals[0]), "saved tidy");
  const builtIn = SL.MEALS.length;
  SL.setMine(c.foods, c.meals);
  const m = SL.meal("my_brats"), v = SL.nutrition(m);
  ok(Math.abs(v.na - (829 * 0.82 * 2 + 1100 + 300) / 2) < 0.5, "a ½-cup label counts double for a cup");
  ok(SL.isRed(m), "pork counts as red meat");
  const days = blank(SL.DEFAULTS.template); days[0].meal = "my_brats";
  const g = SL.grocery(days);
  const beans = g.sections.find((s) => s.key === "canned").items[0];
  ok(beans.amount === 2 && SL.buyAmount(beans.food, beans.amount).text === "2 cups", "its ingredients reach the grocery list, doubled");
  ok(g.staples.some((x) => x.id === "my_rub"), "a pantry ingredient is a staple");
  c.foods.my_beans.vals[K - 1] = 0; SL.setMine(c.foods, c.meals);
  ok(SL.nutrition(SL.meal("my_brats")).na < v.na, "fixing an ingredient updates the meal");
  const s = settings(); s.redMax = 1;
  for (let seed = 1; seed <= 100; seed++) {
    const d = SL.generate(blank(s.template), { meals: SL.MEALS, settings: s, rng: SL.rng(seed) });
    ok(SL.nights(d).filter((x) => x.meal && SL.isRed(x.meal)).length <= 1, `seed ${seed}: own meals keep the red-meat cap`);
  }
  SL.setMine({}, []);
  ok(SL.MEALS.length === builtIn && !SL.meal("my_brats"), "and they come out cleanly");
}

section("a damaged backup can't break the planner");
{
  const good = [1, 2, 3, 4, 5, 6, 7];
  const c = SL.cleanMine(
    { my_a: { name: "A", section: "nope", unit: "cup", per: 1, vals: good }, my_b: { name: "B", unit: "cup", per: 0, vals: good }, my_c: { name: "C", unit: "cup", per: 1, vals: [1, "2"] }, chicken_breast: { name: "Fake", unit: "lb", per: 1, vals: good } },
    [null, { id: "my_x", name: "X", ing: [["my_a", 1], ["missing", 1], ["constructor", 1], ["salt", -1]] }, { id: "my_x", name: "Twin", ing: [["salt", 1]] }, { id: "my_y", name: "Empty", ing: [] }, { id: "chk_fajita", name: "Fake", ing: [["salt", 1]] }]);
  ok(Object.keys(c.foods).join() === "my_a" && c.foods.my_a.section === "pantry", "bad ingredients dropped, built-in ones can't be replaced");
  ok(c.meals.length === 1 && c.meals[0].ing.length === 1, "bad meals and rows dropped");
  ok(SL.cleanMine(undefined, undefined).meals.length === 0, "backups from before this existed still load");
}

section("amounts are understood the way people type them");
{
  const near = (s, x) => ok(x === null ? SL.parseAmount(s) === null : Math.abs(SL.parseAmount(s) - x) < 1e-9, `"${s}" reads as ${SL.parseAmount(s)}`);
  near("2", 2); near("0.5", 0.5); near(".5", 0.5); near("1,5", 1.5); near("1/2", 0.5); near("1 1/2", 1.5); near("½", 0.5); near("1½", 1.5); near(" 3 ", 3);
  for (const bad of ["", "0", "-1", "1/", "1/0", "abc", "1e9", "1 2"]) near(bad, null);
}

section("the salt-substitute setting takes salt's sodium out everywhere");
{
  const before = {}; for (const m of SL.MEALS) before[m.id] = SL.nutrition(m);
  const days = blank(SL.DEFAULTS.template); days[0].meal = "chk_fajita";
  SL.setMine({}, [], true);
  for (const m of SL.MEALS) {
    const salt = m.ing.filter((r) => r[0] === "salt").reduce((a, r) => a + r[1], 0), v = SL.nutrition(m);
    ok(Math.abs(before[m.id].na - v.na - salt * 6 * 387.58 / 2) < 0.5, `${m.id}: only the salt's sodium goes`);
    ok(v.p === before[m.id].p && v.kcal === before[m.id].kcal, `${m.id}: nothing else changes`);
  }
  ok(SL.grocery(days).staples.some((x) => /substitute/i.test(x.food.name)), "the grocery list says salt substitute");
  SL.setMine({}, [], false);
  ok(SL.FOODS.salt.name === "Salt" && SL.nutrition(SL.meal("chk_fajita")).na === before.chk_fajita.na, "and it switches back");
}

section("slow-cooker time is spelled out");
{
  ok(SL.timeText({ minutes: 20, slow: 8 }) === "20 min + 8 h slow cooker" && SL.timeText({ minutes: 20 }) === "20 min", "time text");
}

section("weeks start on Sunday");
{
  ok(SL.weekOf(new Date(2026, 11, 10)) === "2026-12-06", "Thu Dec 10 → Sun Dec 6");
  ok(SL.weekOf(new Date(2026, 11, 6)) === "2026-12-06", "a Sunday is its own week");
  ok(SL.addDays("2026-12-27", 7) === "2027-01-03", "across the new year");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
