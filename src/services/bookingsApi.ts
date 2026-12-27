import { supabase } from './supabase';
import { Booking, CreateBookingInput } from '../types/tutoring';

export const bookingsApi = {
  async fetchUserBookings(): Promise<Booking[]> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        return [];
      }

      return (data || []) as Booking[];
    } catch (err) {
      return [];
    }
  },

  async createBooking(input: CreateBookingInput): Promise<Booking> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      throw new Error('You must be signed in to book a session.');
    }

    const userId = session.user.id;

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
      throw new Error(error.message);
    }

    return data as Booking;
  },

  async cancelBooking(bookingId: number): Promise<void> {
    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', bookingId);

    if (error) {
      throw new Error(error.message);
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
      throw new Error(error.message);
    }

    return data as Booking;
  },
};
