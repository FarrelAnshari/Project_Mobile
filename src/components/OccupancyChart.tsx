/**
 * PARKIN — Smart Campus Parking
 * Component: OccupancyChart
 *
 * Interactive bar chart modern dengan Reanimated spring entrance,
 * inspeksi bar lewat tap/hover, kapsul rounded dengan sheen atas,
 * dan badge status otomatis.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  FadeInDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from 'react-native-reanimated';
import {
  BorderRadius,
  Colors,
  FontSize,
  FontWeight,
  MotionTokens,
  Spacing,
} from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useThemeColors } from '../hooks/useThemeColors';

export interface ChartDataPoint {
  label: string;
  value: number;
  highlight?: boolean;
}

interface Props {
  data: ChartDataPoint[];
  height?: number;
  title?: string;
  showYAxis?: boolean;
  compact?: boolean;
}

function getBarColor(
  value: number,
  isHighlight: boolean,
  primaryColor: string
): string {
  if (isHighlight) return primaryColor;
  if (value < 50) return Colors.success;
  if (value < 80) return Colors.warning;
  return Colors.danger;
}

function getStatusLabel(value: number): string {
  if (value < 40) return 'Sepi';
  if (value < 65) return 'Sedang';
  if (value < 85) return 'Ramai';
  return 'Hampir Penuh';
}

const Y_LABELS = [100, 75, 50, 25, 0] as const;
const GRID_LINES = [75, 50, 25] as const;
const LEGEND_ITEMS = [
  { label: 'Tersedia', color: Colors.success },
  { label: 'Ramai', color: Colors.warning },
  { label: 'Penuh', color: Colors.danger },
] as const;

const AnimatedBar = React.memo(function AnimatedBar({
  value,
  maxHeight,
  color,
  delay,
  isActive,
}: {
  value: number;
  maxHeight: number;
  color: string;
  delay: number;
  isActive: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const targetScale = Math.max(0.03, Math.min(1, value / 100));
  const progress = useSharedValue(reducedMotion ? targetScale : 0.03);

  useEffect(() => {
    if (reducedMotion) {
      progress.value = targetScale;
      return;
    }
    progress.value = withDelay(
      delay,
      withSpring(targetScale, MotionTokens.springFluid)
    );
    return () => {
      cancelAnimation(progress);
    };
  }, [delay, progress, reducedMotion, targetScale]);

  const barStyle = useAnimatedStyle(() => {
    const scaleY = Math.max(0.03, progress.value);
    const translateY = ((1 - scaleY) * maxHeight) / 2;
    return {
      transform: [{ translateY }, { scaleY }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.bar,
        { height: maxHeight },
        barStyle,
        {
          backgroundColor: color,
          shadowColor: color,
        },
        isActive && styles.barHighlight,
      ]}
    >
      <View pointerEvents="none" style={styles.barSheen} />
    </Animated.View>
  );
});

const BarColumn = React.memo(function BarColumn({
  point,
  idx,
  isSelected,
  color,
  chartMaxHeight,
  compact,
  textTertiary,
  primaryColor,
  onSelect,
}: {
  point: ChartDataPoint;
  idx: number;
  isSelected: boolean;
  color: string;
  chartMaxHeight: number;
  compact: boolean;
  textTertiary: string;
  primaryColor: string;
  onSelect: (idx: number) => void;
}) {
  const handlePress = useCallback(() => {
    onSelect(idx);
  }, [idx, onSelect]);

  return (
    <Pressable
      onPress={!compact ? handlePress : undefined}
      onHoverIn={
        !compact && Platform.OS === 'web' ? handlePress : undefined
      }
      style={styles.barColumn}
      accessibilityRole="button"
      accessibilityLabel={`${point.label}, kepadatan ${point.value} persen`}
    >
      {!compact && isSelected && (
        <Text style={[styles.valueLabel, { color }]}>
          {point.value}%
        </Text>
      )}
      <View style={[styles.barTrack, { height: chartMaxHeight }]}>
        <AnimatedBar
          value={point.value}
          maxHeight={chartMaxHeight}
          color={color}
          delay={idx * 35}
          isActive={isSelected}
        />
      </View>
      <Text
        style={[
          styles.xLabel,
          { color: textTertiary },
          (point.highlight || isSelected) && [
            styles.xLabelHighlight,
            { color: primaryColor },
          ],
          compact && styles.xLabelCompact,
        ]}
        numberOfLines={1}
      >
        {point.label}
      </Text>
    </Pressable>
  );
});

function OccupancyChart({
  data,
  height = 160,
  title,
  showYAxis = true,
  compact = false,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const defaultIdx = data.findIndex((d) => d.highlight);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(
    defaultIdx >= 0 ? defaultIdx : null
  );

  const handleSelectBar = useCallback((idx: number) => {
    setSelectedIdx(idx);
  }, []);

  const chartMaxHeight = height - 32;

  const inspectedIdx =
    selectedIdx !== null && data[selectedIdx]
      ? selectedIdx
      : defaultIdx >= 0
      ? defaultIdx
      : null;
  const inspectedPoint = inspectedIdx !== null ? data[inspectedIdx] : null;
  const inspectedColor = inspectedPoint
    ? getBarColor(
        inspectedPoint.value,
        !!inspectedPoint.highlight,
        colors.primary
      )
    : colors.primary;

  return (
    <View style={styles.wrapper}>
      <View style={styles.topHeaderRow}>
        {title ? (
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {title}
          </Text>
        ) : (
          <View />
        )}

        {!compact && inspectedPoint && (
          <Animated.View
            entering={FadeInDown.duration(180)}
            key={`${inspectedPoint.label}-${inspectedPoint.value}`}
            style={[
              styles.inspectorPill,
              {
                backgroundColor: inspectedColor + (isDark ? '24' : '15'),
                borderColor: inspectedColor + '50',
              },
            ]}
          >
            <View
              style={[styles.inspectorDot, { backgroundColor: inspectedColor }]}
            />
            <Text style={[styles.inspectorText, { color: colors.textPrimary }]}>
              {inspectedPoint.label} •{' '}
              <Text style={{ color: inspectedColor, fontWeight: FontWeight.extrabold }}>
                {inspectedPoint.value}%
              </Text>{' '}
              ({getStatusLabel(inspectedPoint.value)})
            </Text>
          </Animated.View>
        )}
      </View>

      <View style={[styles.chartArea, { height }]}>
        {/* Y-axis labels */}
        {showYAxis && !compact && (
          <View style={styles.yAxis}>
            {Y_LABELS.map((val) => (
              <Text
                key={val}
                style={[styles.yLabel, { color: colors.textTertiary }]}
              >
                {val}%
              </Text>
            ))}
          </View>
        )}

        {/* Grid + Bars */}
        <View style={styles.barsContainer}>
          {!compact &&
            GRID_LINES.map((pct) => (
              <View
                key={pct}
                style={[
                  styles.gridLine,
                  {
                    bottom: (pct / 100) * chartMaxHeight + 20,
                    backgroundColor: isDark ? colors.border : Colors.borderLight,
                  },
                ]}
              />
            ))}

          <View style={styles.barsRow}>
            {data.map((point, idx) => {
              const isSelected = inspectedIdx === idx;
              const color = getBarColor(
                point.value,
                !!point.highlight || isSelected,
                colors.primary
              );
              return (
                <BarColumn
                  key={`${point.label}-${idx}`}
                  point={point}
                  idx={idx}
                  isSelected={isSelected}
                  color={color}
                  chartMaxHeight={chartMaxHeight}
                  compact={compact}
                  textTertiary={colors.textTertiary}
                  primaryColor={colors.primary}
                  onSelect={handleSelectBar}
                />
              );
            })}
          </View>
        </View>
      </View>

      {/* Legend */}
      {!compact && (
        <View style={styles.legend}>
          {[...LEGEND_ITEMS, { label: 'Terpilih', color: colors.primary }].map(
            (item) => (
              <View key={item.label} style={styles.legendItem}>
                <View
                  style={[styles.legendDot, { backgroundColor: item.color }]}
                />
                <Text
                  style={[styles.legendLabel, { color: colors.textSecondary }]}
                >
                  {item.label}
                </Text>
              </View>
            )
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.sm,
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    minHeight: 26,
  },
  title: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  inspectorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  inspectorDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  inspectorText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  chartArea: {
    flexDirection: 'row',
  },
  yAxis: {
    width: 36,
    justifyContent: 'space-between',
    paddingBottom: 20,
    paddingTop: 4,
  },
  yLabel: {
    fontSize: 9,
    color: Colors.textTertiary,
    textAlign: 'right',
  },
  barsContainer: {
    flex: 1,
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: Colors.borderLight,
  },
  barsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  barTrack: {
    width: '62%',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    minHeight: 4,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    overflow: 'hidden',
  },
  barSheen: {
    height: 3,
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  barHighlight: {
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.42,
    shadowRadius: 8,
    elevation: 4,
  },
  valueLabel: {
    fontSize: 9,
    fontWeight: FontWeight.bold,
    marginBottom: 2,
    position: 'absolute',
    top: -16,
  },
  xLabel: {
    fontSize: 9,
    color: Colors.textTertiary,
    textAlign: 'center',
    position: 'absolute',
    bottom: 0,
    width: '120%',
  },
  xLabelHighlight: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  xLabelCompact: {
    fontSize: 8,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'center',
    marginTop: Spacing.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
});

export default React.memo(OccupancyChart);
