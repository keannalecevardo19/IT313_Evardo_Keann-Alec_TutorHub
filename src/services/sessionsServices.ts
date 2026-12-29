import { getSessionById, sessions, type Session } from '../data/sessions';

export type SessionsFilter = {
  query?: string;
  category?: string;
  day?: string;
};

export async function listSessions(filter?: SessionsFilter): Promise<Session[]> {
  const q = filter?.query?.trim().toLowerCase() ?? '';
  const category = filter?.category ?? 'All';
  const day = filter?.day ?? 'All';

  return sessions.filter((s) => {
    const matchesCategory = category === 'All' || s.category === category;
    const matchesDay = day === 'All' || s.day === day;
    const matchesQuery =
      !q ||
      s.subject.toLowerCase().includes(q) ||
      s.tutor.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q);
    return matchesCategory && matchesDay && matchesQuery;
  });
}

export async function getSessionDetails(
  sessionId: string | number
): Promise<Session | undefined> {
  return getSessionById(sessionId);
}