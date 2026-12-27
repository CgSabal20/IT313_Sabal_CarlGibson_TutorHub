import { useQuery } from '@tanstack/react-query';
import { sessionsApi } from '../services/sessionsApi';
import { TutorSession } from '../types/tutoring';

export function useSessions() {
  return useQuery<TutorSession[]>({
    queryKey: ['sessions'],
    queryFn: () => sessionsApi.fetchSessions(),
    staleTime: 1000 * 60 * 5,
  });
}
