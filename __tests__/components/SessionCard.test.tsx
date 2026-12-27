import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SessionCard } from '../../src/components/SessionCard';
import { TutorSession } from '../../src/types/tutoring';

const mockSession: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz, BSIT 4',
  category: 'Programming',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'ICT Building, Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
  description: 'Linked lists, stacks, queues, and trees, with worked exercises.',
};

describe('SessionCard component', () => {
  it('renders session subject, tutor name, category, and schedule correctly', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <SessionCard session={mockSession} onPress={onPress} />
    );

    expect(getByText('Data Structures')).toBeTruthy();
    expect(getByText('Ana Cruz, BSIT 4')).toBeTruthy();
    expect(getByText('Programming')).toBeTruthy();
    expect(getByText(/Mon 15:00 - 16:30/)).toBeTruthy();
  });

  it('renders Booked badge when booked prop is true', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <SessionCard session={mockSession} booked={true} onPress={onPress} />
    );

    expect(getByText('Booked')).toBeTruthy();
  });

  it('renders Conflict badge when hasConflict is true and not booked', () => {
    const onPress = jest.fn();
    const { getByText } = render(
      <SessionCard session={mockSession} hasConflict={true} onPress={onPress} />
    );

    expect(getByText('Conflict')).toBeTruthy();
  });

  it('calls onPress callback when card is pressed', () => {
    const onPress = jest.fn();
    const { getByTestId } = render(
      <SessionCard session={mockSession} onPress={onPress} />
    );

    fireEvent.press(getByTestId('session-card-1'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
