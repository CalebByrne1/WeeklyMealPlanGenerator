# Supper Ledger

Seven suppers a week for two, planned around leftovers and gym nights:
high protein, high fiber, low sodium, and easy on red meat. Iron Ledger's
sister app: same fonts, same phone-first layout, same "just static files"
setup. Everything is stored in the browser's `localStorage` and works offline.

## How a week is built

The week runs **Sunday → Saturday**. Each night is one of three kinds:

| Kind | What it means |
| --- | --- |
| **Cook** | Make a meal. If a leftovers night follows, the recipe is doubled (4 servings). |
| **Leftovers** | Eat from an earlier cook night. |
| **Out** | No supper planned, nothing bought for it. |

The default week:

| Sun | Mon | Tue (gym) | Wed (gym) | Thu | Fri | Sat |
| --- | --- | --- | --- | --- | --- | --- |
| Cook A | Cook B | A leftovers | B leftovers | Cook C | C leftovers | Cook D, one night |

Both gym nights are leftovers, and Saturday's one-night cook is where salmon
goes, because salmon is best eaten the night it's cooked.

**Leftovers eat from the oldest cook night that hasn't been claimed yet.**
Each cook night covers one leftovers night. That's how Sunday ends up feeding
Tuesday and Monday feeds Wednesday, and nothing sits in the fridge longest.

Change the usual week in **Settings → Your usual week**. To change only one
week, tap the day's label (SUN, MON…) on the Week tab.

## The rules the planner keeps

Hard rules, never broken while enough meals are in rotation:

- **No meal twice in a week.**
- **Red meat (beef, steak and pork) at most 2 dinners a week.** A cook night
  with leftovers counts as 2.
- **Gym nights that are cook nights only get meals of 25 minutes or less.**
  For a slow-cooker meal that's the hands-on time, so it can land on a gym
  night. The recipe shows the hours too.

Preferences, which it weighs when choosing:

- **At least one salmon night**, on a one-night cook when there is one.
- **"Best fresh" meals** (salmon, cod) go on one-night cooks, not leftovers.
- **Nothing you had last week**, and less of what you had two weeks ago.
- **Variety**: the same protein twice in a week, or on back-to-back cook
  nights, counts against a plan.
- **Supper goals**: under 60 g protein, under 12 g fiber or over 600 mg
  sodium per plate counts against a meal.

All of these numbers are in Settings.

**Shuffle week** re-picks every cook night except the **Locked** ones.
**Swap** re-picks one night. Picking a meal yourself from the day sheet locks it.

## Where the numbers come from

Macros aren't typed in per meal. Each meal is a list of ingredients with amounts
(`js/meals.js`), and each ingredient has USDA FoodData Central values per
100 g (`js/foods.js`). A few packaged foods USDA doesn't cover (protein chips,
gnocchi, bagel thins, brats) use a typical label instead, and say so. Per
serving = the whole recipe ÷ 2, since every recipe is written for one dinner
for two.

So the numbers depend on buying what the recipe says, and the low sodium
mostly comes from a few swaps:

- **No-salt-added** canned beans and tomatoes, and **unsalted** stock
- **Corn tortillas** (~10 mg each) instead of flour (300–450 mg)
- **Low-sodium soy sauce**, measured, never poured
- Salt is an ingredient with an amount, usually ¼ tsp for two plates
  (≈ 290 mg each), so you can see it in the numbers. **Settings → Cook with a
  salt substitute** swaps it for NoSalt in every recipe. That's potassium
  chloride, about 320 mg of potassium a plate at ¼ tsp for two. It isn't safe
  for everyone: check first for anyone with kidney or heart disease or
  diabetes, or on blood pressure medicine
- **Shrimp without sodium tripolyphosphate.** The treated kind can carry
  five times the sodium.

The heart-health guidelines behind the defaults: the American Heart
Association's 1,500 mg/day ideal sodium limit (2,300 at most), lean cuts and
limited red meat for LDL cholesterol, two fish meals a week, and 38 g/25 g
fiber a day for men/women. None of this is medical advice. A doctor or
dietitian sets your actual targets.

## Adding your own meals

**In the app:** Meals tab → **Add a meal**. Give it a name and a main protein,
then tap the ingredients it uses. Amounts are for two plates. The nutrition
adds up as you go, shows what each ingredient contributes, and points at the
biggest source when a meal is over your sodium goal.

- **Not in the ingredient list?** Tap *Add it from the label* and copy the
  numbers for one serving. It stays on your list for other meals.
- **Use what you really use.** The list has the regular versions too (flour
  tortillas, brats, a taco packet), so a meal made the usual way gets its
  real numbers.
- **To change a built-in meal**, open it and tap **Make my own version**. The
  original is switched off when you save.
- **A meal well over your goals** will hardly ever be picked by the planner.
  Tap the day and choose it yourself when you want it.
- Deleting a meal leaves it in weeks you've already planned.

Your meals are saved with your plans, so they're in the backup file and
**Reset** leaves them alone.

**In the code**, for a meal that should ship with the app: copy a meal in `js/meals.js`, give it a new `id`, and change the ingredients:

```js
{
  id: "chk_my_meal", name: "My chicken thing", protein: "chicken",
  minutes: 30, leftovers: true,
  blurb: "One line about it.",
  ing: [
    ["chicken_breast", 1, "optional prep note"],   // amounts for 2 servings
    ["brown_rice", 0.5],
    ["broccoli", 1]
  ],
  steps: ["Step one.", "Step two."],
  tip: "Optional."
}
```

`protein` is one of `chicken`, `turkey`, `beef`, `steak`, `pork`, `salmon`,
`seafood`, `eggs` (`beef`, `steak` and `pork` count as red meat). Add
`slow: 8` for 8 hours in the slow cooker; `minutes` is then the hands-on part. An ingredient that isn't in
`js/foods.js` needs adding there first, with its per-100 g numbers and the
unit you want to shop in. Run the tests afterward: they check every
ingredient exists and every starter meal meets the default goals.

## Files

```
index.html            markup only
style.css             all styling; colour tokens at the top
js/foods.js           the ingredient table: USDA nutrition, units, aisles
js/meals.js           the meal library
js/plan.js            the rules: macros, leftovers linking, generator, groceries
js/app.js             screens, taps and storage
sw.js                 offline cache
manifest.webmanifest  makes it installable as a home-screen app
icon.svg              app icon; apple-touch-icon.png is the iPhone copy
test/logic.mjs        the rules, checked across hundreds of random weeks
```

## Running it

Double-click `index.html`. Offline mode only turns on once it's served over
https (below).

Tests: `node test/logic.mjs` (Node 22+, nothing to install).

## Putting it on your phone

Same as Iron Ledger: GitHub Pages.

```bash
git init
git add .
git commit -m "Supper Ledger"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

On GitHub: **Settings → Pages → Deploy from a branch → `main` / `/ (root)`**.
A minute later it's live at `https://<you>.github.io/<repo>/`. Open that on
the phone, then **Share → Add to Home Screen** (iPhone, in Safari) or
**⋮ → Install app** (Android).

Install it before planning anything. On iPhone, the home-screen app has
its own storage, separate from Safari's.

### After you change a file

Bump the version at the top of `sw.js` (`supper-ledger-v2` → `v3`), or phones
will keep serving the old copy. Your plans aren't affected.

## Keeping your data

Plans live in this browser only. **Settings → Save backup** writes everything
to one `.json` file (on a phone it opens the share sheet); **Restore** reads it
back on any device.
