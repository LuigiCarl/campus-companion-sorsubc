import React, {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from "react";
import { Platform } from "react-native";
import {
    addNotificationListener,
    addNotificationResponseListener,
    cancelAllNotifications,
    getNotificationPermissionStatus,
    initializeNotifications,
    requestNotificationPermissions,
} from "../utils/notifications";
import { storage, StorageKeys } from "../utils/storage";

export interface NotificationSettings {
  enabled: boolean;
  reminderAlerts: boolean;
  announcementAlerts: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  reminderLeadMinutes: number; // minutes before due date
}

const DEFAULT_SETTINGS: NotificationSettings = {
  enabled: true,
  reminderAlerts: true,
  announcementAlerts: true,
  soundEnabled: true,
  vibrationEnabled: true,
  reminderLeadMinutes: 15,
};

interface NotificationContextType {
  settings: NotificationSettings;
  updateSettings: (updates: Partial<NotificationSettings>) => Promise<void>;
  permissionStatus: string;
  requestPermission: () => Promise<boolean>;
  lastNotification: any | null;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined,
);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] =
    useState<NotificationSettings>(DEFAULT_SETTINGS);
  const [permissionStatus, setPermissionStatus] = useState("undetermined");
  const [lastNotification, setLastNotification] = useState<any | null>(null);
  const notificationListener = useRef<{ remove: () => void } | null>(null);
  const responseListener = useRef<{ remove: () => void } | null>(null);

  // Initialize notification infrastructure and load settings on mount
  useEffect(() => {
    (async () => {
      // 1. Set up handler + Android channels ASAP
      await initializeNotifications();

      // 2. Load persisted settings
      const saved = await storage.get<NotificationSettings>(
        StorageKeys.NOTIFICATION_SETTINGS,
      );
      if (saved) {
        setSettings(saved);
      }

      // 3. Check / auto-request permission
      if (Platform.OS !== "web") {
        let status = await getNotificationPermissionStatus();

        // Auto-request on first launch if settings say enabled
        if (status !== "granted" && (saved?.enabled ?? true)) {
          const granted = await requestNotificationPermissions();
          status = granted ? "granted" : status;
        }

        setPermissionStatus(status);
      }
    })();
  }, []);

  // Set up notification listeners (safe for Expo Go)
  useEffect(() => {
    if (Platform.OS === "web") return;

    notificationListener.current = addNotificationListener((notification) => {
      setLastNotification(notification);
    });

    responseListener.current = addNotificationResponseListener((_response) => {
      // Could navigate to specific screen based on notification data
    });

    return () => {
      notificationListener.current?.remove();
      responseListener.current?.remove();
    };
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    const granted = await requestNotificationPermissions();
    const status = await getNotificationPermissionStatus();
    setPermissionStatus(status);
    return granted;
  }, []);

  const updateSettings = useCallback(
    async (updates: Partial<NotificationSettings>) => {
      const newSettings = { ...settings, ...updates };
      setSettings(newSettings);
      await storage.set(StorageKeys.NOTIFICATION_SETTINGS, newSettings);

      // If notifications are being disabled, cancel all scheduled ones
      if (updates.enabled === false) {
        await cancelAllNotifications();
      }
    },
    [settings],
  );

  return (
    <NotificationContext.Provider
      value={{
        settings,
        updateSettings,
        permissionStatus,
        requestPermission,
        lastNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      "useNotifications must be used within a NotificationProvider",
    );
  }
  return context;
}
