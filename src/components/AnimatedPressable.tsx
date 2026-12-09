/**
 * PARKIN — Smart Campus Parking
 * Component: AnimatedPressable
 *
 * Wrapper interaktif dengan spring physics micro-interaction,
 * efek hover halus untuk Web, serta dukungan opsional umpan balik haptik.
 */

import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect } from 'react';
import {
  AccessibilityState,
  Platform,
  Pressable,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { MotionTokens } from '../constants/theme';

const ReanimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Scale saat ditekan. Default 0.95 */
  pressScale?: number;
  /** Aktifkan feedback haptik ringan saat ditekan di perangkat mobile */
  haptic?: boolean;
  /** Apakah interaksi dinonaktifkan */
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityRole?: 'button' | 'link' | 'none';
  accessibilityState?: AccessibilityState;
}

function AnimatedPressable({
  children,
  onPress,
  onLongPress,
  style,
  pressScale = 0.95,
  haptic = false,
  disabled = false,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
}: Props) {
  const reducedMotion = useReducedMotion();
  const pressed = useSharedValue(0);

  useEffect(() => {
    return () => {
      cancelAnimation(pressed);
    };
  }, [pressed]);

  const handlePressIn = useCallback(() => {
    if (reducedMotion) return;
    pressed.value = withSpring(1, MotionTokens.springSnappy);
  }, [pressed, reducedMotion]);

  const handlePressOut = useCallback(() => {
    if (reducedMotion) return;
    pressed.value = withSpring(0, MotionTokens.springFluid);
  }, [pressed, reducedMotion]);

  const handleHoverIn = useCallback(() => {
    if (disabled || reducedMotion) return;
    pressed.value = withSpring(-0.25, MotionTokens.springSnappy);
  }, [disabled, pressed, reducedMotion]);

  const handleHoverOut = useCallback(() => {
    if (reducedMotion) return;
    pressed.value = withSpring(0, MotionTokens.springFluid);
  }, [pressed, reducedMotion]);

  const handlePress = useCallback(() => {
    if (disabled) return;
    if (haptic && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress?.();
  }, [disabled, haptic, onPress]);

  const animStyle = useAnimatedStyle(() => {
    const p = pressed.value;
    const scale =
      p >= 0 ? 1 - p * (1 - pressScale) : 1 + Math.abs(p) * 0.06;
    const opacity = p > 0 ? 1 - p * 0.14 : 1;
    return {
      transform: [{ scale }],
      opacity,
    };
  });

  return (
    <ReanimatedPressable
      onPress={handlePress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onHoverIn={Platform.OS === 'web' ? handleHoverIn : undefined}
      onHoverOut={Platform.OS === 'web' ? handleHoverOut : undefined}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityRole}
      accessibilityState={accessibilityState}
      style={[animStyle, style]}
    >
      {children}
    </ReanimatedPressable>
  );
}

export default React.memo(AnimatedPressable);
