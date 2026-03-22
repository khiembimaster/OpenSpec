import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { getRiskEvents, type RiskEventResponse } from '../services/api';

const INCIDENT_ICONS: Record<string, string> = {
  VehicleCollision: 'car',
  PropertyDamage: 'home',
  Theft: 'lock-open',
  Medical: 'medkit',
  Liability: 'warning',
  Unknown: 'help-circle',
};

const COVERAGE_COLORS: Record<string, string> = {
  covered: '#10B981',
  not_covered: '#EF4444',
  ambiguous: '#F59E0B',
};

export default function RiskEventsScreen() {
  const { state } = useAppContext();
  const [events, setEvents] = useState<RiskEventResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        setLoading(true);
        try {
          const data = await getRiskEvents(state.userId);
          setEvents(data);
        } catch {
          // ignore
        } finally {
          setLoading(false);
        }
      })();
    }, [state.userId]),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={events}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RiskEventCard event={item} />}
        contentContainerStyle={events.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContent}>
            <Ionicons name="shield-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No Risk Events</Text>
            <Text style={styles.emptySubtitle}>
              Describe an incident in the chat to report a risk event and get guidance.
            </Text>
          </View>
        }
      />
    </View>
  );
}

function RiskEventCard({ event }: { event: RiskEventResponse }) {
  const [expanded, setExpanded] = useState(false);
  const iconName = INCIDENT_ICONS[event.type] ?? 'help-circle';
  const coverageColor = event.coverage
    ? COVERAGE_COLORS[event.coverage.status] ?? '#94A3B8'
    : '#94A3B8';

  return (
    <Pressable style={styles.card} onPress={() => setExpanded(!expanded)}>
      <View style={styles.cardHeader}>
        <Ionicons name={iconName as any} size={24} color="#2563EB" />
        <View style={styles.cardHeaderText}>
          <Text style={styles.incidentType}>{event.type.replace(/([A-Z])/g, ' $1').trim()}</Text>
          <Text style={styles.description} numberOfLines={expanded ? undefined : 2}>
            {event.description}
          </Text>
        </View>
      </View>

      {event.details && expanded && (
        <View style={styles.details}>
          {event.details.time && (
            <Detail icon="time" label="When" value={event.details.time} />
          )}
          {event.details.location && (
            <Detail icon="location" label="Where" value={event.details.location} />
          )}
          <Detail icon="document-text" label="Details" value={event.details.circumstances} />
        </View>
      )}

      {event.coverage && (
        <View style={[styles.coverageBadge, { backgroundColor: coverageColor + '15' }]}>
          <Text style={[styles.coverageText, { color: coverageColor }]}>
            {event.coverage.status === 'covered'
              ? '✓ Covered'
              : event.coverage.status === 'not_covered'
                ? '✗ Not Covered'
                : '? Ambiguous'}
          </Text>
        </View>
      )}

      {event.coverage && expanded && event.coverage.referencedSections.length > 0 && (
        <View style={styles.refs}>
          <Text style={styles.refsTitle}>Referenced Sections:</Text>
          {event.coverage.referencedSections.map((s, i) => (
            <Text key={i} style={styles.refItem}>
              • {s}
            </Text>
          ))}
        </View>
      )}

      {event.coverage && expanded && event.coverage.exclusions.length > 0 && (
        <View style={styles.exclusions}>
          <Text style={styles.exclusionsTitle}>Exclusions:</Text>
          {event.coverage.exclusions.map((e, i) => (
            <Text key={i} style={styles.exclusionItem}>
              • {e}
            </Text>
          ))}
        </View>
      )}
    </Pressable>
  );
}

function Detail({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Ionicons name={icon as any} size={14} color="#64748B" />
      <Text style={styles.detailLabel}>{label}:</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingVertical: 12, paddingHorizontal: 16 },
  empty: { flex: 1, justifyContent: 'center' },
  emptyContent: { alignItems: 'center', padding: 24 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B', marginTop: 12 },
  emptySubtitle: { fontSize: 14, color: '#64748B', marginTop: 6, textAlign: 'center' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', gap: 12 },
  cardHeaderText: { flex: 1 },
  incidentType: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  description: { fontSize: 14, color: '#475569', marginTop: 4, lineHeight: 20 },
  details: { marginTop: 12, gap: 6 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailLabel: { fontSize: 13, fontWeight: '600', color: '#475569' },
  detailValue: { fontSize: 13, color: '#475569', flex: 1 },
  coverageBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 10,
  },
  coverageText: { fontSize: 13, fontWeight: '600' },
  refs: { marginTop: 10 },
  refsTitle: { fontSize: 12, fontWeight: '600', color: '#64748B', marginBottom: 4 },
  refItem: { fontSize: 12, color: '#64748B', marginLeft: 4 },
  exclusions: { marginTop: 8 },
  exclusionsTitle: { fontSize: 12, fontWeight: '600', color: '#EF4444', marginBottom: 4 },
  exclusionItem: { fontSize: 12, color: '#EF4444', marginLeft: 4 },
});
