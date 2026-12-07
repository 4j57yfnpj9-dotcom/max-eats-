// Sorts grocery items into store aisles, so the shopping list follows the
// way you actually walk through a store.
//
// How it works: an ordered list of rules. Each ingredient is checked against
// the rules from top to bottom, and the FIRST rule that matches wins. Order
// matters — e.g. "peanut butter" must hit Sauces before Dairy sees "butter",
// and "frozen peas" must hit Frozen before Produce sees "peas".

export type Aisle =
  | 'Produce'
  | 'Dairy, Eggs & Tofu'
  | 'Bread & Bakery'
  | 'Pasta, Rice & Grains'
  | 'Pantry & Canned'
  | 'Sauces & Condiments'
  | 'Spices & Oils'
  | 'Baking & Sweets'
  | 'Nuts & Seeds'
  | 'Frozen'
  | 'Other';

// The order aisles are shown on screen — roughly a typical store walk.
export const aisleOrder: Aisle[] = [
  'Produce',
  'Bread & Bakery',
  'Dairy, Eggs & Tofu',
  'Pasta, Rice & Grains',
  'Pantry & Canned',
  'Sauces & Condiments',
  'Spices & Oils',
  'Baking & Sweets',
  'Nuts & Seeds',
  'Frozen',
  'Other',
];

// Each rule: an aisle plus the words that send an ingredient there.
// A word matches as a whole word ("egg" won't match "eggplant").
const RULES: [Aisle, string[]][] = [
  // Special case first: would otherwise match "seeds" below.
  ['Produce', ['pomegranate seeds']],
  ['Frozen', ['frozen', 'edamame']],
  [
    'Spices & Oils',
    [
      'oil', 'salt', 'cumin', 'paprika', 'cinnamon', 'turmeric', 'nutmeg', 'garam masala',
      'curry powder', 'chili powder', 'garlic powder', 'cayenne', 'flakes', 'saffron',
      'herbes de provence', "za'atar", 'pumpkin spice', 'spice mix', 'oregano',
    ],
  ],
  [
    'Sauces & Condiments',
    [
      'sauce', 'salsa', 'ketchup', 'mustard', 'mayonnaise', 'dressing', 'glaze', 'pesto',
      'paste', 'gochujang', 'sriracha', 'tamari', 'hummus', 'guacamole', 'tahini', 'syrup',
      'honey', 'peanut butter', 'broth', 'wine', 'curry base', 'vinegar',
    ],
  ],
  [
    'Pantry & Canned',
    [
      'can', 'coconut milk', 'coconut cream', 'crushed tomatoes', 'diced tomatoes', 'beans',
      'chickpeas', 'lentils', 'olives', 'artichoke hearts', 'purée', 'jackfruit',
      'corn kernels', 'fried onions', 'tortilla chips',
    ],
  ],
  [
    'Pasta, Rice & Grains',
    [
      'noodles', 'pasta', 'spaghetti', 'gnocchi', 'couscous', 'quinoa', 'rice', 'oats',
      'farro', 'polenta', 'granola', 'shells', 'ziti',
    ],
  ],
  [
    'Bread & Bakery',
    [
      'bread', 'breadcrumbs', 'baguette', 'bagel', 'buns', 'muffin', 'tortillas', 'naan',
      'pita', 'flatbread', 'pie crust',
    ],
  ],
  [
    'Baking & Sweets',
    ['flour', 'sugar', 'baking powder', 'cocoa', 'chocolate', 'chocolate chips', 'vanilla', 'matcha', 'dates', 'raisins'],
  ],
  ['Nuts & Seeds', ['almonds', 'walnuts', 'peanuts', 'pine nuts', 'seeds']],
  [
    'Dairy, Eggs & Tofu',
    [
      'cheese', 'mozzarella', 'cheddar', 'milk', 'yogurt', 'butter', 'cream', 'sour cream',
      'egg', 'eggs', 'tofu',
    ],
  ],
  [
    'Produce',
    [
      'avocado', 'avocados', 'kale', 'potato', 'potatoes', 'apple', 'apples', 'arugula',
      'banana', 'bananas', 'basil', 'beets', 'pepper', 'peppers', 'blueberries', 'berries',
      'broccoli', 'cabbage', 'carrot', 'carrots', 'cauliflower', 'celery', 'tomato',
      'tomatoes', 'cilantro', 'cucumber', 'eggplant', 'garlic', 'ginger', 'chives', 'lemon',
      'lime', 'zest', 'mint', 'mushrooms', 'onion', 'scallions', 'parsley', 'peach', 'radish',
      'spinach', 'lettuce', 'rosemary', 'squash', 'zucchini', 'peas', 'sprouts', 'fruit',
      'vegetables', 'pomegranate', 'pineapple', 'mango', 'jalapeños', 'slaw',
    ],
  ],
];

// True if `phrase` appears in `text` as whole words.
function containsWords(text: string, phrase: string) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^\\p{L}])${escaped}($|[^\\p{L}])`, 'u').test(text);
}

export function getAisle(ingredientName: string): Aisle {
  const name = ingredientName.toLowerCase();
  for (const [aisle, words] of RULES) {
    if (words.some((word) => containsWords(name, word))) return aisle;
  }
  return 'Other';
}
