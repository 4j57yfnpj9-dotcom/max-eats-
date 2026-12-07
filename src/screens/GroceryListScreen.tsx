import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { darkTheme, fontFamily, radius, spacing } from '../theme';
import { Card } from '../components/Card';
import { GroceryItem, useGroceryList } from '../context/GroceryListContext';
import { Aisle, aisleOrder, getAisle } from '../utils/groceryAisles';

// Icons are a display detail, so they live here with the screen rather than
// in utils/groceryAisles.ts (which only knows how to sort).
const AISLE_ICONS: Record<Aisle, keyof typeof Ionicons.glyphMap> = {
  Produce: 'leaf-outline',
  'Bread & Bakery': 'pizza-outline',
  'Dairy, Eggs & Tofu': 'egg-outline',
  'Pasta, Rice & Grains': 'restaurant-outline',
  'Pantry & Canned': 'file-tray-stacked-outline',
  'Sauces & Condiments': 'water-outline',
  'Spices & Oils': 'flask-outline',
  'Baking & Sweets': 'ice-cream-outline',
  'Nuts & Seeds': 'nutrition-outline',
  Frozen: 'snow-outline',
  Other: 'basket-outline',
};

// Turns the flat list into [{ aisle, items }] in store-walk order, skipping
// empty aisles. Within each aisle, checked items sink to the bottom so what
// you still need stays at the top.
function groupByAisle(items: GroceryItem[]) {
  return aisleOrder
    .map((aisle) => ({
      aisle,
      items: items
        .filter((item) => getAisle(item.name) === aisle)
        .sort((a, b) => Number(a.checked) - Number(b.checked)),
    }))
    .filter((group) => group.items.length > 0);
}

export function GroceryListScreen() {
  const navigation = useNavigation();
  const { items, toggleChecked, removeItem, clearChecked } = useGroceryList();

  const checkedCount = items.filter((item) => item.checked).length;
  const groups = groupByAisle(items);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color={darkTheme.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Grocery List</Text>
        <Pressable onPress={clearChecked} hitSlop={8} disabled={checkedCount === 0}>
          <Text style={[styles.clearLabel, checkedCount === 0 && styles.clearLabelDisabled]}>
            Clear done
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cart-outline" size={40} color={darkTheme.textMuted} />
            <Text style={styles.emptyTitle}>Your list is empty</Text>
            <Text style={styles.emptySubtitle}>
              Add ingredients from a recipe, or send a whole week from your Meal Plan.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.summary}>
              {checkedCount} of {items.length} items in your cart
            </Text>
            <View style={styles.progressTrack}>
              <View
                style={[styles.progressFill, { width: `${(checkedCount / items.length) * 100}%` }]}
              />
            </View>

            {groups.map((group) => (
              <View key={group.aisle} style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={styles.sectionIcon}>
                    <Ionicons name={AISLE_ICONS[group.aisle]} size={15} color={darkTheme.accentBright} />
                  </View>
                  <Text style={styles.sectionTitle}>{group.aisle}</Text>
                  <Text style={styles.sectionCount}>{group.items.length}</Text>
                </View>

                <Card theme={darkTheme} style={styles.listCard}>
                  {group.items.map((item, index) => (
                    <Pressable
                      key={item.id}
                      style={[styles.row, index > 0 && styles.rowBorder]}
                      onPress={() => toggleChecked(item.id)}
                    >
                      <View style={styles.rowLeft}>
                        <Ionicons
                          name={item.checked ? 'checkmark-circle' : 'ellipse-outline'}
                          size={22}
                          color={item.checked ? darkTheme.accentBright : darkTheme.textMuted}
                        />
                        <View style={styles.rowText}>
                          <Text style={[styles.itemName, item.checked && styles.itemNameChecked]}>
                            {item.name}
                          </Text>
                          {item.quantity ? (
                            <Text style={styles.itemQuantity}>{item.quantity}</Text>
                          ) : null}
                        </View>
                      </View>
                      <Pressable onPress={() => removeItem(item.id)} hitSlop={8}>
                        <Ionicons name="close" size={18} color={darkTheme.textMuted} />
                      </Pressable>
                    </Pressable>
                  ))}
                </Card>
              </View>
            ))}
          </>
        )}
      </ScrollView>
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
    gap: spacing.md,
  },
  headerTitle: {
    flex: 1,
    fontFamily: fontFamily.headingBold,
    fontSize: 18,
    color: darkTheme.text,
    textAlign: 'center',
  },
  clearLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 14,
    color: darkTheme.accentBright,
  },
  clearLabelDisabled: {
    opacity: 0.4,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  summary: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: darkTheme.textMuted,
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
    backgroundColor: darkTheme.accentBright,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  sectionIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: darkTheme.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    flex: 1,
    fontFamily: fontFamily.headingBold,
    fontSize: 16,
    color: darkTheme.text,
  },
  sectionCount: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 13,
    color: darkTheme.textMuted,
  },
  listCard: {
    padding: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.md,
  },
  rowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: darkTheme.border,
  },
  rowLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
  },
  itemName: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 15,
    color: darkTheme.text,
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: darkTheme.textMuted,
  },
  itemQuantity: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: darkTheme.textMuted,
    marginTop: 1,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: spacing.xl * 2,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontFamily: fontFamily.headingBold,
    fontSize: 18,
    color: darkTheme.text,
  },
  emptySubtitle: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: darkTheme.textMuted,
    textAlign: 'center',
  },
});
