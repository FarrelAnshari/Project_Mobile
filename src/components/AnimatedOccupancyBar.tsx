/**
 * PARKIN — Smart Campus Parking
 * Component: AnimatedOccupancyBar
 *
 * Kapsul progress bar 3D Claymorphism dengan animasi kenyal (spring)
 * dan kilau highlight di sisi atas bar.
 */

import React, { useCallback, useEffect, useMemo } from 'react';
import {
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  Text,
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
import {
  ClayRadius,
  FontSize,
  FontWeight,
  getClayShadow,
  MotionTokens,
} from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useThemeColors } from '../hooks/useThemeColors';
import { getOccupancyBarColor } from '../utils/parkingStatus';

interface Props {
  percent: number; // 0–100
  showLabel?: boolean;
  height?: number;
  style?: StyleProp<ViewStyle>;
  duration?: number;
}

function AnimatedOccupancyBar({
  percent,
  showLabel = true,
  height = 10,
  style,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  const clampedPercent = Math.max(0, Math.min(100, percent));
  const barColor = getOccupancyBarColor(clampedPercent);

  const trackWidth = useSharedValue(0);
  const progress = useSharedValue(reducedMotion ? clampedPercent / 100 : 0);

  useEffect(() => {
    const target = clampedPercent / 100;

    if (reducedMotion) {
      progress.value = target;
      return;
    }

    progress.value = withSpring(target, MotionTokens.springFluid);
    return () => {
      cancelAnimation(progress);
    };
  }, [clampedPercent, progress, reducedMotion]);

  const handleTrackLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const nextWidth = e.nativeEvent.layout.width;
      if (nextWidth > 0 && Math.abs(nextWidth - trackWidth.value) > 0.5) {
        trackWidth.value = nextWidth;
      }
    },
    [trackWidth]
  );

  const fillAnimStyle = useAnimatedStyle(() => {
    const p = Math.max(0, Math.min(1, progress.value));
    const w = trackWidth.value;
    const translateX = w > 0 ? -((1 - p) * w) / 2 : 0;
    return {
      opacity: w > 0 ? 1 : 0,
      transform: [{ translateX }, { scaleX: p }],
    };
  });

  const insetShadow = useMemo(() => getClayShadow('input', isDark), [isDark]);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Tingkat kepadatan ${clampedPercent} persen`}
      accessibilityValue={{ min: 0, max: 100, now: clampedPercent }}
      style={[styles.container, style]}
    >
      <View
        onLayout={handleTrackLayout}
        style={[
          styles.track,
          insetShadow,
          {
            height,
            backgroundColor: colors.surfaceSoft,
            borderRadius: ClayRadius.pill,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: barColor,
              height: Math.max(4, height - 2),
              borderRadius: ClayRadius.pill,
              shadowColor: barColor,
            },
            fillAnimStyle,
          ]}
        >
          <View
            pointerEvents="none"
            style={[
              styles.glossHighlight,
              {
                height: Math.max(1.5, height * 0.28),
                borderRadius: ClayRadius.pill,
              },
            ]}
          />
        </Animated.View>
      </View>
      {showLabel && (
        <Text style={[styles.label, { color: barColor }]}>
          {clampedPercent}%
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  track: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 1,
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    position: 'relative',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
  },
  glossHighlight: {
    position: 'absolute',
    top: 1,
    left: 4,
    right: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.36)',
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    minWidth: 36,
    textAlign: 'right',
  },
});

export default React.memo(AnimatedOccupancyBar);
