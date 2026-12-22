/**
 * Parkin — Smart Campus Parking
 * Configuration: Environment Resolver (Development vs Production)
 *
 * Memisahkan konfigurasi runtime development dan production secara tegas.
 * - Mode production selalu memaksa DEBUG_MODE = false dan endpoint HTTPS.
 * - Jangan pernah menyimpan secret atau private key di sini.
 */

import Constants from 'expo-constants';
import { Platform } from 'react-native';

export type AppEnvironment = 'development' | 'production';

const PRODUCTION_FALLBACK_API_URL = 'https://api.parkin.app';

type ExtraConfig = {
  appEnv?: string;
  debugMode?: boolean | string;
  apiUrl?: string;
  apiTimeoutMs?: number | string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as ExtraConfig;

function resolveAppEnv(): AppEnvironment {
  const rawEnv = (
    process.env.EXPO_PUBLIC_APP_ENV ??
    extra.appEnv ??
    (__DEV__ ? 'development' : 'production')
  )
    .toString()
    .trim()
    .toLowerCase();

  return rawEnv === 'production' ? 'production' : 'development';
}

function resolveDebugMode(appEnv: AppEnvironment): boolean {
  if (appEnv === 'production') {
    return false;
  }
  const rawDebug = process.env.EXPO_PUBLIC_DEBUG_MODE ?? extra.debugMode;
  if (typeof rawDebug === 'boolean') return rawDebug;
  if (typeof rawDebug === 'string') {
    return rawDebug.trim().toLowerCase() === 'true';
  }
  return __DEV__;
}

function resolveApiBaseUrl(appEnv: AppEnvironment): string {
  const rawUrl = (process.env.EXPO_PUBLIC_API_URL ?? extra.apiUrl ?? '')
    .toString()
    .trim()
    .replace(/\/+$/, '');

  if (appEnv === 'production') {
    if (rawUrl && rawUrl.startsWith('https://')) {
      return rawUrl;
    }
    return PRODUCTION_FALLBACK_API_URL;
  }

  if (rawUrl) {
    return rawUrl;
  }

  // Development default: Android emulator maps 10.0.2.2 to host machine localhost
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000';
  }
  return 'http://localhost:5000';
}

function resolveTimeoutMs(): number {
  const raw = Number(
    process.env.EXPO_PUBLIC_API_TIMEOUT_MS ?? extra.apiTimeoutMs ?? 10000
  );
  if (!Number.isFinite(raw) || raw < 1000) return 10000;
  return Math.min(raw, 60000);
}

const APP_ENV: AppEnvironment = resolveAppEnv();
const IS_PRODUCTION = APP_ENV === 'production';

export const ENV = {
  APP_ENV,
  IS_PRODUCTION,
  IS_DEVELOPMENT: !IS_PRODUCTION,
  DEBUG_MODE: resolveDebugMode(APP_ENV),
  API_BASE_URL: resolveApiBaseUrl(APP_ENV),
  API_TIMEOUT_MS: resolveTimeoutMs(),
} as const;
