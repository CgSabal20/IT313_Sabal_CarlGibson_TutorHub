import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Platform,
} from 'react-native';
import { TutorSession } from '../types/tutoring';

export type SessionCardProps = {
  session: TutorSession;
  booked?: boolean;
  hasConflict?: boolean;
  onPress: () => void;
};

export const SessionCard: React.FC<SessionCardProps> = React.memo(({
  session,
  booked = false,
  hasConflict = false,
  onPress,
}) => {
  const initial = session.subject.charAt(0).toUpperCase();

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.cardPressed,
      ]}
      testID={`session-card-${session.id}`}
    >
      <View style={styles.headerRow}>
        <View style={[styles.avatar, { backgroundColor: session.color }]}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>

        <View style={styles.headerText}>
          <Text style={styles.subjectText} numberOfLines={1}>
            {session.subject}
          </Text>
          <Text style={styles.tutorText}>{session.tutor}</Text>
        </View>

        <View style={styles.badgeContainer}>
          {booked && (
            <View style={styles.bookedBadge}>
              <Text style={styles.bookedBadgeText}>Booked</Text>
            </View>
          )}
          {hasConflict && !booked && (
            <View style={styles.conflictBadge}>
              <Text style={styles.conflictBadgeText}>Conflict</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.categoryChip}>
          <Text style={styles.categoryChipText}>{session.category}</Text>
        </View>
        <Text style={styles.scheduleText}>
          {session.day} {session.start_time} - {session.end_time} • {session.room}
        </Text>
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {session.description}
      </Text>
    </Pressable>
  );
});

SessionCard.displayName = 'SessionCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginVertical: 6,
    marginHorizontal: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
    }),
  },
  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerText: {
    flex: 1,
  },
  subjectText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  tutorText: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  badgeContainer: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 4,
  },
  bookedBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bookedBadgeText: {
    color: '#166534',
    fontSize: 12,
    fontWeight: '600',
  },
  conflictBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  conflictBadgeText: {
    color: '#991B1B',
    fontSize: 12,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#334155',
  },
  scheduleText: {
    fontSize: 12,
    color: '#475569',
  },
  description: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
    lineHeight: 18,
  },
});
