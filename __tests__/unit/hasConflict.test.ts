import { hasConflict } from '../../src/utils/hasConflict';
import { TutorSession } from '../../src/types/tutoring';

const session1: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz',
  category: 'Programming',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
  description: 'Data structures.',
};

const overlappingMonSession: TutorSession = {
  id: 2,
  subject: 'Calculus 1',
  tutor: 'Miguel Santos',
  category: 'Math',
  day: 'Mon',
  start_time: '15:30',
  end_time: '17:00',
  room: 'Science 201',
  lat: 8.4549,
  lng: 124.6325,
  seats: 8,
  color: '#7C3AED',
  description: 'Calculus.',
};

const touchingMonSession: TutorSession = {
  id: 3,
  subject: 'Physics',
  tutor: 'Carlo Reyes',
  category: 'Science',
  day: 'Mon',
  start_time: '16:30',
  end_time: '18:00',
  room: 'Science 105',
  lat: 8.4549,
  lng: 124.6325,
  seats: 4,
  color: '#16A34A',
  description: 'Physics.',
};

const tuesdaySession: TutorSession = {
  id: 4,
  subject: 'Web Dev',
  tutor: 'Lea Ramos',
  category: 'Programming',
  day: 'Tue',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Lab 1',
  lat: 8.4542,
  lng: 124.6319,
  seats: 6,
  color: '#0891B2',
  description: 'Web dev.',
};

describe('hasConflict', () => {
  it('should return null when bookedSessions list is empty', () => {
    const result = hasConflict(overlappingMonSession, []);
    expect(result).toBeNull();
  });

  it('should detect an overlap conflict on the same day when times intersect', () => {
    const result = hasConflict(overlappingMonSession, [session1]);
    expect(result).not.toBeNull();
    expect(result?.id).toBe(1);
  });

  it('should NOT return a conflict for touching times (e.g. 15:00-16:30 and 16:30-18:00)', () => {
    const result = hasConflict(touchingMonSession, [session1]);
    expect(result).toBeNull();
  });

  it('should NOT return a conflict for sessions on different days', () => {
    const result = hasConflict(tuesdaySession, [session1]);
    expect(result).toBeNull();
  });
});
