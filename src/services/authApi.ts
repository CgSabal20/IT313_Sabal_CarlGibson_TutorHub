import { supabase } from './supabase';

export const authApi = {
  async signIn(email: string, pass: string) {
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
  },

  async signUp(email: string, pass: string) {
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
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  },
};
