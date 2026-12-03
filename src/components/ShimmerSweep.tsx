/**
 * PARKIN — Smart Campus Parking
 * Component: ShimmerSweep
 *
 * Overlay kilau cahaya diagonal ringan (light-sweep) untuk kartu aksi utama
 * maupun placeholder skeleton. Otomatis nonaktif jika Reduce Motion aktif.
 */

import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface Props {
  delayMs?: number;
  durationMs?: number;
  sheenColor?: string;
  sheenWidth?: number;
  style?: StyleProp<ViewStyle>;
}

export default function ShimmerSweep({
  delayMs = 2400,
  durationMs = 950,
  sheenColor = 'rgba(255, 255, 255, 0.16)',
  sheenWidth = 56,
  style,
}: Props) {
  const reducedMotion = useReducedMotion();
  const [containerWidth, setContainerWidth] = useState(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion || containerWidth <= 0) return;

    progress.value = 0;
    progress.value = withRepeat(
      withSequence(
        withDelay(
          delayMs,
          withTiming(1, {
            duration: durationMs,
            easing: Easing.inOut(Easing.cubic),
          })
        ),
        withTiming(0, { duration: 0 })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(progress);
    };
  }, [containerWidth, delayMs, durationMs, reducedMotion, progress]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - containerWidth) > 1) {
      setContainerWidth(w);
    }
  };

  const sheenStyle = useAnimatedStyle(() => {
    const startX = -sheenWidth * 1.8;
    const endX = containerWidth + sheenWidth * 1.4;
    const translateX = startX + progress.value * (endX - startX);
    return {
      transform: [{ translateX }, { skewX: '-22deg' }],
    };
  });

  if (reducedMotion) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents="none"
      onLayout={handleLayout}
      style={[StyleSheet.absoluteFill, styles.clipContainer, style]}
    >
      {containerWidth > 0 && (
        <Animated.View
          style={[
            styles.sheen,
            {
              width: sheenWidth,
              backgroundColor: sheenColor,
            },
            sheenStyle,
          ]}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clipContainer: {
    overflow: 'hidden',
  },
  sheen: {
    position: 'absolute',
    top: '-25%',
    bottom: '-25%',
    left: 0,
  },
});
