import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../../context/AppContext';
import { getPolicies, type PolicyWithKnowledge } from '../../services/api';

export default function PolicyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useAppContext();
  const [policy, setPolicy] = useState<PolicyWithKnowledge | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getPolicies(state.userId);
        const found = data.policies.find((p) => p.document.id === id) ?? null;
        setPolicy(found);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, [id, state.userId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!policy) {
    return (
      <View style={styles.center}>
        <Text style={styles.notFound}>Policy not found.</Text>
      </View>
    );
  }

  const { document: doc, knowledge } = policy;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.section}>
        <Text style={styles.fileName}>{doc.fileName}</Text>
        <Text style={styles.meta}>Status: {doc.status}</Text>
        {knowledge?.confidence && (
          <Text style={styles.meta}>
            Extraction confidence: {Math.round(knowledge.confidence.value * 100)}%
          </Text>
        )}
      </View>

      {knowledge?.summary && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          <Text style={styles.body}>{knowledge.summary}</Text>
        </View>
      )}

      {/* Coverages */}
      {knowledge && knowledge.coverages.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="shield-checkmark" size={16} color="#10B981" /> Coverages
          </Text>
          {knowledge.coverages.map((c, i) => (
            <View key={i} style={styles.item}>
              <Text style={styles.itemName}>{c.name}</Text>
              <Text style={styles.itemDesc}>{c.description}</Text>
              <Text style={styles.itemRef}>
                Source: {c.sourceSection}
                {c.sourcePage ? ` (p. ${c.sourcePage})` : ''}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Exclusions */}
      {knowledge && knowledge.exclusions.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="close-circle" size={16} color="#EF4444" /> Exclusions
          </Text>
          {knowledge.exclusions.map((e, i) => (
            <View key={i} style={styles.item}>
              <Text style={styles.itemName}>{e.name}</Text>
              <Text style={styles.itemDesc}>{e.description}</Text>
              <Text style={styles.itemRef}>Source: {e.sourceSection}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Deductibles */}
      {knowledge && knowledge.deductibles.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="cash" size={16} color="#F59E0B" /> Deductibles
          </Text>
          {knowledge.deductibles.map((d, i) => (
            <View key={i} style={styles.item}>
              <Text style={styles.itemName}>
                {d.currency} {d.amount.toLocaleString()}
              </Text>
              <Text style={styles.itemDesc}>Applies to: {d.applicability}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Limits */}
      {knowledge && knowledge.limits.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="trending-up" size={16} color="#3B82F6" /> Coverage Limits
          </Text>
          {knowledge.limits.map((l, i) => (
            <View key={i} style={styles.item}>
              <Text style={styles.itemName}>
                {l.currency} {l.amount.toLocaleString()}
              </Text>
              <Text style={styles.itemDesc}>Scope: {l.scope}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Claim Procedures */}
      {knowledge && knowledge.procedures.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="list" size={16} color="#6366F1" /> Claim Procedures
          </Text>
          {knowledge.procedures.map((proc, i) => (
            <View key={i} style={styles.item}>
              <Text style={styles.itemRef}>Source: {proc.sourceSection}</Text>
              {proc.steps.map((step, si) => (
                <Text key={si} style={styles.stepText}>
                  {si + 1}. {step}
                </Text>
              ))}
            </View>
          ))}
        </View>
      )}

      {/* Ambiguous Clauses */}
      {knowledge && knowledge.ambiguousClauses.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="warning" size={16} color="#F59E0B" /> Ambiguous Clauses
          </Text>
          {knowledge.ambiguousClauses.map((ac, i) => (
            <View key={i} style={styles.item}>
              <Text style={styles.itemDesc}>"{ac.clauseText}"</Text>
              <Text style={styles.itemRef}>
                Source: {ac.sourceSection} — {ac.reason}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFound: { fontSize: 16, color: '#64748B' },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  fileName: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
  meta: { fontSize: 13, color: '#64748B', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
  body: { fontSize: 14, lineHeight: 22, color: '#334155' },
  item: {
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E8F0',
  },
  itemName: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  itemDesc: { fontSize: 13, color: '#475569', marginTop: 2, lineHeight: 18 },
  itemRef: { fontSize: 12, color: '#94A3B8', marginTop: 4 },
  stepText: { fontSize: 13, color: '#475569', lineHeight: 20, marginLeft: 8 },
});
