/**
 * PARKIN — Smart Campus Parking
 * Root Layout — Protected Navigation + AuthProvider
 *
 * Flow:
 *   App Start → Animated Loading Screen → Authenticated? → (tabs) | Login
 *   Logout → Login (back button tidak bisa kembali ke Home)
 */

import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '../components/ErrorBoundary';
import OfflineBanner from '../components/OfflineBanner';
import { Colors } from '../constants/theme';
import { AppLifecycleProvider } from '../context/AppLifecycleContext';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { NotificationProvider } from '../context/NotificationContext';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { ToastProvider } from '../context/ToastContext';
import { UserPreferencesProvider } from '../context/UserPreferencesContext';
import { OnlineStatusProvider } from '../hooks/useOnlineStatus';

SplashScreen.preventAutoHideAsync().catch(() => { });

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

// ============================================================
// Animated Loading / Splash Screen
// ============================================================
function AnimatedSplash({ onFinish }: { onFinish: () => void }) {
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslate = useRef(new Animated.Value(20)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const dotsOpacity = useRef(new Animated.Value(0)).current;
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;
  const containerOpacity = useRef(new Animated.Value(1)).current;
  const glowScale = useRef(new Animated.Value(0.5)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    const dotLoops: Animated.CompositeAnimation[] = [];
    const entryAnims: Animated.CompositeAnimation[] = [];
    // Step 1: Glow ring appears
    const step1 = Animated.parallel([
      Animated.timing(glowScale, {
        toValue: 1.5,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(glowOpacity, {
        toValue: 0.3,
        duration: 800,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);
    entryAnims.push(step1);
    step1.start();

    // Step 2: Logo bounces in
    const step2 = Animated.sequence([
      Animated.delay(200),
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          tension: 80,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    ]);
    entryAnims.push(step2);
    step2.start();

    // Step 3: Title slides up
    const step3 = Animated.sequence([
      Animated.delay(500),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 400,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(titleTranslate, {
          toValue: 0,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    ]);
    entryAnims.push(step3);
    step3.start();

    // Step 4: Tagline fades in
    const step4 = Animated.sequence([
      Animated.delay(700),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);
    entryAnims.push(step4);
    step4.start();

    // Step 5: Loading dots appear + animate
    const step5 = Animated.sequence([
      Animated.delay(900),
      Animated.timing(dotsOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);
    entryAnims.push(step5);
    step5.start(({ finished }) => {
      if (!finished) return;
      // Pulsing dots animation loop
      const pulseDot = (dot: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(dot, {
              toValue: 1,
              duration: 400,
              useNativeDriver: USE_NATIVE_DRIVER,
            }),
            Animated.timing(dot, {
              toValue: 0.3,
              duration: 400,
              useNativeDriver: USE_NATIVE_DRIVER,
            }),
          ])
        );

      const loop1 = pulseDot(dot1, 0);
      const loop2 = pulseDot(dot2, 150);
      const loop3 = pulseDot(dot3, 300);
      dotLoops.push(loop1, loop2, loop3);
      loop1.start();
      loop2.start();
      loop3.start();
    });

    // Step 6: Glow pulses
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, {
          toValue: 0.15,
          duration: 1200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0.3,
          duration: 1200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    glowLoop.start();

    // Step 7: Fade out after minimum display time
    let fadeOutAnim: Animated.CompositeAnimation | null = null;
    const timer = setTimeout(() => {
      fadeOutAnim = Animated.timing(containerOpacity, {
        toValue: 0,
        duration: 500,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: USE_NATIVE_DRIVER,
      });
      fadeOutAnim.start(({ finished }) => {
        if (finished) {
          onFinishRef.current();
        }
      });
    }, 2200);

    return () => {
      clearTimeout(timer);
      glowLoop.stop();
      fadeOutAnim?.stop();
      entryAnims.forEach((anim) => anim.stop());
      dotLoops.forEach((loop) => loop.stop());
    };
  }, [
    containerOpacity,
    dot1,
    dot2,
    dot3,
    dotsOpacity,
    glowOpacity,
    glowScale,
    logoOpacity,
    logoScale,
    taglineOpacity,
    titleOpacity,
    titleTranslate,
  ]);

  return (
    <Animated.View style={[styles.splashContainer, { opacity: containerOpacity }]}>
      {/* Background gradient effect using overlapping views */}
      <View style={styles.gradientTop} />
      <View style={styles.gradientBottom} />

      {/* Glow ring behind logo */}
      <Animated.View
        style={[
          styles.glowRing,
          {
            transform: [{ scale: glowScale }],
            opacity: glowOpacity,
          },
        ]}
      />

      {/* Logo */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            transform: [{ scale: logoScale }],
            opacity: logoOpacity,
          },
        ]}
      >
        <View style={styles.logoBg}>
          <Text style={styles.logoText}>P</Text>
        </View>
      </Animated.View>

      {/* App name */}
      <Animated.Text
        style={[
          styles.splashTitle,
          {
            opacity: titleOpacity,
            transform: [{ translateY: titleTranslate }],
          },
        ]}
      >
        PARKIN
      </Animated.Text>

      {/* Tagline */}
      <Animated.Text style={[styles.splashTagline, { opacity: taglineOpacity }]}>
        Smart Campus Parking
      </Animated.Text>

      {/* Loading dots */}
      <Animated.View style={[styles.dotsContainer, { opacity: dotsOpacity }]}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              { opacity: dot },
            ]}
          />
        ))}
      </Animated.View>

      {/* Version text */}
      <Animated.Text style={[styles.versionText, { opacity: taglineOpacity }]}>
        v1.0.0
      </Animated.Text>
    </Animated.View>
  );
}

// ============================================================
// Navigation Guard & AuthRedirector
// Memastikan user tidak bisa akses (tabs) tanpa login tanpa
// menyebabkan NavigationGuard/Stack re-render saat pindah tab
// ============================================================
function AuthRedirector() {
  const { authState } = useAuth();
  const router = useRouter();
  const segments = useSegments();
  const firstSegment = segments[0] as string | undefined;

  useEffect(() => {
    if (authState === 'loading') return;

    // Sembunyikan native splash screen setelah sesi dicek
    SplashScreen.hideAsync().catch(() => { });

    // Pada root route '/' (segments kosong), index.tsx menangani navigasi awal
    if (!firstSegment) return;

    const inLoginPage = firstSegment === 'login';
    const inRegisterPage = firstSegment === 'register';
    const isAuthRoute = inLoginPage || inRegisterPage;

    const navDelay = (authState === 'authenticated' && isAuthRoute) ? 850 : 10;
    const navTimer = setTimeout(() => {
      if (authState === 'unauthenticated' && !isAuthRoute) {
        // User belum login dan mencoba akses tab/halaman protected → redirect ke login
        router.replace('/login' as any);
      } else if (authState === 'authenticated' && isAuthRoute) {
        // User sudah login tapi berada di halaman login/register → redirect ke home
        router.replace('/(tabs)' as any);
      }
    }, navDelay);

    return () => clearTimeout(navTimer);
  }, [authState, firstSegment, router]);

  return null;
}

function NavigationGuard({ children }: { children: React.ReactNode }) {
  const { isDark, colors } = useTheme();
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <View style={[styles.flexOne, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AuthRedirector />
      {children}
      {showSplash && (
        <View style={[StyleSheet.absoluteFill, { zIndex: 999 }]}>
          <AnimatedSplash onFinish={handleSplashFinish} />
        </View>
      )}
    </View>
  );
}

// ============================================================
// Root Layout
// ============================================================
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
      <ErrorBoundary>
      <ThemeProvider>
        <OnlineStatusProvider>
          <ToastProvider>
            <AuthProvider>
              <UserPreferencesProvider>
                <AppLifecycleProvider>
                  <NotificationProvider>
                    <NavigationGuard>
                <Stack screenOptions={{ headerShown: false }}>
                  <Stack.Screen name="index" options={{ headerShown: false }} />
                  <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                  <Stack.Screen
                    name="scanner"
                    options={{
                      headerShown: false,
                      presentation: 'fullScreenModal',
                      animation: 'slide_from_bottom',
                    }}
                  />
                  <Stack.Screen
                    name="login"
                    options={{
                      headerShown: false,
                      // Tidak bisa swipe back ke tabs setelah logout
                      gestureEnabled: false,
                    }}
                  />
                  <Stack.Screen
                    name="register"
                    options={{
                      headerShown: false,
                      presentation: 'card',
                    }}
                  />
                  {/* Week 8 — Async API Parkir */}
                  <Stack.Screen
                    name="parking-api"
                    options={{
                      headerShown: false,
                      presentation: 'card',
                      animation: 'slide_from_right',
                    }}
                  />
                  {/* Week 10 — Location-Based Services */}
                  <Stack.Screen
                    name="location"
                    options={{
                      headerShown: false,
                      presentation: 'card',
                      animation: 'slide_from_right',
                    }}
                  />
                  {/* Push Notifications */}
                  <Stack.Screen
                    name="notifications"
                    options={{
                      headerShown: false,
                      presentation: 'card',
                      animation: 'slide_from_right',
                    }}
                  />

                  {/* Pengaturan Aplikasi */}
                  <Stack.Screen
                    name="settings"
                    options={{
                      headerShown: false,
                      presentation: 'card',
                      animation: 'slide_from_right',
                    }}
                  />

                </Stack>
              </NavigationGuard>
              <OfflineBanner />
                  </NotificationProvider>
                </AppLifecycleProvider>
              </UserPreferencesProvider>
            </AuthProvider>
          </ToastProvider>
        </OnlineStatusProvider>
      </ThemeProvider>
    </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  // Splash screen
  splashContainer: {
    flex: 1,
    backgroundColor: '#1A1C2E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: '#232742',
    opacity: 0.7,
  },
  gradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: '#111322',
    opacity: 0.7,
  },
  glowRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: Colors.primary,
  },
  logoContainer: {
    marginBottom: 20,
    zIndex: 2,
  },
  logoBg: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 16,
  },
  logoText: {
    fontSize: 44,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  splashTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 6,
    zIndex: 2,
  },
  splashTagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 8,
    letterSpacing: 2,
    zIndex: 2,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 40,
    zIndex: 2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryLight,
  },
  versionText: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 50 : 30,
    fontSize: 12,
    color: 'rgba(255,255,255,0.3)',
    letterSpacing: 1,
    zIndex: 2,
  },
});
