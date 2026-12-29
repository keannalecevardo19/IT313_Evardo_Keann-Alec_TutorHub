import React, { useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/types';
import { sessions } from '../data/sessions';
import { useBookingStore } from '../store/useBookingStore';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function MyBookingsScreen() {
  const navigation = useNavigation<NavProp>();
  const bookings = useBookingStore((state) => state.bookings);
  const hasHydrated = useBookingStore((state) => state.hasHydrated);
  const storageError = useBookingStore((state) => state.storageError);
  const cancelBooking = useBookingStore((state) => state.cancelBooking);

  const bookedItems = useMemo(() => {
    return bookings
      .filter((b) => b.status !== 'cancelled')
      .map((booking) => {
        const session = sessions.find(
          (s) => String(s.id) === String(booking.sessionId)
        );
        return session ? { booking, session } : null;
      })
      .filter(
        (item): item is { booking: (typeof bookings)[number]; session: (typeof sessions)[number] } =>
          item !== null
      );
  }, [bookings]);

  const handleCancel = (bookingId: string, subject: string) => {
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your booking for ${subject}?`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: () => cancelBooking(bookingId),
        },
      ]
    );
  };

  if (!hasHydrated) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.emptyText}>Loading your bookings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {storageError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{storageError}</Text>
        </View>
      ) : null}

      <FlatList
        data={bookedItems}
        keyExtractor={(item) => item.booking.id}
        contentContainerStyle={
          bookedItems.length === 0 ? styles.emptyContainer : styles.listContent
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No booked subjects yet</Text>
            <Text style={styles.emptyText}>
              Go to the Sessions tab to book a tutoring session.
            </Text>
          </View>
        }
        renderItem={({ item: { booking, session } }) => (
          <View style={styles.card}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('SessionDetails', { sessionId: session.id })
              }
            >
              <View style={styles.cardHeader}>
                <Text style={styles.category}>{session.category}</Text>
                <Text style={styles.badge}>Confirmed</Text>
              </View>
              <Text style={styles.subject}>{session.subject}</Text>
              <Text style={styles.meta}>
                {session.tutor} • {session.day}, {session.start_time} -{' '}
                {session.end_time}
              </Text>
              <Text style={styles.detail}>
                Student: {booking.studentName} • Booked: {booking.createdAt}
              </Text>
              {booking.notes ? (
                <Text style={styles.notes}>Notes: {booking.notes}</Text>
              ) : null}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => handleCancel(booking.id, session.subject)}
            >
              <Text style={styles.cancelButtonText}>Cancel Booking</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    gap: 10,
  },
  errorBanner: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FCA5A5',
  },
  errorText: {
    color: '#991B1B',
    fontSize: 13,
    textAlign: 'center',
  },
  listContent: { padding: 16 },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  emptyBox: {
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#172554',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  category: { color: '#2563EB', fontSize: 12, fontWeight: '600' },
  badge: {
    fontSize: 11,
    fontWeight: '600',
    color: '#166534',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  subject: { fontSize: 17, fontWeight: 'bold', color: '#172554', marginTop: 4 },
  meta: { color: '#64748B', fontSize: 13, marginTop: 6 },
  detail: { color: '#334155', fontSize: 12, marginTop: 6 },
  notes: { color: '#475569', fontSize: 12, fontStyle: 'italic', marginTop: 4 },
  cancelButton: {
    marginTop: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
  },
});