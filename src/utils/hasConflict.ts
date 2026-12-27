import { TutorSession } from '../types/tutoring';

/**
 * Converts a 24-hour time string ("HH:MM") into total minutes from midnight.
 */
function timeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

/**
 * Pure function to check if a candidate session conflicts with any existing booked sessions.
 * Two sessions conflict if they are on the same day AND their times overlap:
 * start1 < end2 AND end1 > start2.
 * Sessions that only touch (e.g., 13:00-14:30 and 14:30-16:00) do NOT conflict.
 * Returns the first conflicting session found, or null if no conflict exists.
 */
export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[]
): TutorSession | null {
  if (!candidate || !bookedSessions || bookedSessions.length === 0) {
    return null;
  }

  const candidateStart = timeToMinutes(candidate.start_time);
  const candidateEnd = timeToMinutes(candidate.end_time);

  for (const booked of bookedSessions) {
    // Skip if comparing the same session ID
    if (booked.id === candidate.id) {
      continue;
    }

    if (booked.day === candidate.day) {
      const bookedStart = timeToMinutes(booked.start_time);
      const bookedEnd = timeToMinutes(booked.end_time);

      // Overlap condition: start1 < end2 AND end1 > start2
      if (candidateStart < bookedEnd && candidateEnd > bookedStart) {
        return booked;
      }
    }
  }

  return null;
}
