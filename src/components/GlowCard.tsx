/**
 * PARKIN — Smart Campus Parking
 * Component: GlowCard (Soft 3D Claymorphism Card)
 *
 * Kartu empuk 3D dengan sudut membulat 24px, bayangan clay berlapis,
 * squishy jelly press, serta efek lift halus saat hover di Web.
 */

import * as Haptics from 'expo-haptics';
import React, { useCallback, useEffect, useMemo } from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { ClayRadius, getClayShadow, MotionTokens } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useThemeColors } from '../hooks/useThemeColors';

interface Props {
  children: React.ReactNode;
  glowColor?: string;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  /** Intensitas glow 0–1 (dipertahankan untuk kompatibilitas API) */
  glowIntensity?: number;
  /** Radius glow (dipertahankan untuk kompatibilitas API) */
  glowRadius?: number;
  borderRadius?: number;
  disabled?: boolean;
  haptic?: boolean;
}

function GlowCard({
  children,
  glowColor = '#6C5CE7',
  style,
  innerStyle,
  onPress,
  borderRadius = ClayRadius.card,
  disabled = false,
  haptic = false,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();

  const pressed = useSharedValue(0);
  const hovered = useSharedValue(0);

  useEffect(() => {
    return () => {
      cancelAnimation(pressed);
      cancelAnimation(hovered);
    };
  }, [hovered, pressed]);

  const handlePressIn = useCallback(() => {
    if (!onPress || disabled || reducedMotion) return;
    pressed.value = withSpring(1, MotionTokens.springSnappy);
  }, [disabled, onPress, pressed, reducedMotion]);

  const handlePressOut = useCallback(() => {
    if (reducedMotion) return;
    pressed.value = withSpring(0, MotionTokens.springBouncy);
  }, [pressed, reducedMotion]);

  const handleHoverIn = useCallback(() => {
    if (!onPress || disabled || reducedMotion) return;
    hovered.value = withSpring(1, MotionTokens.springSnappy);
  }, [disabled, hovered, onPress, reducedMotion]);

  const handleHoverOut = useCallback(() => {
    if (reducedMotion) return;
    hovered.value = withSpring(0, MotionTokens.springFluid);
  }, [hovered, reducedMotion]);

  const handlePress = useCallback(() => {
    if (!onPress || disabled) return;
    if (haptic && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  }, [disabled, haptic, onPress]);

  const containerStyle = useAnimatedStyle(() => {
    const scale = 1 - pressed.value * 0.04 + hovered.value * 0.008;
    const translateY = hovered.value * -2;

    return {
      transform: [{ scale }, { translateY }],
    };
  });

  const clayShadow = useMemo(() => getClayShadow('card', isDark), [isDark]);

  const content = (
    <View
      style={[
        styles.inner,
        clayShadow,
        {
          borderRadius,
          backgroundColor: colors.surface,
          shadowColor: glowColor,
        },
        innerStyle,
      ]}
    >
      {children}
    </View>
  );

  return (
    <Animated.View style={[styles.card, { borderRadius }, containerStyle, style]}>
      {onPress ? (
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onHoverIn={Platform.OS === 'web' ? handleHoverIn : undefined}
          onHoverOut={Platform.OS === 'web' ? handleHoverOut : undefined}
          disabled={disabled}
          accessible={Platform.OS !== 'web'}
          accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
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
    width: '100%',
  },
  pressableFill: {
    flex: 1,
    width: '100%',
  },
  inner: {
    overflow: 'hidden',
  },
});

export default React.memo(GlowCard);
