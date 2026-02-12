# Quick Start Guide

## Starting the App

The Expo development server is starting. Once it's ready, you'll see a QR code and options to run the app.

### To Run the App:

1. **On Android Emulator**: Press `a` in the terminal
2. **On iOS Simulator**: Press `i` in the terminal (Mac only)
3. **On Physical Device**: Scan the QR code with Expo Go app

## Default Login Credentials

The app uses mock authentication. Use any email and password to login.

Example:

- **Email**: student@campus.edu
- **Password**: password123

## What's Built

### ✅ Complete Features:

1. **Authentication System**
   - Login screen with email/password
   - User profile in header menu
   - Logout functionality
   - Persistent login state

2. **Announcements Tab** (First tab)
   - View all campus announcements
   - Search by keyword
   - Filter by category (Academic, Administrative, Sports, Other)
   - Priority badges (Normal, Important, Urgent)
   - Mark as read/unread
   - Tap to view full details

3. **Events Tab** (Second tab)
   - View all campus events
   - Search events
   - Filter by category
   - Toggle between "Upcoming" and "All Events"
   - RSVP to events (Going, Interested, Not Going)
   - View event details (date, time, location, organizer)

4. **Reminders Tab** (Third tab)
   - Create personal reminders
   - Set due date and time
   - Choose priority and category
   - Mark as complete/incomplete
   - Delete reminders
   - Filter by Active/All/Completed
   - Overdue warnings
   - Floating action button (FAB) to add new reminders

### 📱 App Navigation:

- **Bottom Tab Bar**: Switch between Announcements, Events, and Reminders
- **Top Header**: User menu with profile and logout
- **Campus Brand Colors**: Maroon (#800000) primary color

### 💾 Data Storage:

- All data persists locally using AsyncStorage
- Mock data included for testing
- Ready for backend API integration

## Testing the App

### Test Announcements:

- View 5 sample announcements with different priorities
- Try filtering by category
- Search for keywords like "registration" or "basketball"
- Tap any announcement to see full details

### Test Events:

- View 5 sample events
- Try RSVP functionality
- Filter by category (Academic, Sports, Social, Career)
- Toggle between "Upcoming" and "All Events"

### Test Reminders:

- Tap the + button to create a reminder
- Fill in title, description, and due date
- Try marking reminders as complete
- Delete reminders by tapping the trash icon
- Filter by Active/Completed

## Troubleshooting

### If the app doesn't start:

```bash
# Clear cache and restart
npx expo start -c
```

### If you see dependency warnings:

```bash
# Update packages
npx expo install --fix
```

### If you get build errors:

```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

## Next Steps

### To customize the app:

1. Edit mock data in `utils/mockData.ts`
2. Change colors in `app/_layout.tsx` (theme object)
3. Add more features to the screens

### To connect to a backend:

1. Replace mock functions in `contexts/DataContext.tsx` with API calls
2. Implement real authentication in `contexts/AuthContext.tsx`
3. Add API configuration in a new `config/api.ts` file

## Files to Know

- `app/login.tsx` - Login screen
- `app/(tabs)/announcements.tsx` - Announcements screen
- `app/(tabs)/events.tsx` - Events screen
- `app/(tabs)/reminders.tsx` - Reminders screen
- `contexts/AuthContext.tsx` - Authentication logic
- `contexts/DataContext.tsx` - Data management
- `types/index.ts` - TypeScript types
- `utils/mockData.ts` - Sample data

Enjoy your Campus Companion app! 🎓
