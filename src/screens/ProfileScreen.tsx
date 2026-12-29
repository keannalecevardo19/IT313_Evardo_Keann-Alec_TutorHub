import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useBookingStore } from '../store/useBookingStore';
import { sessions } from '../data/sessions';

const PROFILE_STORAGE_KEY = 'tutorhub-student-profile';

type StudentProfile = {
  fullName: string;
  studentId: string;
  email: string;
  course: string;
  yearLevel: string;
  phone: string;
};

const DEFAULT_PROFILE: StudentProfile = {
  fullName: '',
  studentId: '',
  email: '',
  course: '',
  yearLevel: '',
  phone: '',
};

export default function ProfileScreen() {
  const bookings = useBookingStore((state) => state.bookings);
  const clearBookings = useBookingStore((state) => state.clearBookings);

  const [profile, setProfile] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [draft, setDraft] = useState<StudentProfile>(DEFAULT_PROFILE);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const stored = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as Partial<StudentProfile>;
          const merged: StudentProfile = {
            fullName: parsed.fullName ?? '',
            studentId: parsed.studentId ?? '',
            email: parsed.email ?? '',
            course: parsed.course ?? '',
            yearLevel: parsed.yearLevel ?? '',
            phone: parsed.phone ?? '',
          };
          setProfile(merged);
          setDraft(merged);
        } else {
          setIsEditing(true);
        }
      } catch {
        Alert.alert('Error', 'Could not load saved profile details.');
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const uniqueSubjects = new Set(
    bookings
      .map((b) => sessions.find((s) => String(s.id) === String(b.sessionId))?.subject)
      .filter(Boolean)
  ).size;

  const updateField = (key: keyof StudentProfile, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleEdit = () => {
    setDraft(profile);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(profile);
    setIsEditing(false);
  };

  const handleSave = async () => {
    const cleaned: StudentProfile = {
      fullName: draft.fullName.trim(),
      studentId: draft.studentId.trim(),
      email: draft.email.trim(),
      course: draft.course.trim(),
      yearLevel: draft.yearLevel.trim(),
      phone: draft.phone.trim(),
    };

    if (!cleaned.fullName) {
      Alert.alert('Missing Name', 'Please enter your full name.');
      return;
    }

    if (cleaned.email && !cleaned.email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    setIsSaving(true);
    try {
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(cleaned));
      setProfile(cleaned);
      setDraft(cleaned);
      setIsEditing(false);
      Alert.alert('Profile Saved', 'Your student information has been updated.');
    } catch {
      Alert.alert('Save Failed', 'Could not save your profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All Bookings',
      'This will remove every saved booking from this device.',
      [
        { text: 'Keep', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: clearBookings },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerRow}>
          <Text style={styles.heading}>Student Profile</Text>
          {!isEditing ? (
            <TouchableOpacity style={styles.editBtn} onPress={handleEdit}>
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.card}>
          {isEditing ? (
            <>
              <Text style={styles.label}>Full Name *</Text>
              <TextInput
                style={styles.input}
                value={draft.fullName}
                onChangeText={(text) => updateField('fullName', text)}
                placeholder="e.g. Keann Alec Evardo"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>Student ID</Text>
              <TextInput
                style={styles.input}
                value={draft.studentId}
                onChangeText={(text) => updateField('studentId', text)}
                placeholder="e.g. 2023-12345"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                value={draft.email}
                onChangeText={(text) => updateField('email', text)}
                placeholder="student@tutorhub.edu"
                placeholderTextColor="#94A3B8"
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <Text style={styles.label}>Course / Program</Text>
              <TextInput
                style={styles.input}
                value={draft.course}
                onChangeText={(text) => updateField('course', text)}
                placeholder="e.g. BSIT"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>Year Level</Text>
              <TextInput
                style={styles.input}
                value={draft.yearLevel}
                onChangeText={(text) => updateField('yearLevel', text)}
                placeholder="e.g. 3rd Year"
                placeholderTextColor="#94A3B8"
              />

              <Text style={styles.label}>Phone Number</Text>
              <TextInput
                style={styles.input}
                value={draft.phone}
                onChangeText={(text) => updateField('phone', text)}
                placeholder="e.g. 09123456789"
                placeholderTextColor="#94A3B8"
                keyboardType="phone-pad"
              />

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={handleCancel}
                  disabled={isSaving}
                >
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveBtn, isSaving && styles.disabledBtn]}
                  onPress={handleSave}
                  disabled={isSaving}
                >
                  <Text style={styles.saveBtnText}>
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <InfoRow label="Full Name" value={profile.fullName} />
              <InfoRow label="Student ID" value={profile.studentId} />
              <InfoRow label="Email Address" value={profile.email} />
              <InfoRow label="Course / Program" value={profile.course} />
              <InfoRow label="Year Level" value={profile.yearLevel} />
              <InfoRow label="Phone Number" value={profile.phone} isLast />
            </>
          )}
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{bookings.length}</Text>
            <Text style={styles.statLabel}>Active Bookings</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{uniqueSubjects}</Text>
            <Text style={styles.statLabel}>Subjects</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.resetBtn, bookings.length === 0 && styles.disabledBtn]}
          onPress={handleClearAll}
          disabled={bookings.length === 0}
        >
          <Text style={styles.resetText}>Clear All Bookings</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function InfoRow({
  label,
  value,
  isLast = false,
}: {
  label: string;
  value: string;
  isLast?: boolean;
}) {
  return (
    <View style={[styles.infoRow, !isLast && styles.infoRowBorder]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Not set'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#FFFFFF' },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  container: { padding: 20, paddingBottom: 32 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: { fontSize: 22, fontWeight: 'bold', color: '#172554' },
  editBtn: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  editBtnText: { color: '#2563EB', fontWeight: '600', fontSize: 14 },
  card: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  infoRow: { paddingVertical: 10 },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  infoLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  infoValue: { fontSize: 15, color: '#0F172A', marginTop: 2 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginTop: 10,
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#E2E8F0',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelBtnText: { color: '#334155', fontWeight: '600' },
  saveBtn: {
    flex: 1,
    backgroundColor: '#2563EB',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '600' },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  statCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: { fontSize: 26, fontWeight: 'bold', color: '#2563EB' },
  statLabel: { color: '#64748B', marginTop: 4, fontSize: 13 },
  resetBtn: {
    marginTop: 24,
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledBtn: { opacity: 0.45 },
  resetText: { color: '#DC2626', fontWeight: '600' },
});