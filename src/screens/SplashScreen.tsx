import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>TutorHub</Text>
      <ActivityIndicator size="large" color="#2563EB" style={styles.spinner} />
      <Text style={styles.subtitle}>Checking session...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
  },
  spinner: {
    marginTop: 16,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
});