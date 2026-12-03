/**
 * PARKIN — Smart Campus Parking
 * Component: ClayInput
 *
 * Input field cekung lembut (soft inset clay) dengan animasi fokus
 * membesar halus (spring 1.015) dan glow border ungu PARKIN.
 */

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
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
  Spacing,
} from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { useThemeColors } from '../../hooks/useThemeColors';

interface Props extends TextInputProps {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  error?: string;
  rightElement?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  inputRef?: React.Ref<React.ComponentRef<typeof TextInput>>;
}

export default function ClayInput({
  label,
  icon,
  error,
  rightElement,
  containerStyle,
  inputRef,
  style,
  onFocus,
  onBlur,
  ...rest
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);

  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleFocus: TextInputProps['onFocus'] = (e) => {
    setFocused(true);
    if (!reducedMotion) {
      scale.value = withSpring(1.015, MotionTokens.springSnappy);
    }
    onFocus?.(e);
  };

  const handleBlur: TextInputProps['onBlur'] = (e) => {
    setFocused(false);
    if (!reducedMotion) {
      scale.value = withSpring(1, MotionTokens.springFluid);
    }
    onBlur?.(e);
  };

  const insetShadow = getClayShadow('input', isDark);

  return (
    <View style={[styles.group, containerStyle]}>
      {label ? (
        <Text style={[styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      ) : null}

      <Animated.View
        style={[
          styles.wrapper,
          insetShadow,
          {
            backgroundColor: focused ? colors.surface : colors.surfaceSoft,
            borderColor: error
              ? colors.danger
              : focused
              ? colors.primary
              : isDark
              ? colors.border
              : 'rgba(108, 92, 231, 0.14)',
          },
          animStyle,
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={19}
            color={
              error
                ? colors.danger
                : focused
                ? colors.primary
                : colors.textTertiary
            }
            style={styles.icon}
          />
        )}
        <TextInput
          ref={inputRef}
          style={[styles.input, { color: colors.textPrimary }, style]}
          placeholderTextColor={colors.textTertiary}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...rest}
        />
        {rightElement}
      </Animated.View>

      {error ? (
        <Text
          style={[styles.errorText, { color: colors.danger }]}
          accessibilityRole="alert"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    marginBottom: 6,
    marginLeft: 4,
  },
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: ClayRadius.input,
    paddingHorizontal: Spacing.md,
    minHeight: 52,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    paddingVertical: 12,
  },
  errorText: {
    fontSize: FontSize.xs,
    marginTop: 5,
    marginLeft: 4,
    fontWeight: FontWeight.medium,
  },
});
