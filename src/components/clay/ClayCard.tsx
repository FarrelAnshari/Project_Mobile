/**
 * PARKIN — Smart Campus Parking
 * Component: ClayCard
 *
 * Kartu 3D Claymorphism empuk dengan radius 24px, bayangan berlapis,
 * animasi masuk memantul (staggered bounce), dan squishy jelly press.
 */

import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { ClayRadius, getClayShadow, MotionTokens } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { useThemeColors } from '../../hooks/useThemeColors';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  onPress?: () => void;
  index?: number;
  animated?: boolean;
  borderRadius?: number;
  disabled?: boolean;
  haptic?: boolean;
  padding?: number;
  tintColor?: string;
}

function ClayCard({
  children,
  style,
  innerStyle,
  onPress,
  index = 0,
  animated = true,
  borderRadius = ClayRadius.card,
  disabled = false,
  haptic = true,
  padding = 16,
  tintColor,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();

  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const handlePressIn = () => {
    if (!onPress || disabled || reducedMotion) return;
    scale.value = withSpring(0.96, MotionTokens.springSnappy);
  };

  const handlePressOut = () => {
    if (!onPress || reducedMotion) return;
    scale.value = withSpring(1, MotionTokens.springBouncy);
  };

  const handleHoverIn = () => {
    if (!onPress || disabled || reducedMotion) return;
    translateY.value = withSpring(-2, MotionTokens.springSnappy);
    scale.value = withSpring(1.008, MotionTokens.springSnappy);
  };

  const handleHoverOut = () => {
    if (!onPress || reducedMotion) return;
    translateY.value = withSpring(0, MotionTokens.springFluid);
    scale.value = withSpring(1, MotionTokens.springFluid);
  };

  const handlePress = () => {
    if (!onPress || disabled) return;
    if (haptic && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress();
  };

  const clayShadow = getClayShadow('card', isDark);

  const cardBody = (
    <View
      style={[
        styles.surface,
        clayShadow,
        {
          backgroundColor: tintColor ?? colors.surface,
          borderRadius,
          padding,
        },
        innerStyle,
      ]}
    >
      {children}
    </View>
  );

  const interactiveBody = onPress ? (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onHoverIn={Platform.OS === 'web' ? handleHoverIn : undefined}
      onHoverOut={Platform.OS === 'web' ? handleHoverOut : undefined}
      disabled={disabled}
      accessible={Platform.OS !== 'web'}
      accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
      style={styles.pressable}
    >
      {cardBody}
    </Pressable>
  ) : (
    cardBody
  );

  return (
    <Animated.View
      entering={
        animated && !reducedMotion
          ? FadeInDown.delay(Math.min(index, 8) * 60)
              .springify()
              .damping(14)
              .stiffness(140)
          : undefined
      }
      style={[pressStyle, style]}
    >
      {interactiveBody}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    width: '100%',
  },
  surface: {
    overflow: 'hidden',
  },
});

export default React.memo(ClayCard);
