import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { PolicyWithKnowledge } from '../services/api';

interface Props {
  policy: PolicyWithKnowledge;
  onPress: () => void;
}

const STATUS_COLORS: Record<string, string> = {
  Pending: '#F59E0B',
  Processing: '#3B82F6',
  Completed: '#10B981',
  Failed: '#EF4444',
};

export default function PolicyCard({ policy, onPress }: Props) {
  const { document: doc, knowledge } = policy;
  const color = STATUS_COLORS[doc.status] ?? '#94A3B8';
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <Ionicons name="document-text" size={24} color="#2563EB" />
        <View style={styles.headerText}>
          <Text style={styles.fileName} numberOfLines={1}>
            {doc.fileName}
          </Text>
          <View style={[styles.badge, { backgroundColor: color + '20' }]}>
            <Text style={[styles.badgeText, { color }]}>{doc.status}</Text>
          </View>
        </View>
      </View>
      {knowledge?.summary && (
        <Text style={styles.summary} numberOfLines={2}>
          {knowledge.summary}
        </Text>
      )}
      {knowledge && (
        <View style={styles.stats}>
          <Stat label="Coverages" value={knowledge.coverages.length} />
          <Stat label="Exclusions" value={knowledge.exclusions.length} />
          <Stat label="Deductibles" value={knowledge.deductibles.length} />
          {knowledge.confidence && (
            <Stat
              label="Confidence"
              value={`${Math.round(knowledge.confidence.value * 100)}%`}
            />
          )}
        </View>
      )}
    </Pressable>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headerText: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  fileName: { fontSize: 16, fontWeight: '600', color: '#1E293B', flex: 1 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  summary: { fontSize: 14, color: '#64748B', marginTop: 8, lineHeight: 20 },
  stats: { flexDirection: 'row', gap: 16, marginTop: 12 },
  stat: { alignItems: 'center' },
  statValue: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  statLabel: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
});
