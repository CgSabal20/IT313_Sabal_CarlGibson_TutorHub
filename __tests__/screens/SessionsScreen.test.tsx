import React from 'react';
import { render } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionsScreen } from '../../src/screens/SessionsScreen';
import { sessionsApi } from '../../src/services/sessionsApi';
import { bookingsApi } from '../../src/services/bookingsApi';

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: jest.fn() }),
}));

// Mock services
jest.mock('../../src/services/sessionsApi');
jest.mock('../../src/services/bookingsApi');

const mockSessions = [
  {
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
    description: 'Linked lists and trees.',
  },
];

describe('SessionsScreen', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });
    jest.clearAllMocks();
  });

  it('renders loaded sessions data correctly when service succeeds', async () => {
    (sessionsApi.fetchSessions as jest.Mock).mockResolvedValue(mockSessions);
    (bookingsApi.fetchUserBookings as jest.Mock).mockResolvedValue([]);

    const { findByText } = render(
      <QueryClientProvider client={queryClient}>
        <SessionsScreen />
      </QueryClientProvider>
    );

    expect(await findByText('Data Structures')).toBeTruthy();
    expect(await findByText('Ana Cruz')).toBeTruthy();
  });

  it('renders error view with retry button when service throws an error', async () => {
    (sessionsApi.fetchSessions as jest.Mock).mockRejectedValue(
      new Error('Network error: Airplane mode enabled.')
    );
    (bookingsApi.fetchUserBookings as jest.Mock).mockResolvedValue([]);

    const { findByText } = render(
      <QueryClientProvider client={queryClient}>
        <SessionsScreen />
      </QueryClientProvider>
    );

    expect(await findByText('Unable to Load Data')).toBeTruthy();
    expect(await findByText('Network error: Airplane mode enabled.')).toBeTruthy();
    expect(await findByText('Retry')).toBeTruthy();
  });
});
