/**
 * PARKIN — Smart Campus Parking
 * Component: ClayIconBadge
 *
 * Kotak ikon 3D pastel empuk dengan kilau atas halus
 * dan animasi goyang/mantul lucu (playful wiggle/pop) saat aktif atau ditekan.
 */

import { Ionicons } from '@expo/vector-icons';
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
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
} from 'react-native-reanimated';
import { ClayRadius, getClayShadow, MotionTokens } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { useThemeColors } from '../../hooks/useThemeColors';

export type ClayBadgeTone =
  | 'lavender'
  | 'mint'
  | 'peach'
  | 'sky'
  | 'primary'
  | 'danger';

interface Props {
  icon: keyof typeof Ionicons.glyphMap;
  tone?: ClayBadgeTone;
  size?: number;
  iconSize?: number;
  active?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export default function ClayIconBadge({
  icon,
  tone = 'lavender',
  size = 42,
  iconSize = 20,
  active = false,
  onPress,
  style,
  accessibilityLabel,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();

  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);

  const triggerWiggle = React.useCallback(() => {
    if (reducedMotion) return;
    scale.value = withSequence(
      withSpring(1.14, MotionTokens.springBouncy),
      withSpring(1, MotionTokens.springFluid)
    );
    rotate.value = withSequence(
      withSpring(-8, MotionTokens.springSnappy),
      withSpring(7, MotionTokens.springSnappy),
      withSpring(0, MotionTokens.springFluid)
    );
  }, [reducedMotion, rotate, scale]);

  useEffect(() => {
    if (active) {
      triggerWiggle();
    }
  }, [active, triggerWiggle]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }],
  }));

  const paletteMap: Record<ClayBadgeTone, { bg: string; fg: string }> = {
    lavender: { bg: colors.lavenderBg, fg: colors.primary },
    mint: { bg: colors.mintBg, fg: colors.mint },
    peach: { bg: colors.peachBg, fg: colors.peach },
    sky: { bg: colors.skyBg, fg: colors.sky },
    primary: { bg: colors.primarySoft, fg: colors.primary },
    danger: { bg: colors.dangerBg, fg: colors.danger },
  };

  const { bg, fg } = paletteMap[tone];
  const clayShadow = getClayShadow('soft', isDark);

  const badge = (
    <Animated.View
      style={[
        styles.badge,
        clayShadow,
        {
          width: size,
          height: size,
          borderRadius: Math.min(ClayRadius.iconBox, Math.round(size * 0.34)),
          backgroundColor: bg,
        },
        animStyle,
        style,
      ]}
    >
      <View pointerEvents="none" style={styles.innerHighlight} />
      <Ionicons name={icon} size={iconSize} color={fg} />
    </Animated.View>
  );

  if (!onPress) {
    return badge;
  }

  return (
    <Pressable
      onPress={() => {
        triggerWiggle();
        if (Platform.OS !== 'web') {
          Haptics.selectionAsync().catch(() => {});
        }
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {badge}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  innerHighlight: {
    position: 'absolute',
    top: 2,
    left: 6,
    right: 6,
    height: 3,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
});
