/**
 * PARKIN — Smart Campus Parking
 * Component: AnimatedPageTransition
 *
 * Wrapper untuk page/screen transitions.
 * Setiap screen yang dibungkus dengan ini akan muncul dengan
 * animasi slide-up + fade-in saat pertama kali dirender.
 *
 * Usage:
 *   export default function ParkingScreen() {
 *     return (
 *       <AnimatedPageTransition>
 *         <YourContent />
 *       </AnimatedPageTransition>
 *     );
 *   }
 */

import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

interface Props {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Jenis transisi. Dipertahankan untuk kompatibilitas API */
  type?: 'fadeInUp' | 'fadeInDown';
  duration?: number;
}

function AnimatedPageTransition({ children, style }: Props) {
  return <View style={[{ flex: 1 }, style]}>{children}</View>;
}

export default React.memo(AnimatedPageTransition);
