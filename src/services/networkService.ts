/**
 * PARKIN — Smart Campus Parking
 * Service: Network Connectivity Service
 *
 * Mendeteksi status konektivitas jaringan secara cross-platform tanpa
 * bergantung pada expo-network (tidak tersedia di semua environment).
 *
 * - Web: navigator.onLine + window events
 * - Native: fetch-based ping + interval polling
 */

import { Platform } from 'react-native';
import { logger } from '../utils/logger';

export interface NetworkStateInfo {
  isConnected: boolean;
  isInternetReachable: boolean;
  type?: string;
}

// In-memory cache status konektivitas terakhir
let lastKnownOnline = true;
const listeners = new Set<(isOnline: boolean) => void>();
let sharedPollerId: ReturnType<typeof setInterval> | null = null;
let isPollingCheckInFlight = false;
let webOnlineHandler: (() => void) | null = null;
let webOfflineHandler: (() => void) | null = null;

/**
 * Deteksi online via fetch HEAD ke URL ringan.
 * Fallback-friendly: jika fetch diblokir CORS, kita optimistis.
 */
async function pingCheck(): Promise<boolean> {
  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), 3000);
  try {
    await fetch('https://www.google.com/generate_204', {
      method: 'HEAD',
      signal: ctrl.signal,
      cache: 'no-store',
    });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Memeriksa apakah perangkat saat ini memiliki koneksi internet aktif.
 * Digunakan sebelum melakukan panggilan API untuk mencegah request yang pasti gagal.
 */
export async function isNetworkAvailable(): Promise<boolean> {
  try {
    // Platform Web: Gunakan Browser Navigator API
    if (Platform.OS === 'web') {
      if (typeof navigator !== 'undefined' && 'onLine' in navigator) {
        lastKnownOnline = Boolean(navigator.onLine);
        return lastKnownOnline;
      }
      return true;
    }

    // Native: gunakan fetch ping sebagai pengganti expo-network
    const online = await pingCheck();
    lastKnownOnline = online;
    return online;
  } catch (err) {
    logger.warn('[NetworkService] Gagal memeriksa status jaringan:', err);
    // Jika gagal mendeteksi, jangan blokir request (fallback optimistic)
    return lastKnownOnline;
  }
}

/**
 * Mendapatkan detail status jaringan lengkap
 */
export async function getNetworkDetails(): Promise<NetworkStateInfo> {
  try {
    if (Platform.OS === 'web') {
      const isOnline =
        typeof navigator !== 'undefined' && 'onLine' in navigator
          ? Boolean(navigator.onLine)
          : true;
      return {
        isConnected: isOnline,
        isInternetReachable: isOnline,
        type: 'web',
      };
    }

    const online = await pingCheck();
    return {
      isConnected: online,
      isInternetReachable: online,
      type: 'unknown',
    };
  } catch (err) {
    logger.warn('[NetworkService] Gagal mendapatkan detail jaringan:', err);
    return {
      isConnected: lastKnownOnline,
      isInternetReachable: lastKnownOnline,
    };
  }
}

/**
 * Berlangganan perubahan status jaringan (online/offline)
 * Mengembalikan fungsi cleanup untuk unmount.
 */
export function subscribeNetworkChange(
  listener: (isOnline: boolean) => void
): () => void {
  listeners.add(listener);

  // Setup Web listeners (shared across subscribers)
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    if (!webOnlineHandler && !webOfflineHandler) {
      webOnlineHandler = () => {
        lastKnownOnline = true;
        listeners.forEach((cb) => cb(true));
      };
      webOfflineHandler = () => {
        lastKnownOnline = false;
        listeners.forEach((cb) => cb(false));
      };
      window.addEventListener('online', webOnlineHandler);
      window.addEventListener('offline', webOfflineHandler);
    }

    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) {
        if (webOnlineHandler) {
          window.removeEventListener('online', webOnlineHandler);
          webOnlineHandler = null;
        }
        if (webOfflineHandler) {
          window.removeEventListener('offline', webOfflineHandler);
          webOfflineHandler = null;
        }
      }
    };
  }

  // Native: single shared polling interval setiap 5 detik selama ada subscriber aktif
  if (!sharedPollerId) {
    sharedPollerId = setInterval(async () => {
      if (isPollingCheckInFlight || listeners.size === 0) return;
      isPollingCheckInFlight = true;
      try {
        const online = await isNetworkAvailable();
        if (online !== lastKnownOnline) {
          lastKnownOnline = online;
          listeners.forEach((cb) => cb(online));
        }
      } finally {
        isPollingCheckInFlight = false;
      }
    }, 5000);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && sharedPollerId) {
      clearInterval(sharedPollerId);
      sharedPollerId = null;
    }
  };
}

export const NetworkService = {
  isNetworkAvailable,
  getNetworkDetails,
  subscribeNetworkChange,
};

export default NetworkService;
