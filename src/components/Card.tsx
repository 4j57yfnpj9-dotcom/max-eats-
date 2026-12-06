import { StyleSheet, View, ViewProps } from 'react-native';
import { Theme, radius, spacing } from '../theme';

type CardProps = ViewProps & {
  theme: Theme;
};

// A rounded container that adapts to whichever theme (light or dark) the
// screen passes in. Screens compose their layouts by nesting content inside.
export function Card({ theme, style, children, ...rest }: CardProps) {
  return (
    <View
      style={[styles.base, { backgroundColor: theme.card, borderColor: theme.border }, style]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.card,
    padding: spacing.md,
    // Depth: a hairline edge plus a soft shadow lifts the card off the page.
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
});
