import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
} from 'react-native';

type Props = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function FilterChip({
  label,
  selected,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        selected && styles.selected,
      ]}
    >
      <Text
        style={[
          styles.text,
          selected && styles.selectedText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#E2E8F0',
    marginRight: 8,
  },
  selected: {
    backgroundColor: '#172554',
  },
  text: {
    color: '#334155',
    fontWeight: '500',
  },
  selectedText: {
    color: '#FFFFFF',
  },
});
