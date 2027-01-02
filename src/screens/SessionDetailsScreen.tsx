import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useAuth } from '@/context/AuthContext';
import { useSessions } from '@/hooks/useSessions';
import { useMyBookings } from '@/hooks/useBookings';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionDetails'>;

export default function SessionDetailsScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { user } = useAuth();
  const { data: sessions = [], isLoading } = useSessions();
  const { data: bookings = [] } = useMyBookings(user?.id);

  const session = sessions.find((s) => String(s.id) === String(sessionId));
  const isBooked = bookings.some(
    (b) => String(b.session_id) === String(sessionId) && b.status === 'confirmed'
  );

  if (isLoading && !session) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!session) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Session not found.</Text>
      </View>
    );
  }

  const title = session.title ?? session.subject ?? 'Session';
  const schedule =
    session.schedule ??
    ([session.day, session.start_time, session.end_time].filter(Boolean).join(' ') ||
      'Schedule TBA');

  return (
    <View style={styles.container}>
      <Text style={styles.category}>{session.category ?? session.subject ?? 'Tutoring'}</Text>
      <Text style={styles.title}>{title}</Text>

      <View style={styles.infoBox}>
        <Text style={styles.label}>Tutor</Text>
        <Text style={styles.value}>{session.tutor_name ?? 'Tutor'}</Text>

        <Text style={styles.label}>Schedule</Text>
        <Text style={styles.value}>{schedule}</Text>

        {session.price !== undefined && session.price !== null ? (
          <>
            <Text style={styles.label}>Rate</Text>
            <Text style={styles.value}>{String(session.price)}</Text>
          </>
        ) : null}
      </View>

      {isBooked ? (
        <View style={styles.bookedBanner}>
          <Text style={styles.bookedText}>You have already booked this session</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('BookSession', { sessionId: session.id })}
        >
          <Text style={styles.buttonText}>Book This Session</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  error: { fontSize: 16, color: '#DC2626' },
  category: { color: '#2563EB', fontWeight: '600', fontSize: 14 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#172554', marginTop: 4 },
  infoBox: {
    marginTop: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 6,
  },
  label: { fontSize: 12, fontWeight: '600', color: '#64748B', textTransform: 'uppercase' },
  value: { fontSize: 16, color: '#0F172A', marginBottom: 8 },
  bookedBanner: {
    marginTop: 24,
    padding: 14,
    borderRadius: 10,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
  },
  bookedText: { color: '#1D4ED8', fontWeight: '600' },
  button: {
    marginTop: 24,
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});