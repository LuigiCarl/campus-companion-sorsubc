// User Types
export type UserRole = "student" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  studentId?: string;
  major?: string;
  year?: number;
  role: UserRole;
  profileImage?: string; // local URI or base64
}

// Announcement Types
export type AnnouncementCategory =
  | "Academic"
  | "Administrative"
  | "Sports"
  | "Other";
export type PriorityLevel = "Normal" | "Important" | "Urgent";

export interface Announcement {
  id: string;
  title: string;
  content: string;
  datePosted: Date;
  category: AnnouncementCategory;
  priority: PriorityLevel;
  isRead?: boolean;
}

// Event Types
export type EventCategory =
  | "Academic"
  | "Sports"
  | "Social"
  | "Career"
  | "Other";
export type RSVPStatus = "attending" | "interested" | "not-attending" | null;

export interface Event {
  id: string;
  name: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location: string;
  category: EventCategory;
  organizer: string;
  imageUrl?: string;
  rsvpStatus?: RSVPStatus;
}

// Reminder Types
export type ReminderCategory =
  | "Assignment"
  | "Exam"
  | "Meeting"
  | "Personal"
  | "Other";

export interface Reminder {
  id: string;
  title: string;
  description?: string;
  dueDate: Date;
  priority: PriorityLevel;
  category: ReminderCategory;
  isCompleted: boolean;
  createdAt: Date;
}
