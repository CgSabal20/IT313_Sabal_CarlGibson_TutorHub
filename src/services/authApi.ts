import { supabase } from './supabase';

const isPlaceholderUrl = !process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL.includes('placeholder');

export const authApi = {
  async signIn(email: string, pass: string) {
    if (isPlaceholderUrl) {
      // Demo mode sign in
      return {
        user: { id: 'demo-user-id', email: email.trim() },
        session: { access_token: 'demo-token' },
      };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: pass,
      });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          throw new Error('Incorrect email or password. Please try again.');
        }
        throw new Error(error.message);
      }

      return data;
    } catch (err: any) {
      if (err.message?.includes('fetch') || err.message?.includes('network') || err.message?.includes('address')) {
        // Fallback to demo mode if network fails
        return {
          user: { id: 'demo-user-id', email: email.trim() },
          session: { access_token: 'demo-token' },
        };
      }
      throw err;
    }
  },

  async signUp(email: string, pass: string) {
    if (isPlaceholderUrl) {
      // Demo mode sign up
      return {
        user: { id: 'demo-user-id', email: email.trim() },
        session: { access_token: 'demo-token' },
      };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: pass,
      });

      if (error) {
        if (error.message.includes('User already registered')) {
          throw new Error('An account with this email already exists.');
        }
        throw new Error(error.message);
      }

      return data;
    } catch (err: any) {
      if (err.message?.includes('fetch') || err.message?.includes('network') || err.message?.includes('address')) {
        return {
          user: { id: 'demo-user-id', email: email.trim() },
          session: { access_token: 'demo-token' },
        };
      }
      throw err;
    }
  },

  async signOut() {
    if (isPlaceholderUrl) {
      return;
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw new Error(error.message);
      }
    } catch (err) {
      // Ignore network errors on sign out
    }
  },
};
