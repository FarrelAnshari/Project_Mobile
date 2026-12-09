/**
 * PARKIN — Smart Campus Parking
 * Component: CountUpText
 *
 * Animasi count-up angka dari 0 ke nilai target.
 * Menggunakan React state + requestAnimationFrame untuk
 * kompatibilitas maksimal tanpa masalah worklet.
 *
 * Usage:
 *   <CountUpText value={72} suffix="%" style={styles.bigNumber} />
 */

import React, { useEffect, useRef, useState } from 'react';
import { Text, StyleProp, TextStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

interface Props {
  value: number;
  suffix?: string;
  prefix?: string;
  style?: StyleProp<TextStyle>;
  duration?: number;
  decimals?: number;
}

function CountUpText({
  value,
  suffix = '',
  prefix = '',
  style,
  duration = 900,
  decimals = 0,
}: Props) {
  const reducedMotion = useReducedMotion();
  const [displayText, setDisplayText] = useState(() =>
    reducedMotion ? value.toFixed(decimals) : (0).toFixed(decimals)
  );
  const currentValueRef = useRef(reducedMotion ? value : 0);
  const startTimeRef = useRef<number | null>(null);
  const startValueRef = useRef(reducedMotion ? value : 0);
  const lastFormattedRef = useRef(
    reducedMotion ? value.toFixed(decimals) : (0).toFixed(decimals)
  );
  const lastCommitTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion || duration <= 0) {
      const targetStr = value.toFixed(decimals);
      currentValueRef.current = value;
      lastFormattedRef.current = targetStr;
      setDisplayText(targetStr);
      return;
    }

    startValueRef.current = currentValueRef.current;
    startTimeRef.current = null;
    lastCommitTimeRef.current = 0;

    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

    const animate = (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOut(progress);
      const current =
        progress >= 1
          ? value
          : startValueRef.current + (value - startValueRef.current) * easedProgress;

      currentValueRef.current = current;
      const formatted = current.toFixed(decimals);

      if (
        progress >= 1 ||
        (formatted !== lastFormattedRef.current &&
          timestamp - lastCommitTimeRef.current >= 32)
      ) {
        lastFormattedRef.current = formatted;
        lastCommitTimeRef.current = timestamp;
        setDisplayText(formatted);
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [value, duration, decimals, reducedMotion]);

  return (
    <Text style={style}>
      {prefix}{displayText}{suffix}
    </Text>
  );
}

export default React.memo(CountUpText);
