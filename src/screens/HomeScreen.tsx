/**
 * PARKIN — Smart Campus Parking
 * Screen: Home / Beranda — Bento Grid Redesign
 *
 * Redesign futuristik dengan:
 *  - Bento Grid layout (2-kolom variasi ukuran)
 *  - CircularGauge animated radial progress
 *  - GlowCard dengan ambient glow per kartu
 *  - StaggerList untuk entrance animation bertahap
 *  - AnimatedVehicleToggle dengan sliding pill
 *  - AnimatedPressable spring micro-interaction
 *  - PulseRing pada PIN widget
 *  - CountUpText animasi angka naik
 *  - Page transition FadeInDown pada mount
 */

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  FadeInDown,
  FadeInUp,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

// Components
import AnimatedPressable from '../components/AnimatedPressable';
import AnimatedVehicleToggle, { VehicleType } from '../components/AnimatedVehicleToggle';
import CircularGauge from '../components/CircularGauge';
import CountUpText from '../components/CountUpText';
import ErrorState from '../components/ErrorState';
import GlowCard from '../components/GlowCard';
import NotificationCard from '../components/NotificationCard';
import ParkingCard from '../components/ParkingCard';
import ParkingPinWidget from '../components/ParkingPinWidget';
import PulseIndicator from '../components/PulseIndicator';
import RecommendationCard from '../components/RecommendationCard';
import ShimmerSweep from '../components/ShimmerSweep';
import { DashboardSkeleton } from '../components/Skeleton';
import StaggerList from '../components/StaggerList';
import {
  ClayCard,
  ClayFloatingShapes,
  ClayIconBadge,
  ClayProgressBar,
} from '../components/clay';

// Utils / Hooks / Data
import {
  BorderRadius,
  ClayRadius,
  Colors,
  FontSize,
  FontWeight,
  getClayShadow,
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

/** Mini stat bento item (Soft 3D Clay KPI Card) */
const StatBentoItem = React.memo(function StatBentoItem({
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
  icon: keyof typeof import('@expo/vector-icons').Ionicons.glyphMap;
  tone: 'lavender' | 'mint' | 'peach';
  glowColor: string;
  onPress?: () => void;
}) {
  const colors = useThemeColors();
  return (
    <GlowCard
      glowColor={glowColor}
      glowIntensity={0.22}
      style={styles.statBentoCard}
      innerStyle={[styles.statBentoInner, { backgroundColor: colors.surface }]}
      onPress={onPress}
      haptic
    >
      <ClayIconBadge icon={icon} tone={tone} size={34} iconSize={17} />
      <CountUpText
        value={value}
        suffix={suffix}
        style={[styles.statBentoValue, { color: colors.textPrimary }]}
        duration={1000}
      />
      <Text style={[styles.statBentoLabel, { color: colors.textSecondary }]}>{label}</Text>
    </GlowCard>
  );
});

export default function HomeScreen() {
  const { isWide, cardWidth, horizontalPadding } = useResponsive();
  const { user } = useAuth();
  const { displayName, defaultVehicle, favoriteParkingName } = useUserPreferences();
  const { resumeCounter } = useAppLifecycle();
  const router = useRouter();
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const { unreadCount, notificationHistory } = useNotifications();
  const { isOffline } = useOnlineStatus();
  const reducedMotion = useReducedMotion();

  const scrollY = useSharedValue(0);
  const orbDrift = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      orbDrift.value = 0;
      return;
    }
    orbDrift.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 4200, easing: Easing.inOut(Easing.sin) })
      ),
      -1,
      false
    );

    return () => {
      cancelAnimation(orbDrift);
    };
  }, [orbDrift, reducedMotion]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const orb1AnimStyle = useAnimatedStyle(() => {
    const parallax = interpolate(scrollY.value, [0, 140], [0, -18], Extrapolation.CLAMP);
    return {
      transform: [
        { translateY: parallax + orbDrift.value * 8 },
        { translateX: orbDrift.value * -6 },
      ],
    };
  });

  const orb2AnimStyle = useAnimatedStyle(() => {
    const parallax = interpolate(scrollY.value, [0, 140], [0, -12], Extrapolation.CLAMP);
    return {
      transform: [
        { translateY: parallax - orbDrift.value * 6 },
        { translateX: orbDrift.value * 8 },
      ],
    };
  });

  const greetingAnimStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(scrollY.value, [0, 120], [0, -8], Extrapolation.CLAMP),
      },
    ],
  }));

  const [lastRefreshed, setLastRefreshed] = useState('Memuat...');
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [vehicleFilter, setVehicleFilter] = useState<VehicleType>('all');

  const {
    data: fetchedAreas,
    isLoading,
    isRefetching,
    isError,
    errorMessage,
    refetch,
    setData: setAreas,
  } = useFetch<ParkingArea[]>(getParkingAreas, {
    onSuccess: () => setLastRefreshed('Baru saja'),
    onError: () => setLastRefreshed('Gagal update'),
  });

  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  useEffect(() => {
    if (resumeCounter > 0) {
      refetchRef.current(true);
    }
  }, [resumeCounter]);

  const areas = useMemo(() => fetchedAreas ?? [], [fetchedAreas]);
  const firstName =
    displayName?.split(' ')[0] || user?.name?.split(' ')[0] || 'Mahasiswa';

  const handleLoadDemoData = () => {
    const demoData = getDemoParkingAreas();
    setAreas(demoData);
    setLastRefreshed('Demo API');
  };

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

  const navigateToParking = () => router.push('/(tabs)/parking' as any);
  const navigateToProfile = () => router.push('/(tabs)/profile' as any);
  const navigateToSettings = () => router.push('/settings' as any);
  const navigateToScanner = () => router.push('/scanner' as any);
  const navigateToPrediction = () => router.push('/(tabs)/prediction' as any);
  const navigateToNotifications = () => router.push('/notifications' as any);

  const handleCardPress = (_area: ParkingArea) => navigateToParking();
  const handleRecommendationPress = () => navigateToParking();
  const handleDismissAlert = (areaId: string) =>
    setDismissedAlerts((prev) => [...prev, areaId]);

  // Glow color berdasarkan occupancy
  const gaugeGlowColor =
    stats.occupancyPercent < 50
      ? '#22C55E'
      : stats.occupancyPercent < 70
        ? '#F59E0B'
        : stats.occupancyPercent < 85
          ? '#F97316'
          : '#EF4444';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

      {/* ── SOFT CLAY HERO HEADER ── */}
      <Animated.View
        entering={FadeInDown.duration(550).springify()}
        style={[
          styles.gradientHeader,
          { backgroundColor: isDark ? '#24224A' : '#6C5CE7' },
        ]}
      >
        <View style={[styles.gradientOverlay1, isDark && { backgroundColor: '#312E81', opacity: 0.4 }]} />
        <View style={[styles.gradientOverlay2, isDark && { backgroundColor: '#2E1065', opacity: 0.3 }]} />
        <ClayFloatingShapes variant="header" />
        <Animated.View style={[styles.decorCircle1, orb1AnimStyle]} />
        <Animated.View style={[styles.decorCircle2, orb2AnimStyle]} />

        <SafeAreaView>
          <View style={[styles.headerInner, { paddingHorizontal: horizontalPadding }]}>
            <View style={styles.headerTop}>
              <View style={styles.logoRow}>
                <View style={styles.logoMark}>
                  <Text style={styles.logoMarkText}>P</Text>
                </View>
                <Text style={styles.headerBrandText}>PARKIN</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <AnimatedPressable
                  onPress={navigateToNotifications}
                  style={styles.headerIconBtn}
                  accessibilityLabel="Pusat Notifikasi PARKIN"
                  pressScale={0.88}
                >
                  <Ionicons name="notifications-outline" size={19} color={Colors.white} />
                  {(unreadCount > 0 || notificationHistory.length > 0) && (
                    <View
                      style={{
                        position: 'absolute',
                        top: 7,
                        right: 7,
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: '#6366F1',
                        borderWidth: 1.5,
                        borderColor: '#FFFFFF',
                      }}
                    />
                  )}
                </AnimatedPressable>
                <AnimatedPressable
                  onPress={navigateToScanner}
                  style={[styles.headerIconBtn, { backgroundColor: 'rgba(255,255,255,0.22)' }]}
                  accessibilityLabel="Pindai QR Tiket Parkir"
                  pressScale={0.88}
                >
                  <Ionicons name="qr-code-outline" size={19} color={Colors.white} />
                </AnimatedPressable>
                <AnimatedPressable
                  onPress={navigateToSettings}
                  style={styles.headerIconBtn}
                  accessibilityLabel="Pengaturan aplikasi"
                  pressScale={0.88}
                >
                  <Ionicons name="settings-outline" size={19} color={Colors.white} />
                </AnimatedPressable>
                <AnimatedPressable
                  onPress={navigateToProfile}
                  style={styles.headerIconBtn}
                  accessibilityLabel="Profil pengguna"
                  pressScale={0.88}
                >
                  <Ionicons name="person-outline" size={19} color={Colors.white} />
                </AnimatedPressable>
              </View>
            </View>

            <Animated.View style={[styles.greetingRow, greetingAnimStyle]}>
              <View style={styles.greetingTextContainer}>
                <Text style={styles.greetingLabel}>{getGreeting()},</Text>
                <Text style={styles.greetingText}>{firstName} 👋</Text>
              </View>
              <View style={styles.headerBadge}>
                <PulseIndicator color="#34D399" size={7} />
                <Text style={styles.headerBadgeText}>Real-Time</Text>
              </View>
            </Animated.View>

            <View style={styles.prefChipRow}>
              <AnimatedPressable
                onPress={navigateToSettings}
                style={styles.prefChip}
                accessibilityLabel="Preferensi kendaraan default"
                pressScale={0.95}
              >
                <Ionicons
                  name={defaultVehicle === 'mobil' ? 'car-outline' : 'bicycle-outline'}
                  size={13}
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
                <Ionicons name="star" size={12} color="#FBBF24" />
                <Text style={styles.prefChipText}>Favorit: {favoriteParkingName}</Text>
              </AnimatedPressable>
            </View>
          </View>
        </SafeAreaView>
      </Animated.View>

      {/* ── SCROLLABLE CONTENT ── */}
      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: horizontalPadding },
        ]}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch(true);
            }}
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
            type="network"
            title="Gagal Terhubung ke REST API"
            message={errorMessage || 'Tidak dapat memuat data parkir.'}
            onRetry={() => refetch()}
            isRetrying={isRefetching}
            onSecondaryAction={handleLoadDemoData}
            secondaryActionLabel="Gunakan Data Demo"
          />
        )}

        {/* 3. PARTIAL ERROR BANNER */}
        {isError && areas.length > 0 && (
          <Animated.View entering={FadeInDown.duration(400)} style={[styles.errorBanner, { borderColor: colors.danger + '40' }]}>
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
                onPress={() => refetch(true)}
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
          </Animated.View>
        )}

        {/* 4. SUCCESS STATE: Bento Grid Dashboard */}
        {areas.length > 0 && (
          <StaggerList staggerDelay={70} initialDelay={100}>

            {/* ── BENTO ROW 1: Circular Gauge (besar) + 2 Mini Stats ── */}
            <View style={styles.bentoRow}>
              {/* Kartu Utama — Circular Gauge */}
              <GlowCard
                glowColor={gaugeGlowColor}
                glowIntensity={0.28}
                glowRadius={28}
                style={styles.bentoMainCard}
                innerStyle={[styles.bentoMainInner, { backgroundColor: colors.surface }]}
                onPress={navigateToParking}
              >
                {/* Header */}
                <View style={styles.bentoMainHeader}>
                  <Text style={[styles.bentoMainTitle, { color: colors.textPrimary }]}>Status Kampus</Text>
                  <AnimatedPressable
                    onPress={() => refetch(true)}
                    disabled={isOffline}
                    style={[styles.refreshBtn, isOffline && { opacity: 0.55 }]}
                    pressScale={0.85}
                  >
                    <Ionicons
                      name={isOffline ? 'cloud-offline-outline' : 'refresh-outline'}
                      size={14}
                      color={isOffline ? colors.warning : colors.primary}
                    />
                  </AnimatedPressable>
                </View>

                {/* Circular Gauge */}
                <View style={styles.gaugeWrapper}>
                  <CircularGauge
                    percent={stats.occupancyPercent}
                    size={120}
                    strokeWidth={10}
                    label="Terisi"
                    sublabel={lastRefreshed}
                  />
                </View>

                {/* Available slots + Clay Progress Bar */}
                <View style={styles.availableRow}>
                  <Text style={[styles.availableNum, { color: colors.textPrimary }]}>
                    {stats.totalAvailable}
                  </Text>
                  <Text style={[styles.availableLabel, { color: colors.textSecondary }]}>
                    {' '}slot tersedia
                  </Text>
                </View>
                <ClayProgressBar
                  percent={stats.occupancyPercent}
                  height={8}
                  style={{ marginTop: 10 }}
                />
              </GlowCard>

              {/* Mini stats kolom kanan */}
              <View style={styles.bentoSideCol}>
                <StatBentoItem
                  label="Total Slot"
                  value={stats.totalCapacity}
                  icon="grid-outline"
                  tone="lavender"
                  glowColor={colors.primary}
                  onPress={navigateToParking}
                />
                <StatBentoItem
                  label="Area Aktif"
                  value={areas.length}
                  suffix=" area"
                  icon="location-outline"
                  tone="mint"
                  glowColor={colors.mint}
                  onPress={navigateToParking}
                />
                <StatBentoItem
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

            {/* ── QUICK ACTION: SCAN QR TIKET PARKIR ── */}
            <View style={styles.section}>
              <ClayCard
                index={1}
                onPress={navigateToScanner}
                padding={14}
                style={{ width: '100%' }}
                innerStyle={styles.quickActionRow}
              >
                <ShimmerSweep
                  delayMs={2200}
                  durationMs={950}
                  sheenColor={isDark ? 'rgba(123, 110, 246, 0.16)' : 'rgba(108, 92, 231, 0.1)'}
                />
                <ClayIconBadge icon="scan-outline" tone="primary" size={46} iconSize={23} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '700' }}>
                    Scan QR Tiket Parkir
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 2 }}>
                    Check-in & Check-out instan dengan sensor kamera
                  </Text>
                </View>
                <View
                  style={[
                    styles.quickActionPill,
                    getClayShadow('button', isDark),
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>Pindai</Text>
                </View>
              </ClayCard>
            </View>

            {/* ── QUICK ACTION: OPERASIONAL PARKIR ── */}
            <View style={styles.section}>
              <ClayCard
                index={2}
                onPress={() => router.push('/parking-api' as any)}
                padding={14}
                style={{ width: '100%' }}
                innerStyle={styles.quickActionRow}
              >
                <ClayIconBadge icon="cloud-download-outline" tone="sky" size={46} iconSize={23} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '700' }}>
                    Async API Parkir
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 2 }}>
                    Kelola tugas operasional & data parkir real-time
                  </Text>
                </View>
                <View
                  style={[
                    styles.quickActionPill,
                    getClayShadow('soft', isDark),
                    { backgroundColor: colors.primarySoft },
                  ]}
                >
                  <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700' }}>Buka</Text>
                </View>
              </ClayCard>
            </View>

            {/* ── QUICK ACTION: PETA & LOKASI GPS ── */}
            <View style={styles.section}>
              <ClayCard
                index={3}
                onPress={() => router.push('/location' as any)}
                padding={14}
                style={{ width: '100%' }}
                innerStyle={styles.quickActionRow}
              >
                <ClayIconBadge icon="map-outline" tone="mint" size={46} iconSize={23} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: colors.textPrimary, fontSize: 14, fontWeight: '700' }}>
                    Peta & Lokasi GPS
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 11, marginTop: 2 }}>
                    GPS, Peta Kampus & Geofencing
                  </Text>
                </View>
                <View
                  style={[
                    styles.quickActionPill,
                    getClayShadow('soft', isDark),
                    { backgroundColor: colors.mintBg },
                  ]}
                >
                  <Text style={{ color: colors.mint, fontSize: 12, fontWeight: '700' }}>Buka</Text>
                </View>
              </ClayCard>
            </View>

            {/* ── VEHICLE FILTER TOGGLE ── */}
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Filter Kendaraan</Text>
              <AnimatedVehicleToggle value={vehicleFilter} onChange={setVehicleFilter} />
            </View>

            {/* ── PIN LOKASI PARKIRKU (dengan PulseRing) ── */}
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
                <StaggerList staggerDelay={60}>
                  {alertAreas.map((area) => (
                    <NotificationCard
                      key={area.id}
                      area={area}
                      alternativeArea={
                        bestAlternative?.id !== area.id ? bestAlternative : undefined
                      }
                      onDismiss={() => handleDismissAlert(area.id)}
                      onViewAlternative={navigateToParking}
                    />
                  ))}
                </StaggerList>
              </View>
            )}

            {/* ── AREA PARKIR — Horizontal Bento style ── */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Area Parkir</Text>
                <AnimatedPressable onPress={navigateToParking} pressScale={0.92}>
                  <Text style={[styles.viewAllText, { color: colors.primary }]}>Lihat Semua →</Text>
                </AnimatedPressable>
              </View>

              <View style={isWide ? { flexDirection: 'row', flexWrap: 'wrap', gap: 14 } : { gap: 10 }}>
                {areas.slice(0, isWide ? 6 : 3).map((area) => (
                  <ParkingCard
                    key={area.id}
                    area={area}
                    onPress={handleCardPress}
                    compact={false}
                    vehicleType={vehicleFilter}
                    style={isWide ? { width: cardWidth } : undefined}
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

          </StaggerList>
        )}

        <View style={[styles.bottomSpacer, isWide ? styles.bottomSpacerDesktop : styles.bottomSpacerMobile]} />
      </Animated.ScrollView>

      {/* Floating Action Button: Scan Tiket Parkir */}
      <Animated.View
        entering={FadeInUp.delay(260).springify()}
        style={[
          styles.fabPositioner,
          isWide ? styles.floatingScanFabDesktop : styles.floatingScanFabMobile,
        ]}
      >
        <AnimatedPressable
          onPress={navigateToScanner}
          style={[
            styles.floatingScanFab,
            getClayShadow('button', isDark),
            { backgroundColor: colors.primary },
          ]}
          pressScale={0.92}
          haptic
          accessibilityLabel="Pindai QR Tiket Parkir"
        >
          <Ionicons name="scan" size={20} color="#FFFFFF" />
          <Text style={styles.floatingScanFabText}>Pindai Tiket</Text>
        </AnimatedPressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // ─── Soft Clay Header ──────────────────────────────────────────
  gradientHeader: {
    backgroundColor: '#6C5CE7',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingBottom: Spacing.xl,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#5B4FD9',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.24,
    shadowRadius: 22,
    elevation: 8,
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
  decorCircle1: {
    position: 'absolute', top: -60, right: -40,
    width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  decorCircle2: {
    position: 'absolute', bottom: -40, left: '10%',
    width: 140, height: 140, borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  headerInner: { maxWidth: 960, width: '100%', alignSelf: 'center' },
  headerTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingTop: 10,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  logoMark: {
    width: 36, height: 36, borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.38)',
    alignItems: 'center', justifyContent: 'center',
  },
  logoMarkText: {
    fontSize: 18, fontWeight: FontWeight.extrabold,
    color: Colors.white, letterSpacing: 0.5,
  },
  headerBrandText: {
    fontSize: FontSize.lg, fontWeight: FontWeight.extrabold,
    color: Colors.white, letterSpacing: 2,
  },
  headerIconBtn: {
    width: 42, height: 42,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 15, borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.32)',
    alignItems: 'center', justifyContent: 'center',
  },
  greetingRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-end', marginTop: Spacing.xl, marginBottom: Spacing.sm,
  },
  greetingTextContainer: { flex: 1 },
  greetingLabel: {
    fontSize: FontSize.sm, color: 'rgba(255,255,255,0.75)',
    fontWeight: FontWeight.medium,
  },
  greetingText: {
    fontSize: 26, fontWeight: FontWeight.extrabold,
    color: Colors.white, marginTop: 2, letterSpacing: -0.5,
  },
  headerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: BorderRadius.full,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  headerBadgeText: {
    fontSize: FontSize.xs, color: Colors.white, fontWeight: FontWeight.semibold,
  },
  prefChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  prefChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  prefChipText: {
    fontSize: 11,
    color: Colors.white,
    fontWeight: FontWeight.semibold,
  },

  // ─── Scroll ────────────────────────────────────────────────────
  scroll: { flex: 1 },
  content: {
    paddingTop: Spacing.lg, paddingBottom: 0,
    maxWidth: 960, width: '100%', alignSelf: 'center',
  },

  // ─── Bento Grid ────────────────────────────────────────────────
  bentoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: Spacing.xl,
  },
  // Kartu utama (kiri, lebih lebar)
  bentoMainCard: {
    flex: 1.35,
    minHeight: 240,
  },
  bentoMainInner: {
    padding: Spacing.md,
    flex: 1,
    minHeight: 240,
  },
  bentoMainHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  bentoMainTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  gaugeWrapper: {
    alignItems: 'center',
    marginVertical: Spacing.sm,
  },
  availableRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  availableNum: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.extrabold,
  },
  availableLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
  },
  refreshBtn: {
    width: 28, height: 28, borderRadius: BorderRadius.sm,
    alignItems: 'center', justifyContent: 'center',
  },

  // Kolom kanan (3 mini card vertikal)
  bentoSideCol: {
    flex: 1,
    gap: 10,
  },
  statBentoCard: {
    flex: 1,
  },
  statBentoInner: {
    padding: Spacing.sm,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 70,
  },
  statBentoValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.extrabold,
    textAlign: 'center',
  },
  statBentoLabel: {
    fontSize: 9,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },
  quickActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  quickActionPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: ClayRadius.pill,
  },

  // ─── Sections ─────────────────────────────────────────────────
  section: { marginBottom: Spacing.xl },
  sectionHeaderRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSize.lg, fontWeight: FontWeight.bold,
  },
  alertCountBadge: {
    minWidth: 22, height: 22, borderRadius: 11,
    backgroundColor: Colors.danger,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 6,
  },
  alertCountText: {
    fontSize: 11, color: Colors.white, fontWeight: FontWeight.bold,
  },
  viewAllText: {
    fontSize: FontSize.sm, fontWeight: FontWeight.semibold,
  },
  showMoreBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: Spacing.md, gap: 4, borderRadius: BorderRadius.lg,
    borderWidth: 1, borderStyle: 'dashed', marginTop: Spacing.sm,
  },
  showMoreText: {
    fontSize: FontSize.sm, fontWeight: FontWeight.semibold,
  },
  bottomSpacer: { height: 32 },
  // Extra clearance for bottom tab bar (64+8 = 72) + FAB (44) + gap (16) = 132; round to 140
  bottomSpacerMobile: { height: 140 },
  bottomSpacerDesktop: { height: 50 },

  // ─── Error Banner ──────────────────────────────────────────────
  errorBanner: {
    borderRadius: BorderRadius.lg, padding: Spacing.md,
    borderWidth: 1, marginBottom: Spacing.lg,
    backgroundColor: 'rgba(239,68,68,0.08)',
  },
  errorHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm },
  errorTextContainer: { flex: 1 },
  errorTitle: {
    fontSize: FontSize.sm, fontWeight: FontWeight.bold, marginBottom: 2,
  },
  errorDesc: { fontSize: FontSize.xs, lineHeight: 18 },
  errorBtnRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  retryBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: BorderRadius.sm,
  },
  retryBtnText: {
    fontSize: FontSize.xs, color: Colors.white, fontWeight: FontWeight.semibold,
  },
  demoBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: BorderRadius.sm, borderWidth: 1,
  },
  demoBtnText: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  fabPositioner: {
    position: 'absolute',
    zIndex: 90,
  },
  floatingScanFab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: ClayRadius.pill,
  },
  floatingScanFabMobile: {
    bottom: Platform.OS === 'ios' ? 104 : 92,
    right: 20,
  },
  floatingScanFabDesktop: {
    bottom: 28,
    right: 28,
  },
  floatingScanFabText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
});
