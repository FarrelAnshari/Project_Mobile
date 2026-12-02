/**
 * PARKIN — Smart Campus Parking
 * Component: SearchBar
 *
 * Search bar bergaya Claymorphism lembut (inset + highlight focus ungu).
 */

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ClayRadius,
  Colors,
  FontSize,
  getClayShadow,
  Spacing,
} from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { useThemeColors } from '../hooks/useThemeColors';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'Cari area parkir...',
  onClear,
}: Props) {
  const colors = useThemeColors();
  const { isDark } = useTheme();
  const [focused, setFocused] = useState(false);

  const softClay = getClayShadow('soft', isDark);

  return (
    <View
      style={[
        styles.container,
        softClay,
        {
          backgroundColor: colors.surface,
          borderColor: focused
            ? colors.primary
            : isDark
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(255,255,255,0.9)',
        },
      ]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: focused ? colors.primarySoft : colors.surfaceSoft },
        ]}
      >
        <Ionicons
          name="search-outline"
          size={17}
          color={focused ? colors.primary : colors.textSecondary}
        />
      </View>

      <TextInput
        style={[styles.input, { color: colors.textPrimary }]}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={colors.textTertiary}
        returnKeyType="search"
        clearButtonMode="never"
        accessibilityRole="search"
        accessibilityLabel="Cari area parkir"
        accessibilityHint="Ketik nama area parkir untuk memfilter"
      />

      {value.length > 0 && (
        <TouchableOpacity
          onPress={onClear}
          style={[
            styles.clearBtn,
            { backgroundColor: colors.surfaceSoft },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Hapus pencarian"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="close" size={14} color={colors.textSecondary} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: ClayRadius.pill,
    paddingHorizontal: Spacing.sm + 2,
    height: 52,
    gap: Spacing.sm,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
