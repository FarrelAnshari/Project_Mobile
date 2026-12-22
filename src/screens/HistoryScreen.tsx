/**
 * PARKIN — Smart Campus Parking
 * Screen: Riwayat / History
 *
 * Tampilan histori kepadatan parkir dengan filter hari/minggu.
 */

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { historyData, weeklyData, DayHistory } from '../data/predictionData';
import { getStatusFromOccupancy, getOccupancyBarColor } from '../utils/parkingStatus';
import StatusBadge from '../components/StatusBadge';
import OccupancyChart from '../components/OccupancyChart';
import AnimatedPageTransition from '../components/AnimatedPageTransition';
import AnimatedPressable from '../components/AnimatedPressable';
import AnimatedSegmentedControl from '../components/AnimatedSegmentedControl';
import OccupancyBar from '../components/OccupancyBar';
import { ClayFloatingShapes, ClayIconBadge } from '../components/clay';
import {
  BorderRadius,
  ClayRadius,
  Colors,
  FontSize,
  FontWeight,
  getClayShadow,
  Spacing,
} from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useThemeColors } from '../hooks/useThemeColors';
import { useResponsive } from '../utils/responsive';

type FilterType = 'hari' | 'minggu';

const FILTER_OPTIONS: {
  value: FilterType;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}[] = [
  { value: 'hari', label: 'Per Hari', icon: 'calendar-outline' },
  { value: 'minggu', label: 'Per Minggu', icon: 'calendar-number-outline' },
];

export default function HistoryScreen() {
  const { horizontalPadding } = useResponsive();
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const [filter, setFilter] = useState<FilterType>('hari');
  const [selectedDay, setSelectedDay] = useState<DayHistory>(historyData[0]);

  const dailyChartData = useMemo(() => {
    const maxOccupancy = Math.max(
      ...selectedDay.points.map((x) => x.occupancy)
    );
    return selectedDay.points.map((p) => ({
      label: p.time,
      value: p.occupancy,
      highlight: p.occupancy === maxOccupancy,
    }));
  }, [selectedDay]);

  const weeklyPeakDay = useMemo(
    () =>
      weeklyData.reduce((a, b) => (a.avgOccupancy > b.avgOccupancy ? a : b))
        .day,
    []
  );

  const weeklyQuietDay = useMemo(
    () =>
      weeklyData.reduce((a, b) => (a.avgOccupancy < b.avgOccupancy ? a : b))
        .day,
    []
  );

  return (
    <AnimatedPageTransition style={{ flex: 1 }}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* SOFT CLAY HEADER SECTION */}
      <View style={[styles.purpleHeader, { backgroundColor: isDark ? '#24224A' : colors.primary }]}>
        <ClayFloatingShapes variant="header" animated={false} />
        <View style={styles.decorCircle1} />
        <View style={styles.decorCircle2} />
        <SafeAreaView edges={['top']}>
          <View style={[styles.headerInner, { paddingHorizontal: horizontalPadding }]}>
            <View style={styles.headerTop}>
              <Text style={styles.headerTitle}>Riwayat Kepadatan</Text>
            </View>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Filter tabs (Overlapping) */}
        <AnimatedSegmentedControl<FilterType>
          value={filter}
          onChange={setFilter}
          style={{ marginTop: -24, marginBottom: Spacing.lg }}
          options={FILTER_OPTIONS}
        />

        {filter === 'hari' ? (
          <>
            {/* Day selector */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.daySelectorRow}
              accessibilityRole="tablist"
            >
              {historyData.map((day) => (
                <AnimatedPressable
                  key={day.date}
                  pressScale={0.92}
                  style={[
                    styles.dayChip,
                    {
                      backgroundColor: isDark ? colors.surface : '#EDE9FE',
                      borderColor: isDark ? colors.border : 'transparent',
                      borderWidth: isDark ? 1 : 0,
                    },
                    selectedDay.date === day.date && [styles.dayChipActive, { backgroundColor: colors.primary }],
                  ]}
                  onPress={() => setSelectedDay(day)}
                  accessibilityRole="button"
                  accessibilityLabel={day.label}
                  accessibilityState={{ selected: selectedDay.date === day.date }}
                >
                  <Text
                    style={[
                      styles.dayChipText,
                      { color: selectedDay.date === day.date ? Colors.white : colors.textSecondary },
                      selectedDay.date === day.date && styles.dayChipTextActive,
                    ]}
                  >
                    {day.label}
                  </Text>
                </AnimatedPressable>
              ))}
            </ScrollView>

            {/* Summary cards */}
            <View style={styles.summaryRow}>
              <SummaryCard
                icon="bar-chart-outline"
                iconColor={colors.primary}
                label="Rata-rata"
                value={`${selectedDay.avgOccupancy}%`}
                sub="Kepadatan harian"
              />
              <SummaryCard
                icon="trending-up"
                iconColor={colors.danger}
                label="Paling Padat"
                value={selectedDay.peakTime}
                sub="Jam tersibuk"
              />
              <SummaryCard
                icon="trending-down"
                iconColor={colors.success}
                label="Paling Sepi"
                value={selectedDay.quietTime}
                sub="Jam lengang"
              />
            </View>

            {/* Hourly history chart — animated bar chart */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]} accessibilityRole="header">
                Kepadatan Per Jam — {selectedDay.label}
              </Text>
              <View
                style={[
                  styles.chartCard,
                  getClayShadow('card', isDark),
                  { backgroundColor: colors.surface },
                ]}
              >
                <OccupancyChart
                  data={dailyChartData}
                  height={160}
                  showYAxis
                />
              </View>
            </View>

            {/* Hourly history detail table */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]} accessibilityRole="header">
                Rincian Per Jam
              </Text>
              <View
                style={[
                  styles.historyTable,
                  getClayShadow('card', isDark),
                  { backgroundColor: colors.surface },
                ]}
              >
                {selectedDay.points.map((point, index) => {
                  const status = getStatusFromOccupancy(point.occupancy);
                  const color = getOccupancyBarColor(point.occupancy);
                  return (
                    <View
                      key={index}
                      style={[
                        styles.historyRow,
                        index < selectedDay.points.length - 1 && [styles.historyRowBorder, { borderBottomColor: colors.borderLight }],
                      ]}
                      accessible={true}
                      accessibilityLabel={`${point.time}: ${point.occupancy} persen kepadatan`}
                    >
                      <Text style={[styles.historyTime, { color: colors.textPrimary }]}>{point.time}</Text>
                      <View style={{ flex: 1, marginHorizontal: Spacing.sm }}>
                        <OccupancyBar percent={point.occupancy} height={8} />
                      </View>
                      <Text style={[styles.historyValue, { color }]}>
                        {point.occupancy}%
                      </Text>
                      <StatusBadge status={status} size="sm" />
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Insight */}
            <View
              style={[
                styles.insightBox,
                getClayShadow('card', isDark),
                { backgroundColor: colors.surface },
              ]}
            >
              <View style={styles.insightHeader}>
                <ClayIconBadge icon="bulb-outline" tone="lavender" size={32} iconSize={16} />
                <Text style={[styles.insightTitle, { color: colors.primary }]}>Insight</Text>
              </View>
              <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                Rata-rata kepadatan tertinggi terjadi pukul{' '}
                <Text style={[styles.insightBold, { color: colors.textPrimary }]}>{selectedDay.peakTime}</Text>
                {' '}dengan rata-rata kepadatan{' '}
                <Text style={[styles.insightBold, { color: colors.textPrimary }]}>{selectedDay.avgOccupancy}%</Text>.
              </Text>
              <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                Waktu paling sepi: pukul{' '}
                <Text style={[styles.insightBold, { color: colors.textPrimary }]}>{selectedDay.quietTime}</Text>.
              </Text>
            </View>
          </>
        ) : (
          <>
            {/* Weekly chart */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]} accessibilityRole="header">
                Rata-Rata Kepadatan Per Hari
              </Text>
              <View
                style={[
                  styles.weeklyChart,
                  getClayShadow('card', isDark),
                  { backgroundColor: colors.surface },
                ]}
              >
                {weeklyData.map((day, index) => {
                  const color = getOccupancyBarColor(day.avgOccupancy);
                  const barHeight = (day.avgOccupancy / 100) * 100;
                  return (
                    <View
                      key={index}
                      style={styles.weeklyBarWrapper}
                      accessible={true}
                      accessibilityLabel={`${day.day}: rata-rata ${day.avgOccupancy} persen`}
                    >
                      <Text style={[styles.weeklyValue, { color }]}>
                        {day.avgOccupancy}%
                      </Text>
                      <View style={[styles.weeklyBarTrack, { backgroundColor: isDark ? colors.background : '#F3F4F6' }]}>
                        <View
                          style={[
                            styles.weeklyBar,
                            {
                              height: barHeight,
                              backgroundColor: color,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.weeklyDay, { color: colors.textSecondary }]}>{day.day}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Weekly insight */}
            <View style={[styles.insightBox, getClayShadow('card', isDark), { backgroundColor: colors.surface }]}>
              <View style={styles.insightHeader}>
                <Ionicons name="bulb-outline" size={18} color={colors.primary} />
                <Text style={[styles.insightTitle, { color: colors.primary }]}>Insight Mingguan</Text>
              </View>
              <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                Hari dengan kepadatan tertinggi:{' '}
                <Text style={[styles.insightBold, { color: colors.textPrimary }]}>
                  {weeklyPeakDay}
                </Text>
              </Text>
              <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                Hari paling lengang:{' '}
                <Text style={[styles.insightBold, { color: colors.textPrimary }]}>
                  {weeklyQuietDay}
                </Text>
              </Text>
            </View>
          </>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
    </AnimatedPageTransition>
  );
}

const SummaryCard = React.memo(function SummaryCard({
  icon,
  iconColor,
  label,
  value,
  sub,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  iconColor: string;
  label: string;
  value: string;
  sub: string;
}) {
  const { colors, isDark } = useTheme();
  return (
    <View
      style={[
        styles.summaryCard,
        getClayShadow('card', isDark),
        { backgroundColor: colors.surface },
      ]}
      accessible={true}
      accessibilityLabel={`${label}: ${value}. ${sub}`}
    >
      <View style={[styles.summaryIconBox, { backgroundColor: iconColor + '20' }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={[styles.summaryValue, { color: colors.textPrimary }]}>{value}</Text>
      <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.summarySub, { color: colors.textTertiary }]}>{sub}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  purpleHeader: {
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingBottom: Spacing.xl,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#5B4FD9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 8,
  },
  decorCircle1: {
    position: 'absolute',
    top: -50,
    right: -30,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  decorCircle2: {
    position: 'absolute',
    bottom: -30,
    left: '15%',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.white,
    letterSpacing: 0.3,
  },
  headerInner: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingTop: Spacing.lg,
    paddingBottom: 120,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  overlappingTabs: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 0,
    marginBottom: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  filterTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 44,
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  filterTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterTabText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  filterTabTextActive: {
    color: Colors.white,
  },
  daySelectorRow: {
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  dayChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 32,
    justifyContent: 'center',
  },
  dayChipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primaryLight,
  },
  dayChipText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
  dayChipTextActive: {
    color: Colors.white,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: ClayRadius.card,
    padding: Spacing.md,
    alignItems: 'center',
  },
  summaryIconBox: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  summaryValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontSize: 10,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  summarySub: {
    fontSize: 9,
    color: Colors.textTertiary,
    textAlign: 'center',
    marginTop: 2,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  chartCard: {
    borderRadius: ClayRadius.card,
    padding: Spacing.md,
  },
  historyTable: {
    backgroundColor: Colors.surface,
    borderRadius: ClayRadius.card,
    overflow: 'hidden',
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    minHeight: 44,
  },
  historyRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  historyTime: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
    width: 44,
  },
  historyBarTrack: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.borderLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  historyBar: {
    height: '100%',
    borderRadius: 4,
  },
  historyValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    width: 36,
    textAlign: 'right',
  },
  insightBox: {
    backgroundColor: Colors.surface,
    borderRadius: ClayRadius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  insightTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  insightText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  insightBold: {
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
  },
  // Weekly chart
  weeklyChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: Colors.surface,
    borderRadius: ClayRadius.card,
    padding: Spacing.md,
    height: 180,
    gap: Spacing.xs,
  },
  weeklyBarWrapper: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  weeklyValue: {
    fontSize: 9,
    fontWeight: FontWeight.bold,
  },
  weeklyBarTrack: {
    width: '80%',
    height: 100,
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  weeklyBar: {
    width: '100%',
    borderRadius: BorderRadius.sm,
  },
  weeklyDay: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeight.medium,
  },
});
