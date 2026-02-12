import { Announcement, Event, User } from "../types";

// Mock user for development
export const mockUser: User = {
  id: "1",
  email: "student@campus.edu",
  name: "John Doe",
  studentId: "STU12345",
  major: "Computer Science",
  year: 3,
  role: "student",
};

// Mock announcements
export const mockAnnouncements: Announcement[] = [
  {
    id: "1",
    title: "Campus Wi-Fi Maintenance",
    content:
      "The campus Wi-Fi will undergo scheduled maintenance on Saturday, Feb 15th from 2 AM to 6 AM. Services may be intermittent during this time.",
    datePosted: new Date("2026-02-10T09:00:00"),
    category: "Administrative",
    priority: "Important",
    isRead: false,
  },
  {
    id: "2",
    title: "Spring Registration Opens",
    content:
      "Spring semester registration is now open! Log into the student portal to register for your classes. Early registration ends on February 28th.",
    datePosted: new Date("2026-02-09T10:30:00"),
    category: "Academic",
    priority: "Urgent",
    isRead: false,
  },
  {
    id: "3",
    title: "Basketball Game This Friday",
    content:
      "Come support our team! Home game against State University this Friday at 7 PM in the main gymnasium. Student tickets are free with ID.",
    datePosted: new Date("2026-02-08T14:00:00"),
    category: "Sports",
    priority: "Normal",
    isRead: false,
  },
  {
    id: "4",
    title: "Library Extended Hours",
    content:
      "Starting next week, the main library will be open until midnight Monday through Thursday to accommodate midterm studying.",
    datePosted: new Date("2026-02-07T08:00:00"),
    category: "Academic",
    priority: "Normal",
    isRead: false,
  },
  {
    id: "5",
    title: "Financial Aid Workshop",
    content:
      "Join us for a financial aid workshop covering scholarships, grants, and loan options. February 20th at 3 PM in Student Center Room 201.",
    datePosted: new Date("2026-02-06T11:00:00"),
    category: "Administrative",
    priority: "Normal",
    isRead: false,
  },
];

// Mock events
export const mockEvents: Event[] = [
  {
    id: "1",
    name: "Career Fair 2026",
    description:
      "Annual career fair featuring over 100 companies recruiting for internships and full-time positions. Dress professionally and bring copies of your resume.",
    startDate: new Date("2026-02-25T09:00:00"),
    endDate: new Date("2026-02-25T16:00:00"),
    location: "Student Center Grand Ballroom",
    category: "Career",
    organizer: "Career Services",
    rsvpStatus: null,
  },
  {
    id: "2",
    name: "Valentine's Day Dance",
    description:
      "Join us for an evening of music, dancing, and refreshments. Tickets are $5 at the door or $3 with advance purchase.",
    startDate: new Date("2026-02-14T19:00:00"),
    endDate: new Date("2026-02-14T23:00:00"),
    location: "Campus Recreation Center",
    category: "Social",
    organizer: "Student Activities Board",
    rsvpStatus: null,
  },
  {
    id: "3",
    name: "Guest Lecture: AI Ethics",
    description:
      "Dr. Sarah Chen from MIT will discuss ethical considerations in artificial intelligence development. Q&A session to follow.",
    startDate: new Date("2026-02-18T15:00:00"),
    endDate: new Date("2026-02-18T17:00:00"),
    location: "Engineering Building Auditorium",
    category: "Academic",
    organizer: "Computer Science Department",
    rsvpStatus: null,
  },
  {
    id: "4",
    name: "Intramural Soccer Tournament",
    description:
      "Registration deadline is February 12th. Games begin February 19th. Form your team of 8-12 players and sign up at the rec center.",
    startDate: new Date("2026-02-19T16:00:00"),
    endDate: new Date("2026-02-19T20:00:00"),
    location: "Campus Athletic Fields",
    category: "Sports",
    organizer: "Campus Recreation",
    rsvpStatus: null,
  },
  {
    id: "5",
    name: "Study Abroad Info Session",
    description:
      "Learn about exciting study abroad opportunities for next year. Representatives from partner universities will be available.",
    startDate: new Date("2026-02-21T18:00:00"),
    endDate: new Date("2026-02-21T20:00:00"),
    location: "International Center",
    category: "Academic",
    organizer: "Office of International Programs",
    rsvpStatus: null,
  },
];
