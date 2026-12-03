/**
 * PARKIN — Smart Campus Parking
 * Component: CircularGauge
 *
 * Radial / Circular Progress Gauge yang dianimasikan menggunakan
 * react-native-svg + Reanimated, dilengkapi CountUpText dan breathing halo.
 */

import React, { useEffect, useId } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { FontWeight } from '../constants/theme';
import { useThemeColors } from '../hooks/useThemeColors';
import CountUpText from './CountUpText';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Warna arc berdasarkan kepadatan */
function getArcColors(percent: number): { track: string; arc: [string, string] } {
  if (percent < 50) {
    return { track: 'rgba(34,197,94,0.16)', arc: ['#22C55E', '#4ADE80'] };
  } else if (percent < 70) {
    return { track: 'rgba(245,158,11,0.16)', arc: ['#F59E0B', '#FCD34D'] };
  } else if (percent < 85) {
    return { track: 'rgba(249,115,22,0.16)', arc: ['#F97316', '#FB923C'] };
  }
  return { track: 'rgba(239,68,68,0.16)', arc: ['#EF4444', '#FCA5A5'] };
}

interface Props {
  percent: number; // 0–100
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  style?: StyleProp<ViewStyle>;
}

function CircularGauge({
  percent,
  size = 140,
  strokeWidth = 12,
  label,
  sublabel,
  style,
}: Props) {
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const rawId = useId();
  const gradientId = `arcGrad-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  const clampedPercent = Math.max(0, Math.min(100, percent));
  const { track, arc } = getArcColors(clampedPercent);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // Arc dimulai dari sudut 135° (kiri-bawah) dan mencakup 270° (3/4 lingkaran)
  const arcFraction = 270 / 360;
  const arcLength = circumference * arcFraction;

  const progress = useSharedValue(reducedMotion ? clampedPercent / 100 : 0);
  const haloScale = useSharedValue(1);
  const haloOpacity = useSharedValue(0.28);

  useEffect(() => {
    const target = clampedPercent / 100;
    if (reducedMotion) {
      progress.value = target;
      return;
    }
    progress.value = withTiming(target, {
      duration: 1050,
      easing: Easing.out(Easing.cubic),
    });
  }, [clampedPercent, progress, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      haloScale.value = 1;
      haloOpacity.value = 0.25;
      return;
    }
    haloScale.value = withRepeat(
      withSequence(
        withTiming(1.04, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.96, { duration: 1800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );
    haloOpacity.value = withRepeat(
      withSequence(
        withTiming(0.42, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
        withTiming(0.22, { duration: 1800, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(haloScale);
      cancelAnimation(haloOpacity);
    };
  }, [haloOpacity, haloScale, reducedMotion]);

  const animatedProps = useAnimatedProps(() => {
    const dashOffset = arcLength - progress.value * arcLength;
    return {
      strokeDashoffset: dashOffset,
    };
  });

  const haloAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: haloScale.value }],
    opacity: haloOpacity.value,
  }));

  return (
    <View style={[styles.wrapper, { width: size, height: size }, style]}>
      {/* Ambient breathing halo */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.glowLayer,
          {
            width: size + 20,
            height: size + 20,
            borderRadius: (size + 20) / 2,
            shadowColor: arc[0],
          },
          haloAnimStyle,
        ]}
      />

      <Svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', transform: [{ rotate: '135deg' }] }}
      >
        <Defs>
          <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={arc[0]} stopOpacity={1} />
            <Stop offset="100%" stopColor={arc[1]} stopOpacity={1} />
          </LinearGradient>
        </Defs>

        {/* Track (270°) */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={track}
          strokeWidth={strokeWidth}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />

        {/* Animated arc */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
          animatedProps={animatedProps}
        />
      </Svg>

      {/* Center content */}
      <View style={styles.center}>
        <CountUpText
          value={clampedPercent}
          suffix="%"
          duration={950}
          style={[styles.percentText, { color: arc[0], fontSize: size * 0.22 }]}
        />
        {label && (
          <Text
            style={[
              styles.labelText,
              { color: colors.textSecondary, fontSize: size * 0.09 },
            ]}
          >
            {label}
          </Text>
        )}
        {sublabel && (
          <Text
            style={[
              styles.sublabelText,
              { color: colors.textTertiary, fontSize: size * 0.08 },
            ]}
          >
            {sublabel}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowLayer: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.28,
    shadowRadius: 22,
    elevation: 0,
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentText: {
    fontWeight: FontWeight.extrabold,
    letterSpacing: -1,
    includeFontPadding: false,
  },
  labelText: {
    fontWeight: FontWeight.semibold,
    marginTop: 2,
    includeFontPadding: false,
  },
  sublabelText: {
    fontWeight: FontWeight.regular,
    marginTop: 1,
    includeFontPadding: false,
  },
});

export default React.memo(CircularGauge);
