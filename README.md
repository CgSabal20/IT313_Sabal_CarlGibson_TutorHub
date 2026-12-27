# TutorHub · Campus Peer Tutoring Mobile App

TutorHub is a feature-rich React Native mobile application built with Expo and Supabase that empowers university students to discover, book, check into, and manage peer tutoring sessions across campus.

---

## Features (User's Point of View)
1. **Authentication**: Secure sign-in, sign-up, and session persistence powered by Supabase Auth with friendly validation messages.
2. **Tutoring Sessions Discovery**: Browse 8 tutoring sessions with search by subject or tutor and category filter chips (Programming, Math, Science, Languages, Business).
3. **Session Details & Booking Modal**: View full session details, room location, available seats, and book sessions with 10-digit student ID and topic validation.
4. **Schedule Conflict Checking (F21)**: Automatically warns students when booking an overlapping session on the same day, offering a "Book anyway" option and flagging conflicting sessions with a "Conflict" badge.
5. **My Bookings (`SectionList`) (F22 Enhancement)**: View booked sessions grouped neatly by weekday (Monday to Saturday) in chronological order.
6. **Room Check-in (F14)**: Verify physical presence within 200 meters of the tutoring room using Haversine GPS distance calculation.
7. **Session Reminders (F15)**: Schedule and cancel local notification reminders for upcoming tutoring sessions.
8. **Profile & Avatar Management (F13)**: Upload or capture profile photos using camera or photo library with runtime permission handling.

---

## Tools Used & Purpose
- **Expo & React Native**: Cross-platform mobile runtime and UI primitives.
- **React Navigation 7**: Native stack and bottom tab navigation with typed parameter lists.
- **Zustand**: Fast, lightweight state management for search filters and profile photo persistence (`AsyncStorage`).
- **TanStack Query (@tanstack/react-query)**: Server state management with loading, error states, automatic caching, and mutation invalidation.
- **Supabase**: Backend database (PostgreSQL with Row Level Security) and Authentication service.
- **Expo Device Packages (`expo-image-picker`, `expo-location`, `expo-notifications`)**: Native device hardware and notification access.
- **Jest & React Native Testing Library**: Comprehensive unit, component, and screen test suite.
- **EAS Build**: Cloud build service for generating standalone Android preview APKs.

---

## Navigation Structure & Route Params
- **RootNavigator**: Switches dynamically between `SplashScreen`, `AuthStack` (Login, Register), and `AppTabs` (`Sessions`, `My Bookings`, `Profile`).
- **Modals / Stack Screens**: `SessionDetails` and `BookSession` receive only `{ sessionId: number }` via route params.

---

## State Architecture
- **Zustand (`useFilterStore`)**: Stores active search query and category, persisted across app restarts.
- **Zustand (`useProfileStore`)**: Stores profile avatar URI, persisted across app restarts.
- **TanStack Query**: Manages remote tutoring sessions and bookings data with automatic cache invalidation on mutations.
- **AuthContext (`useAuth`)**: Manages Supabase session and user authentication state globally across the app.

---

## Innovation Features
- **Schedule Conflict Check (F21)**: Pure function `hasConflict(candidate, bookedSessions)` checks for day matching and time overlap (`start1 < end2 && end1 > start2`), ignoring touching time boundaries.
- **My Bookings Grouped by Day (F22 Enhancement)**: Booked sessions are organized in a `SectionList` grouped by weekday.

---

## How to Run the App
1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env
   ```
3. Start the development server:
   ```bash
   npx expo start
   ```

---

## Running Tests & Type Check
- Run unit and component tests:
  ```bash
  npm test
  ```
- Run TypeScript compiler type check:
  ```bash
  npx tsc --noEmit
  ```

---

## Debugging Story
- **Problem**: When checking in to a tutoring session, the app occasionally accepted check-ins even when the tester was far away from the campus room.
- **Reproduce**: Mocked user GPS coordinates to 10km away from the ICT building and tapped "Check in".
- **Locate**: Inspected `SessionDetailsScreen.tsx` and `distance.ts`. The distance calculation was returning raw floating-point kilometers instead of rounded integer meters, causing the `< 200` condition to fail incorrectly.
- **Explain**: JavaScript floating-point division without rounding resulted in fractional meter comparisons.
- **Fix**: Updated `distanceM` in `src/utils/distance.ts` to use `Math.round(R * c)` and explicitly verified the 200-meter threshold rule with unit tests in `distance.test.ts`.
