import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme, fontFamily, radius, spacing } from '../theme';

type MapPlaceholderProps = {
  theme: Theme;
};

// Stands in for a real interactive map where we can't show one (the web
// preview). Instead of a flat box, it draws a simple stylized map — a few
// "streets", a park and some pins — so the screen still feels finished.

// Each street is a thin bar, positioned and rotated to look like a road.
// Across-the-map streets are wide and thin; up-and-down ones are tall and thin.
const STREETS = [
  { top: '30%', left: '-10%', width: '120%', height: 6, rotate: '-8deg' },
  { top: '72%', left: '-10%', width: '120%', height: 3, rotate: '6deg' },
  { top: '-10%', left: '36%', width: 6, height: '120%', rotate: '12deg' },
  { top: '-10%', left: '74%', width: 3, height: '120%', rotate: '-6deg' },
] as const;

const PINS = [
  { top: '18%', left: '20%' },
  { top: '12%', left: '62%' },
  { top: '52%', left: '80%' },
  { top: '62%', left: '12%' },
] as const;

export function MapPlaceholder({ theme }: MapPlaceholderProps) {
  return (
    <View style={[styles.base, { backgroundColor: theme.card, borderColor: theme.border }]}>
      {/* A "park" — a soft green patch. */}
      <View style={[styles.park, { backgroundColor: theme.accentSoft }]} />

      {STREETS.map((street, index) => (
        <View
          key={index}
          style={[
            styles.street,
            {
              top: street.top,
              left: street.left,
              width: street.width,
              height: street.height,
              transform: [{ rotate: street.rotate }],
            },
          ]}
        />
      ))}

      {PINS.map((position, index) => (
        <View key={index} style={[styles.pin, position]}>
          <Ionicons name="location" size={26} color={theme.accentBright} />
        </View>
      ))}

      {/* "You are here": a dot with a soft halo around it. */}
      <View style={[styles.halo, { backgroundColor: theme.accentSoft }]} />
      <View style={[styles.userDot, { backgroundColor: theme.accentBright }]} />

      <View style={styles.caption}>
        <Ionicons name="map-outline" size={12} color={theme.text} />
        <Text style={[styles.captionText, { color: theme.text }]}>Map preview</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 200,
    marginTop: spacing.md,
    borderRadius: radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  park: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    width: 110,
    height: 70,
    borderRadius: 24,
  },
  street: {
    position: 'absolute',
    backgroundColor: 'rgba(237, 237, 226, 0.08)',
    borderRadius: 3,
  },
  pin: {
    position: 'absolute',
  },
  halo: {
    position: 'absolute',
    top: '40%',
    left: '44%',
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  userDot: {
    position: 'absolute',
    top: '40%',
    left: '44%',
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    marginTop: 10,
    marginLeft: 10,
  },
  caption: {
    position: 'absolute',
    left: spacing.sm,
    bottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(17, 26, 20, 0.7)',
    borderRadius: radius.pill,
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
  },
  captionText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 11,
  },
});
