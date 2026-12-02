/**
 * PARKIN — Smart Campus Parking
 * Component: ParkingCard
 *
 * Displays one parking area with occupancy info, status badge,
 * a "Rute" button (opens Google Maps), smooth spring interactions,
 * and subtle Web hover elevation.
 */

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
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
  BorderRadius,
  ClayRadius,
  Colors,
  FontSize,
  FontWeight,
  getClayShadow,
  MotionTokens,
  Spacing,
} from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { ParkingArea } from '../data/parkingData';
import { useThemeColors } from '../hooks/useThemeColors';
import { getOccupancyPercent, needsAlert } from '../utils/parkingStatus';
import AnimatedOccupancyBar from './AnimatedOccupancyBar';
import AnimatedPressable from './AnimatedPressable';
import StatusBadge from './StatusBadge';

interface Props {
  area: ParkingArea;
  onPress?: (area: ParkingArea) => void;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  vehicleType?: 'all' | 'car' | 'motorcycle' | 'motor' | 'mobil';
}

function getAccentColor(percent: number, colors: ReturnType<typeof useThemeColors>): string {
  if (percent < 50) return colors.success;
  if (percent < 80) return colors.warning;
  return colors.danger;
}

function ParkingCard({
  area,
  onPress,
  compact = false,
  style,
  vehicleType = 'all',
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const reducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const percent =
    typeof area.occupancy === 'number'
      ? area.occupancy
      : getOccupancyPercent(area.occupied, area.capacity);
  const hasAlert = needsAlert(percent);
  const accentColor = getAccentColor(percent, colors);

  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const handlePressIn = () => {
    if (reducedMotion) return;
    scale.value = withSpring(0.96, MotionTokens.springSnappy);
  };

  const handlePressOut = () => {
    if (reducedMotion) return;
    scale.value = withSpring(1, MotionTokens.springBouncy);
  };

  const handleHoverIn = () => {
    setIsHovered(true);
    if (reducedMotion) return;
    translateY.value = withSpring(-2, MotionTokens.springSnappy);
  };

  const handleHoverOut = () => {
    setIsHovered(false);
    if (reducedMotion) return;
    translateY.value = withSpring(0, MotionTokens.springFluid);
  };

  const handleRoute = () => {
    const query = encodeURIComponent(`${area.name} Kampus Parkir`);
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${query}`
    ).catch(() => {});
  };

  const isCar = vehicleType === 'car' || vehicleType === 'mobil';
  const isMoto = vehicleType === 'motorcycle' || vehicleType === 'motor';
  const carSlots = !isMoto ? Math.round(area.available * 0.6) : null;
  const motoSlots = !isCar ? Math.round(area.available * 0.4) : null;

  const baseBorderColor = hasAlert
    ? colors.danger + '60'
    : isDark
    ? 'rgba(255,255,255,0.09)'
    : 'rgba(255,255,255,0.92)';
  const clayShadow = getClayShadow('card', isDark);

  return (
    <Animated.View style={[pressStyle, style]}>
      <Pressable
        style={[
          styles.card,
          clayShadow,
          {
            backgroundColor: colors.surface,
            borderColor: isHovered ? accentColor + '55' : baseBorderColor,
          },
          compact && styles.cardCompact,
          hasAlert && styles.cardAlert,
        ]}
        onPress={() => onPress?.(area)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onHoverIn={Platform.OS === 'web' ? handleHoverIn : undefined}
        onHoverOut={Platform.OS === 'web' ? handleHoverOut : undefined}
        accessible={Platform.OS !== 'web'}
        accessibilityRole={Platform.OS === 'web' ? undefined : 'button'}
        accessibilityLabel={`${area.name}. ${percent} persen terisi. ${area.available} slot tersedia. Status: ${area.status}.`}
        accessibilityHint="Ketuk untuk melihat detail area parkir ini"
      >
        {/* Crisp pill inset accent bar */}
        <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

        <View style={styles.cardInner}>
          {/* Header row */}
          <View style={styles.header}>
            <View style={styles.titleBlock}>
              <Text
                style={[styles.name, { color: colors.textPrimary }]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {area.name}
              </Text>
              <Text style={[styles.updated, { color: colors.textTertiary }]}>
                {area.lastUpdated || area.updated_at}
              </Text>
            </View>
            <StatusBadge status={area.status} size="sm" />
          </View>

          {/* Stats row */}
          <View style={styles.mainInfo}>
            <View style={styles.statsContainer}>
              <View
                style={[
                  styles.percentPill,
                  { backgroundColor: accentColor + (isDark ? '20' : '14') },
                ]}
              >
                <Text style={[styles.statValue, { color: accentColor }]}>
                  {percent}%
                </Text>
                <Text style={[styles.statLabel, { color: accentColor }]}>
                  Terisi
                </Text>
              </View>
              <View
                style={[
                  styles.statDivider,
                  { backgroundColor: colors.borderLight },
                ]}
              />
              <View style={styles.statItem}>
                <Text
                  style={[styles.statValueDark, { color: colors.textPrimary }]}
                >
                  {area.available}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Tersedia
                </Text>
              </View>
              <View
                style={[
                  styles.statDivider,
                  { backgroundColor: colors.borderLight },
                ]}
              />
              <View style={styles.statItem}>
                <Text
                  style={[styles.statValueDark, { color: colors.textPrimary }]}
                >
                  {area.capacity}
                </Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                  Kapasitas
                </Text>
              </View>
            </View>
          </View>

          {/* Vehicle slots (when filter active) */}
          {vehicleType !== 'all' && (
            <View style={styles.vehicleRow}>
              {isCar && carSlots !== null && (
                <View
                  style={[
                    styles.vehicleBadge,
                    { backgroundColor: colors.primary + (isDark ? '25' : '10') },
                  ]}
                >
                  <Ionicons name="car-outline" size={12} color={colors.primary} />
                  <Text style={[styles.vehicleBadgeText, { color: colors.primary }]}>
                    ~{carSlots} slot mobil
                  </Text>
                </View>
              )}
              {isMoto && motoSlots !== null && (
                <View style={[styles.vehicleBadge, { backgroundColor: colors.infoBg }]}>
                  <Ionicons name="bicycle-outline" size={12} color={colors.info} />
                  <Text style={[styles.vehicleBadgeText, { color: colors.info }]}>
                    ~{motoSlots} slot motor
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Occupancy bar */}
          <View style={styles.barSection}>
            <AnimatedOccupancyBar percent={percent} height={compact ? 5 : 7} />
          </View>

          {/* Bottom action row */}
          {!compact && (
            <View
              style={[
                styles.actionRow,
                { borderTopColor: colors.borderLight },
              ]}
            >
              <AnimatedPressable
                style={[
                  styles.routeBtn,
                  { backgroundColor: colors.primary + (isDark ? '25' : '12') },
                ]}
                onPress={handleRoute}
                pressScale={0.93}
                accessibilityLabel={`Buka rute ke ${area.name}`}
                accessibilityRole="link"
              >
                <Ionicons name="navigate-outline" size={13} color={colors.primary} />
                <Text style={[styles.routeBtnText, { color: colors.primary }]}>
                  Rute
                </Text>
              </AnimatedPressable>
              <AnimatedPressable
                style={styles.detailBtn}
                onPress={() => onPress?.(area)}
                pressScale={0.93}
                accessibilityLabel={`Detail area parkir ${area.name}`}
              >
                <Text style={[styles.detailBtnText, { color: colors.textSecondary }]}>
                  Detail
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={13}
                  color={colors.textTertiary}
                />
              </AnimatedPressable>
            </View>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: ClayRadius.card,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  cardCompact: {
    marginBottom: Spacing.sm,
  },
  cardAlert: {
    borderWidth: 1.5,
  },
  accentBar: {
    width: 4,
    marginVertical: 10,
    marginLeft: 6,
    borderRadius: 4,
  },
  cardInner: {
    flex: 1,
    padding: Spacing.md + 2,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  updated: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  mainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  percentPill: {
    alignItems: 'center',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.extrabold,
  },
  statValueDark: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.extrabold,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontSize: 9,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.borderLight,
  },
  vehicleRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  vehicleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary + '10',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  vehicleBadgeText: {
    fontSize: 10,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
  },
  barSection: {},
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  routeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary + '10',
  },
  routeBtnText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
  },
  detailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  detailBtnText: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontWeight: FontWeight.medium,
  },
});

export default React.memo(ParkingCard);
