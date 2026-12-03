/**
 * PARKIN — Smart Campus Parking
 * Component: ClayProgressBar
 *
 * Progress / occupancy bar berbentuk kapsul 3D Clay dengan animasi
 * melebar kenyal (spring) dan efek kilau lembut di bagian atas bar.
 */

import React, { useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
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

export default function ClayProgressBar({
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

  const [trackWidth, setTrackWidth] = useState(0);
  const fillWidth = useSharedValue(0);

  useEffect(() => {
    if (trackWidth <= 0) return;
    const target = (clamped / 100) * trackWidth;
    if (reducedMotion) {
      fillWidth.value = target;
      return;
    }
    fillWidth.value = withSpring(target, MotionTokens.springFluid);
  }, [clamped, fillWidth, reducedMotion, trackWidth]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - trackWidth) > 0.5) {
      setTrackWidth(w);
    }
  };

  const fillStyle = useAnimatedStyle(() => ({
    width: fillWidth.value,
  }));

  const insetShadow = getClayShadow('input', isDark);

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
