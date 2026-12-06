import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { palette, fontFamily, radius } from '../theme';

type RestaurantMonogramProps = {
  name: string;
  // "small" = the 64px card thumbnail, "large" = the detail screen's hero.
  size?: 'small' | 'large';
  style?: ViewStyle;
};

// Shown when a restaurant has no photo: a deep-green tile with the
// restaurant's first letter in our serif font, like a little logo.
export function RestaurantMonogram({ name, size = 'small', style }: RestaurantMonogramProps) {
  const isLarge = size === 'large';
  const letter = getInitial(name);

  return (
    <LinearGradient
      colors={[palette.moss, palette.cardGreen]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[isLarge ? styles.large : styles.small, style]}
    >
      {/* A faint leaf tucked into the corner, as decoration. */}
      <View style={isLarge ? styles.leafLarge : styles.leafSmall}>
        <Ionicons name="leaf" size={isLarge ? 120 : 36} color={palette.leafBright} />
      </View>

      {letter ? (
        <Text style={[styles.letter, { fontSize: isLarge ? 88 : 30 }]}>{letter}</Text>
      ) : (
        <Ionicons name="leaf-outline" size={isLarge ? 40 : 24} color={palette.leafBright} />
      )}
    </LinearGradient>
  );
}

// "The Kind Bowl" -> "K". Skips a leading "The"/"A" so the letter feels
// like the restaurant's real name. Returns null if there's no letter at all.
function getInitial(name: string) {
  const words = name.trim().split(/\s+/);
  const skip = ['the', 'a', 'an'];
  const mainWord = words.length > 1 && skip.includes(words[0].toLowerCase()) ? words[1] : words[0];
  const match = mainWord?.match(/\p{L}/u); // first letter in any language
  return match ? match[0].toUpperCase() : null;
}

const styles = StyleSheet.create({
  small: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  large: {
    width: '100%',
    height: 220,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  leafSmall: {
    position: 'absolute',
    right: -8,
    bottom: -8,
    opacity: 0.25,
  },
  leafLarge: {
    position: 'absolute',
    right: -20,
    bottom: -24,
    opacity: 0.2,
    transform: [{ rotate: '-15deg' }],
  },
  letter: {
    fontFamily: fontFamily.headingBold,
    color: palette.cream,
  },
});
