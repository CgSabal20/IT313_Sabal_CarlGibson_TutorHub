import { supabase } from './supabase';
import { Booking, CreateBookingInput } from '../types/tutoring';

const isPlaceholderUrl = !process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL.includes('placeholder');

// In-memory mock bookings store for offline/demo testing without live backend
let mockBookings: Booking[] = [];

export const bookingsApi = {
  async fetchUserBookings(): Promise<Booking[]> {
    if (isPlaceholderUrl) {
      return mockBookings;
    }

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        return mockBookings;
      }

      return (data || []) as Booking[];
    } catch (err) {
      return mockBookings;
    }
  },

  async createBooking(input: CreateBookingInput): Promise<Booking> {
    const userId = 'demo-user-id';

    if (isPlaceholderUrl) {
      // Check if already booked in mock
      const existing = mockBookings.find((b) => b.session_id === input.session_id);
      if (existing) {
        throw new Error('You have already booked this session.');
      }

      const newBooking: Booking = {
        id: Date.now(),
        user_id: userId,
        session_id: input.session_id,
        student_id: input.student_id,
        topic: input.topic,
        checked_in: false,
        created_at: new Date().toISOString(),
      };
      mockBookings.push(newBooking);
      return newBooking;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const currentUserId = session?.user?.id || userId;

      const { data, error } = await supabase
        .from('bookings')
        .insert({
          session_id: input.session_id,
          student_id: input.student_id,
          topic: input.topic,
          user_id: currentUserId,
          checked_in: false,
        })
        .select()
        .single();

      if (error) {
        if (error.code === '23505') {
          throw new Error('You have already booked this session.');
        }
        throw new Error(error.message);
      }

      return data as Booking;
    } catch (err: any) {
      // Fallback for demo mode if network request fails
      const existing = mockBookings.find((b) => b.session_id === input.session_id);
      if (existing) {
        throw new Error('You have already booked this session.');
      }
      const newBooking: Booking = {
        id: Date.now(),
        user_id: userId,
        session_id: input.session_id,
        student_id: input.student_id,
        topic: input.topic,
        checked_in: false,
        created_at: new Date().toISOString(),
      };
      mockBookings.push(newBooking);
      return newBooking;
    }
  },

  async cancelBooking(bookingId: number): Promise<void> {
    if (isPlaceholderUrl) {
      mockBookings = mockBookings.filter((b) => b.id !== bookingId);
      return;
    }

    try {
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', bookingId);

      if (error) {
        mockBookings = mockBookings.filter((b) => b.id !== bookingId);
      }
    } catch (err) {
      mockBookings = mockBookings.filter((b) => b.id !== bookingId);
    }
  },

  async checkInBooking(bookingId: number): Promise<Booking> {
    if (isPlaceholderUrl) {
      const idx = mockBookings.findIndex((b) => b.id === bookingId);
      if (idx !== -1) {
        mockBookings[idx].checked_in = true;
        return mockBookings[idx];
      }
      throw new Error('Booking not found.');
    }

    try {
      const { data, error } = await supabase
        .from('bookings')
        .update({ checked_in: true })
        .eq('id', bookingId)
        .select()
        .single();

      if (error) {
        const idx = mockBookings.findIndex((b) => b.id === bookingId);
        if (idx !== -1) {
          mockBookings[idx].checked_in = true;
          return mockBookings[idx];
        }
        throw new Error(error.message);
      }

      return data as Booking;
    } catch (err: any) {
      const idx = mockBookings.findIndex((b) => b.id === bookingId);
      if (idx !== -1) {
        mockBookings[idx].checked_in = true;
        return mockBookings[idx];
      }
      throw err;
    }
  },
};
