/**
 * PARKIN — Smart Campus Parking
 * Component: AnimatedOccupancyBar
 *
 * Progress bar kepadatan yang dianimasikan menggunakan Reanimated.
 * Mengukur lebar lintasan secara akurat lewat onLayout sehingga animasi
 * melebar mulus dari kiri ke kanan di seluruh ukuran layar (mobile & web).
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
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { FontSize, FontWeight } from '../constants/theme';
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
  height = 8,
  style,
  duration = 800,
}: Props) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const clampedPercent = Math.max(0, Math.min(100, percent));
  const barColor = getOccupancyBarColor(clampedPercent);

  const [trackWidth, setTrackWidth] = useState(0);
  const fillWidth = useSharedValue(0);

  useEffect(() => {
    if (trackWidth <= 0) return;
    const targetWidth = (clampedPercent / 100) * trackWidth;

    if (reducedMotion) {
      fillWidth.value = targetWidth;
      return;
    }

    fillWidth.value = withTiming(targetWidth, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [clampedPercent, trackWidth, duration, reducedMotion, fillWidth]);

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    const nextWidth = e.nativeEvent.layout.width;
    if (Math.abs(nextWidth - trackWidth) > 0.5) {
      setTrackWidth(nextWidth);
    }
  };

  const fillAnimStyle = useAnimatedStyle(() => ({
    width: fillWidth.value,
  }));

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
          {
            height,
            backgroundColor: colors.borderLight,
            borderRadius: height / 2,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: barColor,
              height,
              borderRadius: height / 2,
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
                borderRadius: height / 2,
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
    overflow: 'hidden',
  },
  fill: {
    position: 'relative',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
  },
  glossHighlight: {
    position: 'absolute',
    top: 1,
    left: 2,
    right: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    minWidth: 36,
    textAlign: 'right',
  },
});

export default React.memo(AnimatedOccupancyBar);
