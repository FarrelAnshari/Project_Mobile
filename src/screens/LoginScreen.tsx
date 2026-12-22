/**
 * PARKIN — Smart Campus Parking
 * Screen: Login (Soft 3D Claymorphism)
 *
 * Authentication screen — gerbang masuk aplikasi.
 * Tampilan 2 kolom seimbang di Web/Desktop dan 1 kolom lega di Mobile,
 * dilengkapi latar belakang ClayFloatingShapes, ClayInput, dan ClayButton.
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Animated,
  Easing,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import {
  ClayRadius,
  FontSize,
  FontWeight,
  getClayShadow,
  Spacing,
} from '../constants/theme';
import {
  ClayButton,
  ClayCard,
  ClayFloatingShapes,
  ClayIconBadge,
  ClayInput,
} from '../components/clay';
import AnimatedPressable from '../components/AnimatedPressable';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

// Validasi email sederhana
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { colors, isDark } = useTheme();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const isTwoColumn = width >= 860;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState(false);

  // Field errors
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [generalError, setGeneralError] = useState('');

  // Biometric scanner modal state
  const [biometricModalVisible, setBiometricModalVisible] = useState(false);
  const [scanStatus, setScanStatus] = useState<'scanning' | 'success' | 'error'>('scanning');

  // Animation values for biometric scanner
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  // Verifying loader animations
  const spinValue = useRef(new Animated.Value(0)).current;
  const verifyScale = useRef(new Animated.Value(0.9)).current;
  const verifyOpacity = useRef(new Animated.Value(0)).current;

  const passwordRef = useRef<any>(null);
  const isMountedRef = useRef(true);
  const loginTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bioTimer1Ref = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bioTimer2Ref = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (loginTimerRef.current) clearTimeout(loginTimerRef.current);
      if (bioTimer1Ref.current) clearTimeout(bioTimer1Ref.current);
      if (bioTimer2Ref.current) clearTimeout(bioTimer2Ref.current);
    };
  }, []);

  // Animate verifying overlay
  useEffect(() => {
    if (isVerifying) {
      Animated.parallel([
        Animated.timing(verifyOpacity, {
          toValue: 1,
          duration: 250,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(verifyScale, {
          toValue: 1,
          friction: 6,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();

      const spinAnimation = Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: USE_NATIVE_DRIVER,
        })
      );
      spinAnimation.start();

      return () => {
        spinAnimation.stop();
      };
    } else {
      verifyOpacity.setValue(0);
      verifyScale.setValue(0.9);
      spinValue.setValue(0);
    }
  }, [isVerifying, spinValue, verifyOpacity, verifyScale]);

  // Animate biometric scanner modal
  useEffect(() => {
    let pulseLoop: Animated.CompositeAnimation | null = null;
    let scanLoop: Animated.CompositeAnimation | null = null;

    if (biometricModalVisible && scanStatus === 'scanning') {
      pulseLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.25,
            duration: 800,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ])
      );
      pulseLoop.start();

      scanLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 70,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ])
      );
      scanLoop.start();
    } else {
      pulseAnim.setValue(1);
      scanLineAnim.setValue(0);
    }

    return () => {
      pulseLoop?.stop();
      scanLoop?.stop();
    };
  }, [biometricModalVisible, scanStatus, pulseAnim, scanLineAnim]);

  function validateFields(): boolean {
    let valid = true;
    setEmailError('');
    setPasswordError('');
    setGeneralError('');

    if (!email.trim()) {
      setEmailError('Email wajib diisi.');
      valid = false;
    } else if (!isValidEmail(email)) {
      setEmailError('Format email tidak valid.');
      valid = false;
    }

    if (!password) {
      setPasswordError('Password wajib diisi.');
      valid = false;
    } else if (password.length < 6) {
      setPasswordError('Password minimal 6 karakter.');
      valid = false;
    }

    return valid;
  }

  async function performLogin(targetEmail: string, targetPass: string) {
    setLoading(true);
    setIsVerifying(true);
    setVerificationSuccess(false);
    setGeneralError('');

    try {
      const result = await login({ email: targetEmail.trim(), password: targetPass });
      if (result.success) {
        setVerificationSuccess(true);
        toast.success('Login Berhasil! Selamat datang di PARKIN.');
        if (loginTimerRef.current) clearTimeout(loginTimerRef.current);
        loginTimerRef.current = setTimeout(() => {
          loginTimerRef.current = null;
          if (!isMountedRef.current) return;
          setIsVerifying(false);
          router.replace('/(tabs)');
        }, 750);
      } else {
        setIsVerifying(false);
        const errMsg = result.error ?? 'Login gagal. Periksa email dan password.';
        setGeneralError(errMsg);
        toast.error(errMsg);
      }
    } catch {
      setIsVerifying(false);
      const errMsg = 'Terjadi kesalahan sistem. Periksa koneksi internet Anda.';
      setGeneralError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    if (!validateFields()) return;
    await performLogin(email, password);
  }

  // Quick login helper
  async function handleQuickLogin(userEmail: string, userPass: string) {
    setEmail(userEmail);
    setPassword(userPass);
    await performLogin(userEmail, userPass);
  }

  // Handle biometric authentication
  async function handleBiometricAuth() {
    if (Platform.OS !== 'web') {
      try {
        const hasHardware = await LocalAuthentication.hasHardwareAsync();
        const isEnrolled = await LocalAuthentication.isEnrolledAsync();

        if (hasHardware && isEnrolled) {
          const auth = await LocalAuthentication.authenticateAsync({
            promptMessage: 'Login PARKIN dengan Sidik Jari',
            fallbackLabel: 'Gunakan Password',
            cancelLabel: 'Batal',
          });

          if (auth.success) {
            await performLogin('mahasiswa@parkin.campus.id', 'parkin123');
            return;
          }
        }
      } catch {
        // Fall back to scanner modal
      }
    }

    // Interactive Biometric Scanner on Web & simulated devices
    setScanStatus('scanning');
    setBiometricModalVisible(true);

    if (bioTimer1Ref.current) clearTimeout(bioTimer1Ref.current);
    if (bioTimer2Ref.current) clearTimeout(bioTimer2Ref.current);
    bioTimer1Ref.current = setTimeout(() => {
      bioTimer1Ref.current = null;
      if (!isMountedRef.current) return;
      setScanStatus('success');
      bioTimer2Ref.current = setTimeout(async () => {
        bioTimer2Ref.current = null;
        if (!isMountedRef.current) return;
        setBiometricModalVisible(false);
        await performLogin('mahasiswa@parkin.campus.id', 'parkin123');
      }, 700);
    }, 1400);
  }

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const clayButtonShadow = getClayShadow('button', isDark);
  const claySoftShadow = getClayShadow('soft', isDark);
  const clayCardShadow = getClayShadow('card', isDark);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ClayFloatingShapes variant="auth" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            isTwoColumn && styles.contentWide,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.shell, isTwoColumn && styles.shellWide]}>
            {/* Left Branding Column (Desktop) / Top Hero Header (Mobile) */}
            <View
              style={[
                styles.headerSection,
                isTwoColumn && styles.headerSectionWide,
              ]}
            >
              <View
                style={[
                  styles.logoBadge,
                  clayButtonShadow,
                  { backgroundColor: colors.primary },
                ]}
              >
                <View pointerEvents="none" style={styles.logoHighlight} />
                <Ionicons name="car-sport" size={34} color="#FFFFFF" />
              </View>

              <Text
                style={[
                  styles.appName,
                  { color: colors.textPrimary },
                  isTwoColumn && styles.appNameWide,
                ]}
              >
                PARKIN
              </Text>
              <Text
                style={[
                  styles.appTagline,
                  { color: colors.textSecondary },
                  isTwoColumn && styles.appTaglineWide,
                ]}
              >
                Smart Campus Parking
              </Text>

              {isTwoColumn && (
                <View style={styles.highlightStack}>
                  <View
                    style={[
                      styles.highlightChip,
                      claySoftShadow,
                      { backgroundColor: colors.surface },
                    ]}
                  >
                    <ClayIconBadge icon="pulse-outline" tone="mint" size={36} iconSize={18} />
                    <View style={styles.highlightTextCol}>
                      <Text style={[styles.highlightTitle, { color: colors.textPrimary }]}>
                        Pantau Real-Time
                      </Text>
                      <Text style={[styles.highlightSub, { color: colors.textSecondary }]}>
                        Cek slot parkir kampus langsung dari layar
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.highlightChip,
                      claySoftShadow,
                      { backgroundColor: colors.surface },
                    ]}
                  >
                    <ClayIconBadge icon="stats-chart-outline" tone="lavender" size={36} iconSize={18} />
                    <View style={styles.highlightTextCol}>
                      <Text style={[styles.highlightTitle, { color: colors.textPrimary }]}>
                        Prediksi Cerdas
                      </Text>
                      <Text style={[styles.highlightSub, { color: colors.textSecondary }]}>
                        Estimasi jam padat sebelum berangkat kuliah
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.highlightChip,
                      claySoftShadow,
                      { backgroundColor: colors.surface },
                    ]}
                  >
                    <ClayIconBadge icon="qr-code-outline" tone="peach" size={36} iconSize={18} />
                    <View style={styles.highlightTextCol}>
                      <Text style={[styles.highlightTitle, { color: colors.textPrimary }]}>
                        Tiket QR & Peta GPS
                      </Text>
                      <Text style={[styles.highlightSub, { color: colors.textSecondary }]}>
                        Check-in instan dan navigasi area terdekat
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>

            {/* Right Column: Clay Form Card */}
            <ClayCard
              index={0}
              padding={Platform.OS === 'web' ? 30 : 24}
              style={[styles.formCol, isTwoColumn && styles.formColWide]}
            >
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                Selamat Datang
              </Text>
              <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                Masuk untuk memantau ketersediaan parkir kampus
              </Text>

              {!!generalError && (
                <View
                  style={[
                    styles.errorBanner,
                    { backgroundColor: colors.dangerBg, borderColor: colors.danger + '44' },
                  ]}
                  accessibilityRole="alert"
                >
                  <Ionicons name="alert-circle" size={18} color={colors.danger} />
                  <Text style={[styles.errorBannerText, { color: colors.danger }]}>
                    {generalError}
                  </Text>
                </View>
              )}

              <ClayInput
                label="Email Mahasiswa / Kampus"
                icon="mail-outline"
                placeholder="user@mail.com"
                value={email}
                onChangeText={(t) => {
                  setEmail(t);
                  if (emailError) setEmailError('');
                }}
                error={emailError}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
                editable={!loading}
                accessibilityLabel="Input alamat email"
              />

              <ClayInput
                label="Kata Sandi"
                icon="lock-closed-outline"
                inputRef={passwordRef}
                placeholder="••••••••"
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  if (passwordError) setPasswordError('');
                }}
                error={passwordError}
                secureTextEntry={!showPassword}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                editable={!loading}
                accessibilityLabel="Input kata sandi"
                rightElement={
                  <TouchableOpacity
                    onPress={() => setShowPassword((v) => !v)}
                    style={styles.eyeBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  >
                    <Ionicons
                      name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={colors.textTertiary}
                    />
                  </TouchableOpacity>
                }
              />

              {/* Tombol Masuk & Biometrik */}
              <View style={styles.buttonsContainer}>
                <ClayButton
                  label="Masuk"
                  rightIcon="arrow-forward"
                  onPress={handleLogin}
                  loading={loading}
                  disabled={loading}
                  size="lg"
                  style={styles.loginBtnFlex}
                  accessibilityLabel="Tombol Masuk"
                />

                <AnimatedPressable
                  style={[
                    styles.biometricIconBtn,
                    claySoftShadow,
                    { backgroundColor: colors.primarySoft },
                  ]}
                  onPress={handleBiometricAuth}
                  disabled={loading}
                  pressScale={0.92}
                  haptic
                  accessibilityRole="button"
                  accessibilityLabel="Login dengan Sidik Jari"
                >
                  <Ionicons name="finger-print" size={24} color={colors.primary} />
                </AnimatedPressable>
              </View>

              {/* Pembatas ATAU */}
              <View style={styles.dividerRow}>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                <Text style={[styles.dividerText, { color: colors.textTertiary }]}>ATAU</Text>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              </View>

              {/* Quick Demo Accounts */}
              <View style={styles.demoSection}>
                <Text style={[styles.demoTitle, { color: colors.textSecondary }]}>
                  Akun Demo & Pengujian API:
                </Text>
                <View style={styles.demoPillsRow}>
                  <AnimatedPressable
                    style={[
                      styles.demoPill,
                      claySoftShadow,
                      { backgroundColor: colors.primarySoft },
                    ]}
                    onPress={() => handleQuickLogin('user@mail.com', 'password123')}
                    pressScale={0.94}
                    accessibilityRole="button"
                    accessibilityLabel="Login dengan akun user"
                  >
                    <Ionicons name="key-outline" size={14} color={colors.primary} />
                    <Text style={[styles.demoPillText, { color: colors.textPrimary, fontWeight: FontWeight.bold }]}>
                      User (Default)
                    </Text>
                  </AnimatedPressable>

                  <AnimatedPressable
                    style={[
                      styles.demoPill,
                      claySoftShadow,
                      { backgroundColor: colors.mintBg },
                    ]}
                    onPress={() => handleQuickLogin('mahasiswa@parkin.campus.id', 'parkin123')}
                    pressScale={0.94}
                    accessibilityRole="button"
                    accessibilityLabel="Login dengan akun Mahasiswa"
                  >
                    <Ionicons name="school-outline" size={14} color={colors.mint} />
                    <Text style={[styles.demoPillText, { color: colors.textPrimary, fontWeight: FontWeight.semibold }]}>
                      Mahasiswa
                    </Text>
                  </AnimatedPressable>

                  <AnimatedPressable
                    style={[
                      styles.demoPill,
                      claySoftShadow,
                      { backgroundColor: colors.peachBg },
                    ]}
                    onPress={() => handleQuickLogin('dosen@parkin.campus.id', 'parkin123')}
                    pressScale={0.94}
                    accessibilityRole="button"
                    accessibilityLabel="Login dengan akun Dosen"
                  >
                    <Ionicons name="person-outline" size={14} color={colors.peach} />
                    <Text style={[styles.demoPillText, { color: colors.textPrimary, fontWeight: FontWeight.semibold }]}>
                      Dosen
                    </Text>
                  </AnimatedPressable>
                </View>
              </View>

              {/* Navigasi Register */}
              <TouchableOpacity
                style={styles.registerLink}
                onPress={() => router.push('/register')}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Text style={[styles.registerLinkText, { color: colors.textSecondary }]}>
                  Belum punya akun?{' '}
                  <Text style={[styles.registerLinkBold, { color: colors.primary }]}>Daftar Sekarang</Text>
                </Text>
              </TouchableOpacity>
            </ClayCard>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ===== LOADING / VERIFYING OVERLAY ===== */}
      {isVerifying && (
        <View style={styles.verifyingBackdrop}>
          <Animated.View
            style={[
              styles.verifyingCard,
              clayCardShadow,
              {
                backgroundColor: colors.surface,
                opacity: verifyOpacity,
                transform: [{ scale: verifyScale }],
              },
            ]}
          >
            {verificationSuccess ? (
              <View style={[styles.verifyingIconCircle, { backgroundColor: colors.successBg }]}>
                <Ionicons name="checkmark-circle" size={44} color={colors.success} />
              </View>
            ) : (
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <Ionicons name="sync-circle-outline" size={52} color={colors.primary} />
              </Animated.View>
            )}
            <Text style={[styles.verifyingTitle, { color: colors.textPrimary }]}>
              {verificationSuccess ? 'Login Berhasil!' : 'Memverifikasi Kredensial...'}
            </Text>
            <Text style={[styles.verifyingSubtitle, { color: colors.textSecondary }]}>
              {verificationSuccess
                ? 'Mempersiapkan dashboard parkir...'
                : 'Mengamankan sesi autentikasi Anda'}
            </Text>
          </Animated.View>
        </View>
      )}

      {/* ===== MODAL SCANNER SIDIK JARI ===== */}
      <Modal
        visible={biometricModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setBiometricModalVisible(false)}
        accessibilityViewIsModal
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalCard,
              clayCardShadow,
              { backgroundColor: colors.surface },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                Autentikasi Biometrik
              </Text>
              <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>
                Sensor Sidik Jari PARKIN
              </Text>
            </View>

            {/* Fingerprint Visual Scanner */}
            <View style={styles.fingerprintBox}>
              <Animated.View
                style={[
                  styles.pulseRing,
                  {
                    transform: [{ scale: pulseAnim }],
                    borderColor: scanStatus === 'success' ? colors.success : colors.primary,
                  },
                ]}
              />
              <View
                style={[
                  styles.fingerprintCircle,
                  {
                    backgroundColor: colors.surfaceSoft,
                    borderColor: scanStatus === 'success' ? colors.success : colors.primary,
                  },
                ]}
              >
                <Ionicons
                  name="finger-print"
                  size={52}
                  color={scanStatus === 'success' ? colors.success : colors.primary}
                />
                {scanStatus === 'scanning' && (
                  <Animated.View
                    style={[
                      styles.scanLine,
                      {
                        backgroundColor: colors.primary,
                        transform: [{ translateY: scanLineAnim }],
                      },
                    ]}
                  />
                )}
              </View>
            </View>

            {/* Status message */}
            <View style={styles.modalStatusBox}>
              {scanStatus === 'scanning' && (
                <>
                  <Text style={[styles.modalStatusText, { color: colors.textPrimary }]}>
                    Memindai Sidik Jari...
                  </Text>
                  <Text style={[styles.modalInstructionText, { color: colors.textTertiary }]}>
                    Posisikan jari Anda pada sensor perangkat
                  </Text>
                </>
              )}
              {scanStatus === 'success' && (
                <>
                  <Text style={[styles.modalStatusText, { color: colors.success }]}>
                    Sidik Jari Terverifikasi!
                  </Text>
                  <Text style={[styles.modalInstructionText, { color: colors.textTertiary }]}>
                    Menyiapkan akses ke sistem PARKIN...
                  </Text>
                </>
              )}
            </View>

            {scanStatus === 'scanning' && (
              <ClayButton
                label="Batal"
                variant="secondary"
                size="sm"
                onPress={() => setBiometricModalVisible(false)}
                style={{ width: '100%' }}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Platform.OS === 'web' ? 40 : 32,
    paddingBottom: Spacing.xxxl,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'center',
  },
  contentWide: {
    maxWidth: 1020,
    paddingHorizontal: Spacing.xxl,
  },
  shell: {
    width: '100%',
  },
  shellWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 44,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  headerSectionWide: {
    flex: 1,
    alignItems: 'flex-start',
    marginBottom: 0,
  },
  logoBadge: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    position: 'relative',
    overflow: 'hidden',
  },
  logoHighlight: {
    position: 'absolute',
    top: 4,
    left: 14,
    right: 14,
    height: 4,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  appName: {
    fontSize: 28,
    fontWeight: FontWeight.extrabold,
    letterSpacing: 2.2,
  },
  appNameWide: {
    fontSize: 38,
    letterSpacing: 2.5,
  },
  appTagline: {
    fontSize: FontSize.sm,
    marginTop: 4,
    fontWeight: FontWeight.semibold,
  },
  appTaglineWide: {
    fontSize: FontSize.md,
    marginBottom: Spacing.xl,
  },
  highlightStack: {
    width: '100%',
    gap: 12,
    marginTop: Spacing.sm,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 20,
  },
  highlightTextCol: {
    flex: 1,
  },
  highlightTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  highlightSub: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  formCol: {
    width: '100%',
  },
  formColWide: {
    flex: 1.05,
    maxWidth: 470,
  },
  cardTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.extrabold,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: ClayRadius.input,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1.5,
    gap: Spacing.sm,
  },
  errorBannerText: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  eyeBtn: {
    padding: Spacing.xs,
  },
  buttonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: Spacing.xs,
  },
  loginBtnFlex: {
    flex: 1,
  },
  biometricIconBtn: {
    width: 54,
    height: 54,
    borderRadius: ClayRadius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.lg,
    gap: Spacing.md,
  },
  dividerLine: {
    flex: 1,
    height: 1.5,
  },
  dividerText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 1,
  },
  demoSection: {
    marginBottom: Spacing.md,
  },
  demoTitle: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
  },
  demoPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  demoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: ClayRadius.pill,
  },
  demoPillText: {
    fontSize: FontSize.xs,
  },
  registerLink: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    marginTop: Spacing.xs,
  },
  registerLinkText: {
    fontSize: FontSize.sm,
  },
  registerLinkBold: {
    fontWeight: FontWeight.bold,
  },

  // Verifying overlay
  verifyingBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(19, 20, 38, 0.62)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: Spacing.xl,
  },
  verifyingCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: ClayRadius.card,
    padding: 32,
    alignItems: 'center',
  },
  verifyingIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  verifyingTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    marginTop: 16,
    textAlign: 'center',
  },
  verifyingSubtitle: {
    fontSize: FontSize.sm,
    marginTop: 6,
    textAlign: 'center',
  },

  // Biometric Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(19, 20, 38, 0.68)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: ClayRadius.card,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  modalTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  modalSubtitle: {
    fontSize: FontSize.xs,
    marginTop: 4,
  },
  fingerprintBox: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginVertical: Spacing.md,
  },
  pulseRing: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    opacity: 0.4,
  },
  fingerprintCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    top: 6,
    left: 8,
    right: 8,
    height: 2,
    borderRadius: 1,
  },
  modalStatusBox: {
    alignItems: 'center',
    marginVertical: Spacing.lg,
  },
  modalStatusText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
  modalInstructionText: {
    fontSize: FontSize.xs,
    marginTop: 4,
    textAlign: 'center',
  },
});
