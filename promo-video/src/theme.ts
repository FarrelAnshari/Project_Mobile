/**
 * Palet Warna & Konstanta Desain Brand Parkin — Soft Claymorphism 2D Vector
 * Diambil langsung dari src/constants/theme.ts agar 100% konsisten dengan aplikasi asli.
 */

export const BRAND = {
  primary: '#6C5CE7',
  primaryLight: '#8E7BFF',
  primaryDark: '#5443D6',
  primarySoft: '#ECE8FF',
  navy: '#1A2042',
  navySoft: '#2E365F',
  canvas: '#F4F3FB',
  white: '#FFFFFF',
  muted: '#5A6482',
  subtle: '#8C95B2',
  mint: '#10B981',
  mintBg: '#E3FAF1',
  peach: '#FB923C',
  peachBg: '#FFF0E5',
  coral: '#F43F5E',
  coralBg: '#FFE4E8',
  sky: '#38BDF8',
  skyBg: '#E6F6FE',
  lavender: '#A78BFA',
  lavenderBg: '#F1EBFF',
  gold: '#FBBF24',
  goldBg: '#FEF3C7',
} as const;

/** Zona aman Instagram Reels (1080×1920) agar tidak tertutup UI Reels */
export const REELS_SAFE = {
  top: 165,
  bottom: 350,
  horizontal: 64,
  rightActionGutter: 130,
} as const;

export const FONT_FAMILY =
  "'Plus Jakarta Sans', 'Poppins', 'Segoe UI', 'Inter', system-ui, -apple-system, sans-serif";
