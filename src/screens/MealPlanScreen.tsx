import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../navigation/HomeStackNavigator';
import { recipes, Recipe } from '../data/recipes';
import { darkTheme, palette, fontFamily, radius, spacing } from '../theme';
import {
  DayKey,
  MealSlot,
  TOTAL_SLOTS,
  getTodayKey,
  mealSlots,
  useMealPlan,
  weekDays,
} from '../context/MealPlanContext';
import { useGroceryList } from '../context/GroceryListContext';
import { useUserProfile } from '../context/UserProfileContext';
import { useFavorites } from '../context/FavoritesContext';
import { REASON_LABELS, reasonsFor } from '../utils/mealScoring';
import { PressableScale } from '../components/PressableScale';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import { RecipePickerModal } from '../components/RecipePickerModal';

type MealPlanNavigationProp = NativeStackNavigationProp<HomeStackParamList, 'MealPlan'>;

const SLOT_INFO: Record<MealSlot, { label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  breakfast: { label: 'Breakfast', icon: 'sunny-outline' },
  lunch: { label: 'Lunch', icon: 'partly-sunny-outline' },
  dinner: { label: 'Dinner', icon: 'moon-outline' },
};

// A small label under a planned meal explaining why it's a good pick,
// e.g. "One of your favorites". Shows nothing if no reason applies.
function ReasonChip({
  recipe,
  slot,
  day,
  favoriteRecipeIds,
}: {
  recipe: Recipe;
  slot: MealSlot;
  day: DayKey;
  favoriteRecipeIds: string[];
}) {
  const [reason] = reasonsFor(recipe, {
    slot,
    isWeeknight: !['sat', 'sun'].includes(day),
    isSunday: day === 'sun',
    favoriteRecipeIds,
  });
  if (!reason) return null;
  const label = REASON_LABELS[reason];
  return (
    <View style={styles.reasonChip}>
      <Ionicons name={label.icon} size={11} color={darkTheme.accentBright} />
      <Text style={styles.reasonText}>{label.text}</Text>
    </View>
  );
}

function findRecipe(id?: string) {
  return id ? recipes.find((recipe) => recipe.id === id) : undefined;
}

export function MealPlanScreen() {
  const navigation = useNavigation<MealPlanNavigationProp>();
  const { plan, plannedCount, setMeal, removeMeal, autoFillWeek, clearWeek } = useMealPlan();
  const { items, addIngredients } = useGroceryList();
  const { dietaryPreferences } = useUserProfile();
  const { favoriteRecipeIds } = useFavorites();
  // Only these two affect recipes (all recipes are vegetarian; organic isn't tracked).
  const planningDiets = dietaryPreferences.filter((tag) => tag === 'Vegan' || tag === 'Gluten Free');

  const todayKey = getTodayKey();
  const [selectedDay, setSelectedDay] = useState<DayKey>(todayKey);
  // Which slot the recipe picker is open for (null = picker closed).
  const [pickingSlot, setPickingSlot] = useState<MealSlot | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const selectedDayInfo = weekDays.find((day) => day.key === selectedDay)!;

  function handlePick(recipeId: string) {
    if (pickingSlot) setMeal(selectedDay, pickingSlot, recipeId);
    setPickingSlot(null);
  }

  function handleAddToGroceries() {
    // Every ingredient from every planned meal this week.
    const plannedRecipes = weekDays.flatMap((day) =>
      mealSlots.map((slot) => findRecipe(plan[day.key]?.[slot])).filter(Boolean)
    );
    const ingredients = plannedRecipes.flatMap((recipe) => recipe!.ingredients ?? []);

    // Count what's actually new (the grocery list skips duplicates).
    const alreadyOnList = new Set(items.map((item) => item.name.toLowerCase()));
    const newNames = new Set(
      ingredients
        .map((ingredient) => ingredient.name.toLowerCase())
        .filter((name) => !alreadyOnList.has(name))
    );

    addIngredients(ingredients);
    setMessage(
      plannedRecipes.length === 0
        ? 'Plan a few meals first, then add them to your list.'
        : newNames.size === 0
          ? 'Everything for this week is already on your grocery list.'
          : `Added ${newNames.size} ingredient${newNames.size === 1 ? '' : 's'} to your grocery list.`
    );
  }

  const progress = plannedCount / TOTAL_SLOTS;
  const weekIsFull = plannedCount === TOTAL_SLOTS;

  // Empty week -> plan it. Partly planned -> fill the gaps (keeps your picks).
  // Full week -> start over with a fresh random week.
  function handleAutoPlan() {
    if (weekIsFull) clearWeek();
    autoFillWeek({ dietaryPreferences, favoriteRecipeIds });
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={darkTheme.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Meal Plan</Text>
        <Pressable onPress={clearWeek} hitSlop={8} disabled={plannedCount === 0}>
          <Text style={[styles.clearText, plannedCount === 0 && styles.disabledText]}>Clear</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>This week</Text>
        <Text style={styles.subtitle}>
          {plannedCount} of {TOTAL_SLOTS} meals planned
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>

        {/* Tells the user what "Plan my week" is basing its picks on. */}
        <View style={styles.personalNote}>
          <Ionicons name="sparkles-outline" size={14} color={darkTheme.accentBright} />
          <Text style={styles.personalNoteText}>
            {planningDiets.length > 0
              ? `Picks are ${planningDiets.join(' & ')} and favor your saved recipes.`
              : 'Picks favor your saved recipes. Set dietary preferences in Profile.'}
          </Text>
        </View>

        {/* Day picker: one pill per day, today gets a little dot. */}
        <View style={styles.dayRow}>
            {weekDays.map((day) => {
              const isSelected = day.key === selectedDay;
              const filled = mealSlots.filter((slot) => plan[day.key]?.[slot]).length;
              return (
                <PressableScale
                  key={day.key}
                  onPress={() => setSelectedDay(day.key)}
                  scaleTo={0.92}
                  containerStyle={styles.dayPillContainer}
                  style={[styles.dayPill, isSelected && styles.dayPillSelected]}
                >
                  <Text style={[styles.dayLabel, isSelected && styles.dayLabelSelected]}>
                    {day.short}
                  </Text>
                  {/* Three tiny dots = three meals; filled ones light up. */}
                  <View style={styles.dotRow}>
                    {mealSlots.map((slot, index) => (
                      <View
                        key={slot}
                        style={[
                          styles.mealDot,
                          index < filled && (isSelected ? styles.mealDotOnSelected : styles.mealDotFilled),
                        ]}
                      />
                    ))}
                  </View>
                  {day.key === todayKey && (
                    <Text style={[styles.todayTag, isSelected && styles.dayLabelSelected]}>Today</Text>
                  )}
                </PressableScale>
              );
            })}
        </View>

        <Text style={styles.dayHeading}>{selectedDayInfo.long}</Text>

        <View style={styles.slotList}>
          {mealSlots.map((slot) => {
            const recipe = findRecipe(plan[selectedDay]?.[slot]);
            const info = SLOT_INFO[slot];

            if (!recipe) {
              return (
                <PressableScale key={slot} onPress={() => setPickingSlot(slot)} style={styles.emptySlot}>
                  <View style={styles.slotIcon}>
                    <Ionicons name={info.icon} size={18} color={darkTheme.accentBright} />
                  </View>
                  <View style={styles.slotText}>
                    <Text style={styles.slotLabel}>{info.label.toUpperCase()}</Text>
                    <Text style={styles.emptyText}>Add a {info.label.toLowerCase()}</Text>
                  </View>
                  <Ionicons name="add" size={22} color={darkTheme.accentBright} />
                </PressableScale>
              );
            }

            return (
              <PressableScale
                key={slot}
                onPress={() => navigation.navigate('RecipeDetail', { recipeId: recipe.id })}
                style={styles.filledSlot}
              >
                {recipe.image ? (
                  <Image source={recipe.image} style={styles.slotPhoto} resizeMode="cover" />
                ) : (
                  <ImagePlaceholder theme={darkTheme} style={styles.slotPhoto} />
                )}
                <View style={styles.slotText}>
                  <Text style={styles.slotLabel}>{info.label.toUpperCase()}</Text>
                  <Text style={styles.recipeTitle} numberOfLines={2}>
                    {recipe.title}
                  </Text>
                  <Text style={styles.recipeMeta}>{recipe.minutes} min</Text>
                  <ReasonChip
                    recipe={recipe}
                    slot={slot}
                    day={selectedDay}
                    favoriteRecipeIds={favoriteRecipeIds}
                  />
                </View>
                <View style={styles.slotActions}>
                  <Pressable onPress={() => setPickingSlot(slot)} hitSlop={6} style={styles.iconButton}>
                    <Ionicons name="swap-horizontal" size={16} color={darkTheme.text} />
                  </Pressable>
                  <Pressable
                    onPress={() => removeMeal(selectedDay, slot)}
                    hitSlop={6}
                    style={styles.iconButton}
                  >
                    <Ionicons name="close" size={16} color={darkTheme.text} />
                  </Pressable>
                </View>
              </PressableScale>
            );
          })}
        </View>

        <PressableScale onPress={handleAutoPlan} style={styles.primaryButton}>
          <Ionicons name={weekIsFull ? 'shuffle' : 'sparkles'} size={18} color={palette.forestGreen} />
          <Text style={styles.primaryLabel}>
            {plannedCount === 0
              ? 'Plan my week for me'
              : weekIsFull
                ? 'Reshuffle the week'
                : 'Fill the empty slots'}
          </Text>
        </PressableScale>

        <PressableScale onPress={handleAddToGroceries} style={styles.secondaryButton}>
          <Ionicons name="cart-outline" size={18} color={darkTheme.text} />
          <Text style={styles.secondaryLabel}>Add week to grocery list</Text>
        </PressableScale>

        {message && (
          <Pressable style={styles.message} onPress={() => navigation.navigate('GroceryList')}>
            <Ionicons name="checkmark-circle" size={18} color={darkTheme.accentBright} />
            <Text style={styles.messageText}>{message}</Text>
            <Text style={styles.messageLink}>View</Text>
          </Pressable>
        )}
      </ScrollView>

      <RecipePickerModal
        visible={pickingSlot !== null}
        category={pickingSlot}
        title={pickingSlot ? `Choose ${SLOT_INFO[pickingSlot].label.toLowerCase()}` : ''}
        onPick={handlePick}
        onClose={() => setPickingSlot(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: darkTheme.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  headerTitle: {
    fontFamily: fontFamily.headingBold,
    fontSize: 18,
    color: darkTheme.text,
  },
  clearText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    color: darkTheme.accentBright,
  },
  disabledText: {
    color: darkTheme.textMuted,
    opacity: 0.5,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: 28,
    color: darkTheme.text,
  },
  subtitle: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: darkTheme.textMuted,
    marginTop: spacing.xs,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: darkTheme.card,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: darkTheme.accentBright,
  },
  // All seven days share the width equally, so the whole week (and
  // today) is always visible without scrolling.
  dayRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: spacing.lg,
  },
  dayPillContainer: {
    flex: 1,
  },
  dayPill: {
    minHeight: 64,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.button,
    alignItems: 'center',
    gap: 6,
    backgroundColor: darkTheme.card,
    borderColor: darkTheme.border,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dayPillSelected: {
    backgroundColor: darkTheme.accentBright,
    borderColor: darkTheme.accentBright,
  },
  dayLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 14,
    color: darkTheme.text,
  },
  dayLabelSelected: {
    color: palette.forestGreen,
  },
  todayTag: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 9,
    color: darkTheme.accentBright,
  },
  dotRow: {
    flexDirection: 'row',
    gap: 3,
  },
  mealDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(237, 237, 226, 0.15)',
  },
  mealDotFilled: {
    backgroundColor: darkTheme.accentBright,
  },
  mealDotOnSelected: {
    backgroundColor: palette.forestGreen,
  },
  dayHeading: {
    fontFamily: fontFamily.headingBold,
    fontSize: 20,
    color: darkTheme.text,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  slotList: {
    gap: spacing.md,
  },
  emptySlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(143, 182, 91, 0.35)',
  },
  slotIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: darkTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotText: {
    flex: 1,
  },
  slotLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: darkTheme.accentBright,
  },
  emptyText: {
    fontFamily: fontFamily.body,
    fontSize: 15,
    color: darkTheme.textMuted,
    marginTop: 2,
  },
  filledSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.card,
    backgroundColor: darkTheme.card,
    borderColor: darkTheme.border,
    borderWidth: StyleSheet.hairlineWidth,
  },
  slotPhoto: {
    width: 76,
    height: 76,
    borderRadius: radius.button,
  },
  recipeTitle: {
    fontFamily: fontFamily.headingBold,
    fontSize: 16,
    color: darkTheme.text,
    marginTop: 2,
  },
  personalNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  personalNoteText: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 12,
    color: darkTheme.textMuted,
  },
  reasonChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    marginTop: 6,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: radius.pill,
    backgroundColor: darkTheme.accentSoft,
  },
  reasonText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 11,
    color: darkTheme.accentBright,
  },
  recipeMeta: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: darkTheme.textMuted,
    marginTop: 2,
  },
  slotActions: {
    gap: spacing.sm,
    paddingRight: spacing.xs,
  },
  iconButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(237, 237, 226, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: darkTheme.accentBright,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    marginTop: spacing.xl,
  },
  primaryLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 16,
    color: palette.forestGreen,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: darkTheme.card,
    borderColor: darkTheme.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  secondaryLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 16,
    color: darkTheme.text,
  },
  message: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: darkTheme.accentSoft,
    borderRadius: radius.button,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  messageText: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: darkTheme.text,
  },
  messageLink: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 14,
    color: darkTheme.accentBright,
  },
});
