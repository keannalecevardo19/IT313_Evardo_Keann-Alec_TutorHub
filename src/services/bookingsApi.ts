import { supabase } from './supabase';

export type BookingRow = {
  id: string;
  user_id: string;
  session_id: string;
  student_id: string;
  student_name: string | null;
  topic: string;
  notes: string | null;
  checked_in: boolean;
  status: 'confirmed' | 'cancelled';
  created_at: string;
};

type DbBookingRow = {
  id: number | string;
  user_id: string;
  session_id: number | string;
  student_id: string;
  topic: string;
  checked_in: boolean;
  created_at: string;
  notes?: string | null;
};

function mapBookingRow(row: DbBookingRow): BookingRow {
  return {
    id: String(row.id),
    user_id: row.user_id,
    session_id: String(row.session_id),
    student_id: row.student_id,
    student_name: row.student_id || 'Student',
    topic: row.topic,
    notes: row.notes ?? null,
    checked_in: Boolean(row.checked_in),
    status: 'confirmed',
    created_at: row.created_at,
  };
}

export async function fetchMyBookingsFromSupabase(
  userId: string
): Promise<BookingRow[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('id, user_id, session_id, student_id, topic, checked_in, created_at, notes')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return ((data ?? []) as DbBookingRow[]).map(mapBookingRow);
}

export type CreateBookingInput = {
  userId?: string;
  sessionId: string | number;
  studentName: string;
  notes?: string;
};

export async function createBookingInSupabase(
  input: CreateBookingInput
): Promise<BookingRow> {
  const numericSessionId = Number(input.sessionId);
  if (!Number.isFinite(numericSessionId)) {
    throw new Error(`Invalid session_id: ${String(input.sessionId)}`);
  }

  let resolvedUserId = input.userId;
  if (!resolvedUserId) {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) throw new Error('You must be signed in to book a session.');
    resolvedUserId = user.id;
  }

  const trimmedName = input.studentName.trim();
  const trimmedNotes = input.notes?.trim() ?? '';

  const payload = {
    user_id: resolvedUserId,
    session_id: numericSessionId,
    student_id: trimmedName || resolvedUserId,
    topic: trimmedNotes || 'Tutoring session',
    notes: trimmedNotes || null,
  };

  const { data, error } = await supabase
    .from('bookings')
    .insert(payload)
    .select('id, user_id, session_id, student_id, topic, checked_in, created_at, notes')
    .single();

  if (error) {
    throw error;
  }

  return mapBookingRow(data as DbBookingRow);
}

export async function cancelBookingInSupabase(
  bookingId: string | number
): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  if (error) {
    throw error;
  }
}

export const fetchMyBookings = fetchMyBookingsFromSupabase;