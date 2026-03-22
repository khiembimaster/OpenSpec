import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../../context/AppContext';
import {
  getConsentStatus,
  grantConsent,
  revokeConsent,
  type ConsentStatusResponse,
} from '../../services/api';

export default function SettingsScreen() {
  const { state, dispatch } = useAppContext();
  const router = useRouter();
  const [consent, setConsent] = useState<ConsentStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getConsentStatus(state.userId);
      setConsent(data);
      if (data) {
        dispatch({
          type: 'SET_CONSENT',
          status: data.state === 'Granted' ? 'granted' : data.state === 'Revoked' ? 'revoked' : 'none',
          consentId: data.consentId,
        });
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [state.userId, dispatch]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function handleGrant() {
    setActing(true);
    try {
      const result = await grantConsent(state.userId);
      dispatch({ type: 'SET_CONSENT', status: 'granted', consentId: result.id });
      await load();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to grant consent';
      Platform.OS === 'web' ? alert(msg) : Alert.alert('Error', msg);
    } finally {
      setActing(false);
    }
  }

  async function handleRevoke() {
    if (!consent?.consentId) return;

    const doRevoke = async () => {
      setActing(true);
      try {
        await revokeConsent(consent.consentId);
        dispatch({ type: 'SET_CONSENT', status: 'revoked', consentId: consent.consentId });
        await load();
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'Failed to revoke consent';
        Platform.OS === 'web' ? alert(msg) : Alert.alert('Error', msg);
      } finally {
        setActing(false);
      }
    };

    if (Platform.OS === 'web') {
      if (confirm('Revoke consent? This will delete all your policy data, scrub conversation history, and anonymize audit logs. This cannot be undone.')) {
        await doRevoke();
      }
    } else {
      Alert.alert(
        'Revoke Consent',
        'This will delete all your policy data, scrub conversation history, and anonymize audit logs. This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Revoke', style: 'destructive', onPress: doRevoke },
        ],
      );
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  const isGranted = consent?.state === 'Granted';
  const isRevoked = consent?.state === 'Revoked';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Privacy & Consent</Text>

      {/* Consent Status Card */}
      <View style={styles.card}>
        <View style={styles.statusRow}>
          <Ionicons
            name={isGranted ? 'shield-checkmark' : isRevoked ? 'shield-half' : 'shield-outline'}
            size={28}
            color={isGranted ? '#10B981' : isRevoked ? '#EF4444' : '#94A3B8'}
          />
          <View style={styles.statusText}>
            <Text style={styles.statusLabel}>Consent Status</Text>
            <Text
              style={[
                styles.statusValue,
                { color: isGranted ? '#10B981' : isRevoked ? '#EF4444' : '#64748B' },
              ]}
            >
              {isGranted ? 'Granted' : isRevoked ? 'Revoked' : 'Not Granted'}
            </Text>
          </View>
        </View>

        {consent?.grantedAt && (
          <Text style={styles.dateLine}>
            Granted: {new Date(consent.grantedAt).toLocaleDateString()}
          </Text>
        )}
        {consent?.revokedAt && (
          <Text style={styles.dateLine}>
            Revoked: {new Date(consent.revokedAt).toLocaleDateString()}
          </Text>
        )}
      </View>

      {/* Data Retention Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Data Retention</Text>
        {consent?.retention ? (
          <>
            <InfoRow label="Retention period" value={consent.retention.duration} />
            <InfoRow
              label="Auto-delete"
              value={consent.retention.autoDeleteEnabled ? 'Enabled' : 'Disabled'}
            />
          </>
        ) : (
          <Text style={styles.infoText}>
            No data retention policy active. Grant consent to enable policy data storage and AI-powered guidance.
          </Text>
        )}
      </View>

      {/* What we store */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>What Data We Store</Text>
        <BulletItem text="Uploaded policy documents (PDF/images)" />
        <BulletItem text="Extracted policy knowledge (coverages, exclusions, limits)" />
        <BulletItem text="Conversation history and AI responses" />
        <BulletItem text="Risk event reports and coverage analysis" />
        <BulletItem text="Anonymized audit logs (retained after revocation)" />
      </View>

      {/* Actions */}
      {!isGranted && !isRevoked && (
        <Pressable
          style={[styles.grantBtn, acting && styles.btnDisabled]}
          onPress={handleGrant}
          disabled={acting}
        >
          {acting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              <Text style={styles.grantText}>Grant Consent</Text>
            </>
          )}
        </Pressable>
      )}

      {isGranted && (
        <Pressable
          style={[styles.revokeBtn, acting && styles.btnDisabled]}
          onPress={handleRevoke}
          disabled={acting}
        >
          {acting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="trash" size={20} color="#FFFFFF" />
              <Text style={styles.revokeText}>Revoke Consent & Delete Data</Text>
            </>
          )}
        </Pressable>
      )}

      {/* Navigation links */}
      <View style={styles.linkSection}>
        <Pressable style={styles.linkRow} onPress={() => router.push('/history')}>
          <Ionicons name="chatbubbles-outline" size={20} color="#2563EB" />
          <Text style={styles.linkText}>Conversation History</Text>
          <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
        </Pressable>
        <Pressable style={styles.linkRow} onPress={() => router.push('/risk-events')}>
          <Ionicons name="alert-circle-outline" size={20} color="#2563EB" />
          <Text style={styles.linkText}>Risk Events</Text>
          <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
        </Pressable>
      </View>
    </ScrollView>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function BulletItem({ text }: { text: string }) {
  return (
    <View style={styles.bulletRow}>
      <Text style={styles.bullet}>•</Text>
      <Text style={styles.bulletText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 22, fontWeight: '700', color: '#1E293B', marginBottom: 16 },
  card: {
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
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusText: { flex: 1 },
  statusLabel: { fontSize: 13, color: '#64748B' },
  statusValue: { fontSize: 18, fontWeight: '700', marginTop: 2 },
  dateLine: { fontSize: 12, color: '#94A3B8', marginTop: 8 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E8F0',
  },
  infoLabel: { fontSize: 14, color: '#64748B' },
  infoValue: { fontSize: 14, fontWeight: '600', color: '#1E293B' },
  infoText: { fontSize: 14, color: '#64748B', lineHeight: 20 },
  bulletRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  bullet: { fontSize: 14, color: '#94A3B8' },
  bulletText: { fontSize: 14, color: '#475569', flex: 1, lineHeight: 20 },
  grantBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B981',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  grantText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  revokeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EF4444',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  revokeText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  btnDisabled: { opacity: 0.5 },
  linkSection: { marginTop: 20 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 8,
  },
  linkText: { flex: 1, fontSize: 15, fontWeight: '500', color: '#1E293B' },
});
