/**
 * PARKIN — Smart Campus Parking
 * Component: ClayFloatingShapes
 *
 * Elemen dekoratif 3D pastel lembut (bola lavender, kapsul mint,
 * cincin peach, dan awan sky) dengan 1 loop animasi ringan yang berhenti
 * otomatis saat aplikasi di background untuk hemat CPU/RAM.
 */

import React, { useEffect, useState } from 'react';
import { AppState, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

interface Props {
  variant?: 'auth' | 'header';
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
}

const FloatingOrb = React.memo(function FloatingOrb({
  drift,
  amplitude,
  direction = 1,
  children,
  style,
}: {
  drift: SharedValue<number>;
  amplitude: number;
  direction?: 1 | -1;
  children?: React.ReactNode;
  style: StyleProp<ViewStyle>;
}) {
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: drift.value * amplitude * direction }],
  }));

  return <Animated.View style={[style, animStyle]}>{children}</Animated.View>;
});

function ClayFloatingShapes({
  variant = 'auth',
  animated = true,
  style,
}: Props) {
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  const [isAppActive, setIsAppActive] = useState(
    AppState.currentState === 'active'
  );
  const drift = useSharedValue(0);
  const isHeader = variant === 'header';

  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      setIsAppActive(nextState === 'active');
    });
    return () => {
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (!animated || reducedMotion || !isAppActive) {
      cancelAnimation(drift);
      drift.value = 0;
      return;
    }

    drift.value = withRepeat(
      withSequence(
        withTiming(1, {
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
        }),
        withTiming(-1, {
          duration: 4500,
          easing: Easing.inOut(Easing.sin),
        })
      ),
      -1,
      true
    );

    return () => {
      cancelAnimation(drift);
    };
  }, [animated, drift, isAppActive, reducedMotion]);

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
      {/* 1. Lavender Clay Sphere (animated) */}
      <FloatingOrb
        drift={drift}
        amplitude={9}
        direction={1}
        style={[
          styles.sphere,
          isHeader ? styles.headerSpherePos : styles.authSpherePos,
          { backgroundColor: sphereColor },
        ]}
      >
        <View style={styles.specularDot} />
      </FloatingOrb>

      {/* 2. Mint Clay Capsule (static lightweight clay accent) */}
      <View
        style={[
          styles.capsule,
          isHeader ? styles.headerCapsulePos : styles.authCapsulePos,
          { backgroundColor: mintColor },
        ]}
      />

      {/* 3. Peach Clay Donut (animated counter-phase) */}
      <FloatingOrb
        drift={drift}
        amplitude={7}
        direction={-1}
        style={[
          styles.donut,
          isHeader ? styles.headerDonutPos : styles.authDonutPos,
          { borderColor: peachBorder },
        ]}
      />

      {/* 4. Sky Pastel Pill (static lightweight clay accent) */}
      <View
        style={[
          styles.cloudPill,
          isHeader ? styles.headerCloudPos : styles.authCloudPos,
          { backgroundColor: skyColor },
        ]}
      />
    </View>
  );
}

export default React.memo(ClayFloatingShapes);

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
