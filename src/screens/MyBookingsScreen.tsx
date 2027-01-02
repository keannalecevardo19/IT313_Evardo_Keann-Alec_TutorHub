import React, { useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useSessions } from '@/hooks/useSessions';
import { useCancelBooking, useMyBookings } from '@/hooks/useBookings';

export default function MyBookingsScreen() {
  const { user } = useAuth();
  const {
    data: bookings = [],
    isLoading: bookingsLoading,
    isRefetching: bookingsRefetching,
    refetch: refetchBookings,
  } = useMyBookings(user?.id);
  const {
    data: sessions = [],
    isLoading: sessionsLoading,
    refetch: refetchSessions,
  } = useSessions();
  const cancelBooking = useCancelBooking(user?.id);

  const sessionMap = useMemo(() => {
    const map = new Map<string, (typeof sessions)[number]>();
    for (const s of sessions) {
      map.set(String(s.id), s);
    }
    return map;
  }, [sessions]);

  const bookedItems = useMemo(() => {
    return bookings
      .filter((b) => b.status !== 'cancelled')
      .map((booking) => ({
        booking,
        session: sessionMap.get(String(booking.session_id)),
      }));
  }, [bookings, sessionMap]);

  const handleCancel = (bookingId: string, label: string) => {
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your booking for ${label}?`,
      [
        { text: 'Keep', style: 'cancel' },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelBooking.mutateAsync(bookingId);
            } catch (err) {
              const message =
                err instanceof Error ? err.message : 'Unable to cancel booking.';
              Alert.alert('Cancel failed', message);
            }
          },
        },
      ]
    );
  };

  if ((bookingsLoading || sessionsLoading) && bookings.length === 0) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.muted}>Loading your bookings...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={bookedItems}
        keyExtractor={(item) => item.booking.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={bookingsRefetching}
            onRefresh={() => {
              refetchBookings();
              refetchSessions();
            }}
          />
        }
        ListEmptyComponent={
          <View style={styles.centerBox}>
            <Text style={styles.muted}>No active bookings yet.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const title =
            item.session?.title ??
            item.session?.subject ??
            `Session #${String(item.booking.session_id)}`;
          const tutor = item.session?.tutor_name ?? 'Tutor';
          const schedule =
            item.session?.schedule ??
            item.session?.start_time ??
            item.session?.day;

          return (
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.status}>{item.booking.status}</Text>
              </View>
              <Text style={styles.meta}>Tutor: {tutor}</Text>
              {schedule ? <Text style={styles.meta}>Time: {schedule}</Text> : null}
              {item.booking.student_name ? (
                <Text style={styles.meta}>
                  Student: {item.booking.student_name}
                </Text>
              ) : null}
              {item.booking.notes ? (
                <Text style={styles.notes}>Notes: {item.booking.notes}</Text>
              ) : null}

              <TouchableOpacity
                style={styles.cancelBtn}
                disabled={cancelBooking.isPending}
                onPress={() => handleCancel(item.booking.id, title)}
              >
                <Text style={styles.cancelText}>
                  {cancelBooking.isPending ? 'Cancelling...' : 'Cancel Booking'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  list: { padding: 16, gap: 12, flexGrow: 1 },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 8,
  },
  muted: { color: '#6B7280', fontSize: 14 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: { fontSize: 16, fontWeight: '700', color: '#111827', flex: 1 },
  status: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1D4ED8',
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    textTransform: 'capitalize',
  },
  meta: { fontSize: 14, color: '#4B5563' },
  notes: { fontSize: 13, color: '#6B7280', fontStyle: 'italic' },
  cancelBtn: {
    marginTop: 8,
    backgroundColor: '#DC2626',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelText: { color: '#FFFFFF', fontWeight: '600' },
});