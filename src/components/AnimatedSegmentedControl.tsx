/**
 * PARKIN — Smart Campus Parking
 * Component: AnimatedSegmentedControl
 *
 * Kontrol segmen geser (sliding pill) dengan fisika spring Reanimated,
 * umpan balik haptik di mobile, dan efek hover halus di Web.
 */

import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  BorderRadius,
  FontSize,
  FontWeight,
  MotionTokens,
} from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useThemeColors } from '../hooks/useThemeColors';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: keyof typeof Ionicons.glyphMap;
}

interface Props<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

const TRACK_PADDING = 4;

export default function AnimatedSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
  compact = false,
}: Props<T>) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();

  const [containerWidth, setContainerWidth] = useState(0);
  const [hoveredValue, setHoveredValue] = useState<T | null>(null);
  const hasInitializedRef = useRef(false);

  const selectedIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );
  const innerWidth = Math.max(0, containerWidth - TRACK_PADDING * 2);
  const segmentWidth = options.length > 0 ? innerWidth / options.length : 0;

  const translateX = useSharedValue(0);

  useEffect(() => {
    if (segmentWidth <= 0) return;
    const targetX = selectedIndex * segmentWidth;

    if (!hasInitializedRef.current || reducedMotion) {
      translateX.value = reducedMotion
        ? withTiming(targetX, { duration: 0 })
        : targetX;
      hasInitializedRef.current = true;
      return;
    }

    translateX.value = withSpring(targetX, MotionTokens.springSnappy);
  }, [selectedIndex, segmentWidth, reducedMotion, translateX]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (Math.abs(nextWidth - containerWidth) > 0.5) {
      setContainerWidth(nextWidth);
    }
  };

  const handleSelect = (nextValue: T) => {
    if (nextValue === value) return;
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    onChange(nextValue);
  };

  const pillAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const trackBg = isDark ? colors.background : '#EEF2FF';
  const trackBorder = isDark ? colors.border : '#E0E7FF';

  return (
    <View
      onLayout={handleLayout}
      accessibilityRole="tablist"
      style={[
        styles.track,
        compact && styles.trackCompact,
        { backgroundColor: trackBg, borderColor: trackBorder },
        style,
      ]}
    >
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activePill,
            compact && styles.activePillCompact,
            {
              width: segmentWidth,
              backgroundColor: colors.primary,
              shadowColor: colors.primary,
            },
            pillAnimStyle,
          ]}
        />
      )}

      {options.map((opt) => {
        const isSelected = opt.value === value;
        const isHovered = hoveredValue === opt.value && !isSelected;

        return (
          <Pressable
            key={opt.value}
            onPress={() => handleSelect(opt.value)}
            onHoverIn={
              Platform.OS === 'web'
                ? () => setHoveredValue(opt.value)
                : undefined
            }
            onHoverOut={
              Platform.OS === 'web' ? () => setHoveredValue(null) : undefined
            }
            accessibilityRole="tab"
            accessibilityLabel={opt.label}
            accessibilityState={{ selected: isSelected }}
            style={[
              styles.optionBtn,
              compact && styles.optionBtnCompact,
              isHovered && {
                backgroundColor: isDark
                  ? 'rgba(129, 140, 248, 0.12)'
                  : 'rgba(99, 102, 241, 0.08)',
              },
            ]}
          >
            {opt.icon && (
              <Ionicons
                name={opt.icon}
                size={compact ? 14 : 16}
                color={isSelected ? '#FFFFFF' : colors.textSecondary}
              />
            )}
            <Text
              numberOfLines={1}
              style={[
                styles.optionText,
                compact && styles.optionTextCompact,
                {
                  color: isSelected ? '#FFFFFF' : colors.textSecondary,
                  fontWeight: isSelected
                    ? FontWeight.bold
                    : FontWeight.semibold,
                },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    padding: TRACK_PADDING,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  trackCompact: {
    borderRadius: BorderRadius.md,
  },
  activePill: {
    position: 'absolute',
    left: TRACK_PADDING,
    top: TRACK_PADDING,
    bottom: TRACK_PADDING,
    borderRadius: BorderRadius.md,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 4,
  },
  activePillCompact: {
    borderRadius: BorderRadius.sm,
  },
  optionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: BorderRadius.md,
    zIndex: 1,
  },
  optionBtnCompact: {
    paddingVertical: 7,
    borderRadius: BorderRadius.sm,
  },
  optionText: {
    fontSize: FontSize.sm,
  },
  optionTextCompact: {
    fontSize: FontSize.xs,
  },
});
