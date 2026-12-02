/**
 * PARKIN — Smart Campus Parking
 * Component: GlowCard
 *
 * Kartu premium dengan border spekular tipis, ambient colored glow,
 * spring micro-interaction saat disentuh, dan efek lift saat hover di Web.
 */

import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { BorderRadius, MotionTokens } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useThemeColors } from '../hooks/useThemeColors';

interface Props {
  children: React.ReactNode;
  glowColor?: string;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  /** Intensitas glow 0–1. Default 0.18 */
  glowIntensity?: number;
  /** Radius glow. Default 20 */
  glowRadius?: number;
  borderRadius?: number;
  disabled?: boolean;
  haptic?: boolean;
}

export default function GlowCard({
  children,
  glowColor = '#6366F1',
  style,
  innerStyle,
  onPress,
  glowIntensity = 0.18,
  glowRadius = 20,
  borderRadius = BorderRadius.xl,
  disabled = false,
  haptic = false,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();

  const pressed = useSharedValue(0);
  const hovered = useSharedValue(0);
  const mounted = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) {
      mounted.value = 1;
      return;
    }
    mounted.value = withTiming(1, {
      duration: 550,
      easing: Easing.out(Easing.cubic),
    });
  }, [mounted, reducedMotion]);

  const handlePressIn = () => {
    if (!onPress || disabled || reducedMotion) return;
    pressed.value = withSpring(1, MotionTokens.springSnappy);
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    pressed.value = withSpring(0, MotionTokens.springFluid);
  };

  const handleHoverIn = () => {
    if (!onPress || disabled || reducedMotion) return;
    hovered.value = withSpring(1, MotionTokens.springSnappy);
  };

  const handleHoverOut = () => {
    if (reducedMotion) return;
    hovered.value = withSpring(0, MotionTokens.springFluid);
  };

  const handlePress = () => {
    if (!onPress || disabled) return;
    if (haptic && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  };

  const containerStyle = useAnimatedStyle(() => {
    const scale =
      1 - pressed.value * 0.025 + hovered.value * 0.008;
    const translateY = hovered.value * -2;
    const glowOpacity = interpolate(
      mounted.value + pressed.value * 0.35 + hovered.value * 0.25,
      [0, 1.4],
      [0, Math.min(0.45, glowIntensity * 1.25)]
    );

    return {
      transform: [{ scale }, { translateY }],
      shadowOpacity: glowOpacity,
    };
  });

  const specularBorderColor = isDark
    ? 'rgba(129, 140, 248, 0.2)'
    : 'rgba(15, 23, 42, 0.06)';

  const content = (
    <View
      style={[
        styles.inner,
        {
          borderRadius,
          borderColor: specularBorderColor,
        },
        innerStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <Animated.View
      style={[
        styles.card,
        {
          borderRadius,
          shadowColor: glowColor,
          shadowRadius: glowRadius,
          backgroundColor: colors.surface,
        },
        containerStyle,
        style,
      ]}
    >
      {onPress ? (
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onHoverIn={Platform.OS === 'web' ? handleHoverIn : undefined}
          onHoverOut={Platform.OS === 'web' ? handleHoverOut : undefined}
          disabled={disabled}
          style={styles.pressableFill}
        >
          {content}
        </Pressable>
      ) : (
        content
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  pressableFill: {
    flex: 1,
    width: '100%',
  },
  inner: {
    overflow: 'hidden',
    borderWidth: 1,
  },
});
