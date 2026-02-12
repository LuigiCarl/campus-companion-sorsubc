import React, {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useState,
} from "react";
import { Announcement, Event, Reminder } from "../types";
import { mockAnnouncements, mockEvents } from "../utils/mockData";
import {
    cancelNotification,
    scheduleReminderNotification,
} from "../utils/notifications";
import { storage, StorageKeys } from "../utils/storage";

interface DataContextType {
  // Announcements
  announcements: Announcement[];
  markAnnouncementAsRead: (id: string) => void;

  // Events
  events: Event[];
  updateEventRSVP: (
    eventId: string,
    status: "attending" | "interested" | "not-attending",
  ) => void;

  // Reminders
  reminders: Reminder[];
  addReminder: (reminder: Omit<Reminder, "id" | "createdAt">) => void;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  toggleReminderComplete: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [notificationIds, setNotificationIds] = useState<
    Record<string, string>
  >({});

  useEffect(() => {
    loadData();
    loadNotificationIds();
  }, []);

  const loadNotificationIds = async () => {
    const ids = await storage.get<Record<string, string>>(
      StorageKeys.NOTIFICATION_IDS,
    );
    if (ids) setNotificationIds(ids);
  };

  const saveNotificationId = async (
    reminderId: string,
    notifId: string | null,
  ) => {
    const updated = { ...notificationIds };
    if (notifId) {
      updated[reminderId] = notifId;
    } else {
      delete updated[reminderId];
    }
    setNotificationIds(updated);
    await storage.set(StorageKeys.NOTIFICATION_IDS, updated);
  };

  const loadData = async () => {
    try {
      // Load announcements
      const savedAnnouncements = await storage.get<Announcement[]>(
        StorageKeys.ANNOUNCEMENTS,
      );
      if (savedAnnouncements) {
        // Parse dates
        const parsedAnnouncements = savedAnnouncements.map((a) => ({
          ...a,
          datePosted: new Date(a.datePosted),
        }));
        setAnnouncements(parsedAnnouncements);
      } else {
        // Use mock data on first load
        setAnnouncements(mockAnnouncements);
        await storage.set(StorageKeys.ANNOUNCEMENTS, mockAnnouncements);
      }

      // Load events
      const savedEvents = await storage.get<Event[]>(StorageKeys.EVENTS);
      if (savedEvents) {
        const parsedEvents = savedEvents.map((e) => ({
          ...e,
          startDate: new Date(e.startDate),
          endDate: new Date(e.endDate),
        }));
        setEvents(parsedEvents);
      } else {
        setEvents(mockEvents);
        await storage.set(StorageKeys.EVENTS, mockEvents);
      }

      // Load reminders
      const savedReminders = await storage.get<Reminder[]>(
        StorageKeys.REMINDERS,
      );
      if (savedReminders) {
        const parsedReminders = savedReminders.map((r) => ({
          ...r,
          dueDate: new Date(r.dueDate),
          createdAt: new Date(r.createdAt),
        }));
        setReminders(parsedReminders);
      } else {
        setReminders([]);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const markAnnouncementAsRead = async (id: string) => {
    const updated = announcements.map((a) =>
      a.id === id ? { ...a, isRead: true } : a,
    );
    setAnnouncements(updated);
    await storage.set(StorageKeys.ANNOUNCEMENTS, updated);
  };

  const updateEventRSVP = async (
    eventId: string,
    status: "attending" | "interested" | "not-attending",
  ) => {
    const updated = events.map((e) =>
      e.id === eventId ? { ...e, rsvpStatus: status } : e,
    );
    setEvents(updated);
    await storage.set(StorageKeys.EVENTS, updated);
  };

  const addReminder = async (reminder: Omit<Reminder, "id" | "createdAt">) => {
    const newReminder: Reminder = {
      ...reminder,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    const updated = [...reminders, newReminder];
    setReminders(updated);
    await storage.set(StorageKeys.REMINDERS, updated);

    // Schedule notification
    try {
      const notifId = await scheduleReminderNotification(
        newReminder.id,
        newReminder.title,
        newReminder.description ||
          `Due: ${newReminder.dueDate.toLocaleString()}`,
        newReminder.dueDate,
        newReminder.priority,
      );
      if (notifId) {
        await saveNotificationId(newReminder.id, notifId);
      }
    } catch (e) {
      console.warn("Failed to schedule notification:", e);
    }
  };

  const updateReminder = async (id: string, updates: Partial<Reminder>) => {
    const updated = reminders.map((r) =>
      r.id === id ? { ...r, ...updates } : r,
    );
    setReminders(updated);
    await storage.set(StorageKeys.REMINDERS, updated);
  };

  const deleteReminder = async (id: string) => {
    const updated = reminders.filter((r) => r.id !== id);
    setReminders(updated);
    await storage.set(StorageKeys.REMINDERS, updated);

    // Cancel notification
    try {
      if (notificationIds[id]) {
        await cancelNotification(notificationIds[id]);
        await saveNotificationId(id, null);
      }
    } catch (e) {
      console.warn("Failed to cancel notification:", e);
    }
  };

  const toggleReminderComplete = async (id: string) => {
    const reminder = reminders.find((r) => r.id === id);
    const updated = reminders.map((r) =>
      r.id === id ? { ...r, isCompleted: !r.isCompleted } : r,
    );
    setReminders(updated);
    await storage.set(StorageKeys.REMINDERS, updated);

    // Cancel notification when completing, reschedule when uncompleting
    try {
      if (reminder && !reminder.isCompleted && notificationIds[id]) {
        // Marking as complete — cancel notification
        await cancelNotification(notificationIds[id]);
        await saveNotificationId(id, null);
      } else if (reminder && reminder.isCompleted) {
        // Uncompleting — reschedule notification if due date is in the future
        const notifId = await scheduleReminderNotification(
          id,
          reminder.title,
          reminder.description || `Due: ${reminder.dueDate.toLocaleString()}`,
          reminder.dueDate,
          reminder.priority,
        );
        if (notifId) {
          await saveNotificationId(id, notifId);
        }
      }
    } catch (e) {
      console.warn("Failed to update notification:", e);
    }
  };

  return (
    <DataContext.Provider
      value={{
        announcements,
        markAnnouncementAsRead,
        events,
        updateEventRSVP,
        reminders,
        addReminder,
        updateReminder,
        deleteReminder,
        toggleReminderComplete,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}
