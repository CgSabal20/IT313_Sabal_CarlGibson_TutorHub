import { filterSessions } from '../../src/utils/filterSessions';
import { TutorSession } from '../../src/types/tutoring';

const mockSessions: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Cruz, BSIT 4',
    category: 'Programming',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'ICT Lab 2',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
    description: 'Linked lists and trees.',
  },
  {
    id: 2,
    subject: 'Calculus 1',
    tutor: 'Miguel Santos, BSCE 3',
    category: 'Math',
    day: 'Mon',
    start_time: '15:30',
    end_time: '17:00',
    room: 'Science 201',
    lat: 8.4549,
    lng: 124.6325,
    seats: 8,
    color: '#7C3AED',
    description: 'Limits and derivatives.',
  },
  {
    id: 3,
    subject: 'Web Development',
    tutor: 'Lea Ramos, BSIT 3',
    category: 'Programming',
    day: 'Tue',
    start_time: '13:00',
    end_time: '14:30',
    room: 'ICT Lab 1',
    lat: 8.4542,
    lng: 124.6319,
    seats: 6,
    color: '#0891B2',
    description: 'HTML, CSS, JS.',
  },
];

describe('filterSessions', () => {
  it('should filter sessions by subject search query case-insensitively', () => {
    const result = filterSessions(mockSessions, 'calculus', 'All');
    expect(result).toHaveLength(1);
    expect(result[0].subject).toBe('Calculus 1');
  });

  it('should filter sessions by tutor name case-insensitively', () => {
    const result = filterSessions(mockSessions, 'ana', 'All');
    expect(result).toHaveLength(1);
    expect(result[0].tutor).toBe('Ana Cruz, BSIT 4');
  });

  it('should filter sessions by category', () => {
    const result = filterSessions(mockSessions, '', 'Programming');
    expect(result).toHaveLength(2);
    expect(result.map((s) => s.id)).toEqual([1, 3]);
  });

  it('should filter sessions by both search query and category combined', () => {
    const result = filterSessions(mockSessions, 'web', 'Programming');
    expect(result).toHaveLength(1);
    expect(result[0].subject).toBe('Web Development');
  });
});
