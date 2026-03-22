import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../../context/AppContext';
import { getPolicies, type PolicyWithKnowledge } from '../../services/api';
import PolicyCard from '../../components/PolicyCard';

export default function PoliciesScreen() {
  const { state } = useAppContext();
  const router = useRouter();
  const [policies, setPolicies] = useState<PolicyWithKnowledge[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPolicies(state.userId);
      setPolicies(data.policies);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to load policies');
    } finally {
      setLoading(false);
    }
  }, [state.userId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle-outline" size={40} color="#EF4444" />
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryBtn} onPress={load}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={policies}
        keyExtractor={(item) => item.document.id}
        renderItem={({ item }) => (
          <PolicyCard
            policy={item}
            onPress={() => router.push(`/policy/${item.document.id}`)}
          />
        )}
        contentContainerStyle={policies.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContent}>
            <Ionicons name="document-text-outline" size={56} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No Policies Yet</Text>
            <Text style={styles.emptySubtitle}>
              Upload your first insurance policy to get started.
            </Text>
          </View>
        }
      />
      <Pressable
        style={styles.fab}
        onPress={() => router.push('/upload')}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errorText: { fontSize: 14, color: '#EF4444', marginTop: 10, textAlign: 'center' },
  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#2563EB',
  },
  retryText: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  list: { paddingVertical: 12 },
  empty: { flex: 1, justifyContent: 'center' },
  emptyContent: { alignItems: 'center', padding: 24 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B', marginTop: 12 },
  emptySubtitle: { fontSize: 14, color: '#64748B', marginTop: 6, textAlign: 'center' },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
});
