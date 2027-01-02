import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAuth } from '@/context/AuthContext';
import { useSessions } from '@/hooks/useSessions';
import {
  useCancelBooking,
  useCreateBooking,
  useMyBookings,
} from '@/hooks/useBookings';
import { useUiStore } from '@/store/useUiStore';
import type { SessionRow } from '@/services/sessionsApi';

function pickText(record: SessionRow, keys: (keyof SessionRow)[]): string | undefined {
  for (const key of keys) {
    const val = record[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      return val.trim();
    }
    if (typeof val === 'number') {
      return String(val);
    }
  }
  return undefined;
}

type SessionCardProps = {
  session: SessionRow;
  userId: string | undefined;
  activeBookingId?: string;
  activeBookingStudentName?: string | null;
};

function SessionCard({
  session,
  userId,
  activeBookingId,
  activeBookingStudentName,
}: SessionCardProps) {
  const [studentName, setStudentName] = useState('');
  const [notes, setNotes] = useState('');
  const [showForm, setShowForm] = useState(false);

  const createBooking = useCreateBooking(userId);
  const cancelBooking = useCancelBooking(userId);

  const sessionId = pickText(session, ['id']) ?? '';
  const title = pickText(session, ['title', 'subject', 'category']) ?? 'Session';
  const tutor = pickText(session, ['tutor_name']) ?? 'Tutor';
  const subject = pickText(session, ['subject']);
  const schedule =
    pickText(session, ['schedule', 'start_time', 'day']) ?? undefined;
  const price = pickText(session, ['price']);

  const booked = Boolean(activeBookingId);
  const isBusy = createBooking.isPending || cancelBooking.isPending;

  const handleBook = async () => {
    const trimmedName = studentName.trim();
    if (!trimmedName) {
      Alert.alert('Missing name', 'Please enter a student name.');
      return;
    }

    if (!sessionId) {
      Alert.alert('Invalid session', 'Missing session ID.');
      return;
    }

    try {
      await createBooking.mutateAsync({
        sessionId,
        studentName: trimmedName,
        notes,
      });
      setNotes('');
      setShowForm(false);
      Alert.alert('Booked', `${title} has been booked.`);
    } catch (err: any) {
      console.log('BOOKING ERROR (SessionsScreen):', err);
      const message =
        err?.message ||
        err?.error_description ||
        (err instanceof Error ? err.message : 'Unable to create booking.');
      Alert.alert('Booking failed', message);
    }
  };

  const handleCancel = async () => {
    if (!activeBookingId) return;
    try {
      await cancelBooking.mutateAsync(activeBookingId);
    } catch (err: any) {
      console.log('CANCEL ERROR (SessionsScreen):', err);
      const message =
        err?.message ||
        err?.error_description ||
        (err instanceof Error ? err.message : 'Unable to cancel booking.');
      Alert.alert('Cancel failed', message);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.title}>{title}</Text>
        <Text style={[styles.badge, booked ? styles.badgeBooked : styles.badgeOpen]}>
          {booked ? 'Booked' : 'Available'}
        </Text>
      </View>

      <Text style={styles.meta}>Tutor: {tutor}</Text>
      {subject && subject !== title ? (
        <Text style={styles.meta}>Subject: {subject}</Text>
      ) : null}
      {schedule ? <Text style={styles.meta}>Time: {schedule}</Text> : null}
      {price ? <Text style={styles.meta}>Price: {price}</Text> : null}
      <Text style={styles.debugMeta}>id={sessionId || 'missing'}</Text>

      {booked ? (
        <View style={styles.actionsRow}>
          <Text style={styles.bookedLabel}>
            Booked for {activeBookingStudentName ?? 'Student'}
          </Text>
          <Pressable
            style={[styles.cancelBtn, isBusy && styles.btnDisabled]}
            onPress={handleCancel}
            disabled={isBusy}
          >
            <Text style={styles.btnText}>
              {cancelBooking.isPending ? 'Cancelling...' : 'Cancel Booking'}
            </Text>
          </Pressable>
        </View>
      ) : showForm ? (
        <View style={styles.formBox}>
          <TextInput
            style={styles.input}
            placeholder="Student name"
            value={studentName}
            onChangeText={setStudentName}
          />
          <TextInput
            style={styles.input}
            placeholder="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
          />
          <View style={styles.actionsRow}>
            <Pressable
              style={[styles.bookBtn, isBusy && styles.btnDisabled]}
              onPress={handleBook}
              disabled={isBusy}
            >
              <Text style={styles.btnText}>
                {createBooking.isPending ? 'Saving...' : 'Confirm Booking'}
              </Text>
            </Pressable>
            <Pressable
              style={styles.secondaryBtn}
              onPress={() => setShowForm(false)}
              disabled={isBusy}
            >
              <Text style={styles.secondaryBtnText}>Close</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable style={styles.bookBtn} onPress={() => setShowForm(true)}>
          <Text style={styles.btnText}>Book Session</Text>
        </Pressable>
      )}
    </View>
  );
}

export default function SessionsScreen() {
  const { user } = useAuth();
  const searchQuery = useUiStore((s) => s.searchQuery);
  const setSearchQuery = useUiStore((s) => s.setSearchQuery);

  const {
    data: sessions = [],
    isLoading,
    isRefetching,
    error,
    refetch,
  } = useSessions();

  const {
    data: bookings = [],
    error: bookingsError,
    refetch: refetchBookings,
  } = useMyBookings(user?.id);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredSessions = normalizedQuery
    ? sessions.filter((item) => {
        const hay = [item.title, item.subject, item.category, item.tutor_name]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return hay.includes(normalizedQuery);
      })
    : sessions;

  const activeBookingBySession = new Map<
    string,
    { id: string; studentName?: string | null }
  >();
  for (const b of bookings) {
    if (b.status === 'confirmed') {
      activeBookingBySession.set(String(b.session_id), {
        id: b.id,
        studentName: b.student_name,
      });
    }
  }

  const handleRefresh = async () => {
    await Promise.all([refetch(), refetchBookings()]);
  };

  if (isLoading && sessions.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.meta}>Loading sessions...</Text>
      </View>
    );
  }

  const bannerError =
    (error instanceof Error ? error.message : null) ??
    (bookingsError instanceof Error ? bookingsError.message : null);

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search subject, topic, or tutor..."
          placeholderTextColor="#64748b"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {bannerError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{bannerError}</Text>
          <Pressable style={styles.retryBtn} onPress={handleRefresh}>
            <Text style={styles.btnText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={filteredSessions}
        keyExtractor={(item, index) =>
          pickText(item, ['id']) ?? `session-${index}`
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.meta}>
              {normalizedQuery
                ? 'No sessions match your search.'
                : 'No sessions available.'}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const sid = pickText(item, ['id']) ?? '';
          const active = activeBookingBySession.get(sid);
          return (
            <SessionCard
              session={item}
              userId={user?.id}
              activeBookingId={active?.id}
              activeBookingStudentName={active?.studentName}
            />
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },
  searchBox: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontSize: 14,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 8,
  },
  listContent: {
    padding: 16,
    gap: 12,
    flexGrow: 1,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    flex: 1,
  },
  badge: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  badgeOpen: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  badgeBooked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
  },
  meta: {
    fontSize: 14,
    color: '#475569',
  },
  debugMeta: {
    fontSize: 11,
    color: '#64748b',
  },
  formBox: {
    marginTop: 8,
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#fff',
    color: '#0f172a',
  },
  actionsRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bookedLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1d4ed8',
    flex: 1,
  },
  bookBtn: {
    marginTop: 8,
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: '#dc2626',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  secondaryBtn: {
    backgroundColor: '#e2e8f0',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  secondaryBtnText: {
    color: '#0f172a',
    fontWeight: '600',
  },
  btnDisabled: {
    opacity: 0.6,
  },
  retryBtn: {
    marginTop: 6,
    backgroundColor: '#0f172a',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  btnText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  errorBanner: {
    margin: 12,
    marginBottom: 0,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#fee2e2',
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  errorText: {
    color: '#991b1b',
    fontSize: 13,
    fontWeight: '500',
  },
});