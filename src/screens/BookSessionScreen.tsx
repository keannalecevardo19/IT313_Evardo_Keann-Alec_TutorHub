import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import { useAuth } from '@/context/AuthContext';
import { useSessions } from '@/hooks/useSessions';
import { useCreateBooking } from '@/hooks/useBookings';

type Props = NativeStackScreenProps<RootStackParamList, 'BookSession'>;

export default function BookSessionScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { user } = useAuth();
  const { data: sessions = [], isLoading } = useSessions();
  const createBooking = useCreateBooking(user?.id);

  const session = sessions.find((s) => String(s.id) === String(sessionId));

  const [studentName, setStudentName] = useState(
    user?.email ? user.email.split('@')[0] : ''
  );
  const [notes, setNotes] = useState('');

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

  const handleConfirm = async () => {
    const trimmedName = studentName.trim();
    if (!trimmedName) {
      Alert.alert('Missing Information', 'Please enter your name.');
      return;
    }

    try {
      await createBooking.mutateAsync({
        sessionId: session.id,
        studentName: trimmedName,
        notes,
      });

      Alert.alert('Booking Confirmed', `You are booked for ${title}.`, [
        {
          text: 'View My Bookings',
          onPress: () => {
            navigation.popToTop();
            navigation.navigate('MainTabs');
          },
        },
      ]);
    } catch (err: any) {
      console.log('BOOKING ERROR (BookSessionScreen):', err);
      const message =
        err?.message ||
        err?.error_description ||
        (err instanceof Error ? err.message : 'Unable to complete booking.');
      Alert.alert('Booking Failed', message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Book: {title}</Text>
      <Text style={styles.subtitle}>
        {session.tutor_name ?? 'Tutor'} • {schedule}
      </Text>

      <Text style={styles.label}>Student Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={studentName}
        onChangeText={setStudentName}
      />

      <Text style={styles.label}>Notes (Optional)</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Topics you want to cover..."
        value={notes}
        onChangeText={setNotes}
        multiline
      />

      <TouchableOpacity
        style={[styles.button, createBooking.isPending && styles.buttonDisabled]}
        onPress={handleConfirm}
        disabled={createBooking.isPending}
      >
        <Text style={styles.buttonText}>
          {createBooking.isPending ? 'Saving...' : 'Confirm Booking'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  error: { fontSize: 16, color: '#DC2626' },
  title: { fontSize: 22, fontWeight: 'bold', color: '#172554' },
  subtitle: { fontSize: 14, color: '#475569', marginTop: 4, marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: '#334155', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#F8FAFC',
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});