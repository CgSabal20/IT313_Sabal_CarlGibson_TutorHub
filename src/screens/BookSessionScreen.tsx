import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { useSessions } from '../hooks/useSessions';
import { useBookings, useBookSession } from '../hooks/useBookings';
import { hasConflict } from '../utils/hasConflict';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';

type RouteProps = RouteProp<RootStackParamList, 'BookSession'>;

export const BookSessionScreen: React.FC = () => {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation();
  const { sessionId } = route.params;

  const { data: sessions = [] } = useSessions();
  const { data: bookings = [] } = useBookings();
  const bookMutation = useBookSession();

  const [studentId, setStudentId] = useState('');
  const [topic, setTopic] = useState('');

  const [studentIdError, setStudentIdError] = useState('');
  const [topicError, setTopicError] = useState('');

  const session = sessions.find((s) => s.id === sessionId);

  // Booked sessions as TutorSession objects for conflict check
  const bookedSessionsList = useMemo(() => {
    const bookedIds = new Set(bookings.map((b) => b.session_id));
    return sessions.filter((s) => bookedIds.has(s.id));
  }, [sessions, bookings]);

  // Check for conflict (F21)
  const conflictingSession = useMemo(() => {
    if (!session) return null;
    return hasConflict(session, bookedSessionsList);
  }, [session, bookedSessionsList]);

  const validate = (): boolean => {
    let valid = true;

    // Student ID validation: exactly 10 digits
    const cleanedId = studentId.trim();
    if (!/^\d{10}$/.test(cleanedId)) {
      setStudentIdError('Student ID must be exactly 10 digits.');
      valid = false;
    } else {
      setStudentIdError('');
    }

    // Topic validation: at least 5 characters
    const cleanedTopic = topic.trim();
    if (cleanedTopic.length < 5) {
      setTopicError('Topic must be at least 5 characters long.');
      valid = false;
    } else {
      setTopicError('');
    }

    return valid;
  };

  const handleSubmit = async () => {
    if (!validate() || !session) return;

    try {
      await bookMutation.mutateAsync({
        session_id: session.id,
        student_id: studentId.trim(),
        topic: topic.trim(),
      });

      Alert.alert(
        'Booking Confirmed',
        `Successfully booked ${session.subject}!`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('Booking Failed', err.message || 'An error occurred while booking.');
    }
  };

  if (!session) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Session not found.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.headerTitle}>Book Tutoring Session</Text>
        <Text style={styles.sessionSubhead}>
          {session.subject} with {session.tutor}
        </Text>

        {/* Conflict Warning Box (F21) */}
        {conflictingSession && (
          <View style={styles.conflictBox}>
            <Text style={styles.conflictTitle}>⚠️ Schedule Conflict Warning</Text>
            <Text style={styles.conflictText}>
              This session overlaps with your booked session{' '}
              <Text style={styles.boldText}>{conflictingSession.subject}</Text> (
              {conflictingSession.day} {conflictingSession.start_time} -{' '}
              {conflictingSession.end_time}).
            </Text>
          </View>
        )}

        <View style={styles.formCard}>
          <FormField
            label="Student ID (10 digits)"
            value={studentId}
            onChangeText={(val) => {
              setStudentId(val);
              if (studentIdError) setStudentIdError('');
            }}
            keyboardType="number-pad"
            maxLength={10}
            placeholder="e.g. 2023301234"
            error={studentIdError}
          />

          <FormField
            label="Topic / Questions"
            value={topic}
            onChangeText={(val) => {
              setTopic(val);
              if (topicError) setTopicError('');
            }}
            placeholder="e.g. Need help with Binary Search Trees"
            multiline
            numberOfLines={3}
            error={topicError}
          />

          <PrimaryButton
            title={conflictingSession ? 'Book Anyway' : 'Confirm Booking'}
            onPress={handleSubmit}
            loading={bookMutation.isPending}
            variant={conflictingSession ? 'secondary' : 'primary'}
            style={styles.submitButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 16,
    color: '#DC2626',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  sessionSubhead: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 4,
    marginBottom: 16,
  },
  conflictBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  conflictTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991B1B',
    marginBottom: 4,
  },
  conflictText: {
    fontSize: 13,
    color: '#7F1D1D',
    lineHeight: 18,
  },
  boldText: {
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  submitButton: {
    marginTop: 12,
  },
});
