/**
 * PARKIN — Smart Campus Parking
 * Screen: SettingsScreen (Pengaturan Aplikasi)
 *
 * Mengelola profil tampilan terpusat, preferensi kendaraan & parkir tersimpan,
 * tema aplikasi, serta pemantauan status & aktivitas lifecycle aplikasi.
 */

import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AnimatedPageTransition from '../components/AnimatedPageTransition';
import AnimatedPressable from '../components/AnimatedPressable';
import AnimatedSegmentedControl, {
  SegmentedOption,
} from '../components/AnimatedSegmentedControl';
import GlowCard from '../components/GlowCard';
import PulseIndicator from '../components/PulseIndicator';
import StaggerList from '../components/StaggerList';
import {
  ClayFloatingShapes,
  ClayIconBadge,
} from '../components/clay';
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
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import {
  DefaultVehicleType,
  useUserPreferences,
} from '../context/UserPreferencesContext';
import { parkingAreas } from '../data/parkingData';
import { useThemeColors } from '../hooks/useThemeColors';
import { ENV } from '../config/env';
import {
  classifyError,
  InvalidResponseError,
  NormalizedAppError,
} from '../utils/errorHandler';
import { useResponsive } from '../utils/responsive';

function formatClockTime(timestamp: number | null): string {
  if (!timestamp) return 'Belum tercatat';
  try {
    return new Date(timestamp).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return 'Baru saja';
  }
}

function formatDuration(seconds: number | null): string {
  if (seconds === null) return '—';
  if (seconds < 60) return `${seconds} detik`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${mins}m ${rem}d` : `${mins} menit`;
}

function mapAppStateLabel(state: string): string {
  if (state === 'active') return 'Aktif di Layar';
  if (state === 'background') return 'Latar Belakang';
  if (state === 'inactive') return 'Tidak Aktif';
  return state;
}

const VEHICLE_OPTIONS: SegmentedOption<DefaultVehicleType>[] = [
  { value: 'motor', label: 'Motor', icon: 'bicycle-outline' },
  { value: 'mobil', label: 'Mobil', icon: 'car-outline' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { horizontalPadding } = useResponsive();
  const { user } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const colors = useThemeColors();
  const toast = useToast();

  const {
    displayName,
    defaultVehicle,
    favoriteParkingId,
    autoRefreshOnResume,
    isHydrated,
    lastSavedAt,
    updateDisplayName,
    setDefaultVehicle,
    setFavoriteParkingId,
    setAutoRefreshOnResume,
    resetPreferences,
  } = useUserPreferences();

  const {
    currentAppState,
    isListenerActive,
    backgroundCount,
    lastResumedAt,
    lastBackgroundDurationSec,
    lifecycleLogs,
  } = useAppLifecycle();

  const [nameInput, setNameInput] = useState(displayName);
  const [nameError, setNameError] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);
  const [demoError, setDemoError] = useState<NormalizedAppError | null>(null);

  const appName = Constants.expoConfig?.name ?? 'Parkin';
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const appId =
    Constants.expoConfig?.android?.package ??
    Constants.expoConfig?.ios?.bundleIdentifier ??
    'com.parkin.smartparking';

  function triggerErrorDemo(
    scenario: 'timeout' | 'api' | 'invalid' | 'unexpected'
  ) {
    let simulated: unknown;
    switch (scenario) {
      case 'timeout':
        simulated = {
          name: 'AbortError',
          code: 'TIMEOUT',
          message: 'Request timeout',
        };
        break;
      case 'api':
        simulated = {
          code: 'HTTP_ERROR',
          status: 503,
          message: 'Service Unavailable',
        };
        break;
      case 'invalid':
        simulated = new InvalidResponseError(
          'Struktur response parkir tidak sesuai format.'
        );
        break;
      case 'unexpected':
        simulated = new Error(
          'TypeError: Cannot read properties of undefined (reading slot)'
        );
        break;
    }
    setDemoError(classifyError(simulated));
  }

  function handleRecoverDemo() {
    setDemoError(null);
    toast.success('Aplikasi pulih kembali ke kondisi normal.', {
      title: 'Recovery Berhasil',
    });
  }

  useEffect(() => {
    setNameInput(displayName);
  }, [displayName]);

  async function handleSaveName() {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setNameError('Nama tampilan tidak boleh kosong.');
      return;
    }
    if (trimmed.length < 2) {
      setNameError('Nama minimal 2 karakter.');
      return;
    }

    setNameError('');
    setIsSavingName(true);
    try {
      const ok = await updateDisplayName(trimmed);
      if (ok) {
        toast.success(`Nama "${trimmed}" tersinkronisasi ke seluruh aplikasi.`, {
          title: 'Profil Diperbarui',
        });
      } else {
        setNameError('Gagal memperbarui nama tampilan.');
      }
    } finally {
      setIsSavingName(false);
    }
  }

  async function handleResetPreferences() {
    await resetPreferences();
    toast.info('Pengaturan kendaraan & area parkir kembali ke bawaan.', {
      title: 'Preferensi Direset',
    });
  }

  const avatarInitials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'PK';

  const statusColor =
    currentAppState === 'active'
      ? colors.available
      : currentAppState === 'background'
        ? colors.warning
        : colors.textSecondary;

  const recentLogs = lifecycleLogs.slice(0, 6);

  return (
    <AnimatedPageTransition style={{ flex: 1 }}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />

        {/* Sculpted Soft Clay Hero Header */}
        <View
          style={[
            styles.heroHeader,
            { backgroundColor: isDark ? '#24224A' : colors.primary },
          ]}
        >
          <View
            style={[
              styles.heroOverlay,
              isDark && { backgroundColor: '#312E81', opacity: 0.45 },
            ]}
          />
          <ClayFloatingShapes variant="header" />
          <View style={styles.decorOrb1} />
          <View style={styles.decorOrb2} />

          <SafeAreaView edges={['top']}>
            <View
              style={[
                styles.headerInner,
                { paddingHorizontal: horizontalPadding },
              ]}
            >
              <AnimatedPressable
                onPress={() => router.back()}
                style={styles.backBtn}
                pressScale={0.9}
                haptic
                accessibilityRole="button"
                accessibilityLabel="Kembali"
              >
                <Ionicons name="arrow-back" size={20} color={Colors.white} />
              </AnimatedPressable>
              <View style={styles.headerTextWrap}>
                <Text style={styles.headerTitle}>Pengaturan</Text>
                <Text style={styles.headerSubtitle} numberOfLines={1}>
                  Preferensi akun, tampilan & status aplikasi
                </Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingHorizontal: horizontalPadding },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.responsiveContainer}>
            <StaggerList staggerDelay={70} initialDelay={60}>
              {/* 1. KARTU PROFIL & IDENTITAS GLOBAL */}
              <GlowCard
                glowColor={colors.primary}
                glowIntensity={0.16}
                glowRadius={22}
                innerStyle={[styles.cardInner, { backgroundColor: colors.surface }]}
              >
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardTitleGroup}>
                    <ClayIconBadge icon="person-circle-outline" tone="lavender" size={34} iconSize={18} />
                    <Text
                      style={[styles.cardTitle, { color: colors.textPrimary }]}
                    >
                      Profil & Identitas
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusChip,
                      { backgroundColor: colors.availableBg },
                    ]}
                  >
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: colors.available },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusChipText,
                        { color: colors.available },
                      ]}
                    >
                      Akun Aktif
                    </Text>
                  </View>
                </View>

                <View style={styles.profileSummaryRow}>
                  <View
                    style={[
                      styles.avatarCircle,
                      getClayShadow('button', isDark),
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text style={styles.avatarText}>{avatarInitials}</Text>
                  </View>
                  <View style={styles.profileInfo}>
                    <Text
                      style={[
                        styles.profileName,
                        { color: colors.textPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      {displayName}
                    </Text>
                    <Text
                      style={[
                        styles.profileEmail,
                        { color: colors.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      {user?.email ?? 'mahasiswa@parkin.campus.id'}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[styles.fieldLabel, { color: colors.textSecondary }]}
                >
                  Ubah Nama Tampilan (Sinkron Beranda & Profil)
                </Text>
                <View style={styles.nameEditRow}>
                  <TextInput
                    style={[
                      styles.nameInput,
                      {
                        backgroundColor: colors.background,
                        color: colors.textPrimary,
                        borderColor: nameError ? colors.danger : colors.border,
                      },
                    ]}
                    value={nameInput}
                    onChangeText={(text) => {
                      setNameInput(text);
                      if (nameError) setNameError('');
                    }}
                    placeholder="Masukkan nama tampilan"
                    placeholderTextColor={colors.textTertiary}
                    maxLength={50}
                  />
                  <AnimatedPressable
                    onPress={handleSaveName}
                    disabled={isSavingName}
                    haptic
                    pressScale={0.95}
                    style={[
                      styles.saveBtn,
                      { backgroundColor: colors.primary },
                      isSavingName && styles.btnDisabled,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Simpan Nama"
                  >
                    {isSavingName ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.saveBtnText}>Simpan Nama</Text>
                    )}
                  </AnimatedPressable>
                </View>
                {!!nameError && (
                  <Text style={[styles.errorText, { color: colors.danger }]}>
                    {nameError}
                  </Text>
                )}
              </GlowCard>

              {/* 2. KARTU PREFERENSI TERSIMPAN */}
              <GlowCard
                glowColor={colors.primary}
                glowIntensity={0.16}
                glowRadius={22}
                innerStyle={[styles.cardInner, { backgroundColor: colors.surface }]}
              >
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardTitleGroup}>
                    <ClayIconBadge icon="options-outline" tone="mint" size={34} iconSize={18} />
                    <Text
                      style={[styles.cardTitle, { color: colors.textPrimary }]}
                    >
                      Preferensi Tersimpan
                    </Text>
                  </View>
                  {isHydrated && (
                    <View
                      style={[
                        styles.statusChip,
                        { backgroundColor: colors.primary + '18' },
                      ]}
                    >
                      <Ionicons
                        name="cloud-done-outline"
                        size={13}
                        color={colors.primary}
                      />
                      <Text
                        style={[
                          styles.statusChipText,
                          { color: colors.primary },
                        ]}
                      >
                        Persisten
                      </Text>
                    </View>
                  )}
                </View>

                {/* Mode Gelap Toggle */}
                <View
                  style={[
                    styles.themeSwitchRow,
                    { borderBottomColor: colors.borderLight },
                  ]}
                >
                  <View style={styles.switchTextWrap}>
                    <Text
                      style={[styles.switchTitle, { color: colors.textPrimary }]}
                    >
                      Mode Gelap
                    </Text>
                    <Text
                      style={[
                        styles.switchSub,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {isDark
                        ? 'Tema gelap aktif (nyaman di mata)'
                        : 'Tema terang aktif'}
                    </Text>
                  </View>
                  <Switch
                    value={isDark}
                    onValueChange={() => {
                      const nextDark = !isDark;
                      toggleTheme();
                      toast.info(
                        nextDark
                          ? 'Mode Gelap diaktifkan.'
                          : 'Mode Terang diaktifkan.',
                        { title: 'Tema Diubah' }
                      );
                    }}
                    trackColor={{
                      false: colors.border,
                      true: colors.primary + '80',
                    }}
                    thumbColor={isDark ? colors.primary : colors.surface}
                    accessibilityLabel="Saklar mode gelap"
                  />
                </View>

                {/* Kendaraan Default */}
                <Text
                  style={[
                    styles.fieldLabel,
                    { color: colors.textSecondary, marginTop: Spacing.md },
                  ]}
                >
                  Kendaraan Default
                </Text>
                <AnimatedSegmentedControl<DefaultVehicleType>
                  value={defaultVehicle}
                  options={VEHICLE_OPTIONS}
                  onChange={async (vehicle) => {
                    await setDefaultVehicle(vehicle);
                    const label = vehicle === 'mobil' ? 'Mobil' : 'Motor';
                    toast.success(`Kendaraan utama disetel ke ${label}.`, {
                      title: 'Kendaraan Default Disimpan',
                    });
                  }}
                />

                {/* Area Parkir Favorit */}
                <Text
                  style={[
                    styles.fieldLabel,
                    { color: colors.textSecondary, marginTop: Spacing.md },
                  ]}
                >
                  Area Parkir Favorit
                </Text>
                <View style={styles.areaChipGrid}>
                  {parkingAreas.map((area) => {
                    const selected = favoriteParkingId === area.id;
                    return (
                      <AnimatedPressable
                        key={area.id}
                        haptic
                        pressScale={0.94}
                        onPress={async () => {
                          await setFavoriteParkingId(area.id);
                          toast.success(
                            `${area.name} dipilih sebagai area prioritas.`,
                            { title: 'Parkir Favorit Disimpan' }
                          );
                        }}
                        style={[
                          styles.areaChip,
                          {
                            backgroundColor: selected
                              ? colors.primary
                              : colors.background,
                            borderColor: selected
                              ? colors.primary
                              : colors.border,
                          },
                        ]}
                        accessibilityRole="button"
                        accessibilityLabel={`Pilih ${area.name}`}
                      >
                        <Ionicons
                          name={selected ? 'star' : 'star-outline'}
                          size={14}
                          color={selected ? '#FFFFFF' : colors.textSecondary}
                        />
                        <Text
                          style={[
                            styles.areaChipText,
                            {
                              color: selected ? '#FFFFFF' : colors.textPrimary,
                            },
                          ]}
                        >
                          {area.name}
                        </Text>
                      </AnimatedPressable>
                    );
                  })}
                </View>

                {/* Auto Refresh on Resume Switch */}
                <View
                  style={[
                    styles.switchRow,
                    {
                      borderTopColor: colors.borderLight,
                      borderBottomColor: colors.borderLight,
                    },
                  ]}
                >
                  <View style={styles.switchTextWrap}>
                    <Text
                      style={[styles.switchTitle, { color: colors.textPrimary }]}
                    >
                      Segarkan Otomatis Saat Kembali Aktif
                    </Text>
                    <Text
                      style={[
                        styles.switchSub,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Memuat ulang slot parkir saat aplikasi dibuka dari latar
                      belakang
                    </Text>
                  </View>
                  <Switch
                    value={autoRefreshOnResume}
                    onValueChange={async (val) => {
                      await setAutoRefreshOnResume(val);
                    }}
                    trackColor={{
                      false: colors.border,
                      true: colors.primary + '80',
                    }}
                    thumbColor={
                      autoRefreshOnResume ? colors.primary : colors.surface
                    }
                  />
                </View>

                {/* Footer Penyimpanan Lokal & Reset */}
                <View style={styles.storageFooter}>
                  <View style={styles.storageMeta}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color={colors.available}
                    />
                    <View>
                      <Text
                        style={[
                          styles.storageTitle,
                          { color: colors.textPrimary },
                        ]}
                      >
                        Tersinkronisasi ke penyimpanan lokal
                      </Text>
                      <Text
                        style={[
                          styles.storageTime,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Terakhir disimpan: {formatClockTime(lastSavedAt)}
                      </Text>
                    </View>
                  </View>
                  <AnimatedPressable
                    haptic
                    pressScale={0.95}
                    onPress={handleResetPreferences}
                    style={[
                      styles.resetBtn,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.background,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Reset Preferensi"
                  >
                    <Text
                      style={[
                        styles.resetBtnText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Reset Preferensi
                    </Text>
                  </AnimatedPressable>
                </View>
              </GlowCard>

              {/* 3. KARTU AKTIVITAS & STATUS APLIKASI */}
              <GlowCard
                glowColor={statusColor}
                glowIntensity={0.14}
                glowRadius={20}
                innerStyle={[styles.cardInner, { backgroundColor: colors.surface }]}
              >
                <View style={styles.cardHeaderRow}>
                  <View style={styles.cardTitleGroup}>
                    <ClayIconBadge icon="pulse-outline" tone="peach" size={34} iconSize={18} />
                    <Text
                      style={[styles.cardTitle, { color: colors.textPrimary }]}
                    >
                      Aktivitas & Status Aplikasi
                    </Text>
                  </View>
                </View>

                <View style={styles.badgePairRow}>
                  <View
                    style={[
                      styles.statusChip,
                      { backgroundColor: statusColor + '18' },
                    ]}
                  >
                    <PulseIndicator color={statusColor} size={7} />
                    <Text style={[styles.statusChipText, { color: statusColor }]}>
                      {mapAppStateLabel(currentAppState)}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: isListenerActive
                          ? colors.primary + '18'
                          : colors.background,
                      },
                    ]}
                  >
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={13}
                      color={
                        isListenerActive ? colors.primary : colors.textSecondary
                      }
                    />
                    <Text
                      style={[
                        styles.statusChipText,
                        {
                          color: isListenerActive
                            ? colors.primary
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {isListenerActive
                        ? 'Listener Aktif • Auto-Cleanup'
                        : 'Listener Nonaktif'}
                    </Text>
                  </View>
                </View>

                {/* Metrik Ringkas */}
                <View style={styles.metricsGrid}>
                  <View
                    style={[
                      styles.metricBox,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.metricValue,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {backgroundCount}x
                    </Text>
                    <Text
                      style={[
                        styles.metricLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Ke Latar Belakang
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.metricBox,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.metricValue,
                        { color: colors.textPrimary },
                      ]}
                      numberOfLines={1}
                    >
                      {formatClockTime(lastResumedAt)}
                    </Text>
                    <Text
                      style={[
                        styles.metricLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Terakhir Aktif
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.metricBox,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.metricValue,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {formatDuration(lastBackgroundDurationSec)}
                    </Text>
                    <Text
                      style={[
                        styles.metricLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Durasi Di Luar
                    </Text>
                  </View>
                </View>

                {/* Riwayat Transisi Status */}
                <Text
                  style={[
                    styles.fieldLabel,
                    { color: colors.textSecondary, marginTop: Spacing.md },
                  ]}
                >
                  Riwayat Transisi Status Terbaru
                </Text>

                {recentLogs.length === 0 ? (
                  <View
                    style={[
                      styles.emptyLogBox,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="time-outline"
                      size={18}
                      color={colors.textTertiary}
                    />
                    <Text
                      style={[
                        styles.emptyLogText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Belum ada perpindahan status. Coba pindah ke aplikasi atau
                      tab lain lalu kembali ke PARKIN.
                    </Text>
                  </View>
                ) : (
                  <View style={styles.timelineList}>
                    {recentLogs.map((log, index) => {
                      const isResumeLog = log.to === 'active';
                      const dotColor = isResumeLog
                        ? colors.available
                        : colors.warning;
                      const isLast = index === recentLogs.length - 1;

                      return (
                        <View key={log.id} style={styles.timelineRow}>
                          <View style={styles.timelineRail}>
                            <View
                              style={[
                                styles.timelineDot,
                                { backgroundColor: dotColor },
                              ]}
                            />
                            {!isLast && (
                              <View
                                style={[
                                  styles.timelineLine,
                                  { backgroundColor: colors.border },
                                ]}
                              />
                            )}
                          </View>

                          <View
                            style={[
                              styles.logItem,
                              {
                                backgroundColor: colors.background,
                                borderColor: colors.border,
                              },
                            ]}
                          >
                            <View style={styles.logTopRow}>
                              <View
                                style={[
                                  styles.transitionBadge,
                                  { backgroundColor: dotColor + '18' },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.logTransition,
                                    { color: dotColor },
                                  ]}
                                >
                                  {log.from} → {log.to}
                                </Text>
                              </View>
                              <Text
                                style={[
                                  styles.logTime,
                                  { color: colors.textTertiary },
                                ]}
                              >
                                {formatClockTime(log.timestamp)}
                              </Text>
                            </View>
                            <Text
                              style={[
                                styles.logNote,
                                { color: colors.textSecondary },
                              ]}
                            >
                              {log.note}
                            </Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}
              </GlowCard>

              {/* 4. KESIAPAN RILIS & DEMO ERROR HANDLING (SPRINT 12) */}
              <GlowCard
                glowColor={colors.available}
                glowIntensity={0.14}
                glowRadius={22}
                innerStyle={[styles.cardInner, { backgroundColor: colors.surface }]}
              >
                <View style={styles.cardHeaderRow}>
                  <View style={[styles.cardTitleGroup, { flex: 1 }]}>
                    <ClayIconBadge icon="rocket-outline" tone="mint" size={34} iconSize={18} />
                    <Text
                      style={[styles.cardTitle, { color: colors.textPrimary, flexShrink: 1 }]}
                    >
                      Kesiapan Rilis & Demo Error (Sprint 12)
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: ENV.IS_PRODUCTION
                          ? colors.availableBg
                          : colors.primary + '18',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor: ENV.IS_PRODUCTION
                            ? colors.available
                            : colors.primary,
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.statusChipText,
                        {
                          color: ENV.IS_PRODUCTION
                            ? colors.available
                            : colors.primary,
                        },
                      ]}
                    >
                      {ENV.IS_PRODUCTION ? 'PRODUCTION' : 'DEVELOPMENT'}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[styles.fieldLabel, { color: colors.textSecondary }]}
                >
                  Identitas & Konfigurasi Rilis
                </Text>
                <View
                  style={[
                    styles.releaseInfoGrid,
                    {
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.releaseInfoRow}>
                    <Text style={[styles.releaseInfoKey, { color: colors.textSecondary }]}>
                      Aplikasi
                    </Text>
                    <Text style={[styles.releaseInfoVal, { color: colors.textPrimary }]}>
                      {appName} v{appVersion}
                    </Text>
                  </View>
                  <View style={[styles.releaseDivider, { backgroundColor: colors.border }]} />
                  <View style={styles.releaseInfoRow}>
                    <Text style={[styles.releaseInfoKey, { color: colors.textSecondary }]}>
                      Application ID
                    </Text>
                    <Text
                      style={[styles.releaseInfoVal, { color: colors.textPrimary }]}
                      numberOfLines={1}
                    >
                      {appId}
                    </Text>
                  </View>
                  <View style={[styles.releaseDivider, { backgroundColor: colors.border }]} />
                  <View style={styles.releaseInfoRow}>
                    <Text style={[styles.releaseInfoKey, { color: colors.textSecondary }]}>
                      Debug Mode
                    </Text>
                    <Text
                      style={[
                        styles.releaseInfoVal,
                        {
                          color: ENV.DEBUG_MODE ? colors.warning : colors.available,
                        },
                      ]}
                    >
                      {ENV.DEBUG_MODE ? 'AKTIF' : 'NONAKTIF'}
                    </Text>
                  </View>
                  <View style={[styles.releaseDivider, { backgroundColor: colors.border }]} />
                  <View style={styles.releaseInfoRow}>
                    <Text style={[styles.releaseInfoKey, { color: colors.textSecondary }]}>
                      API Endpoint
                    </Text>
                    <Text
                      style={[styles.releaseInfoVal, { color: colors.textPrimary }]}
                      numberOfLines={1}
                    >
                      {ENV.API_BASE_URL}
                    </Text>
                  </View>
                  <View style={[styles.releaseDivider, { backgroundColor: colors.border }]} />
                  <View style={styles.releaseInfoRow}>
                    <Text style={[styles.releaseInfoKey, { color: colors.textSecondary }]}>
                      Izin Aktif
                    </Text>
                    <Text style={[styles.releaseInfoVal, { color: colors.textPrimary }]}>
                      Kamera · Lokasi · Notifikasi
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.fieldLabel,
                    { color: colors.textSecondary, marginTop: Spacing.md },
                  ]}
                >
                  Simulasi Error Handling & Recovery
                </Text>
                <View style={styles.demoBtnGrid}>
                  {(
                    [
                      { key: 'timeout', label: 'Timeout', icon: 'wifi-outline' },
                      { key: 'api', label: 'API 503', icon: 'server-outline' },
                      { key: 'invalid', label: 'JSON Rusak', icon: 'code-slash-outline' },
                      { key: 'unexpected', label: 'Tak Terduga', icon: 'alert-circle-outline' },
                    ] as const
                  ).map((item) => (
                    <AnimatedPressable
                      key={item.key}
                      onPress={() => triggerErrorDemo(item.key)}
                      style={[
                        styles.demoBtn,
                        {
                          backgroundColor: colors.background,
                          borderColor: colors.border,
                        },
                      ]}
                      pressScale={0.95}
                      haptic
                      accessibilityRole="button"
                      accessibilityLabel={`Simulasi error ${item.label}`}
                    >
                      <Ionicons
                        name={item.icon}
                        size={15}
                        color={colors.primary}
                      />
                      <Text
                        style={[
                          styles.demoBtnText,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {item.label}
                      </Text>
                    </AnimatedPressable>
                  ))}
                </View>

                {demoError && (
                  <View
                    style={[
                      styles.demoErrorCard,
                      {
                        backgroundColor: colors.dangerBg,
                        borderColor: colors.danger + '40',
                      },
                    ]}
                    accessibilityRole="alert"
                  >
                    <View style={styles.demoErrorHeader}>
                      <Ionicons
                        name="shield-outline"
                        size={18}
                        color={colors.danger}
                      />
                      <View
                        style={[
                          styles.demoErrorBadge,
                          { backgroundColor: colors.danger + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.demoErrorBadgeText,
                            { color: colors.danger },
                          ]}
                        >
                          {demoError.category}
                        </Text>
                      </View>
                    </View>
                    <Text
                      style={[styles.demoErrorTitle, { color: colors.textPrimary }]}
                    >
                      {demoError.title}
                    </Text>
                    <Text
                      style={[styles.demoErrorMsg, { color: colors.textSecondary }]}
                    >
                      {demoError.userMessage}
                    </Text>
                    <AnimatedPressable
                      onPress={handleRecoverDemo}
                      style={[
                        styles.recoverBtn,
                        { backgroundColor: colors.available },
                      ]}
                      pressScale={0.96}
                      haptic
                      accessibilityRole="button"
                      accessibilityLabel="Pulihkan dari simulasi error"
                    >
                      <Ionicons name="refresh" size={16} color="#FFFFFF" />
                      <Text style={styles.recoverBtnText}>Pulihkan (Retry)</Text>
                    </AnimatedPressable>
                  </View>
                )}
              </GlowCard>
            </StaggerList>

            <View style={styles.bottomSpacer} />
          </View>
        </ScrollView>
      </View>
    </AnimatedPageTransition>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroHeader: {
    backgroundColor: '#6C5CE7',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingTop: Platform.OS === 'android' ? Spacing.md : Spacing.xs,
    paddingBottom: Spacing.xl,
    position: 'relative',
    overflow: 'hidden',
    shadowColor: '#5B4FD9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.24,
    shadowRadius: 20,
    elevation: 8,
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '65%',
    height: '100%',
    backgroundColor: '#7C3AED',
    opacity: 0.5,
    borderTopLeftRadius: 120,
    borderBottomLeftRadius: 80,
  },
  decorOrb1: {
    position: 'absolute',
    top: -45,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  decorOrb2: {
    position: 'absolute',
    bottom: -35,
    left: -25,
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  headerInner: {
    width: '100%',
    maxWidth: 1040,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
  },
  headerSubtitle: {
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 2,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  responsiveContainer: {
    width: '100%',
    maxWidth: 1040,
    alignSelf: 'center',
    gap: Spacing.md,
  },
  cardInner: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  cardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  cardTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusChipText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  profileSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  avatarCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  profileEmail: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  fieldLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.xs,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  nameInput: {
    flex: 1,
    height: 48,
    borderRadius: ClayRadius.input,
    borderWidth: 1.5,
    paddingHorizontal: Spacing.md,
    fontSize: FontSize.sm,
  },
  saveBtn: {
    height: 48,
    paddingHorizontal: Spacing.md + 2,
    borderRadius: ClayRadius.button,
    alignItems: 'center',
    justifyContent: 'center',
    ...getClayShadow('button', false),
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  errorText: {
    fontSize: FontSize.xs,
    marginTop: 6,
  },
  areaChipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  areaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  areaChipText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  themeSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginTop: Spacing.md,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
  },
  switchTextWrap: {
    flex: 1,
  },
  switchTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  switchSub: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  storageFooter: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  storageMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  storageTitle: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  storageTime: {
    fontSize: 11,
  },
  resetBtn: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  resetBtnText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  badgePairRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  metricBox: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  metricLabel: {
    fontSize: 11,
    marginTop: 2,
    textAlign: 'center',
  },
  emptyLogBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  emptyLogText: {
    flex: 1,
    fontSize: FontSize.xs,
    lineHeight: 18,
  },
  timelineList: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: Spacing.sm,
  },
  timelineRail: {
    width: 14,
    alignItems: 'center',
    paddingTop: 12,
  },
  timelineDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginTop: 4,
    borderRadius: 1,
  },
  logItem: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  logTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  transitionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  logTransition: {
    fontSize: 11,
    fontWeight: FontWeight.bold,
  },
  logTime: {
    fontSize: 11,
  },
  logNote: {
    fontSize: FontSize.xs,
  },
  releaseInfoGrid: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
  },
  releaseInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    paddingVertical: 8,
  },
  releaseDivider: {
    height: 1,
    opacity: 0.7,
  },
  releaseInfoKey: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  releaseInfoVal: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    flexShrink: 1,
    textAlign: 'right',
  },
  demoBtnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 9,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  demoBtnText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  demoErrorCard: {
    marginTop: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1.5,
    padding: Spacing.md,
    gap: 6,
  },
  demoErrorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 2,
  },
  demoErrorBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  demoErrorBadgeText: {
    fontSize: 10,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.4,
  },
  demoErrorTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  demoErrorMsg: {
    fontSize: FontSize.xs,
    lineHeight: 18,
  },
  recoverBtn: {
    marginTop: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    borderRadius: ClayRadius.button,
  },
  recoverBtnText: {
    color: '#FFFFFF',
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  bottomSpacer: {
    height: Spacing.xl,
  },
});
