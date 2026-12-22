/**
 * Parkin — Smart Campus Parking
 * Component: EmptyState
 *
 * Menampilkan UI state terstandar untuk kondisi:
 * - loading
 * - empty
 * - error
 * Mendukung penuh Light & Dark Mode.
 */

import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  BorderRadius,
  Colors,
  FontSize,
  FontWeight,
  Spacing,
} from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useThemeColors } from '../hooks/useThemeColors';

type StateType = 'loading' | 'empty' | 'error';

interface Props {
  type: StateType;
  title?: string;
  message?: string;
  actionLabel?: string;
  onRetry?: () => void;
}

const DEFAULT_TITLES: Record<StateType, string> = {
  loading: 'Memuat Data',
  empty: 'Belum Ada Data',
  error: 'Gagal Memuat Data',
};

const DEFAULT_MESSAGES: Record<StateType, string> = {
  loading: 'Memuat data parkir...',
  empty: 'Data parkir belum tersedia saat ini.',
  error: 'Gagal memuat data parkir. Silakan coba lagi.',
};

const STATE_ICONS: Record<StateType, keyof typeof Ionicons.glyphMap> = {
  loading: 'time-outline',
  empty: 'car-outline',
  error: 'alert-circle-outline',
};

export default function EmptyState({
  type,
  title,
  message,
  actionLabel = 'Coba Lagi',
  onRetry,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const displayTitle = title ?? DEFAULT_TITLES[type];
  const displayMessage = message ?? DEFAULT_MESSAGES[type];
  const accentColor =
    type === 'error' ? colors.danger : type === 'empty' ? colors.primary : colors.primary;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: isDark ? colors.border : colors.borderLight,
        },
      ]}
      accessible={true}
      accessibilityRole={type === 'error' ? 'alert' : 'none'}
      accessibilityLabel={`${displayTitle}. ${displayMessage}`}
    >
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: accentColor + (isDark ? '24' : '16') },
        ]}
      >
        {type === 'loading' ? (
          <ActivityIndicator
            size="large"
            color={colors.primary}
            accessibilityLabel="Memuat..."
          />
        ) : (
          <Ionicons
            name={STATE_ICONS[type]}
            size={34}
            color={accentColor}
            accessibilityElementsHidden
          />
        )}
      </View>

      <Text style={[styles.title, { color: colors.textPrimary }]}>{displayTitle}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>
        {displayMessage}
      </Text>

      {(type === 'error' || type === 'empty') && onRetry && (
        <TouchableOpacity
          style={[styles.retryBtn, { backgroundColor: colors.primary }]}
          onPress={onRetry}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          accessibilityHint="Mengulangi permintaan data"
        >
          <Ionicons name="refresh" size={16} color={Colors.white} />
          <Text style={styles.retryText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.xl,
    marginVertical: Spacing.md,
    borderRadius: BorderRadius.xxl,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
  },
  message: {
    fontSize: FontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.sm,
    minHeight: 44,
    justifyContent: 'center',
  },
  retryText: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
});
