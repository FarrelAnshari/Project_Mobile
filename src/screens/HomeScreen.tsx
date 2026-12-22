/**
 * PARKIN — Smart Campus Parking
 * Screen: Home / Beranda — Clean, Breathable & Responsive Dashboard
 *
 * Struktur UI responsif (Portrait & Landscape):
 *  - Header compact dengan tombol shortcut & chip preferensi
 *  - ScrollView standar penuh (flexGrow: 1) untuk seluruh konten utama
 *  - Kartu Status Kampus lega + Grid Metrik responsif (flexWrap: 'wrap')
 *  - Grid Aksi Cepat 4-kolom (ikon di atas, label ringkas di bawah)
 */

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Components
import AnimatedPressable from '../components/AnimatedPressable';
import AnimatedVehicleToggle, { VehicleType } from '../components/AnimatedVehicleToggle';
import CircularGauge from '../components/CircularGauge';
import CountUpText from '../components/CountUpText';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import GlowCard from '../components/GlowCard';
import NotificationCard from '../components/NotificationCard';
import ParkingCard from '../components/ParkingCard';
import ParkingPinWidget from '../components/ParkingPinWidget';
import RecommendationCard from '../components/RecommendationCard';
import { DashboardSkeleton } from '../components/Skeleton';
import {
  ClayFloatingShapes,
  ClayIconBadge,
  ClayProgressBar,
} from '../components/clay';

// Utils / Hooks / Data
import {
  BorderRadius,
  Colors,
  FontSize,
  FontWeight,
  Spacing,
} from '../constants/theme';
import { useAppLifecycle } from '../context/AppLifecycleContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { useUserPreferences } from '../context/UserPreferencesContext';
import { getCampusStats } from '../data/parkingData';
import { useFetch } from '../hooks/useFetch';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useThemeColors } from '../hooks/useThemeColors';
import { ParkingArea } from '../models/parking';
import {
  getDemoParkingAreas,
  getParkingAreas,
} from '../services/parkingApi';
import {
  getOccupancyPercent,
  needsAlert,
} from '../utils/parkingStatus';
import { getRecommendations } from '../utils/recommendation';
import { useResponsive } from '../utils/responsive';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat Pagi';
  if (hour < 15) return 'Selamat Siang';
  if (hour < 18) return 'Selamat Sore';
  return 'Selamat Malam';
}

/** Kartu metrik ringkas responsif */
const MetricGridItem = React.memo(function MetricGridItem({
  label,
  value,
  suffix,
  icon,
  tone,
  glowColor,
  onPress,
}: {
  label: string;
  value: number;
  suffix?: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: 'lavender' | 'mint' | 'peach';
  glowColor: string;
  onPress?: () => void;
}) {
  const colors = useThemeColors();
  return (
    <GlowCard
      glowColor={glowColor}
      borderRadius={16}
      style={styles.metricGridItem}
      innerStyle={[styles.metricGridInner, { backgroundColor: colors.surface }]}
      onPress={onPress}
      haptic
    >
      <ClayIconBadge icon={icon} tone={tone} size={30} iconSize={15} />
      <CountUpText
        value={value}
        suffix={suffix}
        style={[styles.metricValue, { color: colors.textPrimary }]}
        duration={900}
      />
      <Text style={[styles.metricLabel, { color: colors.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
    </GlowCard>
  );
});

/** Tile aksi cepat ringkas (ikon di atas, label pendek di bawah) */
const QuickActionTile = React.memo(function QuickActionTile({
  label,
  icon,
  tone,
  glowColor,
  onPress,
  accessibilityLabel,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: 'primary' | 'sky' | 'mint' | 'peach';
  glowColor: string;
  onPress: () => void;
  accessibilityLabel: string;
}) {
  const colors = useThemeColors();
  return (
    <GlowCard
      glowColor={glowColor}
      borderRadius={16}
      style={styles.quickActionTile}
      innerStyle={[styles.quickActionTileInner, { backgroundColor: colors.surface }]}
      onPress={onPress}
      haptic
    >
      <View accessible accessibilityLabel={accessibilityLabel} style={styles.quickActionContent}>
        <ClayIconBadge icon={icon} tone={tone} size={36} iconSize={18} />
        <Text
          style={[styles.quickActionLabel, { color: colors.textPrimary }]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
    </GlowCard>
  );
});

const AlertItem = React.memo(function AlertItem({
  area,
  alternativeArea,
  onDismissArea,
  onViewAlternative,
}: {
  area: ParkingArea;
  alternativeArea?: ParkingArea;
  onDismissArea: (areaId: string) => void;
  onViewAlternative: () => void;
}) {
  const handleDismiss = useCallback(() => {
    onDismissArea(area.id);
  }, [area.id, onDismissArea]);

  return (
    <NotificationCard
      area={area}
      alternativeArea={alternativeArea}
      onDismiss={handleDismiss}
      onViewAlternative={onViewAlternative}
    />
  );
});

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { isWide, isLandscape, horizontalPadding } = useResponsive();
  const isDesktopLayout = width >= 768 && height >= 500;
  const isCompactLandscape = isLandscape && height < 500;

  const { user } = useAuth();
  const { displayName, defaultVehicle, favoriteParkingName } = useUserPreferences();
  const { resumeCounter } = useAppLifecycle();
  const router = useRouter();
  const colors = useThemeColors();
  const { isDark, toggleTheme } = useTheme();
  const { unreadCount, notificationHistory } = useNotifications();
  const { isOffline } = useOnlineStatus();

  const [lastRefreshed, setLastRefreshed] = useState('Memuat...');
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [vehicleFilter, setVehicleFilter] = useState<VehicleType>('all');

  const handleFetchSuccess = useCallback(() => setLastRefreshed('Baru saja'), []);
  const handleFetchError = useCallback(() => setLastRefreshed('Gagal update'), []);

  const {
    data: fetchedAreas,
    isLoading,
    isRefetching,
    isError,
    errorMessage,
    errorType,
    errorTitle,
    refetch,
    setData: setAreas,
  } = useFetch<ParkingArea[]>(getParkingAreas, {
    onSuccess: handleFetchSuccess,
    onError: handleFetchError,
  });

  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  useEffect(() => {
    if (resumeCounter > 0) {
      refetchRef.current(true);
    }
  }, [resumeCounter]);

  const areas = useMemo(() => fetchedAreas ?? [], [fetchedAreas]);
  const greeting = useMemo(() => getGreeting(), []);
  const firstName =
    displayName?.split(' ')[0] || user?.name?.split(' ')[0] || 'Mahasiswa';

  const handleLoadDemoData = useCallback(() => {
    const demoData = getDemoParkingAreas();
    setAreas(demoData);
    setLastRefreshed('Demo API');
  }, [setAreas]);

  const handleRefresh = useCallback(() => {
    refetch(true);
  }, [refetch]);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  const stats = useMemo(() => getCampusStats(areas), [areas]);
  const recommendations = useMemo(() => getRecommendations(areas, 1), [areas]);
  const alertAreas = useMemo(
    () =>
      areas.filter(
        (a) =>
          needsAlert(
            typeof a.occupancy === 'number'
              ? a.occupancy
              : getOccupancyPercent(a.occupied, a.capacity)
          ) && !dismissedAlerts.includes(a.id)
      ),
    [areas, dismissedAlerts]
  );
  const bestAlternative = recommendations[0]?.area;
  const visibleAreas = useMemo(
    () => areas.slice(0, isWide ? 6 : 3),
    [areas, isWide]
  );

  // Hitung lebar kartu area parkir agar tetap presisi di landscape maupun desktop
  const areaCardStyle = useMemo(() => {
    if (!isWide) return undefined;
    const availableShellWidth = Math.min(width - (isDesktopLayout ? 260 : 0), 960);
    const innerWidth = availableShellWidth - horizontalPadding * 2;
    const twoColWidth = Math.floor((innerWidth - 12) / 2);
    return { width: Math.max(240, twoColWidth) };
  }, [horizontalPadding, isDesktopLayout, isWide, width]);

  const navigateToParking = useCallback(
    () => router.push('/(tabs)/parking' as any),
    [router]
  );
  const navigateToSettings = useCallback(
    () => router.push('/settings' as any),
    [router]
  );
  const navigateToScanner = useCallback(
    () => router.push('/scanner' as any),
    [router]
  );
  const navigateToPrediction = useCallback(
    () => router.push('/(tabs)/prediction' as any),
    [router]
  );
  const navigateToNotifications = useCallback(
    () => router.push('/notifications' as any),
    [router]
  );
  const navigateToParkingApi = useCallback(
    () => router.push('/parking-api' as any),
    [router]
  );
  const navigateToLocation = useCallback(
    () => router.push('/location' as any),
    [router]
  );

  const handleCardPress = useCallback(
    (_area: ParkingArea) => navigateToParking(),
    [navigateToParking]
  );
  const handleRecommendationPress = useCallback(
    () => navigateToParking(),
    [navigateToParking]
  );
  const handleDismissAlert = useCallback(
    (areaId: string) => setDismissedAlerts((prev) => [...prev, areaId]),
    []
  );

  const gaugeGlowColor =
    stats.occupancyPercent < 50
      ? '#22C55E'
      : stats.occupancyPercent < 70
        ? '#F59E0B'
        : stats.occupancyPercent < 85
          ? '#F97316'
          : '#EF4444';

  const scrollPaddingBottom = isDesktopLayout
    ? 80
    : (isCompactLandscape ? 92 : 112) + insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

      {/* ── COMPACT CLAY HEADER ── */}
      <View
        style={[
          styles.gradientHeader,
          {
            backgroundColor: isDark ? '#24224A' : '#6C5CE7',
            paddingTop: Math.max(insets.top, 8) + (isCompactLandscape ? 2 : 6),
            paddingBottom: isCompactLandscape ? 8 : 12,
          },
        ]}
      >
        <View style={[styles.gradientOverlay1, isDark && { backgroundColor: '#312E81', opacity: 0.4 }]} />
        <View style={[styles.gradientOverlay2, isDark && { backgroundColor: '#2E1065', opacity: 0.3 }]} />
        <ClayFloatingShapes variant="header" animated={!isCompactLandscape} />

        <View style={[styles.headerInner, { paddingHorizontal: horizontalPadding }]}>
          <View style={styles.headerTop}>
            <View style={styles.logoRow}>
              <View style={styles.logoMark}>
                <Text style={styles.logoMarkText}>P</Text>
              </View>
              <Text style={styles.headerBrandText}>PARKIN</Text>
            </View>
            <View style={styles.headerActionsRow}>
              <AnimatedPressable
                onPress={navigateToNotifications}
                style={styles.headerIconBtn}
                accessibilityLabel="Pusat Notifikasi PARKIN"
                pressScale={0.88}
              >
                <Ionicons name="notifications-outline" size={17} color={Colors.white} />
                {(unreadCount > 0 || notificationHistory.length > 0) && (
                  <View style={styles.notifDot} />
                )}
              </AnimatedPressable>
              <AnimatedPressable
                onPress={navigateToScanner}
                style={[styles.headerIconBtn, styles.headerIconBtnHighlight]}
                accessibilityLabel="Pindai QR Tiket Parkir"
                pressScale={0.88}
              >
                <Ionicons name="qr-code-outline" size={17} color={Colors.white} />
              </AnimatedPressable>
            </View>
          </View>

          {isCompactLandscape ? (
            <View style={styles.compactLandscapeRow}>
              <Text style={styles.greetingCompactText} numberOfLines={1}>
                {greeting}, {firstName} 👋
              </Text>
              <View style={styles.compactLandscapeChips}>
                <AnimatedPressable
                  onPress={navigateToSettings}
                  style={styles.prefChip}
                  accessibilityLabel="Preferensi kendaraan default"
                  pressScale={0.95}
                >
                  <Ionicons
                    name={defaultVehicle === 'mobil' ? 'car-outline' : 'bicycle-outline'}
                    size={12}
                    color={Colors.white}
                  />
                  <Text style={styles.prefChipText}>
                    {defaultVehicle === 'mobil' ? 'Mobil' : 'Motor'}
                  </Text>
                </AnimatedPressable>
                <AnimatedPressable
                  onPress={navigateToSettings}
                  style={styles.prefChip}
                  accessibilityLabel="Area parkir favorit"
                  pressScale={0.95}
                >
                  <Ionicons name="star" size={11} color="#FBBF24" />
                  <Text style={styles.prefChipText}>{favoriteParkingName}</Text>
                </AnimatedPressable>
                <View style={styles.themeToggleChip}>
                  <Ionicons
                    name={isDark ? 'moon' : 'sunny'}
                    size={12}
                    color={isDark ? '#E0E7FF' : '#FDE68A'}
                  />
                  <Switch
                    value={isDark}
                    onValueChange={toggleTheme}
                    trackColor={{ false: 'rgba(255,255,255,0.32)', true: '#A78BFA' }}
                    thumbColor="#FFFFFF"
                    style={styles.compactThemeSwitch}
                    accessibilityLabel="Ubah mode gelap atau terang"
                  />
                </View>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.greetingRow}>
                <View style={styles.greetingTextContainer}>
                  <Text style={styles.greetingLabel}>{greeting},</Text>
                  <Text style={styles.greetingText} numberOfLines={1}>
                    {firstName} 👋
                  </Text>
                </View>
              </View>

              <View style={styles.prefChipRow}>
                <AnimatedPressable
                  onPress={navigateToSettings}
                  style={styles.prefChip}
                  accessibilityLabel="Preferensi kendaraan default"
                  pressScale={0.95}
                >
                  <Ionicons
                    name={defaultVehicle === 'mobil' ? 'car-outline' : 'bicycle-outline'}
                    size={12}
                    color={Colors.white}
                  />
                  <Text style={styles.prefChipText}>
                    {defaultVehicle === 'mobil' ? 'Mobil' : 'Motor'}
                  </Text>
                </AnimatedPressable>
                <AnimatedPressable
                  onPress={navigateToSettings}
                  style={styles.prefChip}
                  accessibilityLabel="Area parkir favorit"
                  pressScale={0.95}
                >
                  <Ionicons name="star" size={11} color="#FBBF24" />
                  <Text style={styles.prefChipText}>Favorit: {favoriteParkingName}</Text>
                </AnimatedPressable>
                <View style={styles.themeToggleChip}>
                  <Ionicons
                    name={isDark ? 'moon' : 'sunny'}
                    size={12}
                    color={isDark ? '#E0E7FF' : '#FDE68A'}
                  />
                  <Switch
                    value={isDark}
                    onValueChange={toggleTheme}
                    trackColor={{ false: 'rgba(255,255,255,0.32)', true: '#A78BFA' }}
                    thumbColor="#FFFFFF"
                    style={styles.compactThemeSwitch}
                    accessibilityLabel="Ubah mode gelap atau terang"
                  />
                </View>
              </View>
            </>
          )}
        </View>
      </View>

      {/* ── SCROLLABLE CONTENT (Portrait & Landscape Safe) ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: scrollPaddingBottom,
          },
        ]}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* 1. LOADING STATE */}
        {isLoading && areas.length === 0 && <DashboardSkeleton />}

        {/* 2. ERROR STATE */}
        {!isLoading && isError && areas.length === 0 && (
          <ErrorState
            type={errorType}
            title={errorTitle || 'Gagal Memuat Data'}
            message={errorMessage || 'Tidak dapat memuat data parkir. Silakan coba lagi.'}
            onRetry={handleRetry}
            isRetrying={isRefetching}
            onSecondaryAction={handleLoadDemoData}
            secondaryActionLabel="Gunakan Data Demo"
          />
        )}

        {/* 2b. EMPTY STATE */}
        {!isLoading && !isError && areas.length === 0 && (
          <EmptyState
            type="empty"
            title="Belum Ada Area Parkir"
            message="Data area parkir belum tersedia saat ini. Tarik ke bawah atau tekan Muat Ulang."
            actionLabel="Muat Ulang"
            onRetry={handleRetry}
          />
        )}

        {/* 3. PARTIAL ERROR BANNER */}
        {isError && areas.length > 0 && (
          <View style={[styles.errorBanner, { borderColor: colors.danger + '40' }]}>
            <View style={styles.errorHeaderRow}>
              <Ionicons name="alert-circle" size={20} color={colors.danger} />
              <View style={styles.errorTextContainer}>
                <Text style={[styles.errorTitle, { color: colors.danger }]}>Pembaruan Terakhir Gagal</Text>
                <Text style={[styles.errorDesc, { color: colors.textSecondary }]}>{errorMessage}</Text>
              </View>
            </View>
            <View style={styles.errorBtnRow}>
              <AnimatedPressable
                style={[styles.retryBtn, { backgroundColor: colors.danger }]}
                onPress={handleRefresh}
              >
                <Ionicons name="refresh" size={13} color={Colors.white} />
                <Text style={styles.retryBtnText}>Coba Lagi</Text>
              </AnimatedPressable>
              <AnimatedPressable
                style={[styles.demoBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                onPress={handleLoadDemoData}
              >
                <Ionicons name="cloud-download-outline" size={13} color={colors.primary} />
                <Text style={[styles.demoBtnText, { color: colors.primary }]}>Demo Data</Text>
              </AnimatedPressable>
            </View>
          </View>
        )}

        {/* 4. SUCCESS STATE: Clean & Breathable Dashboard */}
        {areas.length > 0 && (
          <>
            {/* ── STATUS KAMPUS (Ringkas & Lega) ── */}
            <View style={styles.section}>
              <GlowCard
                glowColor={gaugeGlowColor}
                borderRadius={18}
                style={styles.statusCampusCard}
                innerStyle={[styles.statusCampusInner, { backgroundColor: colors.surface }]}
                onPress={navigateToParking}
              >
                <CircularGauge
                  percent={stats.occupancyPercent}
                  size={92}
                  strokeWidth={9}
                  label="Terisi"
                  sublabel={lastRefreshed}
                />

                <View style={styles.statusCampusInfo}>
                  <View style={styles.statusCampusHeader}>
                    <Text style={[styles.statusCampusTitle, { color: colors.textPrimary }]}>
                      Status Kampus
                    </Text>
                    <AnimatedPressable
                      onPress={handleRefresh}
                      disabled={isOffline}
                      style={[
                        styles.refreshBtn,
                        { backgroundColor: colors.surfaceSoft },
                        isOffline && { opacity: 0.55 },
                      ]}
                      pressScale={0.85}
                      accessibilityLabel="Segarkan status parkir"
                    >
                      <Ionicons
                        name={isOffline ? 'cloud-offline-outline' : 'refresh-outline'}
                        size={14}
                        color={isOffline ? colors.warning : colors.primary}
                      />
                    </AnimatedPressable>
                  </View>

                  <View style={styles.availableRow}>
                    <Text style={[styles.availableNum, { color: colors.textPrimary }]}>
                      {stats.totalAvailable}
                    </Text>
                    <Text style={[styles.availableLabel, { color: colors.textSecondary }]}>
                      {' '}slot tersedia dari {stats.totalCapacity}
                    </Text>
                  </View>

                  <ClayProgressBar
                    percent={stats.occupancyPercent}
                    height={7}
                    style={{ marginTop: 8 }}
                  />
                </View>
              </GlowCard>

              {/* ── METRICS GRID (flexDirection: 'row', flexWrap: 'wrap') ── */}
              <View style={styles.metricsGrid}>
                <MetricGridItem
                  label="Total Slot"
                  value={stats.totalCapacity}
                  icon="grid-outline"
                  tone="lavender"
                  glowColor={colors.primary}
                  onPress={navigateToParking}
                />
                <MetricGridItem
                  label="Area Aktif"
                  value={areas.length}
                  suffix=" area"
                  icon="location-outline"
                  tone="mint"
                  glowColor={colors.mint}
                  onPress={navigateToParking}
                />
                <MetricGridItem
                  label="Prediksi"
                  value={stats.occupancyPercent > 70 ? stats.occupancyPercent - 10 : stats.occupancyPercent + 5}
                  suffix="%"
                  icon="trending-up-outline"
                  tone="peach"
                  glowColor={colors.peach}
                  onPress={navigateToPrediction}
                />
              </View>
            </View>

            {/* ── QUICK ACTIONS GRID (4-Across Compact Grid) ── */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, styles.sectionTitleCompact, { color: colors.textPrimary }]}>
                Aksi Cepat
              </Text>
              <View style={styles.quickActionsGrid}>
                <QuickActionTile
                  label="Scan QR"
                  icon="scan-outline"
                  tone="primary"
                  glowColor={colors.primary}
                  onPress={navigateToScanner}
                  accessibilityLabel="Scan QR Tiket Parkir"
                />
                <QuickActionTile
                  label="Async API"
                  icon="cloud-download-outline"
                  tone="sky"
                  glowColor={colors.sky}
                  onPress={navigateToParkingApi}
                  accessibilityLabel="Buka Async API Parkir"
                />
                <QuickActionTile
                  label="Peta GPS"
                  icon="map-outline"
                  tone="mint"
                  glowColor={colors.mint}
                  onPress={navigateToLocation}
                  accessibilityLabel="Buka Peta dan Lokasi GPS"
                />
                <QuickActionTile
                  label="Notifikasi"
                  icon="notifications-outline"
                  tone="peach"
                  glowColor={colors.peach}
                  onPress={navigateToNotifications}
                  accessibilityLabel="Buka Pusat Notifikasi"
                />
              </View>
            </View>

            {/* ── VEHICLE FILTER TOGGLE ── */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, styles.sectionTitleCompact, { color: colors.textPrimary }]}>
                Filter Kendaraan
              </Text>
              <AnimatedVehicleToggle value={vehicleFilter} onChange={setVehicleFilter} />
            </View>

            {/* ── PIN LOKASI PARKIRKU ── */}
            <View style={styles.section}>
              <ParkingPinWidget />
            </View>

            {/* ── ALERTS ── */}
            {alertAreas.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>⚠️ Peringatan</Text>
                  <View style={styles.alertCountBadge}>
                    <Text style={styles.alertCountText}>{alertAreas.length}</Text>
                  </View>
                </View>
                <View style={{ gap: 10 }}>
                  {alertAreas.map((area) => (
                    <AlertItem
                      key={area.id}
                      area={area}
                      alternativeArea={
                        bestAlternative?.id !== area.id ? bestAlternative : undefined
                      }
                      onDismissArea={handleDismissAlert}
                      onViewAlternative={navigateToParking}
                    />
                  ))}
                </View>
              </View>
            )}

            {/* ── AREA PARKIR ── */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Area Parkir</Text>
                <AnimatedPressable onPress={navigateToParking} pressScale={0.92}>
                  <Text style={[styles.viewAllText, { color: colors.primary }]}>Lihat Semua →</Text>
                </AnimatedPressable>
              </View>

              <View style={isWide ? styles.areasGridWide : styles.areasListMobile}>
                {visibleAreas.map((area) => (
                  <ParkingCard
                    key={area.id}
                    area={area}
                    onPress={handleCardPress}
                    compact={false}
                    vehicleType={vehicleFilter}
                    style={areaCardStyle}
                  />
                ))}
              </View>

              {areas.length > 3 && (
                <AnimatedPressable
                  style={[
                    styles.showMoreBtn,
                    {
                      backgroundColor: colors.surface,
                      borderColor: isDark ? colors.border : colors.borderLight,
                    },
                  ]}
                  onPress={navigateToParking}
                  pressScale={0.96}
                >
                  <Text style={[styles.showMoreText, { color: colors.primary }]}>
                    +{areas.length - 3} area lainnya
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.primary} />
                </AnimatedPressable>
              )}
            </View>

            {/* ── RECOMMENDATION ── */}
            {recommendations.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>🎯 Rekomendasi</Text>
                </View>
                <RecommendationCard
                  recommendation={recommendations[0]}
                  onPress={handleRecommendationPress}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // ─── Compact Clay Header ────────────────────────────────────────
  gradientHeader: {
    backgroundColor: '#6C5CE7',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#5B4FD9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  gradientOverlay1: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '60%',
    height: '100%',
    backgroundColor: '#8E7BFF',
    opacity: 0.45,
    borderTopLeftRadius: 120,
    borderBottomLeftRadius: 80,
  },
  gradientOverlay2: {
    position: 'absolute',
    top: '30%',
    left: 0,
    width: '50%',
    height: '80%',
    backgroundColor: '#5443D6',
    opacity: 0.35,
    borderTopRightRadius: 100,
  },
  headerInner: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoMark: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMarkText: {
    fontSize: 15,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    letterSpacing: 0.5,
  },
  headerBrandText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    letterSpacing: 1.8,
  },
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerIconBtn: {
    width: 34,
    height: 34,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconBtnHighlight: {
    backgroundColor: 'rgba(255,255,255,0.26)',
  },
  notifDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#6366F1',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  greetingTextContainer: {
    flex: 1,
  },
  greetingLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: FontWeight.medium,
  },
  greetingText: {
    fontSize: 20,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    marginTop: 1,
    letterSpacing: -0.3,
  },
  compactLandscapeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  greetingCompactText: {
    fontSize: 16,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    letterSpacing: -0.2,
  },
  compactLandscapeChips: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  prefChipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  themeToggleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  compactThemeSwitch: {
    transform: [{ scaleX: 0.72 }, { scaleY: 0.72 }],
    marginVertical: -4,
    marginRight: -4,
  },
  prefChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  prefChipText: {
    fontSize: 11,
    color: Colors.white,
    fontWeight: FontWeight.semibold,
  },

  // ─── Scroll ─────────────────────────────────────────────────────
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingTop: 14,
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },

  // ─── Status Kampus & Responsive Metrics Grid ────────────────────
  statusCampusCard: {
    width: '100%',
  },
  statusCampusInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
  },
  statusCampusInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  statusCampusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusCampusTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  availableRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  availableNum: {
    fontSize: 22,
    fontWeight: FontWeight.extrabold,
  },
  availableLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  refreshBtn: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  metricGridItem: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 94,
    width: undefined,
  },
  metricGridInner: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 82,
  },
  metricValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.extrabold,
    textAlign: 'center',
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },

  // ─── Quick Actions 4-Across Grid ────────────────────────────────
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickActionTile: {
    flexGrow: 1,
    flexBasis: '22%',
    minWidth: 74,
    width: undefined,
  },
  quickActionTileInner: {
    paddingVertical: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  quickActionLabel: {
    fontSize: 11,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
  },

  // ─── Sections ───────────────────────────────────────────────────
  section: {
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  sectionTitleCompact: {
    marginBottom: 8,
  },
  alertCountBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  alertCountText: {
    fontSize: 11,
    color: Colors.white,
    fontWeight: FontWeight.bold,
  },
  viewAllText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  areasGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  areasListMobile: {
    gap: 8,
  },
  showMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 4,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginTop: 6,
  },
  showMoreText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },

  // ─── Error Banner ───────────────────────────────────────────────
  errorBanner: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    marginBottom: 16,
    backgroundColor: 'rgba(239,68,68,0.08)',
  },
  errorHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  errorTextContainer: {
    flex: 1,
  },
  errorTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    marginBottom: 2,
  },
  errorDesc: {
    fontSize: FontSize.xs,
    lineHeight: 18,
  },
  errorBtnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: 8,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.sm,
  },
  retryBtnText: {
    fontSize: FontSize.xs,
    color: Colors.white,
    fontWeight: FontWeight.semibold,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  demoBtnText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
});
