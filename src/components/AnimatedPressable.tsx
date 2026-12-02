/**
 * PARKIN — Smart Campus Parking
 * Component: AnimatedPressable
 *
 * Wrapper interaktif dengan spring physics micro-interaction,
 * efek hover halus untuk Web, serta dukungan opsional umpan balik haptik.
 */

import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  AccessibilityState,
  Platform,
  Pressable,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Animated, {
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

export default function AnimatedPressable({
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
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  const handlePressIn = () => {
    if (reducedMotion) return;
    scale.value = withSpring(pressScale, MotionTokens.springSnappy);
    translateY.value = withSpring(0, MotionTokens.springSnappy);
    opacity.value = withSpring(0.86, MotionTokens.springSnappy);
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    scale.value = withSpring(1, MotionTokens.springFluid);
    translateY.value = withSpring(0, MotionTokens.springFluid);
    opacity.value = withSpring(1, MotionTokens.springFluid);
  };

  const handleHoverIn = () => {
    if (disabled || reducedMotion) return;
    scale.value = withSpring(1.015, MotionTokens.springSnappy);
    translateY.value = withSpring(-1.5, MotionTokens.springSnappy);
  };

  const handleHoverOut = () => {
    if (reducedMotion) return;
    scale.value = withSpring(1, MotionTokens.springFluid);
    translateY.value = withSpring(0, MotionTokens.springFluid);
  };

  const handlePress = () => {
    if (disabled) return;
    if (haptic && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress?.();
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
    opacity: opacity.value,
  }));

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
