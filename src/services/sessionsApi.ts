import { supabase } from './supabase';

export type SessionRow = {
  id: string | number;
  title?: string | null;
  subject?: string | null;
  category?: string | null;
  description?: string | null;
  tutor?: string | null;
  tutor_name?: string | null;
  day?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  schedule?: string | null;
  price?: number | string | null;
};

export async function fetchSessionsFromSupabase(): Promise<SessionRow[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('id, subject, tutor, category, description, day, start_time, end_time')
    .order('id', { ascending: true });

  if (error) {
    throw error;
  }

  return ((data ?? []) as SessionRow[]).map((row) => ({
    ...row,
    title: row.title ?? row.subject ?? null,
    tutor_name: row.tutor ?? null,
    schedule:
      row.schedule ??
      ([row.day, row.start_time && row.end_time ? `${row.start_time} - ${row.end_time}` : row.start_time]
        .filter(Boolean)
        .join(' • ') || null),
  }));
}