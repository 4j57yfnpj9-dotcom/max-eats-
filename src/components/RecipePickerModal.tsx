import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { recipes, MealCategory } from '../data/recipes';
import { darkTheme, fontFamily, radius, spacing } from '../theme';
import { ImagePlaceholder } from './ImagePlaceholder';
import { PressableScale } from './PressableScale';

type RecipePickerModalProps = {
  visible: boolean;
  category: MealCategory | null; // which meal type to show (null = closed)
  title: string;
  onPick: (recipeId: string) => void;
  onClose: () => void;
};

// A full-screen sheet listing recipes of one meal type, so the user can
// choose what goes into a meal plan slot.
export function RecipePickerModal({ visible, category, title, onPick, onClose }: RecipePickerModalProps) {
  const options = recipes.filter((recipe) => recipe.category === category);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Pressable onPress={onClose} hitSlop={8} style={styles.closeButton}>
            <Ionicons name="close" size={22} color={darkTheme.text} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.list}>
          {options.map((recipe) => (
            <PressableScale key={recipe.id} onPress={() => onPick(recipe.id)} style={styles.row}>
              {recipe.image ? (
                <Image source={recipe.image} style={styles.thumb} resizeMode="cover" />
              ) : (
                <ImagePlaceholder theme={darkTheme} style={styles.thumb} />
              )}
              <View style={styles.rowText}>
                <Text style={styles.rowTitle} numberOfLines={2}>
                  {recipe.title}
                </Text>
                <Text style={styles.rowMeta}>
                  {recipe.minutes} min{recipe.tags[0] ? ` • ${recipe.tags[0]}` : ''}
                </Text>
              </View>
              <Ionicons name="add-circle" size={26} color={darkTheme.accentBright} />
            </PressableScale>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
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
    paddingVertical: spacing.md,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: 22,
    color: darkTheme.text,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: darkTheme.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: darkTheme.card,
    borderColor: darkTheme.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.button,
    padding: spacing.sm,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  rowText: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: fontFamily.headingBold,
    fontSize: 15,
    color: darkTheme.text,
  },
  rowMeta: {
    fontFamily: fontFamily.body,
    fontSize: 13,
    color: darkTheme.textMuted,
    marginTop: 2,
  },
});
