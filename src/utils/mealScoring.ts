import { Recipe } from '../data/recipes';
import { RestaurantTag } from '../data/restaurants';

// ---------------------------------------------------------------------------
// The "brain" behind Plan my week. Kept separate from any screen so the rules
// are easy to read, test and — later — replace with an AI model.
//
// How it works, in two steps:
//   1. FILTER: recipes that break a dietary preference are never picked.
//   2. SCORE:  every remaining recipe earns points for being a good fit;
//              the planner then picks from the highest scorers.
// ---------------------------------------------------------------------------

export type PlanningContext = {
  slot: 'breakfast' | 'lunch' | 'dinner';
  isWeeknight: boolean; // Monday–Friday
  isSunday: boolean;
  favoriteRecipeIds: string[];
};

// --- Step 1: dietary filter -------------------------------------------------

// Words that mean an ingredient comes from an animal. Recipes aren't tagged
// "vegan" yet, so we check ingredient names instead. This is a best guess
// ("heuristic") — tagging each recipe properly would be the long-term fix.
const ANIMAL_PRODUCTS = [
  'egg', 'eggs', 'cheese', 'feta', 'parmesan', 'mozzarella', 'cheddar', 'ricotta',
  'halloumi', 'paneer', 'yogurt', 'yoghurt', 'milk', 'butter', 'cream', 'ghee',
  'honey', 'mayonnaise', 'mayo', 'whey', 'goat',
];

// Plant-based versions that are fine for vegans ("coconut milk", "vegan cheese").
const PLANT_WORDS = ['coconut', 'oat', 'almond', 'soy', 'cashew', 'peanut', 'plant', 'vegan', 'nut', 'rice'];

export function isLikelyVegan(recipe: Recipe): boolean {
  return (recipe.ingredients ?? []).every((ingredient) => {
    const words = ingredient.name.toLowerCase().split(/[^a-z]+/);
    // Whole-word match, so "butternut squash" doesn't count as butter.
    return words.every((word, index) => {
      if (!ANIMAL_PRODUCTS.includes(word)) return true;
      return PLANT_WORDS.includes(words[index - 1]); // e.g. "coconut milk"
    });
  });
}

export function matchesDiet(recipe: Recipe, preferences: RestaurantTag[]): boolean {
  if (preferences.includes('Gluten Free') && !recipe.tags.includes('Gluten Free')) return false;
  if (preferences.includes('Vegan') && !isLikelyVegan(recipe)) return false;
  // 'Vegetarian': every Verdant recipe already is. 'Organic': not tracked on recipes.
  return true;
}

// --- Step 2: scoring ---------------------------------------------------------

export type PickReason = 'favorite' | 'quick' | 'mealPrep';

// Points for each reason. Change these numbers to change the planner's taste.
const POINTS: Record<PickReason, number> = {
  favorite: 3,
  quick: 2,
  mealPrep: 2,
};

// Which reasons apply to this recipe in this slot, best first.
export function reasonsFor(recipe: Recipe, context: PlanningContext): PickReason[] {
  const reasons: PickReason[] = [];
  if (context.favoriteRecipeIds.includes(recipe.id)) reasons.push('favorite');
  if (context.slot === 'dinner' && context.isWeeknight && recipe.tags.includes('Under 30 Min')) {
    reasons.push('quick');
  }
  if (context.isSunday && recipe.tags.includes('Meal Prep')) reasons.push('mealPrep');
  return reasons;
}

function scoreRecipe(recipe: Recipe, context: PlanningContext): number {
  const points = reasonsFor(recipe, context).reduce((total, reason) => total + POINTS[reason], 0);
  // A little randomness (0–1.5) so two plans in a row aren't identical.
  return points + Math.random() * 1.5;
}

// Picks one recipe for a slot. `options` should already be filtered to the
// right meal type; `used` holds ids already in this week's plan.
export function pickRecipe(
  options: Recipe[],
  context: PlanningContext,
  used: Set<string>,
  preferences: RestaurantTag[]
): Recipe | undefined {
  const allowed = options.filter((recipe) => matchesDiet(recipe, preferences));
  // Prefer recipes not used yet this week; repeat only if we run out.
  const fresh = allowed.filter((recipe) => !used.has(recipe.id));
  const pool = fresh.length > 0 ? fresh : allowed;
  if (pool.length === 0) return undefined;

  // Rank by score, then choose randomly among the top 3 — good fits, but
  // still some variety.
  // Score each recipe ONCE, then sort. (Scoring inside the sort would roll
  // new random numbers on every comparison and scramble the order.)
  const ranked = pool
    .map((recipe) => ({ recipe, score: scoreRecipe(recipe, context) }))
    .sort((a, b) => b.score - a.score);
  const top = ranked.slice(0, 3);
  return top[Math.floor(Math.random() * top.length)].recipe;
}

// --- Labels shown in the UI -----------------------------------------------

export const REASON_LABELS: Record<PickReason, { text: string; icon: 'heart' | 'flash' | 'cube' }> = {
  favorite: { text: 'Your favorite', icon: 'heart' },
  quick: { text: 'Quick weeknight', icon: 'flash' },
  mealPrep: { text: 'Sunday meal prep', icon: 'cube' },
};
