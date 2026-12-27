import React, { useMemo, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  ScrollView,
  Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useSessions } from '../hooks/useSessions';
import { useBookings } from '../hooks/useBookings';
import { useFilterStore } from '../store/useFilterStore';
import { filterSessions } from '../utils/filterSessions';
import { hasConflict } from '../utils/hasConflict';
import { SessionCard } from '../components/SessionCard';
import { FilterChip } from '../components/FilterChip';
import { StatusView } from '../components/StatusView';
import { Category } from '../types/tutoring';

const CATEGORIES: (Category | 'All')[] = [
  'All',
  'Programming',
  'Math',
  'Science',
  'Languages',
  'Business',
];

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'AppTabs'>;

export const SessionsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { data: sessions = [], isLoading, isError, error, refetch, isRefetching } = useSessions();
  const { data: bookings = [] } = useBookings();

  // Read filter store via selectors (F9)
  const searchQuery = useFilterStore((state) => state.searchQuery);
  const category = useFilterStore((state) => state.category);
  const setSearchQuery = useFilterStore((state) => state.setSearchQuery);
  const setCategory = useFilterStore((state) => state.setCategory);
  const clearFilters = useFilterStore((state) => state.clearFilters);

  // Set of booked session IDs
  const bookedSessionIds = useMemo(
    () => new Set(bookings.map((b) => b.session_id)),
    [bookings]
  );

  // Booked sessions as TutorSession objects for conflict checking
  const bookedSessionsList = useMemo(() => {
    return sessions.filter((s) => bookedSessionIds.has(s.id));
  }, [sessions, bookedSessionIds]);

  // Compute filtered list with useMemo (F19)
  const filteredSessions = useMemo(() => {
    return filterSessions(sessions, searchQuery, category);
  }, [sessions, searchQuery, category]);

  const handleCardPress = useCallback((sessionId: number) => {
    navigation.navigate('SessionDetails', { sessionId });
  }, [navigation]);

  if (isLoading) {
    return <StatusView loading />;
  }

  if (isError) {
    return (
      <StatusView
        error={error instanceof Error ? error.message : 'Failed to load sessions.'}
        onRetry={refetch}
      />
    );
  }

  return (
    <View style={styles.container}>
      {/* Fixed Search & Filter Header (Outside FlatList to prevent keyboard focus loss) */}
      <View style={styles.headerContainer}>
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search by subject or tutor..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {(searchQuery.length > 0 || category !== 'All') && (
            <Pressable onPress={clearFilters} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>Clear</Text>
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContainer}
        >
          {CATEGORIES.map((cat) => (
            <FilterChip
              key={cat}
              label={cat}
              selected={category === cat}
              onPress={() => setCategory(cat)}
            />
          ))}
        </ScrollView>

        <View style={styles.countRow}>
          <Text style={styles.countText}>
            {filteredSessions.length}{' '}
            {filteredSessions.length === 1 ? 'session' : 'sessions'} available
          </Text>
        </View>
      </View>

      {/* Session List */}
      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const isBooked = bookedSessionIds.has(item.id);
          const conflicting = !isBooked && !!hasConflict(item, bookedSessionsList);
          return (
            <SessionCard
              session={item}
              booked={isBooked}
              hasConflict={conflicting}
              onPress={() => handleCardPress(item.id)}
            />
          );
        }}
        ListEmptyComponent={
          <StatusView emptyMessage="No sessions match your search." />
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
  headerContainer: {
    backgroundColor: '#FFFFFF',
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0F172A',
  },
  clearButton: {
    marginLeft: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
  },
  chipsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  countRow: {
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
});
