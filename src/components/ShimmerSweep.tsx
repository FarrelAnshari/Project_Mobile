/**
 * PARKIN — Smart Campus Parking
 * Component: ShimmerSweep
 *
 * Overlay kilau cahaya diagonal ringan (light-sweep) untuk kartu aksi utama
 * maupun placeholder skeleton. Otomatis nonaktif jika Reduce Motion aktif.
 */

import React, { useCallback, useEffect } from 'react';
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

function ShimmerSweep({
  delayMs = 2400,
  durationMs = 950,
  sheenColor = 'rgba(255, 255, 255, 0.16)',
  sheenWidth = 56,
  style,
}: Props) {
  const reducedMotion = useReducedMotion();
  const containerWidth = useSharedValue(0);
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) return;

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
      2,
      false
    );

    return () => {
      cancelAnimation(progress);
    };
  }, [delayMs, durationMs, reducedMotion, progress]);

  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const w = e.nativeEvent.layout.width;
      if (w > 0 && Math.abs(w - containerWidth.value) > 1) {
        containerWidth.value = w;
      }
    },
    [containerWidth]
  );

  const sheenStyle = useAnimatedStyle(() => {
    const w = containerWidth.value;
    if (w <= 0) {
      return {
        opacity: 0,
        transform: [{ translateX: -sheenWidth * 2 }, { skewX: '-22deg' }],
      };
    }
    const startX = -sheenWidth * 1.8;
    const endX = w + sheenWidth * 1.4;
    const translateX = startX + progress.value * (endX - startX);
    return {
      opacity: 1,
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

export default React.memo(ShimmerSweep);
