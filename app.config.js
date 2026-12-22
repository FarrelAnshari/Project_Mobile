/**
 * Parkin — Smart Campus Parking
 * Dynamic Expo App Config (Development vs Production)
 *
 * Memastikan konfigurasi build production selalu menggunakan:
 * - APP_ENV = 'production'
 * - DEBUG_MODE = false
 * - Endpoint API berbasis HTTPS
 */

const PRODUCTION_FALLBACK_API_URL = 'https://api.parkin.app';

module.exports = ({ config }) => {
  const rawEnv = (
    process.env.APP_ENV ||
    process.env.EXPO_PUBLIC_APP_ENV ||
    'development'
  )
    .trim()
    .toLowerCase();

  const isProduction = rawEnv === 'production';
  const appEnv = isProduction ? 'production' : 'development';

  const rawDebug = process.env.EXPO_PUBLIC_DEBUG_MODE;
  const debugMode = isProduction
    ? false
    : rawDebug
      ? rawDebug.trim().toLowerCase() === 'true'
      : true;

  const rawApiUrl = (process.env.EXPO_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
  const apiUrl = isProduction
    ? rawApiUrl.startsWith('https://')
      ? rawApiUrl
      : PRODUCTION_FALLBACK_API_URL
    : rawApiUrl || 'http://localhost:5000';

  const rawTimeout = Number(process.env.EXPO_PUBLIC_API_TIMEOUT_MS || 10000);
  const apiTimeoutMs = Number.isFinite(rawTimeout) && rawTimeout >= 1000 ? rawTimeout : 10000;

  return {
    ...config,
    name: 'Parkin',
    slug: 'parkin-smart-parking',
    version: '1.0.0',
    ios: {
      ...config.ios,
      bundleIdentifier: 'com.parkin.smartparking',
      buildNumber: '1',
    },
    android: {
      ...config.android,
      package: 'com.parkin.smartparking',
      versionCode: 1,
    },
    extra: {
      ...(config.extra || {}),
      appEnv,
      debugMode,
      apiUrl,
      apiTimeoutMs,
      eas: {
        ...(config.extra?.eas || {}),
        projectId: '1898c8db-4956-4f94-a6b5-8a79bccf035d',
      },
    },
  };
};
