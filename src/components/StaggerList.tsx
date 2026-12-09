/**
 * PARKIN — Smart Campus Parking
 * Component: StaggerList
 *
 * Membungkus daftar item dengan animasi staggered entrance:
 * setiap child muncul satu per satu dengan delay bertahap.
 * Menggunakan Reanimated layout animation (FadeInDown).
 *
 * Usage:
 *   <StaggerList>
 *     {items.map(item => <Card key={item.id} ... />)}
 *   </StaggerList>
 */

import React, { Children } from 'react';
import { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

interface Props {
  children: React.ReactNode;
  /** Delay antar item dalam ms. Default 80 */
  staggerDelay?: number;
  /** Delay awal sebelum item pertama. Default 0 */
  initialDelay?: number;
  /** Style untuk wrapper tiap item */
  itemStyle?: StyleProp<ViewStyle>;
}

function StaggerList({
  children,
  staggerDelay = 40,
  initialDelay = 0,
  itemStyle,
}: Props) {
  const childArray = Children.toArray(children);

  return (
    <>
      {childArray.map((child, index) => (
        <Animated.View
          key={index}
          entering={FadeInDown.delay(
            initialDelay + Math.min(index, 5) * staggerDelay
          ).duration(220)}
          style={itemStyle}
        >
          {child}
        </Animated.View>
      ))}
    </>
  );
}

export default React.memo(StaggerList);
