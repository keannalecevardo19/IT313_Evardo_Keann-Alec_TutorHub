import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/types';
import { sessions } from '../data/sessions';
import { useBookingStore } from '../store/useBookingStore';

type BookRouteProp = RouteProp<RootStackParamList, 'BookSession'>;
type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function BookSessionScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<BookRouteProp>();
  const { sessionId } = route.params;

  const addBooking = useBookingStore((state) => state.addBooking);
  const isSessionBooked = useBookingStore((state) => state.isSessionBooked);

  const session = sessions.find((s) => String(s.id) === String(sessionId));
  const alreadyBooked = isSessionBooked(sessionId);

  const [studentName, setStudentName] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const trimmedName = studentName.trim();
  const isNameValid = trimmedName.length > 0;

  const handleConfirmBooking = () => {
    if (alreadyBooked) {
      Alert.alert(
        'Already Booked',
        'You already have a booking for this session.'
      );
      return;
    }

    if (!isNameValid) {
      Alert.alert('Missing Name', 'Please enter your student name first.');
      return;
    }

    addBooking({
      sessionId,
      studentName: trimmedName,
      notes: notes.trim() || undefined,
    });

    setSubmitted(true);

    Alert.alert(
      'Booking Confirmed',
      `Your session for ${session ? session.subject : 'this tutor'} has been saved.`,
      [
        {
          text: 'View My Bookings',
          onPress: () =>
            navigation.navigate('MainTabs', { screen: 'MyBookings' } as never),
        },
        {
          text: 'Stay Here',
          style: 'cancel',
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>Book Session</Text>
        <Text style={styles.subject}>
          {session ? session.subject : `Session #${String(sessionId)}`}
        </Text>
        {session ? (
          <Text style={styles.meta}>
            {session.tutor} • {session.day}, {session.start_time} -{' '}
            {session.end_time}
          </Text>
        ) : null}

        <Text style={styles.label}>Student Name *</Text>
        <TextInput
          value={studentName}
          onChangeText={setStudentName}
          placeholder="Enter your full name"
          placeholderTextColor="#94A3B8"
          style={[
            styles.input,
            submitted && !isNameValid && styles.inputError,
          ]}
        />
        {submitted && !isNameValid ? (
          <Text style={styles.errorText}>Student name is required.</Text>
        ) : null}

        <Text style={styles.label}>Notes (Optional)</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Topics you want to cover or questions..."
          placeholderTextColor="#94A3B8"
          style={[styles.input, styles.notesInput]}
          multiline
        />

        <TouchableOpacity
          style={[
            styles.submitBtn,
            (!isNameValid || alreadyBooked) && styles.submitBtnDisabled,
          ]}
          onPress={handleConfirmBooking}
          disabled={!isNameValid || alreadyBooked}
        >
          <Text style={styles.submitText}>
            {alreadyBooked ? 'Already Booked' : 'Confirm Booking'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { padding: 20 },
  heading: { fontSize: 22, fontWeight: 'bold', color: '#172554' },
  subject: { fontSize: 17, fontWeight: '600', color: '#2563EB', marginTop: 6 },
  meta: { color: '#64748B', fontSize: 13, marginTop: 4, marginBottom: 16 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#0F172A',
  },
  inputError: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 4,
  },
  notesInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  submitBtn: {
    marginTop: 24,
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});