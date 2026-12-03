/**
 * PARKIN — Smart Campus Parking
 * Component: ClayButton
 *
 * Tombol 3D bantal Claymorphism dengan varian warna empuk,
 * kilau halus di sisi atas, dan efek jelly bounce saat ditekan.
 */

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {
  ClayRadius,
  FontSize,
  FontWeight,
  getClayShadow,
  MotionTokens,
} from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { useThemeColors } from '../../hooks/useThemeColors';

const AnimatedPressableView = Animated.createAnimatedComponent(Pressable);

export type ClayButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ClayButtonSize = 'sm' | 'md' | 'lg';

interface Props {
  label?: string;
  children?: React.ReactNode;
  onPress?: () => void;
  variant?: ClayButtonVariant;
  size?: ClayButtonSize;
  icon?: keyof typeof Ionicons.glyphMap;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

function ClayButton({
  label,
  children,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  rightIcon,
  loading = false,
  disabled = false,
  style,
  textStyle,
  accessibilityLabel,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();

  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const isDisabled = disabled || loading;

  const handlePressIn = () => {
    if (isDisabled || reducedMotion) return;
    scale.value = withSpring(0.94, MotionTokens.springSnappy);
    translateY.value = withSpring(1, MotionTokens.springSnappy);
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    scale.value = withSpring(1, MotionTokens.springJelly);
    translateY.value = withSpring(0, MotionTokens.springJelly);
  };

  const handleHoverIn = () => {
    if (isDisabled || reducedMotion) return;
    scale.value = withSpring(1.015, MotionTokens.springSnappy);
    translateY.value = withSpring(-1.5, MotionTokens.springSnappy);
  };

  const handleHoverOut = () => {
    if (reducedMotion) return;
    scale.value = withSpring(1, MotionTokens.springFluid);
    translateY.value = withSpring(0, MotionTokens.springFluid);
  };

  const handlePress = () => {
    if (isDisabled) return;
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress?.();
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const bgMap: Record<ClayButtonVariant, string> = {
    primary: colors.primary,
    secondary: colors.surface,
    ghost: colors.primarySoft,
    danger: colors.danger,
  };

  const fgMap: Record<ClayButtonVariant, string> = {
    primary: '#FFFFFF',
    secondary: colors.textPrimary,
    ghost: colors.primary,
    danger: '#FFFFFF',
  };

  const shadowVariant =
    variant === 'primary' || variant === 'danger' ? 'button' : 'soft';
  const clayShadow = getClayShadow(shadowVariant, isDark);

  const sizeStyles: Record<ClayButtonSize, ViewStyle> = {
    sm: { minHeight: 40, paddingHorizontal: 14, paddingVertical: 8 },
    md: { minHeight: 48, paddingHorizontal: 18, paddingVertical: 12 },
    lg: { minHeight: 54, paddingHorizontal: 22, paddingVertical: 14 },
  };

  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 20 : 18;
  const fgColor = fgMap[variant];

  return (
    <AnimatedPressableView
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onHoverIn={Platform.OS === 'web' ? handleHoverIn : undefined}
      onHoverOut={Platform.OS === 'web' ? handleHoverOut : undefined}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        styles.base,
        sizeStyles[size],
        clayShadow,
        { backgroundColor: bgMap[variant] },
        isDisabled && styles.disabled,
        animStyle,
        style,
      ]}
    >
      {(variant === 'primary' || variant === 'danger') && (
        <View pointerEvents="none" style={styles.topGloss} />
      )}
      {loading ? (
        <ActivityIndicator size="small" color={fgColor} />
      ) : children ? (
        children
      ) : (
        <View style={styles.contentRow}>
          {icon && <Ionicons name={icon} size={iconSize} color={fgColor} />}
          {label ? (
            <Text style={[styles.label, { color: fgColor }, textStyle]}>
              {label}
            </Text>
          ) : null}
          {rightIcon && (
            <Ionicons name={rightIcon} size={iconSize} color={fgColor} />
          )}
        </View>
      )}
    </AnimatedPressableView>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: ClayRadius.button,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  topGloss: {
    position: 'absolute',
    top: 2,
    left: 12,
    right: 12,
    height: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.2,
  },
  disabled: {
    opacity: 0.58,
  },
});

export default React.memo(ClayButton);
