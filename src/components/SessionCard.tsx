import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import { TutorSession } from '../types/tutoring';

type Props = {
  session: TutorSession;
  booked: boolean;
  onPress: () => void;
};

export default function SessionCard({
  session,
  booked,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.row}>
        <View
          style={[
            styles.circle,
            { backgroundColor: session.color },
          ]}
        >
          <Text style={styles.initial}>
            {session.subject.charAt(0)}
          </Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.subject}>
            {session.subject}
          </Text>

          <Text style={styles.tutor}>
            {session.tutor}
          </Text>

          <Text style={styles.category}>
            {session.category}
          </Text>
        </View>

        {booked && (
          <Text style={styles.badge}>Booked</Text>
        )}
      </View>

      <Text style={styles.description}>
        {session.description}
      </Text>

      <Text style={styles.schedule}>
        {session.day} | {session.start_time} - {session.end_time}
      </Text>

      <Text style={styles.room}>
        {session.room}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 7,
    borderRadius: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 3 },
      },
      android: {
        elevation: 3,
      },
      default: {},
    }),
  },
  pressed: {
    opacity: 0.7,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initial: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  subject: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#172554',
  },
  tutor: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 3,
  },
  category: {
    fontSize: 12,
    color: '#2563EB',
    marginTop: 3,
  },
  badge: {
    backgroundColor: '#DCFCE7',
    color: '#15803D',
    padding: 6,
    borderRadius: 8,
    fontSize: 11,
    fontWeight: 'bold',
  },
  description: {
    color: '#475569',
    fontSize: 13,
    marginTop: 12,
  },
  schedule: {
    color: '#172554',
    fontWeight: '600',
    marginTop: 10,
  },
  room: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },
});
