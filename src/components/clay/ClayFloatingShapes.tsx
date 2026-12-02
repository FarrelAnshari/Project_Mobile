/**
 * PARKIN — Smart Campus Parking
 * Component: ClayFloatingShapes
 *
 * Elemen dekoratif 3D pastel lembut (bola lavender, kapsul mint,
 * cincin peach, dan awan sky) yang melayang pelan di latar belakang.
 */

import React, { useEffect } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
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
import { useTheme } from '../../context/ThemeContext';

interface Props {
  variant?: 'auth' | 'header';
  style?: StyleProp<ViewStyle>;
}

function FloatingOrb({
  driftY,
  driftRotate,
  duration,
  delay,
  children,
  style,
}: {
  driftY: number;
  driftRotate: number;
  duration: number;
  delay: number;
  children?: React.ReactNode;
  style: StyleProp<ViewStyle>;
}) {
  const reducedMotion = useReducedMotion();
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      translateY.value = 0;
      rotate.value = 0;
      return;
    }

    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-driftY, {
            duration,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(driftY, {
            duration,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        true
      )
    );

    rotate.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(driftRotate, {
            duration: duration * 1.15,
            easing: Easing.inOut(Easing.sin),
          }),
          withTiming(-driftRotate, {
            duration: duration * 1.15,
            easing: Easing.inOut(Easing.sin),
          })
        ),
        -1,
        true
      )
    );

    return () => {
      cancelAnimation(translateY);
      cancelAnimation(rotate);
    };
  }, [delay, driftRotate, driftY, duration, reducedMotion, rotate, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
}

export default function ClayFloatingShapes({
  variant = 'auth',
  style,
}: Props) {
  const { isDark } = useTheme();
  const isHeader = variant === 'header';

  const sphereColor = isHeader
    ? 'rgba(255, 255, 255, 0.14)'
    : isDark
    ? 'rgba(167, 139, 250, 0.2)'
    : 'rgba(167, 139, 250, 0.36)';

  const mintColor = isHeader
    ? 'rgba(110, 231, 183, 0.22)'
    : isDark
    ? 'rgba(52, 211, 153, 0.16)'
    : 'rgba(52, 211, 153, 0.28)';

  const peachBorder = isHeader
    ? 'rgba(253, 186, 116, 0.32)'
    : isDark
    ? 'rgba(251, 146, 60, 0.22)'
    : 'rgba(251, 146, 60, 0.35)';

  const skyColor = isHeader
    ? 'rgba(125, 211, 252, 0.2)'
    : isDark
    ? 'rgba(56, 189, 248, 0.16)'
    : 'rgba(56, 189, 248, 0.26)';

  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.container, style]}
    >
      {/* 1. Lavender Clay Sphere */}
      <FloatingOrb
        driftY={10}
        driftRotate={3}
        duration={3600}
        delay={0}
        style={[
          styles.sphere,
          isHeader ? styles.headerSpherePos : styles.authSpherePos,
          { backgroundColor: sphereColor },
        ]}
      >
        <View style={styles.specularDot} />
      </FloatingOrb>

      {/* 2. Mint Clay Capsule */}
      <FloatingOrb
        driftY={8}
        driftRotate={4}
        duration={4200}
        delay={400}
        style={[
          styles.capsule,
          isHeader ? styles.headerCapsulePos : styles.authCapsulePos,
          { backgroundColor: mintColor },
        ]}
      />

      {/* 3. Peach Clay Donut */}
      <FloatingOrb
        driftY={11}
        driftRotate={-4}
        duration={3900}
        delay={700}
        style={[
          styles.donut,
          isHeader ? styles.headerDonutPos : styles.authDonutPos,
          { borderColor: peachBorder },
        ]}
      />

      {/* 4. Sky Pastel Pill */}
      <FloatingOrb
        driftY={7}
        driftRotate={-3}
        duration={4500}
        delay={250}
        style={[
          styles.cloudPill,
          isHeader ? styles.headerCloudPos : styles.authCloudPos,
          { backgroundColor: skyColor },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  sphere: {
    width: 124,
    height: 124,
    borderRadius: 62,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    position: 'absolute',
  },
  specularDot: {
    width: 28,
    height: 14,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    position: 'absolute',
    top: 18,
    left: 22,
    transform: [{ rotate: '-25deg' }],
  },
  capsule: {
    width: 82,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.32)',
    position: 'absolute',
  },
  donut: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 14,
    position: 'absolute',
  },
  cloudPill: {
    width: 96,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    position: 'absolute',
  },
  authSpherePos: {
    top: 32,
    right: -24,
  },
  authCapsulePos: {
    top: 140,
    left: -18,
  },
  authDonutPos: {
    bottom: 64,
    left: 22,
  },
  authCloudPos: {
    bottom: 92,
    right: 18,
  },
  headerSpherePos: {
    top: -36,
    right: -20,
  },
  headerCapsulePos: {
    bottom: 18,
    right: 68,
  },
  headerDonutPos: {
    top: 14,
    left: -22,
  },
  headerCloudPos: {
    bottom: -14,
    left: '35%',
  },
});
