import { Platform } from "react-native";

/**
 * Lazy-load expo-notifications to avoid side-effect errors in Expo Go.
 * The module auto-registers for push tokens on import, which crashes in Expo Go SDK 53+.
 */
function getNotificationsModule() {
  try {
    return require("expo-notifications") as typeof import("expo-notifications");
  } catch {
    return null;
  }
}

let _handlerSet = false;
let _channelsCreated = false;

/** Configure foreground notification display. Call once at app startup. */
function ensureHandler() {
  if (_handlerSet || Platform.OS === "web") return;
  try {
    const Notifications = getNotificationsModule();
    if (!Notifications) return;
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
    _handlerSet = true;
  } catch {
    // Expo Go — silently skip
  }
}

/** Create Android notification channels. Must be called before scheduling. */
async function ensureAndroidChannels() {
  if (_channelsCreated || Platform.OS !== "android") return;
  const Notifications = getNotificationsModule();
  if (!Notifications) return;

  try {
    await Notifications.setNotificationChannelAsync("reminders", {
      name: "Reminders",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#800000",
      sound: "default",
    });

    await Notifications.setNotificationChannelAsync("announcements", {
      name: "Announcements",
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: "#800000",
      sound: "default",
    });

    _channelsCreated = true;
  } catch {
    // silently skip
  }
}

/**
 * Initialize notification infrastructure — handler + channels.
 * Call this once as early as possible (e.g. in NotificationProvider mount).
 */
export async function initializeNotifications(): Promise<void> {
  if (Platform.OS === "web") return;
  ensureHandler();
  await ensureAndroidChannels();
}

/**
 * Request permission to send notifications.
 * Returns true if permission is granted.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const Notifications = getNotificationsModule();
  if (!Notifications) return false;

  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    let finalStatus = existing;

    if (existing !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return false;
    }

    // Ensure handler + channels are ready after permission is granted
    ensureHandler();
    await ensureAndroidChannels();
    return true;
  } catch (e) {
    console.warn("Failed to request notification permissions:", e);
    return false;
  }
}

/**
 * Schedule a local notification for a reminder.
 * Returns the notification identifier so it can be cancelled later.
 */
export async function scheduleReminderNotification(
  reminderId: string,
  title: string,
  body: string,
  dueDate: Date,
  priority: string,
): Promise<string | null> {
  if (Platform.OS === "web") return null;
  const Notifications = getNotificationsModule();
  if (!Notifications) return null;

  try {
    ensureHandler();
    const now = new Date();
    const triggerDate = new Date(dueDate);

    // Schedule notification 15 minutes before due date
    triggerDate.setMinutes(triggerDate.getMinutes() - 15);

    // If the reminder is already past, don't schedule
    if (triggerDate <= now) {
      // If the actual due date is still in the future, notify immediately
      if (dueDate > now) {
        return await Notifications.scheduleNotificationAsync({
          content: {
            title: `⏰ ${title}`,
            body: body || "Due in less than 15 minutes!",
            data: { reminderId, type: "reminder" },
            sound: "default",
            ...(Platform.OS === "android" && { channelId: "reminders" }),
          },
          trigger: null,
        });
      }
      return null;
    }

    const secondsUntilTrigger = Math.max(
      1,
      Math.floor((triggerDate.getTime() - now.getTime()) / 1000),
    );

    return await Notifications.scheduleNotificationAsync({
      content: {
        title: `⏰ ${title}`,
        body:
          body ||
          `Due at ${dueDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
        data: { reminderId, type: "reminder" },
        sound: "default",
        ...(Platform.OS === "android" && { channelId: "reminders" }),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsUntilTrigger,
      },
    });
  } catch (e) {
    console.warn("Failed to schedule reminder notification:", e);
    return null;
  }
}

/**
 * Cancel a scheduled notification
 */
export async function cancelNotification(
  notificationId: string,
): Promise<void> {
  if (Platform.OS === "web") return;
  const Notifications = getNotificationsModule();
  if (!Notifications) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (e) {
    console.warn("Failed to cancel notification:", e);
  }
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications(): Promise<void> {
  if (Platform.OS === "web") return;
  const Notifications = getNotificationsModule();
  if (!Notifications) return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (e) {
    console.warn("Failed to cancel all notifications:", e);
  }
}

/**
 * Get the current notification permission status
 */
export async function getNotificationPermissionStatus(): Promise<string> {
  if (Platform.OS === "web") return "unavailable";
  const Notifications = getNotificationsModule();
  if (!Notifications) return "unavailable";
  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status;
  } catch (e) {
    console.warn("Failed to get notification permission status:", e);
    return "unavailable";
  }
}

/**
 * Get count of currently scheduled notifications
 */
export async function getScheduledNotificationCount(): Promise<number> {
  if (Platform.OS === "web") return 0;
  const Notifications = getNotificationsModule();
  if (!Notifications) return 0;
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    return scheduled.length;
  } catch (e) {
    console.warn("Failed to get scheduled notification count:", e);
    return 0;
  }
}

/**
 * Send an immediate notification (e.g., for new announcements)
 */
export async function sendImmediateNotification(
  title: string,
  body: string,
  data?: Record<string, any>,
): Promise<string | null> {
  if (Platform.OS === "web") return null;
  const Notifications = getNotificationsModule();
  if (!Notifications) return null;

  try {
    ensureHandler();
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { ...data, type: data?.type || "general" },
        sound: "default",
        ...(Platform.OS === "android" && {
          channelId:
            data?.type === "announcement" ? "announcements" : "reminders",
        }),
      },
      trigger: null,
    });
  } catch (e) {
    console.warn("Failed to send immediate notification:", e);
    return null;
  }
}

/**
 * Safely add a notification received listener.
 * Returns a subscription object with a .remove() method, or null.
 */
export function addNotificationListener(
  callback: (notification: any) => void,
): { remove: () => void } | null {
  try {
    const Notifications = getNotificationsModule();
    if (!Notifications) return null;
    return Notifications.addNotificationReceivedListener(callback);
  } catch {
    return null;
  }
}

/**
 * Safely add a notification response listener (user tapped notification).
 * Returns a subscription object with a .remove() method, or null.
 */
export function addNotificationResponseListener(
  callback: (response: any) => void,
): { remove: () => void } | null {
  try {
    const Notifications = getNotificationsModule();
    if (!Notifications) return null;
    return Notifications.addNotificationResponseReceivedListener(callback);
  } catch {
    return null;
  }
}
