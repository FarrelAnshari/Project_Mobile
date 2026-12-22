/**
 * PARKIN — Smart Campus Parking
 * Context: UserPreferencesContext — Global State & AsyncStorage Persistence
 *
 * Single source of truth untuk profil tampilan dan preferensi pengguna PARKIN
 * lintas halaman (Home, Profile, Settings, dan DesktopSidebar).
 * Hanya menyimpan data non-sensitif di AsyncStorage; token/sesi tetap di SecureStore.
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
import { parkingAreas } from '../data/parkingData';
import {
  getData,
  removeData,
  saveData,
  STORAGE_KEYS,
} from '../services/asyncStorageService';
import { logger } from '../utils/logger';
import { UserProfile } from '../services/authService';
import { useAuth } from './AuthContext';

export type DefaultVehicleType = 'motor' | 'mobil';

export interface StoredUserPreferences {
  displayName: string;
  defaultVehicle: DefaultVehicleType;
  favoriteParkingId: string;
  autoRefreshOnResume: boolean;
  lastSavedAt: number | null;
}

interface UserPreferencesContextType {
  displayName: string;
  defaultVehicle: DefaultVehicleType;
  favoriteParkingId: string;
  favoriteParkingName: string;
  autoRefreshOnResume: boolean;
  isHydrated: boolean;
  lastSavedAt: number | null;
  updateDisplayName: (newName: string) => Promise<boolean>;
  setDefaultVehicle: (vehicle: DefaultVehicleType) => Promise<void>;
  setFavoriteParkingId: (parkingId: string) => Promise<void>;
  setAutoRefreshOnResume: (enabled: boolean) => Promise<void>;
  resetPreferences: () => Promise<void>;
}

const DEFAULT_DISPLAY_NAME = 'Pengguna PARKIN';
const DEFAULT_PREFERENCES: StoredUserPreferences = {
  displayName: DEFAULT_DISPLAY_NAME,
  defaultVehicle: 'motor',
  favoriteParkingId: '2',
  autoRefreshOnResume: true,
  lastSavedAt: null,
};

const UserPreferencesContext = createContext<UserPreferencesContextType | undefined>(
  undefined
);

export function UserPreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, updateProfile } = useAuth();

  const [displayName, setDisplayNameState] = useState<string>(
    user?.name || DEFAULT_PREFERENCES.displayName
  );
  const [defaultVehicle, setDefaultVehicleState] = useState<DefaultVehicleType>(
    DEFAULT_PREFERENCES.defaultVehicle
  );
  const [favoriteParkingId, setFavoriteParkingIdState] = useState<string>(
    DEFAULT_PREFERENCES.favoriteParkingId
  );
  const [autoRefreshOnResume, setAutoRefreshOnResumeState] = useState<boolean>(
    DEFAULT_PREFERENCES.autoRefreshOnResume
  );
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);

  const prefsRef = useRef<StoredUserPreferences>({
    displayName: user?.name || DEFAULT_PREFERENCES.displayName,
    defaultVehicle: DEFAULT_PREFERENCES.defaultVehicle,
    favoriteParkingId: DEFAULT_PREFERENCES.favoriteParkingId,
    autoRefreshOnResume: DEFAULT_PREFERENCES.autoRefreshOnResume,
    lastSavedAt: null,
  });

  // Sinkronkan ref setiap state berubah agar helper persist selalu memakai snapshot terbaru
  useEffect(() => {
    prefsRef.current = {
      displayName,
      defaultVehicle,
      favoriteParkingId,
      autoRefreshOnResume,
      lastSavedAt,
    };
  }, [
    displayName,
    defaultVehicle,
    favoriteParkingId,
    autoRefreshOnResume,
    lastSavedAt,
  ]);

  // Hydration awal dari AsyncStorage saat provider mount
  useEffect(() => {
    let isMounted = true;

    async function hydratePreferences() {
      try {
        const [storedPrefs, storedProfile] = await Promise.all([
          getData<Partial<StoredUserPreferences>>(STORAGE_KEYS.USER_PREFERENCES),
          getData<UserProfile>(STORAGE_KEYS.USER_PROFILE),
        ]);

        if (!isMounted) return;

        const restoredVehicle: DefaultVehicleType =
          storedPrefs?.defaultVehicle === 'mobil' ? 'mobil' : 'motor';
        const validAreaIds = new Set(parkingAreas.map((a) => a.id));
        const restoredParkingId =
          storedPrefs?.favoriteParkingId &&
          validAreaIds.has(storedPrefs.favoriteParkingId)
            ? storedPrefs.favoriteParkingId
            : DEFAULT_PREFERENCES.favoriteParkingId;
        const restoredAutoRefresh =
          typeof storedPrefs?.autoRefreshOnResume === 'boolean'
            ? storedPrefs.autoRefreshOnResume
            : DEFAULT_PREFERENCES.autoRefreshOnResume;
        const restoredSavedAt =
          typeof storedPrefs?.lastSavedAt === 'number'
            ? storedPrefs.lastSavedAt
            : null;
        const restoredName =
          storedProfile?.name?.trim() ||
          storedPrefs?.displayName?.trim() ||
          DEFAULT_DISPLAY_NAME;

        setDefaultVehicleState(restoredVehicle);
        setFavoriteParkingIdState(restoredParkingId);
        setAutoRefreshOnResumeState(restoredAutoRefresh);
        setLastSavedAt(restoredSavedAt);
        setDisplayNameState(restoredName);

        prefsRef.current = {
          displayName: restoredName,
          defaultVehicle: restoredVehicle,
          favoriteParkingId: restoredParkingId,
          autoRefreshOnResume: restoredAutoRefresh,
          lastSavedAt: restoredSavedAt,
        };
      } catch (error) {
        logger.warn('[UserPreferences] Gagal memulihkan preferensi:', error);
      } finally {
        if (isMounted) {
          setIsHydrated(true);
        }
      }
    }

    hydratePreferences();

    return () => {
      isMounted = false;
    };
  }, []);

  // Sinkronisasi nama dari AuthContext ketika user login, register, atau restoreSession selesai
  useEffect(() => {
    if (!isHydrated) return;
    const authName = user?.name?.trim();
    if (authName && authName !== prefsRef.current.displayName) {
      setDisplayNameState(authName);
      prefsRef.current = {
        ...prefsRef.current,
        displayName: authName,
      };
    }
  }, [isHydrated, user?.name]);

  const persistSnapshot = useCallback(
    async (partial: Partial<StoredUserPreferences>) => {
      const now = Date.now();
      const nextSnapshot: StoredUserPreferences = {
        ...prefsRef.current,
        ...partial,
        lastSavedAt: now,
      };
      prefsRef.current = nextSnapshot;
      setLastSavedAt(now);
      await saveData<StoredUserPreferences>(
        STORAGE_KEYS.USER_PREFERENCES,
        nextSnapshot
      );
    },
    []
  );

  const updateDisplayName = useCallback(
    async (newName: string): Promise<boolean> => {
      const trimmed = newName.trim();
      if (trimmed.length < 2) {
        return false;
      }

      setDisplayNameState(trimmed);
      await persistSnapshot({ displayName: trimmed });

      if (user) {
        const updated = await updateProfile({ name: trimmed });
        if (!updated) {
          // Pastikan USER_PROFILE tetap tersimpan meski mock user tidak ada di daftar registrasi lokal
          await saveData<UserProfile>(STORAGE_KEYS.USER_PROFILE, {
            ...user,
            name: trimmed,
          });
        }
      }

      return true;
    },
    [persistSnapshot, updateProfile, user]
  );

  const setDefaultVehicle = useCallback(
    async (vehicle: DefaultVehicleType) => {
      setDefaultVehicleState(vehicle);
      await persistSnapshot({ defaultVehicle: vehicle });
    },
    [persistSnapshot]
  );

  const setFavoriteParkingId = useCallback(
    async (parkingId: string) => {
      setFavoriteParkingIdState(parkingId);
      await persistSnapshot({ favoriteParkingId: parkingId });
    },
    [persistSnapshot]
  );

  const setAutoRefreshOnResume = useCallback(
    async (enabled: boolean) => {
      setAutoRefreshOnResumeState(enabled);
      await persistSnapshot({ autoRefreshOnResume: enabled });
    },
    [persistSnapshot]
  );

  const resetPreferences = useCallback(async () => {
    await removeData(STORAGE_KEYS.USER_PREFERENCES);
    const activeName = user?.name?.trim() || DEFAULT_DISPLAY_NAME;

    setDefaultVehicleState(DEFAULT_PREFERENCES.defaultVehicle);
    setFavoriteParkingIdState(DEFAULT_PREFERENCES.favoriteParkingId);
    setAutoRefreshOnResumeState(DEFAULT_PREFERENCES.autoRefreshOnResume);
    setDisplayNameState(activeName);
    setLastSavedAt(null);

    prefsRef.current = {
      displayName: activeName,
      defaultVehicle: DEFAULT_PREFERENCES.defaultVehicle,
      favoriteParkingId: DEFAULT_PREFERENCES.favoriteParkingId,
      autoRefreshOnResume: DEFAULT_PREFERENCES.autoRefreshOnResume,
      lastSavedAt: null,
    };
  }, [user?.name]);

  const favoriteParkingName = useMemo(() => {
    const area = parkingAreas.find((a) => a.id === favoriteParkingId);
    return area?.name ?? 'PARKIRAN 2';
  }, [favoriteParkingId]);

  const value = useMemo<UserPreferencesContextType>(
    () => ({
      displayName,
      defaultVehicle,
      favoriteParkingId,
      favoriteParkingName,
      autoRefreshOnResume,
      isHydrated,
      lastSavedAt,
      updateDisplayName,
      setDefaultVehicle,
      setFavoriteParkingId,
      setAutoRefreshOnResume,
      resetPreferences,
    }),
    [
      displayName,
      defaultVehicle,
      favoriteParkingId,
      favoriteParkingName,
      autoRefreshOnResume,
      isHydrated,
      lastSavedAt,
      updateDisplayName,
      setDefaultVehicle,
      setFavoriteParkingId,
      setAutoRefreshOnResume,
      resetPreferences,
    ]
  );

  return (
    <UserPreferencesContext.Provider value={value}>
      {children}
    </UserPreferencesContext.Provider>
  );
}

export function useUserPreferences(): UserPreferencesContextType {
  const ctx = useContext(UserPreferencesContext);
  if (!ctx) {
    throw new Error(
      'useUserPreferences harus digunakan di dalam UserPreferencesProvider'
    );
  }
  return ctx;
}
