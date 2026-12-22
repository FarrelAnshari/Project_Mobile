/**
 * PARKIN — Smart Campus Parking
 * Screen: Register (Soft 3D Claymorphism)
 *
 * Halaman pendaftaran akun PARKIN dengan layout 2 kolom responsif di Web,
 * ClayFloatingShapes, ClayInput cekung lembut, dan ClayButton bantal 3D.
 */

import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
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

// Validasi form
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isStrongPassword(password: string): boolean {
  return password.length >= 6;
}

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { colors, isDark } = useTheme();
  const toast = useToast();
  const { width } = useWindowDimensions();
  const isTwoColumn = width >= 860;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Errors
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [generalError, setGeneralError] = useState('');

  const emailRef = useRef<any>(null);
  const passwordRef = useRef<any>(null);
  const confirmRef = useRef<any>(null);
  const isMountedRef = useRef(true);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, []);

  function validate(): boolean {
    let valid = true;
    setNameError('');
    setEmailError('');
    setPasswordError('');
    setConfirmError('');
    setGeneralError('');

    if (!name.trim()) {
      setNameError('Nama lengkap wajib diisi.');
      valid = false;
    } else if (name.trim().length < 2) {
      setNameError('Nama minimal 2 karakter.');
      valid = false;
    }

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
    } else if (!isStrongPassword(password)) {
      setPasswordError('Password minimal 6 karakter.');
      valid = false;
    }

    if (!confirmPassword) {
      setConfirmError('Konfirmasi password wajib diisi.');
      valid = false;
    } else if (password !== confirmPassword) {
      setConfirmError('Password dan konfirmasi password tidak sama.');
      valid = false;
    }

    return valid;
  }

  async function handleRegister() {
    if (!validate()) return;

    setLoading(true);
    setGeneralError('');
    setSuccessMsg('');

    try {
      const result = await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (result.success) {
        setSuccessMsg('Akun berhasil dibuat! Mengarahkan ke halaman masuk...');
        toast.success('Registrasi Berhasil! Silakan masuk dengan akun baru Anda.');
        if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = setTimeout(() => {
          redirectTimerRef.current = null;
          if (!isMountedRef.current) return;
          router.replace('/login');
        }, 1200);
      } else {
        const err = result.error ?? 'Registrasi gagal. Silakan coba kembali.';
        setGeneralError(err);
        toast.error(err);
      }
    } catch {
      const err = 'Terjadi kesalahan sistem. Periksa koneksi dan coba lagi.';
      setGeneralError(err);
      toast.error(err);
    } finally {
      setLoading(false);
    }
  }

  const clayButtonShadow = getClayShadow('button', isDark);
  const claySoftShadow = getClayShadow('soft', isDark);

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
          {/* Back button */}
          <AnimatedPressable
            style={[
              styles.backBtn,
              claySoftShadow,
              { backgroundColor: colors.surface },
            ]}
            onPress={() => router.back()}
            pressScale={0.94}
            haptic
            accessibilityRole="button"
            accessibilityLabel="Kembali ke halaman login"
          >
            <Ionicons name="arrow-back" size={18} color={colors.textPrimary} />
            <Text style={[styles.backBtnText, { color: colors.textPrimary }]}>
              Kembali
            </Text>
          </AnimatedPressable>

          <View style={[styles.shell, isTwoColumn && styles.shellWide]}>
            {/* Branding / Left Column */}
            <View
              style={[
                styles.headerSection,
                isTwoColumn && styles.headerSectionWide,
              ]}
            >
              <View
                style={[
                  styles.logoContainer,
                  clayButtonShadow,
                  { backgroundColor: colors.primary },
                ]}
              >
                <View pointerEvents="none" style={styles.logoHighlight} />
                <Ionicons name="car-sport" size={32} color="#FFFFFF" />
              </View>
              <Text
                style={[
                  styles.appName,
                  { color: colors.textPrimary },
                  isTwoColumn && styles.appNameWide,
                ]}
              >
                Buat Akun PARKIN
              </Text>
              <Text
                style={[
                  styles.appTagline,
                  { color: colors.textSecondary },
                  isTwoColumn && styles.appTaglineWide,
                ]}
              >
                Daftar dan mulai pantau ketersediaan parkir kampus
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
                    <ClayIconBadge icon="shield-checkmark-outline" tone="mint" size={36} iconSize={18} />
                    <View style={styles.highlightTextCol}>
                      <Text style={[styles.highlightTitle, { color: colors.textPrimary }]}>
                        Akun Terproteksi
                      </Text>
                      <Text style={[styles.highlightSub, { color: colors.textSecondary }]}>
                        Token autentikasi disimpan aman dengan enkripsi lokal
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
                    <ClayIconBadge icon="sparkles-outline" tone="lavender" size={36} iconSize={18} />
                    <View style={styles.highlightTextCol}>
                      <Text style={[styles.highlightTitle, { color: colors.textPrimary }]}>
                        Preferensi Tersimpan
                      </Text>
                      <Text style={[styles.highlightSub, { color: colors.textSecondary }]}>
                        Pilih kendaraan & area favorit yang otomatis sinkron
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
                    <ClayIconBadge icon="notifications-outline" tone="peach" size={36} iconSize={18} />
                    <View style={styles.highlightTextCol}>
                      <Text style={[styles.highlightTitle, { color: colors.textPrimary }]}>
                        Notifikasi Area Kampus
                      </Text>
                      <Text style={[styles.highlightSub, { color: colors.textSecondary }]}>
                        Info cepat saat slot tersedia atau area padat
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>

            {/* Card Form */}
            <ClayCard
              index={0}
              padding={Platform.OS === 'web' ? 30 : 24}
              style={[styles.formCol, isTwoColumn && styles.formColWide]}
            >
              {/* Success banner */}
              {!!successMsg && (
                <View
                  style={[
                    styles.successBanner,
                    { backgroundColor: colors.successBg, borderColor: colors.success + '44' },
                  ]}
                  accessibilityRole="alert"
                >
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <Text style={[styles.successText, { color: colors.success }]}>
                    {successMsg}
                  </Text>
                </View>
              )}

              {/* General error */}
              {!!generalError && (
                <View
                  style={[
                    styles.errorBanner,
                    { backgroundColor: colors.dangerBg, borderColor: colors.danger + '44' },
                  ]}
                  accessibilityRole="alert"
                >
                  <Ionicons name="alert-circle" size={18} color={colors.danger} />
                  <Text style={[styles.errorText, { color: colors.danger }]}>
                    {generalError}
                  </Text>
                </View>
              )}

              <ClayInput
                label="Nama Lengkap"
                icon="person-outline"
                placeholder="Nama lengkap kamu"
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  if (nameError) setNameError('');
                }}
                error={nameError}
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                accessibilityLabel="Nama Lengkap"
                editable={!loading}
              />

              <ClayInput
                label="Email Mahasiswa / Kampus"
                icon="mail-outline"
                inputRef={emailRef}
                placeholder="email@student.ac.id"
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
                accessibilityLabel="Email Mahasiswa"
                editable={!loading}
              />

              <ClayInput
                label="Kata Sandi"
                icon="lock-closed-outline"
                inputRef={passwordRef}
                placeholder="Minimal 6 karakter"
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  if (passwordError) setPasswordError('');
                }}
                error={passwordError}
                secureTextEntry={!showPassword}
                returnKeyType="next"
                onSubmitEditing={() => confirmRef.current?.focus()}
                accessibilityLabel="Kata Sandi"
                editable={!loading}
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
                      size={19}
                      color={colors.textTertiary}
                    />
                  </TouchableOpacity>
                }
              />

              <ClayInput
                label="Konfirmasi Kata Sandi"
                icon="shield-checkmark-outline"
                inputRef={confirmRef}
                placeholder="Ulangi kata sandi"
                value={confirmPassword}
                onChangeText={(t) => {
                  setConfirmPassword(t);
                  if (confirmError) setConfirmError('');
                }}
                error={confirmError}
                secureTextEntry={!showConfirm}
                returnKeyType="done"
                onSubmitEditing={handleRegister}
                accessibilityLabel="Konfirmasi Kata Sandi"
                editable={!loading}
                rightElement={
                  <TouchableOpacity
                    onPress={() => setShowConfirm((v) => !v)}
                    style={styles.eyeBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel={
                      showConfirm ? 'Sembunyikan konfirmasi password' : 'Lihat konfirmasi password'
                    }
                  >
                    <Ionicons
                      name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                      size={19}
                      color={colors.textTertiary}
                    />
                  </TouchableOpacity>
                }
              />

              <ClayButton
                label="Daftar Sekarang"
                rightIcon="arrow-forward"
                onPress={handleRegister}
                loading={loading}
                disabled={loading}
                size="lg"
                style={{ marginTop: Spacing.sm }}
                accessibilityLabel="Daftar Akun"
              />

              {/* Link ke Login */}
              <TouchableOpacity
                style={styles.loginLink}
                onPress={() => router.replace('/login')}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Text style={[styles.loginLinkText, { color: colors.textSecondary }]}>
                  Sudah punya akun?{' '}
                  <Text style={[styles.loginLinkBold, { color: colors.primary }]}>
                    Masuk di sini
                  </Text>
                </Text>
              </TouchableOpacity>
            </ClayCard>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingTop: Platform.OS === 'web' ? 32 : 24,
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
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: ClayRadius.pill,
    marginBottom: Spacing.lg,
    gap: 6,
  },
  backBtnText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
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
    marginBottom: 20,
  },
  headerSectionWide: {
    flex: 1,
    alignItems: 'flex-start',
    marginBottom: 0,
  },
  logoContainer: {
    width: 70,
    height: 70,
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
    fontSize: 25,
    fontWeight: FontWeight.extrabold,
    letterSpacing: 1,
  },
  appNameWide: {
    fontSize: 32,
  },
  appTagline: {
    fontSize: FontSize.sm,
    marginTop: 4,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },
  appTaglineWide: {
    textAlign: 'left',
    fontSize: FontSize.md,
    marginBottom: Spacing.lg,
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
    flex: 1.08,
    maxWidth: 480,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: ClayRadius.input,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1.5,
    gap: Spacing.sm,
  },
  successText: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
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
  errorText: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  eyeBtn: {
    padding: Spacing.xs,
  },
  loginLink: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    marginTop: Spacing.xs,
  },
  loginLinkText: {
    fontSize: FontSize.sm,
  },
  loginLinkBold: {
    fontWeight: FontWeight.bold,
  },
});
