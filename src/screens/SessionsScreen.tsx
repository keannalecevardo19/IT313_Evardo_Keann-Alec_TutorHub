import React, { useCallback, useEffect, useState } from 'react';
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
import { useBookingStore } from '../store/useBookingStore';
import { fetchSessions, type SessionRecord } from '../services/sessionsServices';

function pickText(record: SessionRecord, keys: string[]): string | undefined {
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
  session: SessionRecord;
};

function SessionCard({ session }: SessionCardProps) {
  const [studentName, setStudentName] = useState('');
  const [notes, setNotes] = useState('');
  const [showForm, setShowForm] = useState(false);

  const addBooking = useBookingStore((s) => s.addBooking);
  const cancelBooking = useBookingStore((s) => s.cancelBooking);
  const isSessionBooked = useBookingStore((s) => s.isSessionBooked);
  const hasHydrated = useBookingStore((s) => s.hasHydrated);
  const bookings = useBookingStore((s) => s.bookings);

  const sessionId = pickText(session, ['id', 'session_id']) ?? '';
  const title = pickText(session, ['title', 'subject', 'topic']) ?? 'Session';
  const tutor =
    pickText(session, ['tutor_name', 'tutorName', 'tutor', 'instructor']) ?? 'Tutor';
  const subject = pickText(session, ['subject']);
  const schedule = pickText(session, [
    'time',
    'start_time',
    'scheduled_at',
    'schedule',
    'date',
  ]);
  const price = pickText(session, ['price', 'rate', 'fee']);

  const booked = sessionId ? isSessionBooked(sessionId) : false;
  const activeBooking = bookings.find(
    (b) => String(b.sessionId) === String(sessionId) && b.status === 'confirmed'
  );

  const handleBook = () => {
    const trimmedName = studentName.trim();
    if (!trimmedName) {
      Alert.alert('Missing name', 'Please enter a student name.');
      return;
    }

    const targetId = sessionId || title;
    console.log('CONFIRM BOOKING', { hasHydrated, sessionId, targetId, trimmedName });

    addBooking({
      sessionId: targetId,
      studentName: trimmedName,
      notes,
    });

    setNotes('');
    setShowForm(false);
    Alert.alert('Booked', `${title} has been booked.`);
  };

  const handleCancel = () => {
    if (!activeBooking) return;
    cancelBooking(activeBooking.id);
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
      <Text style={styles.debugMeta}>
        hydrated={String(hasHydrated)} | id={sessionId || 'missing'}
      </Text>

      {booked ? (
        <View style={styles.actionsRow}>
          <Text style={styles.bookedLabel}>
            Booked for {activeBooking?.studentName ?? 'Student'}
          </Text>
          <Pressable style={styles.cancelBtn} onPress={handleCancel}>
            <Text style={styles.btnText}>Cancel Booking</Text>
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
            <Pressable style={styles.bookBtn} onPress={handleBook}>
              <Text style={styles.btnText}>Confirm Booking</Text>
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={() => setShowForm(false)}>
              <Text style={styles.secondaryBtnText}>Close</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          style={styles.bookBtn}
          onPress={() => {
            console.log('PRESSED BOOK', { hasHydrated, sessionId });
            setShowForm(true);
          }}
        >
          <Text style={styles.btnText}>
            {hasHydrated ? 'Book Session' : 'Book Session (Hydrating...)'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

export default function SessionsScreen() {
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasHydrated = useBookingStore((s) => s.hasHydrated);
  const storageError = useBookingStore((s) => s.storageError);

  const loadSessions = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const data = await fetchSessions();
      setSessions(Array.isArray(data) ? (data as SessionRecord[]) : []);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load sessions.';
      setError(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  if (loading && sessions.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.meta}>Loading sessions...</Text>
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

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable style={styles.retryBtn} onPress={() => loadSessions()}>
            <Text style={styles.btnText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={sessions}
        keyExtractor={(item, index) =>
          pickText(item, ['id', 'session_id']) ?? `session-${index}`
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadSessions(true)} />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.meta}>
              {hasHydrated ? 'No sessions available.' : 'Restoring booking state...'}
            </Text>
          </View>
        }
        renderItem={({ item }) => <SessionCard session={item} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f8',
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