import { supabase } from './supabase';

export type SessionRecord = Record<string, unknown>;

export async function fetchSessions(): Promise<SessionRecord[]> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*');

  if (error) {
    console.error('Supabase fetchSessions error:', error);
    throw new Error(`${error.message} (code: ${error.code ?? 'none'})`);
  }

  return data ?? [];
}

export async function fetchSessionById(id: string): Promise<SessionRecord | null> {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Supabase fetchSessionById error:', error);
    throw new Error(`${error.message} (code: ${error.code ?? 'none'})`);
  }

  return data;
}

export default fetchSessions;