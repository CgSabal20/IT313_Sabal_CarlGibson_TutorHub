import { supabase } from './supabase';
import { Booking, CreateBookingInput } from '../types/tutoring';

// In-memory mock bookings store for offline/demo testing without live backend
let mockBookings: Booking[] = [];

export const bookingsApi = {
  async fetchUserBookings(): Promise<Booking[]> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      return mockBookings;
    }

    const { data, error } = await supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return mockBookings;
    }

    return (data || []) as Booking[];
  },

  async createBooking(input: CreateBookingInput): Promise<Booking> {
    const { data: { session } } = await supabase.auth.getSession();
    const userId = session?.user?.id || 'demo-user-id';

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        session_id: input.session_id,
        student_id: input.student_id,
        topic: input.topic,
        user_id: userId,
        checked_in: false,
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error('You have already booked this session.');
      }
      // Fallback for demo mode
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

    return data as Booking;
  },

  async cancelBooking(bookingId: number): Promise<void> {
    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', bookingId);

    if (error) {
      mockBookings = mockBookings.filter((b) => b.id !== bookingId);
      return;
    }
  },

  async checkInBooking(bookingId: number): Promise<Booking> {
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
  },
};
