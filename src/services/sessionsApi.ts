import { supabase } from './supabase';
import { TutorSession } from '../types/tutoring';
import { STARTER_SESSIONS } from '../data/sessions';

export const sessionsApi = {
  async fetchSessions(): Promise<TutorSession[]> {
    try {
      const { data, error } = await supabase
        .from('sessions')
        .select('*')
        .order('id', { ascending: true });

      if (error) {
        // Fallback to starter sessions if table does not exist or network fails in local preview
        if (error.code === 'PGRST116' || error.message.includes('fetch')) {
          return STARTER_SESSIONS;
        }
        throw new Error(error.message);
      }

      if (!data || data.length === 0) {
        return STARTER_SESSIONS;
      }

      return data as TutorSession[];
    } catch (err) {
      // In offline / fallback mode when URL is placeholder
      if (process.env.EXPO_PUBLIC_SUPABASE_URL === undefined) {
        return STARTER_SESSIONS;
      }
      throw err;
    }
  },
};
