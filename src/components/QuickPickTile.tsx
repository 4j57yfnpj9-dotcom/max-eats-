import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableScale } from './PressableScale';
import { Theme, fontFamily, radius, spacing } from '../theme';

type QuickPickTileProps = {
  label: string;
  icon: ReactNode;
  theme: Theme;
  selected?: boolean;
  onPress?: () => void;
};

// Same selected/unselected toggle behavior as Chip, in a different shape —
// the screen still owns which tags are selected; this just renders it.
export function QuickPickTile({ label, icon, theme, selected = false, onPress }: QuickPickTileProps) {
  return (
    <PressableScale
      onPress={onPress}
      scaleTo={0.94}
      containerStyle={styles.container}
      style={[
        styles.base,
        {
          backgroundColor: selected ? theme.accent : theme.card,
          borderColor: theme.border,
        },
      ]}
    >
      {/* The icon sits in a soft tinted circle — a small touch that makes
          the tile feel designed rather than just "an icon in a box". */}
      <View
        style={[
          styles.iconBubble,
          { backgroundColor: selected ? 'rgba(255, 255, 255, 0.2)' : theme.accentSoft },
        ]}
      >
        {icon}
      </View>
      <Text style={[styles.label, { color: selected ? theme.card : theme.text }]}>{label}</Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  base: {
    flex: 1,
    borderRadius: radius.button,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
  },
  iconBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: 12,
    textAlign: 'center',
  },
});
