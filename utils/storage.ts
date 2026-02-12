import AsyncStorage from "@react-native-async-storage/async-storage";

export const StorageKeys = {
  USER: "@campus_companion_user",
  ANNOUNCEMENTS: "@campus_companion_announcements",
  EVENTS: "@campus_companion_events",
  REMINDERS: "@campus_companion_reminders",
  READ_ANNOUNCEMENTS: "@campus_companion_read_announcements",
  THEME: "@campus_companion_theme",
  NOTIFICATION_SETTINGS: "@campus_companion_notification_settings",
  NOTIFICATION_IDS: "@campus_companion_notification_ids",
};

export const storage = {
  // Generic storage operations
  async set(key: string, value: any): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error saving to storage:", error);
    }
  },

  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error("Error reading from storage:", error);
      return null;
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error("Error removing from storage:", error);
    }
  },

  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error("Error clearing storage:", error);
    }
  },
};
