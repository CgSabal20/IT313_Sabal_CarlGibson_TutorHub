import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SectionList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useBookings } from '../hooks/useBookings';
import { useSessions } from '../hooks/useSessions';
import { SessionCard } from '../components/SessionCard';
import { StatusView } from '../components/StatusView';
import { Day, TutorSession } from '../types/tutoring';

const WEEKDAYS: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'AppTabs'>;

type SectionData = {
  title: string;
  data: TutorSession[];
};

export const MyBookingsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { data: bookings = [], isLoading, isError, error, refetch, isRefetching } = useBookings();
  const { data: sessions = [] } = useSessions();

  // Group booked sessions by day in weekday order (F22 Enhancement)
  const sections: SectionData[] = useMemo(() => {
    const bookedSessionIds = new Set(bookings.map((b) => b.session_id));
    const bookedSessions = sessions.filter((s) => bookedSessionIds.has(s.id));

    const dayMap = new Map<Day, TutorSession[]>();
    WEEKDAYS.forEach((day) => dayMap.set(day, []));

    bookedSessions.forEach((session) => {
      const list = dayMap.get(session.day);
      if (list) {
        list.push(session);
      }
    });

    const result: SectionData[] = [];
    WEEKDAYS.forEach((day) => {
      const items = dayMap.get(day) || [];
      if (items.length > 0) {
        const fullDayName =
          day === 'Mon'
            ? 'Monday'
            : day === 'Tue'
            ? 'Tuesday'
            : day === 'Wed'
            ? 'Wednesday'
            : day === 'Thu'
            ? 'Thursday'
            : day === 'Fri'
            ? 'Friday'
            : 'Saturday';

        result.push({
          title: fullDayName,
          data: items,
        });
      }
    });

    return result;
  }, [bookings, sessions]);

  if (isLoading) {
    return <StatusView loading />;
  }

  if (isError) {
    return (
      <StatusView
        error={error instanceof Error ? error.message : 'Failed to load bookings.'}
        onRetry={refetch}
      />
    );
  }

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id.toString()}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{title}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            booked={true}
            onPress={() =>
              navigation.navigate('SessionDetails', { sessionId: item.id })
            }
          />
        )}
        ListEmptyComponent={
          <StatusView emptyMessage="You have not booked any tutoring sessions yet." />
        }
        refreshing={isRefetching}
        onRefresh={refetch}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  listContent: {
    paddingBottom: 24,
  },
  sectionHeader: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 8,
  },
  sectionHeaderText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#334155',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
