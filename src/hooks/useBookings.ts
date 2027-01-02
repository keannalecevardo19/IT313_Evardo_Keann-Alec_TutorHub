import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  cancelBookingInSupabase,
  createBookingInSupabase,
  fetchMyBookings,
  type BookingRow,
} from '@/services/bookingsApi';

export const bookingsQueryKey = (userId: string | undefined) =>
  ['bookings', userId ?? 'anonymous'] as const;

export function useMyBookings(userId: string | undefined) {
  return useQuery<BookingRow[]>({
    queryKey: bookingsQueryKey(userId),
    queryFn: () => fetchMyBookings(userId!),
    enabled: Boolean(userId),
  });
}

export function useCreateBooking(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: {
      sessionId: string | number;
      studentName: string;
      notes?: string;
    }) => {
      if (!userId) {
        throw new Error('You must be signed in to book a session.');
      }
      return createBookingInSupabase({
        userId,
        sessionId: params.sessionId,
        studentName: params.studentName,
        notes: params.notes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingsQueryKey(userId) });
    },
  });
}

export function useCancelBooking(userId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (bookingId: string) => cancelBookingInSupabase(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingsQueryKey(userId) });
    },
  });
}