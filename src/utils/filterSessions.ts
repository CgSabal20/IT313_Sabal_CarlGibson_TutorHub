import { TutorSession } from '../types/tutoring';

/**
 * Pure function to filter tutoring sessions by search query and category.
 * Searches subject and tutor name without regard to case.
 * Category 'All' or empty matches all categories.
 */
export function filterSessions(
  sessions: TutorSession[],
  query: string,
  category: string
): TutorSession[] {
  const normalizedQuery = query.trim().toLowerCase();

  return sessions.filter((session) => {
    const matchesCategory =
      !category || category === 'All' || session.category === category;

    const matchesQuery =
      !normalizedQuery ||
      session.subject.toLowerCase().includes(normalizedQuery) ||
      session.tutor.toLowerCase().includes(normalizedQuery);

    return matchesCategory && matchesQuery;
  });
}
