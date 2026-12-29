import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { RootStackParamList } from '../navigation/types';
import { sessions } from '../data/sessions';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function SessionsScreen() {
  const navigation = useNavigation<NavProp>();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDay, setSelectedDay] = useState<string>('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(sessions.map((s) => s.category)))],
    []
  );

  const days = useMemo(
    () => ['All', ...Array.from(new Set(sessions.map((s) => s.day)))],
    []
  );

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      const matchesCategory =
        selectedCategory === 'All' || s.category === selectedCategory;
      const matchesDay = selectedDay === 'All' || s.day === selectedDay;
      const matchesQuery =
        !q ||
        s.subject.toLowerCase().includes(q) ||
        s.tutor.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return matchesCategory && matchesDay && matchesQuery;
    });
  }, [selectedCategory, selectedDay, searchQuery]);

  return (
    <View style={styles.container}>
      <View style={styles.searchWrapper}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search subject, tutor, or category..."
          placeholderTextColor="#94A3B8"
          style={styles.searchInput}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsRow}
        contentContainerStyle={styles.chipsContent}
      >
        {categories.map((cat) => {
          const active = cat === selectedCategory;
          return (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsRow}
        contentContainerStyle={styles.chipsContent}
      >
        {days.map((day) => {
          const active = day === selectedDay;
          return (
            <TouchableOpacity
              key={day}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSelectedDay(day)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {day}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No matching sessions found.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              navigation.navigate('SessionDetails', { sessionId: item.id })
            }
          >
            <Text style={styles.category}>{item.category}</Text>
            <Text style={styles.subject}>{item.subject}</Text>
            <Text style={styles.meta}>
              {item.tutor} • {item.day}, {item.start_time} - {item.end_time}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  searchWrapper: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  searchInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  chipsRow: {
    maxHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  chipsContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  chipActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  chipText: { color: '#334155', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  listContent: { padding: 16 },
  emptyBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  category: { color: '#2563EB', fontSize: 12, fontWeight: '600' },
  subject: { fontSize: 17, fontWeight: 'bold', color: '#172554', marginTop: 2 },
  meta: { color: '#64748B', fontSize: 13, marginTop: 6 },
});