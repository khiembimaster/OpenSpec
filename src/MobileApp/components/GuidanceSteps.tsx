import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface GuidanceStep {
  order: number;
  instruction: string;
  policyReference: string | null;
}

interface Props {
  steps: GuidanceStep[];
}

export default function GuidanceSteps({ steps }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recommended Next Steps</Text>
      {steps.map((step) => (
        <View key={step.order} style={styles.step}>
          <View style={styles.numberBadge}>
            <Text style={styles.number}>{step.order}</Text>
          </View>
          <View style={styles.stepContent}>
            <Text style={styles.instruction}>{step.instruction}</Text>
            {step.policyReference && (
              <View style={styles.refRow}>
                <Ionicons name="bookmark-outline" size={12} color="#6366F1" />
                <Text style={styles.reference}>{step.policyReference}</Text>
              </View>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 14,
    marginVertical: 4,
    marginHorizontal: 12,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  title: { fontSize: 14, fontWeight: '700', color: '#166534', marginBottom: 10 },
  step: { flexDirection: 'row', marginBottom: 10, gap: 10 },
  numberBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#166534',
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  stepContent: { flex: 1 },
  instruction: { fontSize: 14, lineHeight: 20, color: '#1E293B' },
  refRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  reference: { fontSize: 12, color: '#6366F1' },
});
