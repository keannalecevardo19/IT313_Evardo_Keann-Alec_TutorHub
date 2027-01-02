import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';

const PROFILE_STORAGE_KEY = 'tutorhub-student-profile';

type StudentProfile = {
  fullName: string;
  email: string;
  course: string;
  yearLevel: string;
  bio: string;
};

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState('');
  const [course, setCourse] = useState('');
  const [yearLevel, setYearLevel] = useState('');
  const [bio, setBio] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const email = user?.email ?? '';

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
        if (!raw || !active) return;
        const parsed = JSON.parse(raw) as Partial<StudentProfile>;
        if (parsed.fullName) setFullName(parsed.fullName);
        if (parsed.course) setCourse(parsed.course);
        if (parsed.yearLevel) setYearLevel(parsed.yearLevel);
        if (parsed.bio) setBio(parsed.bio);
      } catch {
        // Ignore malformed local profile cache
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload: StudentProfile = {
        fullName: fullName.trim(),
        email,
        course: course.trim(),
        yearLevel: yearLevel.trim(),
        bio: bio.trim(),
      };
      await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(payload));
      Alert.alert('Saved', 'Your student profile has been updated.');
    } catch {
      Alert.alert('Error', 'Could not save profile changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
      queryClient.clear();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign out right now.';
      Alert.alert('Sign out failed', message);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.heading}>Student Profile</Text>
        <Text style={styles.accountText}>Signed in as: {email || 'Unknown'}</Text>
        {user?.id ? (
          <Text style={styles.uidText}>UID: {user.id}</Text>
        ) : null}

        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Your full name"
          value={fullName}
          onChangeText={setFullName}
        />

        <Text style={styles.label}>Course / Program</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. BSIT"
          value={course}
          onChangeText={setCourse}
        />

        <Text style={styles.label}>Year Level</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 3rd Year"
          value={yearLevel}
          onChangeText={setYearLevel}
        />

        <Text style={styles.label}>Bio / Learning Goals</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Subjects you want help with..."
          value={bio}
          onChangeText={setBio}
          multiline
        />

        <TouchableOpacity
          style={[styles.saveBtn, isSaving && styles.disabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Text style={styles.btnText}>
            {isSaving ? 'Saving...' : 'Save Profile'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.signOutBtn, isSigningOut && styles.disabled]}
          onPress={handleSignOut}
          disabled={isSigningOut}
        >
          <Text style={styles.btnText}>
            {isSigningOut ? 'Signing out...' : 'Sign Out'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: '#F3F4F6', padding: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  heading: { fontSize: 22, fontWeight: '700', color: '#172554' },
  accountText: { fontSize: 14, color: '#334155', marginTop: 6 },
  uidText: { fontSize: 12, color: '#64748B', marginTop: 2, marginBottom: 14 },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 14,
    backgroundColor: '#F8FAFC',
    color: '#0F172A',
  },
  textArea: { height: 90, textAlignVertical: 'top' },
  saveBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  signOutBtn: {
    backgroundColor: '#DC2626',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  disabled: { opacity: 0.6 },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});