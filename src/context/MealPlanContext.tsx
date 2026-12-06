import { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { recipes } from '../data/recipes';

// The three meals we plan for each day. (Snacks/desserts can come later.)
export type MealSlot = 'breakfast' | 'lunch' | 'dinner';
export const mealSlots: MealSlot[] = ['breakfast', 'lunch', 'dinner'];

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export const weekDays: { key: DayKey; short: string; long: string }[] = [
  { key: 'mon', short: 'Mon', long: 'Monday' },
  { key: 'tue', short: 'Tue', long: 'Tuesday' },
  { key: 'wed', short: 'Wed', long: 'Wednesday' },
  { key: 'thu', short: 'Thu', long: 'Thursday' },
  { key: 'fri', short: 'Fri', long: 'Friday' },
  { key: 'sat', short: 'Sat', long: 'Saturday' },
  { key: 'sun', short: 'Sun', long: 'Sunday' },
];

// Today's key. JavaScript counts Sunday as 0, so we shift it to match our list.
export function getTodayKey(): DayKey {
  const jsDay = new Date().getDay(); // 0 = Sunday … 6 = Saturday
  return weekDays[(jsDay + 6) % 7].key;
}

// The plan only stores recipe *ids* (e.g. "lemon-chickpea-power-bowl"), not
// whole recipes — small to save, and always up to date with the recipe data.
export type WeekPlan = Partial<Record<DayKey, Partial<Record<MealSlot, string>>>>;

type MealPlanContextValue = {
  plan: WeekPlan;
  plannedCount: number; // how many of the 21 slots are filled
  setMeal: (day: DayKey, slot: MealSlot, recipeId: string) => void;
  removeMeal: (day: DayKey, slot: MealSlot) => void;
  autoFillWeek: () => void;
  clearWeek: () => void;
};

const MealPlanContext = createContext<MealPlanContextValue | null>(null);

const STORAGE_KEY = 'verdant.mealPlan';
export const TOTAL_SLOTS = weekDays.length * mealSlots.length; // 21

// Fills every empty slot with a random recipe of the right meal type,
// avoiding repeats within the week where possible. Slots the user already
// picked are left alone.
function fillEmptySlots(current: WeekPlan): WeekPlan {
  const next: WeekPlan = {};
  const used = new Set<string>();
  for (const day of weekDays) {
    for (const slot of mealSlots) {
      const id = current[day.key]?.[slot];
      if (id) used.add(id);
    }
  }

  for (const day of weekDays) {
    next[day.key] = { ...current[day.key] };
    for (const slot of mealSlots) {
      if (next[day.key]![slot]) continue;
      const options = recipes.filter((recipe) => recipe.category === slot);
      const fresh = options.filter((recipe) => !used.has(recipe.id));
      const pool = fresh.length > 0 ? fresh : options;
      if (pool.length === 0) continue;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      next[day.key]![slot] = pick.id;
      used.add(pick.id);
    }
  }
  return next;
}

// Shared, saved-on-device weekly meal plan — same pattern as
// FavoritesContext and GroceryListContext.
export function MealPlanProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<WeekPlan>({});
  const hasLoaded = useRef(false);

  // 1) Load the saved plan once, when the app starts.
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) setPlan(JSON.parse(stored));
      } finally {
        hasLoaded.current = true;
      }
    })();
  }, []);

  // 2) Save it again whenever it changes (but not before it has loaded,
  //    or we'd overwrite the saved plan with an empty one).
  useEffect(() => {
    if (!hasLoaded.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  }, [plan]);

  const value = useMemo<MealPlanContextValue>(() => {
    const plannedCount = weekDays.reduce(
      (total, day) => total + mealSlots.filter((slot) => plan[day.key]?.[slot]).length,
      0
    );
    return {
      plan,
      plannedCount,
      setMeal: (day, slot, recipeId) =>
        setPlan((prev) => ({ ...prev, [day]: { ...prev[day], [slot]: recipeId } })),
      removeMeal: (day, slot) =>
        setPlan((prev) => {
          const dayPlan = { ...prev[day] };
          delete dayPlan[slot];
          return { ...prev, [day]: dayPlan };
        }),
      autoFillWeek: () => setPlan((prev) => fillEmptySlots(prev)),
      clearWeek: () => setPlan({}),
    };
  }, [plan]);

  return <MealPlanContext.Provider value={value}>{children}</MealPlanContext.Provider>;
}

export function useMealPlan() {
  const context = useContext(MealPlanContext);
  if (!context) {
    throw new Error('useMealPlan must be used within a MealPlanProvider');
  }
  return context;
}
