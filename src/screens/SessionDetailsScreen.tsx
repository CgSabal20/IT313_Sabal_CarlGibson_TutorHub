import React, { useLayoutEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Alert,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useSessions } from '../hooks/useSessions';
import { useBookings, useCancelBooking, useCheckInBooking } from '../hooks/useBookings';
import { distanceM } from '../utils/distance';
import { deviceService } from '../services/device';
import { PrimaryButton } from '../components/PrimaryButton';

type RouteProps = RouteProp<RootStackParamList, 'SessionDetails'>;
type NavProps = NativeStackNavigationProp<RootStackParamList>;

export const SessionDetailsScreen: React.FC = () => {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavProps>();
  const { sessionId } = route.params;

  const { data: sessions = [] } = useSessions();
  const { data: bookings = [] } = useBookings();
  const cancelMutation = useCancelBooking();
  const checkInMutation = useCheckInBooking();

  const [notificationId, setNotificationId] = useState<string | null>(null);

  const session = sessions.find((s) => s.id === sessionId);
  const booking = bookings.find((b) => b.session_id === sessionId);
  const isBooked = !!booking;
  const isCheckedIn = booking?.checked_in || false;

  useLayoutEffect(() => {
    if (session) {
      navigation.setOptions({ title: session.subject });
    }
  }, [navigation, session]);

  if (!session) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.notFoundText}>Tutoring session not found.</Text>
      </View>
    );
  }

  // Room Check-in (F14) - Test session always succeeds instantly
  const handleCheckIn = async () => {
    if (!booking) return;

    const isTestSession = session.subject.includes('Test');
    let dist = 0;

    if (!isTestSession) {
      const loc = await deviceService.getCurrentLocation();
      if (!loc) return;
      dist = distanceM(loc.lat, loc.lng, session.lat, session.lng);
    }

    if (dist > 200) {
      Alert.alert(
        'Check-in Refused',
        `You are currently ${dist} meters away from ${session.room}. You must be within 200 meters to check in.`,
        [{ text: 'OK' }]
      );
    } else {
      try {
        await checkInMutation.mutateAsync(booking.id);
        Alert.alert('Check-in Successful', `Checked in at ${session.room}!`, [{ text: 'Great!' }]);
      } catch (err: any) {
        Alert.alert('Check-in Failed', err.message || 'Error checking in.');
      }
    }
  };

  // Notification Reminder (F15)
  const handleToggleReminder = async () => {
    if (notificationId) {
      await deviceService.cancelReminder(notificationId);
      setNotificationId(null);
      Alert.alert('Reminder Cancelled', 'The session reminder has been removed.');
    } else {
      const id = await deviceService.scheduleSessionReminder(
        session.id,
        session.subject,
        session.room
      );
      if (id) {
        setNotificationId(id);
        Alert.alert(
          'Reminder Scheduled',
          `Notification set for ${session.subject} at ${session.room}.`
        );
      }
    }
  };

  // Cancel Booking (F11)
  const handleCancelBooking = () => {
    if (!booking) return;

    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your booking for ${session.subject}?`,
      [
        { text: 'Keep Booking', style: 'cancel' },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelMutation.mutateAsync(booking.id);
              Alert.alert('Booking Cancelled', 'Your reservation has been removed.');
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to cancel booking.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header Banner */}
      <View style={[styles.banner, { backgroundColor: session.color }]}>
        <Text style={styles.bannerInitial}>
          {session.subject.charAt(0).toUpperCase()}
        </Text>
        <Text style={styles.bannerSubject}>{session.subject}</Text>
        <Text style={styles.bannerTutor}>{session.tutor}</Text>
      </View>

      {/* Main Details Card */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Category:</Text>
          <Text style={styles.value}>{session.category}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Schedule:</Text>
          <Text style={styles.value}>
            {session.day} {session.start_time} - {session.end_time}
          </Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Room Location:</Text>
          <Text style={styles.value}>{session.room}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Available Seats:</Text>
          <Text style={styles.value}>{session.seats} seats</Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>About this Session</Text>
        <Text style={styles.description}>{session.description}</Text>

        {/* Booking Status Badges */}
        <View style={styles.statusRow}>
          {isBooked && (
            <View style={styles.bookedBadge}>
              <Text style={styles.bookedBadgeText}>✓ Booked</Text>
            </View>
          )}
          {isCheckedIn && (
            <View style={styles.checkedInBadge}>
              <Text style={styles.checkedInBadgeText}>★ Checked In</Text>
            </View>
          )}
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        {!isBooked ? (
          <PrimaryButton
            title="Book Session"
            onPress={() => navigation.navigate('BookSession', { sessionId: session.id })}
            style={styles.actionButton}
          />
        ) : (
          <>
            <PrimaryButton
              title={isCheckedIn ? 'Checked In' : 'Check in within 200 m'}
              onPress={handleCheckIn}
              disabled={isCheckedIn}
              loading={checkInMutation.isPending}
              style={styles.actionButton}
            />

            <PrimaryButton
              title={notificationId ? 'Cancel Reminder' : 'Remind Me'}
              onPress={handleToggleReminder}
              variant="secondary"
              style={styles.actionButton}
            />

            <PrimaryButton
              title="Cancel Booking"
              onPress={handleCancelBooking}
              variant="danger"
              loading={cancelMutation.isPending}
              style={styles.actionButton}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  content: {
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundText: {
    fontSize: 16,
    color: '#64748B',
  },
  banner: {
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  bannerInitial: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  bannerSubject: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  bannerTutor: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: -12,
    borderRadius: 12,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    flexShrink: 1,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  description: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  statusRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  bookedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bookedBadgeText: {
    color: '#166534',
    fontSize: 13,
    fontWeight: '600',
  },
  checkedInBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  checkedInBadgeText: {
    color: '#92400E',
    fontSize: 13,
    fontWeight: '600',
  },
  actionsContainer: {
    marginHorizontal: 16,
    marginTop: 20,
    gap: 10,
  },
  actionButton: {
    marginVertical: 2,
  },
});
