import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Recipe } from '../data/recipes';
import { darkTheme, palette, fontFamily, radius, spacing } from '../theme';
import { useFavorites } from '../context/FavoritesContext';
import { PressableScale } from './PressableScale';
import { ImagePlaceholder } from './ImagePlaceholder';

type HeroRecipeCardProps = {
  recipe: Recipe;
  eyebrow?: string; // the small label above the title, e.g. "Today's pick"
  onPress?: () => void;
};

// The big, photo-first card at the top of Home. The photo fills the whole
// card and the text sits on top of it — the "magazine cover" look that
// premium apps use for the one thing they want you to notice first.
export function HeroRecipeCard({ recipe, eyebrow = "Today's pick", onPress }: HeroRecipeCardProps) {
  const { isRecipeFavorite, toggleRecipeFavorite } = useFavorites();
  const isFavorite = isRecipeFavorite(recipe.id);
  const subtitle = recipe.subtitle ?? `${recipe.tags[0]} • ${recipe.minutes} min`;

  return (
    <PressableScale onPress={onPress} style={styles.card}>
      {recipe.image ? (
        <Image source={recipe.image} style={styles.photo} resizeMode="cover" />
      ) : (
        <ImagePlaceholder theme={darkTheme} style={styles.photo} />
      )}

      {/* Dark fade at the bottom so the white text is always readable. */}
      <LinearGradient
        colors={['transparent', 'rgba(17, 26, 20, 0.55)', 'rgba(17, 26, 20, 0.95)']}
        locations={[0.35, 0.65, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.topRow}>
        {recipe.isNew ? (
          <View style={styles.newPill}>
            <Text style={styles.newLabel}>NEW</Text>
          </View>
        ) : (
          <View />
        )}
        <Pressable
          onPress={() => toggleRecipeFavorite(recipe.id)}
          hitSlop={8}
          style={styles.heartButton}
        >
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={20}
            color={isFavorite ? palette.leafBright : palette.cream}
          />
        </Pressable>
      </View>

      <View style={styles.textBlock}>
        <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>
        <Text style={styles.title}>{recipe.title}</Text>
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={14} color={palette.cream} />
          <Text style={styles.meta}>{subtitle}</Text>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 340,
    borderRadius: radius.card,
    overflow: 'hidden',
    justifyContent: 'space-between',
    backgroundColor: palette.cardGreen,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  // Explicit full size (not absoluteFill) so the photo is fitted to the
  // card on web too, instead of drawing at its original pixel size.
  photo: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  newPill: {
    backgroundColor: palette.leafBright,
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  newLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 11,
    letterSpacing: 1,
    color: palette.forestGreen,
  },
  // A frosted-looking circle so the heart reads on any photo.
  heartButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(17, 26, 20, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    padding: spacing.lg,
  },
  eyebrow: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: palette.leafBright,
  },
  title: {
    fontFamily: fontFamily.headingBold,
    fontSize: 28,
    lineHeight: 34,
    color: palette.cream,
    marginTop: spacing.xs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  meta: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    color: 'rgba(242, 241, 231, 0.85)',
  },
});
