/**
 * PARKIN — Smart Campus Parking
 * Context: AppLifecycleContext — AppState Lifecycle Handling & Persistence
 *
 * Memantau perpindahan status aplikasi (active / background / inactive) menggunakan
 * AppState dari react-native (serta visibilitychange di Web), menyimpan snapshot
 * ringkas ke AsyncStorage, dan menjalankan cleanup listener dengan aman saat unmount.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { getData, saveData, STORAGE_KEYS } from '../services/asyncStorageService';
import { useToast } from './ToastContext';
import { useUserPreferences } from './UserPreferencesContext';
import { logger } from '../utils/logger';

export interface LifecycleLogEntry {
  id: string;
  from: string;
  to: string;
  timestamp: number;
  note: string;
}

interface StoredLifecycleSnapshot {
  backgroundCount: number;
  lastBackgroundAt: number | null;
  lastResumedAt: number | null;
  lastBackgroundDurationSec: number | null;
  lifecycleLogs: LifecycleLogEntry[];
}

interface AppLifecycleContextType {
  currentAppState: AppStateStatus;
  previousAppState: AppStateStatus;
  isListenerActive: boolean;
  backgroundCount: number;
  lastBackgroundAt: number | null;
  lastResumedAt: number | null;
  lastBackgroundDurationSec: number | null;
  lifecycleLogs: LifecycleLogEntry[];
  resumeCounter: number;
}

const MAX_LIFECYCLE_LOGS = 10;

const AppLifecycleContext = createContext<AppLifecycleContextType | undefined>(
  undefined
);

export function AppLifecycleProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { autoRefreshOnResume } = useUserPreferences();
  const toast = useToast();

  const initialStatus: AppStateStatus = (
    Platform.OS === 'web' && typeof document !== 'undefined' && document.hidden
      ? 'background'
      : AppState.currentState || 'active'
  ) as AppStateStatus;

  const [currentAppState, setCurrentAppState] =
    useState<AppStateStatus>(initialStatus);
  const [previousAppState, setPreviousAppState] =
    useState<AppStateStatus>(initialStatus);
  const [isListenerActive, setIsListenerActive] = useState<boolean>(false);
  const [backgroundCount, setBackgroundCount] = useState<number>(0);
  const [lastBackgroundAt, setLastBackgroundAt] = useState<number | null>(null);
  const [lastResumedAt, setLastResumedAt] = useState<number | null>(null);
  const [lastBackgroundDurationSec, setLastBackgroundDurationSec] = useState<
    number | null
  >(null);
  const [lifecycleLogs, setLifecycleLogs] = useState<LifecycleLogEntry[]>([]);
  const [resumeCounter, setResumeCounter] = useState<number>(0);

  // Refs agar handler AppState selalu membaca nilai terbaru tanpa re-subscribe
  const currentStateRef = useRef<AppStateStatus>(initialStatus);
  const backgroundCountRef = useRef<number>(0);
  const lastBackgroundAtRef = useRef<number | null>(null);
  const lastResumedAtRef = useRef<number | null>(null);
  const lastDurationRef = useRef<number | null>(null);
  const logsRef = useRef<LifecycleLogEntry[]>([]);
  const autoRefreshRef = useRef<boolean>(autoRefreshOnResume);
  const toastRef = useRef(toast);

  useEffect(() => {
    autoRefreshRef.current = autoRefreshOnResume;
  }, [autoRefreshOnResume]);

  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  // Pulihkan snapshot lifecycle terakhir dari AsyncStorage saat startup
  useEffect(() => {
    let isMounted = true;

    async function hydrateSnapshot() {
      try {
        const snapshot = await getData<Partial<StoredLifecycleSnapshot>>(
          STORAGE_KEYS.LIFECYCLE_SNAPSHOT
        );
        if (!isMounted || !snapshot) return;

        const restoredCount =
          typeof snapshot.backgroundCount === 'number'
            ? snapshot.backgroundCount
            : 0;
        const restoredBgAt =
          typeof snapshot.lastBackgroundAt === 'number'
            ? snapshot.lastBackgroundAt
            : null;
        const restoredResumedAt =
          typeof snapshot.lastResumedAt === 'number'
            ? snapshot.lastResumedAt
            : null;
        const restoredDuration =
          typeof snapshot.lastBackgroundDurationSec === 'number'
            ? snapshot.lastBackgroundDurationSec
            : null;
        const restoredLogs = Array.isArray(snapshot.lifecycleLogs)
          ? snapshot.lifecycleLogs.slice(0, MAX_LIFECYCLE_LOGS)
          : [];

        backgroundCountRef.current = restoredCount;
        lastBackgroundAtRef.current = restoredBgAt;
        lastResumedAtRef.current = restoredResumedAt;
        lastDurationRef.current = restoredDuration;
        logsRef.current = restoredLogs;

        setBackgroundCount(restoredCount);
        setLastBackgroundAt(restoredBgAt);
        setLastResumedAt(restoredResumedAt);
        setLastBackgroundDurationSec(restoredDuration);
        setLifecycleLogs(restoredLogs);
      } catch (error) {
        logger.warn('[AppLifecycle] Gagal memulihkan snapshot:', error);
      }
    }

    hydrateSnapshot();

    return () => {
      isMounted = false;
    };
  }, []);

  const persistSnapshot = useCallback((snapshot: StoredLifecycleSnapshot) => {
    saveData<StoredLifecycleSnapshot>(
      STORAGE_KEYS.LIFECYCLE_SNAPSHOT,
      snapshot
    ).catch((err) => {
      logger.warn('[AppLifecycle] Gagal menyimpan snapshot:', err);
    });
  }, []);

  const handleAppStateChange = useCallback(
    (nextAppState: AppStateStatus) => {
      const prevState = currentStateRef.current;
      if (nextAppState === prevState) return;

      const now = Date.now();
      currentStateRef.current = nextAppState;
      setPreviousAppState(prevState);
      setCurrentAppState(nextAppState);

      const movedToBackground =
        prevState === 'active' &&
        (nextAppState === 'background' || nextAppState === 'inactive');
      const returnedToActive =
        (prevState === 'background' || prevState === 'inactive') &&
        nextAppState === 'active';

      if (movedToBackground) {
        const nextCount = backgroundCountRef.current + 1;
        backgroundCountRef.current = nextCount;
        lastBackgroundAtRef.current = now;

        const entry: LifecycleLogEntry = {
          id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
          from: prevState,
          to: nextAppState,
          timestamp: now,
          note: 'Aplikasi berpindah ke latar belakang — state penting diamankan',
        };
        const nextLogs = [entry, ...logsRef.current].slice(0, MAX_LIFECYCLE_LOGS);
        logsRef.current = nextLogs;

        setBackgroundCount(nextCount);
        setLastBackgroundAt(now);
        setLifecycleLogs(nextLogs);

        persistSnapshot({
          backgroundCount: nextCount,
          lastBackgroundAt: now,
          lastResumedAt: lastResumedAtRef.current,
          lastBackgroundDurationSec: lastDurationRef.current,
          lifecycleLogs: nextLogs,
        });
      } else if (returnedToActive) {
        const prevBgAt = lastBackgroundAtRef.current;
        const durationSec =
          typeof prevBgAt === 'number'
            ? Math.max(0, Math.round((now - prevBgAt) / 1000))
            : null;

        lastResumedAtRef.current = now;
        lastDurationRef.current = durationSec;

        const entry: LifecycleLogEntry = {
          id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
          from: prevState,
          to: nextAppState,
          timestamp: now,
          note: 'Aplikasi kembali aktif di layar',
        };
        const nextLogs = [entry, ...logsRef.current].slice(0, MAX_LIFECYCLE_LOGS);
        logsRef.current = nextLogs;

        setLastResumedAt(now);
        setLastBackgroundDurationSec(durationSec);
        setLifecycleLogs(nextLogs);

        persistSnapshot({
          backgroundCount: backgroundCountRef.current,
          lastBackgroundAt: lastBackgroundAtRef.current,
          lastResumedAt: now,
          lastBackgroundDurationSec: durationSec,
          lifecycleLogs: nextLogs,
        });

        if (autoRefreshRef.current) {
          setResumeCounter((prev) => prev + 1);
          toastRef.current.info(
            'Data ketersediaan parkir disegarkan otomatis.',
            { title: 'Selamat datang kembali di PARKIN' }
          );
        }
      }
    },
    [persistSnapshot]
  );

  // Subscribe AppState (+ visibilitychange khusus Web) dengan cleanup wajib
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    setIsListenerActive(true);

    let handleVisibilityChange: (() => void) | null = null;
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      handleVisibilityChange = () => {
        const mappedState: AppStateStatus = document.hidden
          ? 'background'
          : 'active';
        handleAppStateChange(mappedState);
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      subscription.remove();
      if (
        Platform.OS === 'web' &&
        typeof document !== 'undefined' &&
        handleVisibilityChange
      ) {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      setIsListenerActive(false);
    };
  }, [handleAppStateChange]);

  const value = useMemo<AppLifecycleContextType>(
    () => ({
      currentAppState,
      previousAppState,
      isListenerActive,
      backgroundCount,
      lastBackgroundAt,
      lastResumedAt,
      lastBackgroundDurationSec,
      lifecycleLogs,
      resumeCounter,
    }),
    [
      currentAppState,
      previousAppState,
      isListenerActive,
      backgroundCount,
      lastBackgroundAt,
      lastResumedAt,
      lastBackgroundDurationSec,
      lifecycleLogs,
      resumeCounter,
    ]
  );

  return (
    <AppLifecycleContext.Provider value={value}>
      {children}
    </AppLifecycleContext.Provider>
  );
}

export function useAppLifecycle(): AppLifecycleContextType {
  const ctx = useContext(AppLifecycleContext);
  if (!ctx) {
    throw new Error(
      'useAppLifecycle harus digunakan di dalam AppLifecycleProvider'
    );
  }
  return ctx;
}
