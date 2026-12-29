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
import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_STORAGE_KEY = 'tutorhub-users';
const PROFILE_STORAGE_KEY = 'tutorhub-student-profile';

type StoredUser = {
  fullName: string;
  email: string;
  password: string;
};

type LoginScreenProps = {
  onLogin: (email: string) => void;
};

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSignUp = mode === 'signup';

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = fullName.trim();

    if (!trimmedEmail || !password) {
      Alert.alert('Missing fields', 'Please enter both your email and password.');
      return;
    }

    if (!trimmedEmail.includes('@')) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    if (isSignUp) {
      if (!trimmedName) {
        Alert.alert('Missing name', 'Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        Alert.alert(
          'Weak password',
          'Password must be at least 6 characters long.'
        );
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert('Password mismatch', 'Passwords do not match.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const rawUsers = await AsyncStorage.getItem(USERS_STORAGE_KEY);
      const users: StoredUser[] = rawUsers ? JSON.parse(rawUsers) : [];

      if (isSignUp) {
        const existing = users.find((u) => u.email === trimmedEmail);
        if (existing) {
          Alert.alert(
            'Account exists',
            'An account with this email already exists. Please log in.'
          );
          return;
        }

        const updatedUsers: StoredUser[] = [
          ...users,
          { fullName: trimmedName, email: trimmedEmail, password },
        ];
        await AsyncStorage.setItem(
          USERS_STORAGE_KEY,
          JSON.stringify(updatedUsers)
        );

        // Pre-fill ProfileScreen with the new student's name and email
        const rawProfile = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
        const existingProfile = rawProfile ? JSON.parse(rawProfile) : {};
        await AsyncStorage.setItem(
          PROFILE_STORAGE_KEY,
          JSON.stringify({
            ...existingProfile,
            fullName: trimmedName,
            email: trimmedEmail,
          })
        );

        Alert.alert('Account created', 'Welcome to TutorHub!');
        onLogin(trimmedEmail);
      } else {
        const matched = users.find((u) => u.email === trimmedEmail);
        if (users.length > 0) {
          if (!matched || matched.password !== password) {
            Alert.alert(
              'Login failed',
              'Incorrect email or password. Please try again or sign up.'
            );
            return;
          }
        }
        onLogin(trimmedEmail);
      }
    } catch {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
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
        <View style={styles.hero}>
          <Text style={styles.brand}>TutorHub</Text>
          <Text style={styles.tagline}>
            Book tutoring sessions, manage your schedule, and track your learning.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, !isSignUp && styles.toggleBtnActive]}
              onPress={() => switchMode('login')}
            >
              <Text
                style={[styles.toggleText, !isSignUp && styles.toggleTextActive]}
              >
                Log In
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, isSignUp && styles.toggleBtnActive]}
              onPress={() => switchMode('signup')}
            >
              <Text
                style={[styles.toggleText, isSignUp && styles.toggleTextActive]}
              >
                Sign Up
              </Text>
            </TouchableOpacity>
          </View>

          {isSignUp ? (
            <>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Keann Alec Evardo"
                placeholderTextColor="#94A3B8"
                value={fullName}
                onChangeText={setFullName}
              />
            </>
          ) : null}

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="student@tutorhub.edu"
            placeholderTextColor="#94A3B8"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor="#94A3B8"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {isSignUp ? (
            <>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Re-enter your password"
                placeholderTextColor="#94A3B8"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
              />
            </>
          ) : null}

          <TouchableOpacity
            style={[styles.button, isSubmitting && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.buttonText}>
              {isSubmitting
                ? 'Please wait...'
                : isSignUp
                  ? 'Create Account'
                  : 'Log In'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchLink}
            onPress={() => switchMode(isSignUp ? 'login' : 'signup')}
          >
            <Text style={styles.switchLinkText}>
              {isSignUp
                ? 'Already have an account? Log In'
                : "Don't have an account? Sign Up"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#172554',
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 28,
  },
  brand: {
    fontSize: 40,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 14,
    color: '#BFDBFE',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 12,
    lineHeight: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 4,
    marginBottom: 18,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  toggleBtnActive: {
    backgroundColor: '#2563EB',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  toggleTextActive: {
    color: '#FFFFFF',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 14,
    backgroundColor: '#F8FAFC',
    color: '#0F172A',
  },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  switchLink: {
    marginTop: 16,
    alignItems: 'center',
  },
  switchLinkText: {
    color: '#2563EB',
    fontSize: 13,
    fontWeight: '600',
  },
});