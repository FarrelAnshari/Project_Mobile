/**
 * PARKIN — Smart Campus Parking
 * Tab Layout — Responsive Navigation
 *
 * Desktop (≥768px): Elegant Left Sidebar — hides Bottom Navigation Bar
 * Mobile (<768px):  Glassmorphism Floating Bottom Navigation Bar
 */

import { Tabs, useRouter, usePathname } from 'expo-router';
import {
  Platform,
  StyleSheet,
  Pressable,
  useWindowDimensions,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BorderRadius,
  ClayRadius,
  FontWeight,
  getClayShadow,
  MotionTokens,
} from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useUserPreferences } from '../../context/UserPreferencesContext';
import AnimatedPressable from '../../components/AnimatedPressable';
import ShimmerSweep from '../../components/ShimmerSweep';
import Animated, {
  cancelAnimation,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';
import React, { useEffect, useCallback, useMemo, useState } from 'react';
import * as Haptics from 'expo-haptics';

type TabBarRenderProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

function triggerHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/** Breakpoint for switching to desktop layout */
const DESKTOP_BREAKPOINT = 768;

type TabDef = {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused: keyof typeof Ionicons.glyphMap;
  label: string;
  isCenter?: boolean;
};

const TABS: TabDef[] = [
  { name: 'index',      icon: 'home-outline',        iconFocused: 'home',        label: 'Beranda'   },
  { name: 'parking',   icon: 'car-outline',          iconFocused: 'car',         label: 'Parkir'    },
  { name: 'prediction',icon: 'stats-chart-outline',  iconFocused: 'stats-chart', label: 'Prediksi', isCenter: true },
  { name: 'history',   icon: 'time-outline',         iconFocused: 'time',        label: 'Riwayat'   },
  { name: 'profile',   icon: 'person-outline',       iconFocused: 'person',      label: 'Profil'    },
];

// ─────────────────────────────────────────────────────────────
// Mobile Active Dot Indicator (static lightweight dot)
// ─────────────────────────────────────────────────────────────
const ActiveTabDot = React.memo(function ActiveTabDot({ color }: { color: string }) {
  return <View style={[styles.pulsingDot, { backgroundColor: color }]} />;
});

// ─────────────────────────────────────────────────────────────
// Mobile Animated Tab Item
// ─────────────────────────────────────────────────────────────
const AnimatedTabItem = React.memo(function AnimatedTabItem({
  tab,
  focused,
  onSelectTab,
  activeColor,
  inactiveColor,
  compact = false,
}: {
  tab: TabDef;
  focused: boolean;
  onSelectTab: (tabName: string) => void;
  activeColor: string;
  inactiveColor: string;
  compact?: boolean;
}) {
  const pressScale     = useSharedValue(1);
  const iconScale      = useSharedValue(focused ? 1.12 : 1);
  const indicatorScale = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    iconScale.value      = focused
      ? withSequence(
          withSpring(1.2, MotionTokens.springBouncy),
          withSpring(1.1, MotionTokens.springFluid)
        )
      : withSpring(1, MotionTokens.springFluid);
    indicatorScale.value = withSpring(focused ? 1 : 0, MotionTokens.springBouncy);
  }, [focused, iconScale, indicatorScale]);

  useEffect(() => {
    return () => {
      cancelAnimation(pressScale);
      cancelAnimation(iconScale);
      cancelAnimation(indicatorScale);
    };
  }, [iconScale, indicatorScale, pressScale]);

  const handlePress = useCallback(() => {
    pressScale.value = withSequence(
      withSpring(0.85, { damping: 10, stiffness: 420 }),
      withSpring(1,    { damping: 12, stiffness: 260 })
    );
    triggerHaptic();
    onSelectTab(tab.name);
  }, [onSelectTab, pressScale, tab.name]);

  const wrapAnim      = useAnimatedStyle(() => ({ transform: [{ scale: pressScale.value }] }));
  const iconAnim      = useAnimatedStyle(() => ({ transform: [{ scale: iconScale.value }] }));
  const indicatorAnim = useAnimatedStyle(() => ({
    transform: [{ scaleX: indicatorScale.value }],
    opacity: indicatorScale.value,
  }));

  if (tab.isCenter) {
    return (
      <Pressable
        onPress={handlePress}
        style={styles.itemOuter}
        accessibilityLabel={tab.label}
        accessibilityRole="button"
      >
        <Animated.View style={[styles.centerInner, compact && styles.centerInnerCompact, wrapAnim]}>
          {focused && !compact && (
            <View
              style={[styles.glowRing, { backgroundColor: activeColor }]}
              pointerEvents="none"
            />
          )}
          <Animated.View
            style={[
              styles.centerBadge,
              compact && styles.centerBadgeCompact,
              { backgroundColor: activeColor, shadowColor: activeColor },
              iconAnim,
            ]}
          >
            <Ionicons
              name={focused ? tab.iconFocused : tab.icon}
              size={compact ? 21 : 26}
              color="#FFF"
            />
          </Animated.View>
          <Text
            numberOfLines={1}
            style={[
              styles.tabLabel,
              compact && styles.tabLabelCompact,
              { color: focused ? activeColor : inactiveColor, opacity: focused ? 1 : 0.65 },
              focused && styles.tabLabelActive,
            ]}
          >
            {tab.label}
          </Text>
          {focused && !compact && <ActiveTabDot color={activeColor} />}
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handlePress}
      style={styles.itemOuter}
      accessibilityLabel={tab.label}
      accessibilityRole="button"
    >
      <Animated.View style={[styles.normalInner, compact && styles.normalInnerCompact, wrapAnim]}>
        <Animated.View
          style={[styles.topBar, { backgroundColor: activeColor }, indicatorAnim]}
          pointerEvents="none"
        />
        <Animated.View style={[styles.iconWrap, compact && styles.iconWrapCompact, iconAnim]}>
          <Ionicons
            name={focused ? tab.iconFocused : tab.icon}
            size={compact ? 19 : 22}
            color={focused ? activeColor : inactiveColor}
          />
        </Animated.View>
        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            compact && styles.tabLabelCompact,
            { color: focused ? activeColor : inactiveColor, opacity: focused ? 1 : 0.65 },
            focused && styles.tabLabelActive,
          ]}
        >
          {tab.label}
        </Text>
        {focused && !compact && <ActiveTabDot color={activeColor} />}
      </Animated.View>
    </Pressable>
  );
});

// ─────────────────────────────────────────────────────────────
// Custom Mobile Bottom Tab Bar
// Diterima oleh <Tabs tabBar={...}> sehingga pindah tab langsung
// memakai navigateToTab tanpa router.replace() / URL re-render.
// ─────────────────────────────────────────────────────────────
const CustomTabBar = React.memo(function CustomTabBar({
  state,
  navigateToTab,
  activeColor,
  inactiveColor,
  barBg,
  border,
  compact = false,
}: {
  state: TabBarRenderProps['state'];
  navigateToTab: TabBarRenderProps['navigateToTab'];
  activeColor: string;
  inactiveColor: string;
  barBg: string;
  border: string;
  compact?: boolean;
}) {
  const { isDark } = useTheme();
  const clayDockShadow = useMemo(() => getClayShadow('card', isDark), [isDark]);

  const currentTab = state.routes[state.index]?.name ?? 'index';

  const handleTabPress = useCallback(
    (tabName: string) => {
      if (tabName === currentTab) return;
      const targetRoute = state.routes.find((r) => r.name === tabName);
      if (targetRoute) {
        navigateToTab(targetRoute.key);
      }
    },
    [currentTab, navigateToTab, state.routes]
  );

  return (
    <View
      style={[
        styles.tabBar,
        compact && styles.tabBarCompact,
        clayDockShadow,
        { backgroundColor: barBg, borderColor: border },
      ]}
    >
      {TABS.map((tab) => (
        <AnimatedTabItem
          key={tab.name}
          tab={tab}
          focused={currentTab === tab.name}
          onSelectTab={handleTabPress}
          activeColor={activeColor}
          inactiveColor={inactiveColor}
          compact={compact}
        />
      ))}
    </View>
  );
});

// ─────────────────────────────────────────────────────────────
// Desktop Left Sidebar Navigation (only mounted when isDesktop)
// ─────────────────────────────────────────────────────────────
const DesktopSidebar = React.memo(function DesktopSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { displayName: preferredName } = useUserPreferences();
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);

  const currentTab = useMemo(() => {
    const seg = pathname.split('/').filter(Boolean).pop() || 'index';
    return TABS.some((t) => t.name === seg) ? seg : 'index';
  }, [pathname]);

  const handleNav = useCallback(
    (tabName: string) => {
      const target = tabName === 'index' ? '/(tabs)' : `/(tabs)/${tabName}`;
      router.replace(target as any);
    },
    [router]
  );

  const handleOpenScanner = useCallback(() => {
    router.push('/scanner' as any);
  }, [router]);

  const handleOpenSettings = useCallback(() => {
    router.push('/settings' as any);
  }, [router]);

  const displayName = preferredName || user?.name || 'Pengguna PARKIN';
  const role = user?.email?.includes('dosen') ? 'Dosen' : 'Mahasiswa';

  const brandClayShadow = useMemo(() => getClayShadow('button', isDark), [isDark]);
  const softClayShadow = useMemo(() => getClayShadow('soft', isDark), [isDark]);

  return (
    <View
      style={[
        styles.desktopSidebar,
        {
          backgroundColor: colors.surface,
          borderRightColor: colors.border,
        },
      ]}
    >
      {/* Brand Header */}
      <View style={styles.sidebarHeader}>
        <View style={[styles.sidebarBrandIcon, brandClayShadow, { backgroundColor: colors.primary }]}>
          <Ionicons name="car-sport" size={24} color="#FFFFFF" />
        </View>
        <View style={styles.sidebarBrandInfo}>
          <View style={styles.sidebarBrandTitleRow}>
            <Text style={[styles.sidebarBrandName, { color: colors.textPrimary }]}>
              PARKIN
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: colors.successBg }]}>
              <View style={[styles.statusDot, { backgroundColor: colors.success }]} />
              <Text style={[styles.statusText, { color: colors.success }]}>Online</Text>
            </View>
          </View>
          <Text style={[styles.sidebarBrandTagline, { color: colors.textSecondary }]}>
            Smart Campus Parking
          </Text>
        </View>
      </View>

      {/* Nav Items */}
      <View style={styles.sidebarNavList}>
        <Text style={[styles.sidebarSectionLabel, { color: colors.textTertiary }]}>
          MENU UTAMA
        </Text>
        {TABS.map((tab) => {
          const isActive = currentTab === tab.name;
          const isHovered = hoveredTab === tab.name && !isActive;
          return (
            <Pressable
              key={tab.name}
              style={[
                styles.sidebarNavItem,
                isActive && [
                  styles.sidebarNavItemActive,
                  softClayShadow,
                  {
                    backgroundColor: colors.primarySoft,
                  },
                ],
                isHovered && {
                  backgroundColor: isDark
                    ? 'rgba(123, 110, 246, 0.1)'
                    : colors.surfaceSoft,
                  transform: [{ translateX: 3 }],
                },
              ]}
              onPress={() => handleNav(tab.name)}
              onHoverIn={
                Platform.OS === 'web' ? () => setHoveredTab(tab.name) : undefined
              }
              onHoverOut={
                Platform.OS === 'web' ? () => setHoveredTab(null) : undefined
              }
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Ionicons
                name={isActive ? tab.iconFocused : tab.icon}
                size={20}
                color={
                  isActive || isHovered ? colors.primary : colors.textSecondary
                }
              />
              <Text
                style={[
                  styles.sidebarNavLabel,
                  {
                    color:
                      isActive || isHovered
                        ? colors.primary
                        : colors.textSecondary,
                  },
                  isActive && styles.sidebarNavLabelActive,
                ]}
              >
                {tab.label}
              </Text>
              {isActive && (
                <View style={[styles.activePill, { backgroundColor: colors.primary }]} />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Quick Scan Action */}
      <View style={styles.sidebarActionSection}>
        <AnimatedPressable
          style={[styles.sidebarScanBtn, brandClayShadow, { backgroundColor: colors.primary }]}
          onPress={handleOpenScanner}
          pressScale={0.95}
          haptic
          accessibilityLabel="Pindai Tiket Parkir"
        >
          <ShimmerSweep delayMs={2500} durationMs={950} />
          <Ionicons name="scan-outline" size={18} color="#FFFFFF" />
          <Text style={styles.sidebarScanBtnText}>Pindai Tiket Parkir</Text>
        </AnimatedPressable>
      </View>

      {/* Sidebar Footer */}
      <View style={[styles.sidebarFooter, { borderTopColor: colors.border }]}>
        {/* Quick footer actions: Theme toggle + Settings */}
        <View style={styles.footerQuickRow}>
          <AnimatedPressable
            style={[
              styles.themeToggleBtn,
              softClayShadow,
              {
                backgroundColor: colors.surfaceSoft,
              },
            ]}
            onPress={toggleTheme}
            pressScale={0.95}
            accessibilityLabel={isDark ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap'}
          >
            <Ionicons
              name={isDark ? 'moon' : 'sunny'}
              size={15}
              color={isDark ? '#A78BFA' : '#FB923C'}
            />
            <Text style={[styles.themeToggleText, { color: colors.textPrimary }]}>
              {isDark ? 'Gelap' : 'Terang'}
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={[
              styles.settingsShortcutBtn,
              softClayShadow,
              {
                backgroundColor: colors.surfaceSoft,
              },
            ]}
            onPress={handleOpenSettings}
            pressScale={0.95}
            accessibilityLabel="Buka Pengaturan"
          >
            <Ionicons name="settings-outline" size={16} color={colors.primary} />
            <Text style={[styles.themeToggleText, { color: colors.textPrimary }]}>
              Pengaturan
            </Text>
          </AnimatedPressable>
        </View>

        {/* User info row */}
        <View style={styles.userInfoRow}>
          <View style={[styles.userAvatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.userAvatarLetter}>
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.userNameCol}>
            <Text
              style={[styles.userNameText, { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              {displayName}
            </Text>
            <Text style={[styles.userRoleText, { color: colors.textSecondary }]}>
              {role}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={logout}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityLabel="Keluar dari akun"
          >
            <Ionicons name="log-out-outline" size={20} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

// ─────────────────────────────────────────────────────────────
// Root TabLayout Component
// ─────────────────────────────────────────────────────────────
export default function TabLayout() {
  const { colors, isDark } = useTheme();
  const { width, height } = useWindowDimensions();

  const isDesktop = width >= DESKTOP_BREAKPOINT && height >= 500;
  const isCompactLandscape = width > height && height < 500;

  const activeColor   = colors.primary;
  const inactiveColor = isDark ? 'rgba(255,255,255,0.48)' : '#8C95B2';
  const barBg   = colors.surface;
  const border  = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.92)';

  const renderTabBar = useCallback(
    (props: TabBarRenderProps) => {
      if (isDesktop) return null;
      return (
        <CustomTabBar
          state={props.state}
          navigateToTab={props.navigateToTab}
          activeColor={activeColor}
          inactiveColor={inactiveColor}
          barBg={barBg}
          border={border}
          compact={isCompactLandscape}
        />
      );
    },
    [activeColor, barBg, border, inactiveColor, isCompactLandscape, isDesktop]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Desktop-only Sidebar (only calls usePathname on desktop) */}
      {isDesktop && <DesktopSidebar />}

      {/* Main content area (Tabs) */}
      <View style={styles.contentArea}>
        <Tabs
          detachInactiveScreens={true}
          tabBar={renderTabBar}
          screenOptions={{
            headerShown: false,
            lazy: true,
          }}
        >
          {TABS.map((tab) => (
            <Tabs.Screen
              key={tab.name}
              name={tab.name}
              options={{ title: tab.label }}
            />
          ))}
          {/* Scanner screen — not part of tab bar */}
          <Tabs.Screen
            name="scanner"
            options={{
              title: 'Scan QR',
              tabBarButton: () => null,
            }}
          />
        </Tabs>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────
const BAR_H   = Platform.OS === 'ios' ? 76 : 66;
const BAR_BOT = Platform.OS === 'ios' ? 16 : 12;

const styles = StyleSheet.create({
  // Root layout — row on desktop, column on mobile
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  contentArea: {
    flex: 1,
    height: '100%',
  },

  // ─── Desktop Left Sidebar ─────────────────────────────────────
  desktopSidebar: {
    width: 260,
    height: '100%',
    borderRightWidth: 1,
    flexDirection: 'column',
    zIndex: 100,
  },
  sidebarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 20,
    gap: 12,
  },
  sidebarBrandIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  sidebarBrandInfo: { flex: 1 },
  sidebarBrandTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sidebarBrandName: {
    fontSize: 18,
    fontWeight: FontWeight.extrabold,
    letterSpacing: 1.2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 10,
    fontWeight: FontWeight.bold,
  },
  sidebarBrandTagline: {
    fontSize: 11,
    marginTop: 2,
  },
  sidebarNavList: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  sidebarSectionLabel: {
    fontSize: 10,
    fontWeight: FontWeight.bold,
    letterSpacing: 1,
    paddingHorizontal: 12,
    marginBottom: 8,
    marginTop: 8,
  },
  sidebarNavItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: ClayRadius.button,
    gap: 12,
    marginBottom: 6,
  },
  sidebarNavItemActive: {
    borderRadius: ClayRadius.button,
  },
  sidebarNavLabel: {
    fontSize: 14,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
  sidebarNavLabelActive: {
    fontWeight: FontWeight.bold,
  },
  activePill: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  sidebarActionSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sidebarScanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: ClayRadius.button,
    gap: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  sidebarScanBtnText: {
    color: '#FFFFFF',
    fontWeight: FontWeight.semibold,
    fontSize: 13,
  },
  sidebarFooter: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    gap: 14,
  },
  footerQuickRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
  },
  settingsShortcutBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
  },
  themeToggleText: {
    fontSize: 12,
    fontWeight: FontWeight.medium,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userAvatarLetter: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: FontWeight.bold,
  },
  userNameCol: { flex: 1 },
  userNameText: {
    fontSize: 13,
    fontWeight: FontWeight.semibold,
  },
  userRoleText: {
    fontSize: 11,
    marginTop: 1,
  },
  logoutBtn: {
    padding: 6,
  },

  // ─── Mobile Floating Clay Bottom Dock ─────────────────────────
  tabBar: {
    position:             'absolute',
    bottom:               BAR_BOT,
    left:                 14,
    right:                14,
    height:               BAR_H,
    flexDirection:        'row',
    alignItems:           'center',
    justifyContent:       'space-around',
    paddingHorizontal:    8,
    paddingVertical:      6,
    borderRadius:         28,
  },
  tabBarCompact: {
    bottom:               6,
    height:               52,
    borderRadius:         22,
    paddingVertical:      3,
    left:                 20,
    right:                20,
  },
  tabSlot: {
    flex:            1,
    flexGrow:        1,
    flexShrink:      1,
    flexBasis:       0,
    height:          '100%',
    alignItems:      'center',
    justifyContent:  'center',
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  itemOuter: {
    flex:            1,
    flexGrow:        1,
    flexShrink:      1,
    flexBasis:       0,
    height:          '100%',
    alignItems:      'center',
    justifyContent:  'center',
    paddingHorizontal: 0,
  },
  normalInner: {
    alignItems:      'center',
    justifyContent:  'center',
    gap:              3,
    paddingVertical:  6,
    position:        'relative',
    width:           '100%',
    paddingHorizontal: 0,
  },
  normalInnerCompact: {
    gap:              1,
    paddingVertical:  2,
  },
  centerInner: {
    alignItems:      'center',
    justifyContent:  'center',
    gap:              3,
    paddingVertical:  4,
    position:        'relative',
    width:           '100%',
    paddingHorizontal: 0,
  },
  centerInnerCompact: {
    gap:              1,
    paddingVertical:  2,
  },
  topBar: {
    position:               'absolute',
    top:                     0,
    alignSelf:               'center',
    height:                  3,
    width:                   28,
    borderBottomLeftRadius:  3,
    borderBottomRightRadius: 3,
  },
  iconWrap: {
    width:          30,
    height:         30,
    alignItems:     'center',
    justifyContent: 'center',
  },
  iconWrapCompact: {
    width:          24,
    height:         24,
  },
  tabLabel: {
    fontSize:           10,
    fontWeight:         FontWeight.medium,
    letterSpacing:      0.2,
    textAlign:          'center',
    includeFontPadding: false,
    lineHeight:         13,
  },
  tabLabelCompact: {
    fontSize:           9,
    lineHeight:         11,
  },
  tabLabelActive: {
    fontWeight: FontWeight.semibold,
  },
  pulsingDot: {
    width:        5,
    height:       5,
    borderRadius: 3,
  },
  glowRing: {
    position:     'absolute',
    width:        66,
    height:       66,
    borderRadius: 33,
    opacity:      0.3,
  },
  centerBadge: {
    width:          52,
    height:         52,
    borderRadius:   17,
    alignItems:     'center',
    justifyContent: 'center',
    shadowOffset:   { width: 0, height: 6 },
    shadowOpacity:  0.5,
    shadowRadius:   14,
    elevation:      14,
    borderWidth:    1.5,
    borderColor:    'rgba(255,255,255,0.28)',
  },
  centerBadgeCompact: {
    width:          36,
    height:         36,
    borderRadius:   12,
    elevation:      6,
  },
});
