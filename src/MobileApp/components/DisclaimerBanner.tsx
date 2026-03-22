import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function DisclaimerBanner() {
  return (
    <View style={styles.container}>
      <Ionicons name="information-circle" size={16} color="#92400E" />
      <Text style={styles.text}>
        This chatbot provides informational guidance only — not professional
        insurance or legal advice. Always consult your insurer or a licensed
        professional for coverage decisions.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 8,
    alignItems: 'flex-start',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#FDE68A',
  },
  text: { flex: 1, fontSize: 12, lineHeight: 16, color: '#92400E' },
});
