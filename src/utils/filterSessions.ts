import type { Session } from '../data/sessions';

export type SessionFilterOptions = {
  query?: string;
  category?: string;
  day?: string;
};

export function filterSessions(
  items: Session[],
  { query = '', category = 'All', day = 'All' }: SessionFilterOptions
): Session[] {
  const q = query.trim().toLowerCase();

  return items.filter((s) => {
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