/**
 * PARKIN — Smart Campus Parking
 * Constants: Claymorphism Design System, Colors, Spacing, Typography & Motion
 */

import { Platform, ViewStyle } from 'react-native';

// ThemeColor type for legacy component compatibility
export type ThemeColor =
  | 'background'
  | 'backgroundElement'
  | 'backgroundSelected'
  | 'text'
  | 'textSecondary'
  | 'border'
  | 'primary';

// Fonts for legacy components
export const Fonts = {
  mono: 'monospace',
  sans: 'System',
};

// Layout constants for legacy components
export const BottomTabInset = 80;
export const MaxContentWidth = 600;

export const LightColors = {
  primary: '#6C5CE7',      // Clay Violet
  primaryLight: '#8E7BFF',
  primaryDark: '#5443D6',
  primarySoft: '#ECE8FF',
  secondary: '#FB923C',    // Soft Peach accent
  background: '#F4F3FB',   // Soft Lavender-White canvas
  surface: '#FFFFFF',
  surfaceSoft: '#EEECF9',  // Soft Inset Clay
  textPrimary: '#1A2042',  // Deep Navy
  textSecondary: '#5A6482',
  textTertiary: '#8C95B2',
  border: '#E4E1F5',
  borderLight: '#EEECF9',

  // Pastel Clay Accents
  mint: '#10B981',
  mintBg: '#E3FAF1',
  peach: '#FB923C',
  peachBg: '#FFF0E5',
  lavender: '#A78BFA',
  lavenderBg: '#F1EBFF',
  sky: '#38BDF8',
  skyBg: '#E6F6FE',

  // Status colors
  success: '#10B981',
  successBg: '#E3FAF1',
  successLight: '#6EE7B7',
  warning: '#FB923C',
  warningBg: '#FFF0E5',
  warningLight: '#FDBA74',
  danger: '#F43F5E',
  dangerBg: '#FFE4E8',
  dangerLight: '#FDA4AF',
  info: '#38BDF8',
  infoBg: '#E6F6FE',

  // Parking status colors
  available: '#10B981',
  availableBg: '#E3FAF1',
  busy: '#FB923C',
  busyBg: '#FFF0E5',
  nearFull: '#F97316',
  nearFullBg: '#FFEDD5',
  full: '#F43F5E',
  fullBg: '#FFE4E8',

  // Legacy status colors
  sepi: '#10B981',
  sepiBg: '#E3FAF1',
  sedang: '#38BDF8',
  sedangBg: '#E6F6FE',
  ramai: '#FB923C',
  ramaiBg: '#FFF0E5',
  hampirPenuh: '#F97316',
  hampirPenuhBg: '#FFEDD5',
  penuh: '#F43F5E',
  penuhBg: '#FFE4E8',

  shadow: 'rgba(91, 79, 217, 0.14)',
  overlay: 'rgba(26, 32, 66, 0.42)',
  white: '#FFFFFF',
  transparent: 'transparent',
};

export const DarkColors: typeof LightColors = {
  primary: '#7B6EF6',      // Soft Dark Clay Violet
  primaryLight: '#9D93FA',
  primaryDark: '#5E50E6',
  primarySoft: 'rgba(123, 110, 246, 0.18)',
  secondary: '#FB923C',
  background: '#131426',   // Soft Deep Clay Navy
  surface: '#1D1F38',      // Elevated Dark Clay Surface
  surfaceSoft: '#16182C',  // Dark Inset Clay
  textPrimary: '#F8FAFC',
  textSecondary: '#A8B1CE',
  textTertiary: '#717B9E',
  border: '#2B2E52',
  borderLight: '#232645',

  // Pastel Clay Accents (Dark Mode)
  mint: '#34D399',
  mintBg: 'rgba(52, 211, 153, 0.16)',
  peach: '#FB923C',
  peachBg: 'rgba(251, 146, 60, 0.16)',
  lavender: '#A78BFA',
  lavenderBg: 'rgba(167, 139, 250, 0.18)',
  sky: '#38BDF8',
  skyBg: 'rgba(56, 189, 248, 0.16)',

  // Status colors with dark-mode friendly translucent/tinted backgrounds
  success: '#34D399',
  successBg: 'rgba(52, 211, 153, 0.16)',
  successLight: '#6EE7B7',
  warning: '#FB923C',
  warningBg: 'rgba(251, 146, 60, 0.16)',
  warningLight: '#FDBA74',
  danger: '#FB7185',
  dangerBg: 'rgba(244, 63, 94, 0.18)',
  dangerLight: '#FDA4AF',
  info: '#38BDF8',
  infoBg: 'rgba(56, 189, 248, 0.16)',

  // Parking status colors
  available: '#34D399',
  availableBg: 'rgba(52, 211, 153, 0.16)',
  busy: '#FB923C',
  busyBg: 'rgba(251, 146, 60, 0.16)',
  nearFull: '#FB923C',
  nearFullBg: 'rgba(249, 115, 22, 0.16)',
  full: '#FB7185',
  fullBg: 'rgba(244, 63, 94, 0.18)',

  // Legacy status colors
  sepi: '#34D399',
  sepiBg: 'rgba(52, 211, 153, 0.16)',
  sedang: '#38BDF8',
  sedangBg: 'rgba(56, 189, 248, 0.16)',
  ramai: '#FB923C',
  ramaiBg: 'rgba(251, 146, 60, 0.16)',
  hampirPenuh: '#FB923C',
  hampirPenuhBg: 'rgba(249, 115, 22, 0.16)',
  penuh: '#FB7185',
  penuhBg: 'rgba(244, 63, 94, 0.18)',

  shadow: 'rgba(5, 6, 18, 0.55)',
  overlay: 'rgba(6, 7, 20, 0.72)',
  white: '#FFFFFF',
  transparent: 'transparent',
};

// Default export alias for backward compatibility
export const Colors = LightColors;
export type ColorPalette = typeof LightColors;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
  half: 4,
  one: 8,
  two: 12,
  three: 16,
  four: 20,
  five: 24,
  six: 32,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  display: 36,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const ClayRadius = {
  card: 24,
  button: 16,
  input: 16,
  iconBox: 14,
  pill: 999,
} as const;

export const BorderRadius = {
  sm: 10,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  full: 999,
};

export type ClayShadowVariant = 'card' | 'button' | 'soft' | 'input';

export function getClayShadow(
  variant: ClayShadowVariant = 'card',
  isDark = false
): ViewStyle {
  if (Platform.OS === 'web') {
    const webBoxShadows: Record<ClayShadowVariant, string> = isDark
      ? {
          card: '0 14px 32px rgba(5, 6, 18, 0.55), inset 0 1.5px 3px rgba(255, 255, 255, 0.09), inset 0 -3px 6px rgba(0, 0, 0, 0.35)',
          button:
            '0 10px 24px rgba(108, 92, 231, 0.38), inset 0 2px 4px rgba(255, 255, 255, 0.28), inset 0 -3px 6px rgba(18, 12, 68, 0.45)',
          soft: '0 8px 18px rgba(5, 6, 18, 0.42), inset 0 1px 2px rgba(255, 255, 255, 0.07), inset 0 -2px 4px rgba(0, 0, 0, 0.25)',
          input:
            'inset 0 3px 6px rgba(5, 6, 18, 0.55), inset 0 -1px 2px rgba(255, 255, 255, 0.05)',
        }
      : {
          card: '0 14px 32px rgba(91, 79, 217, 0.12), inset 0 2px 4px rgba(255, 255, 255, 0.85), inset 0 -3px 6px rgba(91, 79, 217, 0.08)',
          button:
            '0 10px 22px rgba(108, 92, 231, 0.32), inset 0 2px 4px rgba(255, 255, 255, 0.42), inset 0 -3px 6px rgba(52, 35, 166, 0.28)',
          soft: '0 8px 18px rgba(91, 79, 217, 0.09), inset 0 1.5px 3px rgba(255, 255, 255, 0.85), inset 0 -2px 4px rgba(91, 79, 217, 0.06)',
          input:
            'inset 0 3px 6px rgba(91, 79, 217, 0.09), inset 0 -1px 2px rgba(255, 255, 255, 0.75)',
        };

    const borderColors: Record<ClayShadowVariant, string> = isDark
      ? {
          card: 'rgba(255, 255, 255, 0.08)',
          button: 'rgba(255, 255, 255, 0.14)',
          soft: 'rgba(255, 255, 255, 0.07)',
          input: 'rgba(123, 110, 246, 0.16)',
        }
      : {
          card: 'rgba(255, 255, 255, 0.9)',
          button: 'rgba(255, 255, 255, 0.32)',
          soft: 'rgba(255, 255, 255, 0.85)',
          input: 'rgba(108, 92, 231, 0.12)',
        };

    return {
      borderWidth: 1.5,
      borderColor: borderColors[variant],
      boxShadow: webBoxShadows[variant],
    } as unknown as ViewStyle;
  }

  // Native iOS & Android layered Clay feel
  if (variant === 'input') {
    return {
      borderWidth: 1.5,
      borderColor: isDark ? '#2B2E52' : '#E2DFF5',
      borderTopColor: isDark ? '#1A1C34' : '#D5D0EE',
      borderBottomColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
    };
  }

  if (variant === 'button') {
    return {
      shadowColor: '#5B4FD9',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: isDark ? 0.42 : 0.28,
      shadowRadius: 16,
      elevation: 6,
      borderWidth: 1.5,
      borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.34)',
      borderBottomColor: isDark ? 'rgba(20,14,72,0.5)' : 'rgba(67,56,202,0.28)',
    };
  }

  if (variant === 'soft') {
    return {
      shadowColor: isDark ? '#050612' : '#5B4FD9',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: isDark ? 0.32 : 0.1,
      shadowRadius: 12,
      elevation: 3,
      borderWidth: 1.5,
      borderColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.9)',
      borderTopColor: isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF',
    };
  }

  // Default: 'card'
  return {
    shadowColor: isDark ? '#050612' : '#5B4FD9',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: isDark ? 0.4 : 0.14,
    shadowRadius: 20,
    elevation: 6,
    borderWidth: 1.5,
    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)',
    borderTopColor: isDark ? 'rgba(255,255,255,0.13)' : '#FFFFFF',
    borderBottomColor: isDark ? 'rgba(0,0,0,0.28)' : 'rgba(91, 79, 217, 0.1)',
  };
}

export const ClayShadow = {
  card: getClayShadow('card', false),
  button: getClayShadow('button', false),
  soft: getClayShadow('soft', false),
  input: getClayShadow('input', false),
};

export const Shadow = {
  sm: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 3,
  },
  md: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.95,
    shadowRadius: 16,
    elevation: 5,
  },
  lg: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
  },
};

export const MotionTokens = {
  springSnappy: { damping: 16, stiffness: 320, mass: 0.8 },
  springFluid: { damping: 18, stiffness: 210, mass: 0.9 },
  springGentle: { damping: 22, stiffness: 150, mass: 1 },
  springBouncy: { damping: 10, stiffness: 280, mass: 0.8 },
  springJelly: { damping: 9, stiffness: 300, mass: 0.75 },
  durationFast: 180,
  durationNormal: 320,
  durationSlow: 650,
} as const;
