import { supabase } from './supabase';
import { TutorSession } from '../types/tutoring';
import { STARTER_SESSIONS } from '../data/sessions';

const isPlaceholderUrl = !process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL.includes('placeholder');

export const sessionsApi = {
  async fetchSessions(): Promise<TutorSession[]> {
    if (isPlaceholderUrl) {
      return STARTER_SESSIONS;
    }

    try {
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        return STARTER_SESSIONS;
      }

      if (!data || data.length === 0) {
        return STARTER_SESSIONS;
      }

      return data as TutorSession[];
    } catch (err) {
      return STARTER_SESSIONS;
    }
  },
};
