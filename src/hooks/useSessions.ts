import { useQuery } from '@tanstack/react-query';
import { fetchSessionsFromSupabase, type SessionRow } from '@/services/sessionsApi';

export const SESSIONS_QUERY_KEY = ['sessions'] as const;

export function useSessions() {
  return useQuery<SessionRow[]>({
    queryKey: SESSIONS_QUERY_KEY,
    queryFn: fetchSessionsFromSupabase,
  });
}