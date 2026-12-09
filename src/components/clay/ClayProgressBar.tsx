/**
 * PARKIN — Smart Campus Parking
 * Component: ClayProgressBar
 *
 * Progress / occupancy bar berbentuk kapsul 3D Clay dengan animasi
 * melebar kenyal (spring) dan efek kilau lembut di bagian atas bar.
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
} from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { useThemeColors } from '../../hooks/useThemeColors';
import { getOccupancyBarColor } from '../../utils/parkingStatus';

interface Props {
  percent: number;
  height?: number;
  showLabel?: boolean;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

function ClayProgressBar({
  percent,
  height = 10,
  showLabel = false,
  color,
  style,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();

  const clamped = Math.max(0, Math.min(100, percent));
  const barColor = color ?? getOccupancyBarColor(clamped);

  const trackWidth = useSharedValue(0);
  const progress = useSharedValue(reducedMotion ? clamped / 100 : 0);

  useEffect(() => {
    const target = clamped / 100;
    if (reducedMotion) {
      progress.value = target;
      return;
    }
    progress.value = withSpring(target, MotionTokens.springFluid);
    return () => {
      cancelAnimation(progress);
    };
  }, [clamped, progress, reducedMotion]);

  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const w = e.nativeEvent.layout.width;
      if (w > 0 && Math.abs(w - trackWidth.value) > 0.5) {
        trackWidth.value = w;
      }
    },
    [trackWidth]
  );

  const fillStyle = useAnimatedStyle(() => {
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
      accessibilityValue={{ min: 0, max: 100, now: clamped }}
      style={[styles.row, style]}
    >
      <View
        onLayout={handleLayout}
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
              height: Math.max(4, height - 2),
              backgroundColor: barColor,
              borderRadius: ClayRadius.pill,
            },
            fillStyle,
          ]}
        >
          <View
            pointerEvents="none"
            style={[
              styles.gloss,
              {
                height: Math.max(1.5, height * 0.26),
                borderRadius: ClayRadius.pill,
              },
            ]}
          />
        </Animated.View>
      </View>

      {showLabel && (
        <Text style={[styles.label, { color: barColor }]}>{clamped}%</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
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
  },
  gloss: {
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

export default React.memo(ClayProgressBar);
