import { ReactNode, useRef } from 'react';
import { Animated, Platform, Pressable, StyleProp, ViewStyle } from 'react-native';

type PressableScaleProps = {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  // Layout for the outer touch area (e.g. { flex: 1 } so it shares a row).
  containerStyle?: StyleProp<ViewStyle>;
  // How small it shrinks while pressed. 0.97 = 3% smaller: felt, not seen.
  scaleTo?: number;
};

// A drop-in replacement for Pressable that gently shrinks while your finger
// is down and springs back when you let go — the small "alive" feeling
// premium apps have. Wrap any card or tile in it.
export function PressableScale({
  children,
  onPress,
  disabled,
  style,
  containerStyle,
  scaleTo = 0.97,
}: PressableScaleProps) {
  // useRef keeps the same animated value between re-renders.
  const scale = useRef(new Animated.Value(1)).current;

  function animateTo(value: number) {
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: Platform.OS !== 'web', // runs on the phone's UI thread = smoother
      speed: 40,
      bounciness: 6,
    }).start();
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || !onPress}
      style={containerStyle}
      onPressIn={() => animateTo(scaleTo)}
      onPressOut={() => animateTo(1)}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
