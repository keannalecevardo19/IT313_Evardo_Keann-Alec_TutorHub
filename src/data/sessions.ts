export type Session = {
  id: string | number;
  subject: string;
  tutor: string;
  category: string;
  day: string;
  start_time: string;
  end_time: string;
};

export const sessions: Session[] = [
  {
    id: 1,
    subject: 'Calculus I',
    tutor: 'Dr. Elena Santos',
    category: 'Mathematics',
    day: 'Mon',
    start_time: '09:00 AM',
    end_time: '10:30 AM',
  },
  {
    id: 2,
    subject: 'Data Structures & Algorithms',
    tutor: 'Marco Reyes',
    category: 'Computer Science',
    day: 'Tue',
    start_time: '01:00 PM',
    end_time: '02:30 PM',
  },
  {
    id: 3,
    subject: 'General Physics',
    tutor: 'Prof. Hannah Lim',
    category: 'Science',
    day: 'Wed',
    start_time: '10:00 AM',
    end_time: '11:30 AM',
  },
  {
    id: 4,
    subject: 'Technical Writing',
    tutor: 'Claire Mendoza',
    category: 'Communication',
    day: 'Thu',
    start_time: '03:00 PM',
    end_time: '04:00 PM',
  },
  {
    id: 5,
    subject: 'Linear Algebra',
    tutor: 'Dr. Elena Santos',
    category: 'Mathematics',
    day: 'Fri',
    start_time: '01:30 PM',
    end_time: '03:00 PM',
  },
];

export function getSessionById(sessionId: string | number): Session | undefined {
  return sessions.find((s) => String(s.id) === String(sessionId));
}