import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/types';
import { sessions } from '../data/sessions';
import { useBookingStore } from '../store/useBookingStore';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionDetails'>;

export default function SessionDetailsScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const session = sessions.find((s) => String(s.id) === String(sessionId));
  const isBooked = useBookingStore((state) => state.isSessionBooked(sessionId));

  if (!session) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Session not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.category}>{session.category}</Text>
      <Text style={styles.title}>{session.subject}</Text>

      <View style={styles.infoBox}>
        <Text style={styles.label}>Tutor</Text>
        <Text style={styles.value}>{session.tutor}</Text>

        <Text style={styles.label}>Schedule</Text>
        <Text style={styles.value}>
          {session.day}, {session.start_time} - {session.end_time}
        </Text>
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
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  label: { color: '#64748B', fontSize: 12, marginTop: 8 },
  value: { color: '#0F172A', fontSize: 16, fontWeight: '500', marginTop: 2 },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  bookedBanner: {
    backgroundColor: '#DCFCE7',
    padding: 14,
    borderRadius: 10,
    marginTop: 24,
    alignItems: 'center',
  },
  bookedText: { color: '#166534', fontWeight: '600' },
});