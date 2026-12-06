import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { darkTheme, fontFamily, radius, spacing } from '../theme';
import { getGreeting } from '../utils/getGreeting';
import { todaysRecommendation, quickPickTags, Tag } from '../data/recipes';
import { exploreCategories } from '../data/categories';
import { HeroRecipeCard } from '../components/HeroRecipeCard';
import { QuickPickTile } from '../components/QuickPickTile';
import { CategoryCard } from '../components/CategoryCard';
import { Chip } from '../components/Chip';
import { HomeStackParamList } from '../navigation/HomeStackNavigator';
import { RootTabParamList } from '../navigation/TabNavigator';
import { useNotifications } from '../context/NotificationsContext';
import { useMealPlan, TOTAL_SLOTS } from '../context/MealPlanContext';
import { PressableScale } from '../components/PressableScale';

// Composite because this screen needs to navigate both within its own Home
// stack (RecipeDetail, RecipeList, Notifications) and out to sibling tabs
// (Profile, Saved) for the hamburger menu — same pattern as AddMealScreen's
// handleViewFullRecipe, just the reverse direction.
type HomeScreenNavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<HomeStackParamList, 'HomeMain'>,
  BottomTabNavigationProp<RootTabParamList>
>;

type MenuItem = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
};

// Maps each Quick Pick tag to the icon shown on its tile. Kept next to the
// screen that uses it, since icon choice is a presentation detail, not data.
function getQuickPickIcon(tag: Tag, color: string) {
  switch (tag) {
    case 'High Protein':
      return <Ionicons name="nutrition-outline" size={22} color={color} />;
    case 'Under 30 Min':
      return <Ionicons name="time-outline" size={22} color={color} />;
    case 'Gluten Free':
      return <MaterialCommunityIcons name="barley" size={22} color={color} />;
    case 'Meal Prep':
      return <Ionicons name="cube-outline" size={22} color={color} />;
  }
}

export function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { unreadCount } = useNotifications();
  const { plannedCount } = useMealPlan();
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(false);

  function toggleTag(tag: Tag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function submitSearch() {
    if (!searchQuery.trim()) return;
    navigation.navigate('RecipeList', {
      title: `"${searchQuery.trim()}"`,
      query: searchQuery.trim(),
      tags: selectedTags.length > 0 ? selectedTags : undefined,
    });
  }

  const menuItems: MenuItem[] = [
    {
      label: 'Profile',
      icon: 'person-outline',
      onPress: () => navigation.navigate('Profile', { screen: 'ProfileMain' }),
    },
    { label: 'Saved', icon: 'bookmark-outline', onPress: () => navigation.navigate('Saved') },
    { label: 'Notifications', icon: 'notifications-outline', onPress: () => navigation.navigate('Notifications') },
    { label: 'Meal Plan', icon: 'calendar-outline', onPress: () => navigation.navigate('MealPlan') },
    { label: 'Grocery List', icon: 'cart-outline', onPress: () => navigation.navigate('GroceryList') },
  ];

  function handleMenuItemPress(item: MenuItem) {
    setMenuVisible(false);
    item.onPress();
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <Pressable hitSlop={8} onPress={() => setMenuVisible(true)}>
            <Ionicons name="menu-outline" size={26} color={darkTheme.text} />
          </Pressable>
          <Pressable
            hitSlop={8}
            style={styles.bellWrap}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications-outline" size={24} color={darkTheme.text} />
            {unreadCount > 0 && <View style={styles.unreadDot} />}
          </Pressable>
        </View>

        <Modal
          visible={menuVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setMenuVisible(false)}
        >
          <Pressable style={styles.menuBackdrop} onPress={() => setMenuVisible(false)}>
            <Pressable style={styles.menuCard} onPress={() => {}}>
              {menuItems.map((item) => (
                <Pressable
                  key={item.label}
                  style={styles.menuRow}
                  onPress={() => handleMenuItemPress(item)}
                >
                  <Ionicons name={item.icon} size={18} color={darkTheme.text} />
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </Pressable>
          </Pressable>
        </Modal>

        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.welcome}>welcome back 🌿</Text>

        <View style={styles.searchBar}>
          <Pressable hitSlop={8} onPress={submitSearch}>
            <Ionicons name="search" size={18} color={darkTheme.textMuted} />
          </Pressable>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={submitSearch}
            returnKeyType="search"
            placeholder="Search recipes..."
            placeholderTextColor={darkTheme.textMuted}
            style={styles.searchInput}
          />
          <Pressable hitSlop={8} onPress={() => setFiltersVisible((prev) => !prev)}>
            <Ionicons
              name="options-outline"
              size={18}
              color={selectedTags.length > 0 ? darkTheme.accent : darkTheme.textMuted}
            />
          </Pressable>
        </View>

        {filtersVisible && (
          <View style={styles.inlineFilterRow}>
            {quickPickTags.map((tag) => (
              <Chip
                key={tag}
                label={tag}
                theme={darkTheme}
                selected={selectedTags.includes(tag)}
                onPress={() => toggleTag(tag)}
              />
            ))}
          </View>
        )}

        <View style={styles.heroWrap}>
          <HeroRecipeCard
            recipe={todaysRecommendation}
            onPress={() =>
              navigation.navigate('RecipeDetail', { recipeId: todaysRecommendation.id })
            }
          />
        </View>

        {/* "Plan your week" entry card, with a progress bar for the week. */}
        <PressableScale onPress={() => navigation.navigate('MealPlan')} style={styles.planCard}>
          <View style={styles.planIcon}>
            <Ionicons name="calendar" size={22} color={darkTheme.accentBright} />
          </View>
          <View style={styles.planText}>
            <Text style={styles.planTitle}>
              {plannedCount === 0 ? 'Plan your week' : 'Your week'}
            </Text>
            <Text style={styles.planSubtitle}>
              {plannedCount === 0
                ? 'Breakfast, lunch and dinner — in one tap'
                : `${plannedCount} of ${TOTAL_SLOTS} meals planned`}
            </Text>
            <View style={styles.planTrack}>
              <View
                style={[styles.planFill, { width: `${(plannedCount / TOTAL_SLOTS) * 100}%` }]}
              />
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={darkTheme.textMuted} />
        </PressableScale>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Quick Picks</Text>
          <Pressable
            onPress={() =>
              navigation.navigate('RecipeList', {
                title: selectedTags.length > 0 ? selectedTags.join(', ') : 'Quick Picks',
                tags: selectedTags.length > 0 ? selectedTags : undefined,
              })
            }
          >
            <Text style={styles.viewAll}>View all</Text>
          </Pressable>
        </View>
        <View style={styles.tileRow}>
          {quickPickTags.map((tag) => {
            const selected = selectedTags.includes(tag);
            const iconColor = selected ? darkTheme.card : darkTheme.accent;
            return (
              <QuickPickTile
                key={tag}
                label={tag}
                icon={getQuickPickIcon(tag, iconColor)}
                theme={darkTheme}
                selected={selected}
                onPress={() => toggleTag(tag)}
              />
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Explore</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.categoryRow}>
            {exploreCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                theme={darkTheme}
                onPress={() =>
                  navigation.navigate('RecipeList', {
                    title: category.label,
                    category: category.id,
                  })
                }
              />
            ))}
          </View>
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: darkTheme.background,
  },
  content: {
    padding: spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  bellWrap: {
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: darkTheme.accent,
    borderWidth: 2,
    borderColor: darkTheme.background,
  },
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  menuCard: {
    position: 'absolute',
    top: 56,
    left: spacing.lg,
    minWidth: 200,
    backgroundColor: darkTheme.card,
    borderRadius: radius.button,
    paddingVertical: spacing.xs,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  menuLabel: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: darkTheme.text,
  },
  inlineFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  greeting: {
    fontFamily: fontFamily.headingBold,
    fontSize: 26,
    color: darkTheme.text,
  },
  welcome: {
    fontFamily: fontFamily.body,
    fontSize: 16,
    color: darkTheme.textMuted,
    marginTop: spacing.xs,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: darkTheme.card,
    borderColor: darkTheme.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: 16,
    color: darkTheme.text,
  },
  heroWrap: {
    marginTop: spacing.lg,
  },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: darkTheme.card,
    borderColor: darkTheme.border,
    borderWidth: StyleSheet.hairlineWidth,
  },
  planIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: darkTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planText: {
    flex: 1,
  },
  planTitle: {
    fontFamily: fontFamily.headingBold,
    fontSize: 17,
    color: darkTheme.text,
  },
  planSubtitle: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: darkTheme.textMuted,
    marginTop: 2,
  },
  planTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(237, 237, 226, 0.08)',
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  planFill: {
    height: '100%',
    backgroundColor: darkTheme.accentBright,
  },
  sectionTitle: {
    fontFamily: fontFamily.headingBold,
    fontSize: 18,
    color: darkTheme.text,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  viewAll: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 14,
    color: darkTheme.accent,
  },
  tileRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
});
