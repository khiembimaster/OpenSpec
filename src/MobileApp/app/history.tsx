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
import {
  getConversationHistory,
  type ConversationHistoryResponse,
} from '../services/api';

export default function HistoryScreen() {
  const { state } = useAppContext();
  const [conversations, setConversations] = useState<ConversationHistoryResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        setLoading(true);
        try {
          const data = await getConversationHistory(state.userId);
          setConversations(data);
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
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ConversationCard conversation={item} />}
        contentContainerStyle={conversations.length === 0 ? styles.empty : styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContent}>
            <Ionicons name="chatbubbles-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No Conversations Yet</Text>
            <Text style={styles.emptySubtitle}>
              Start a chat to see your conversation history here.
            </Text>
          </View>
        }
      />
    </View>
  );
}

function ConversationCard({ conversation }: { conversation: ConversationHistoryResponse }) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(conversation.startedAt);
  const preview =
    conversation.messages.length > 0
      ? conversation.messages[0].content
      : 'No messages';

  return (
    <Pressable style={styles.card} onPress={() => setExpanded(!expanded)}>
      <View style={styles.cardHeader}>
        <Ionicons name="chatbubble-ellipses" size={22} color="#2563EB" />
        <View style={styles.cardHeaderText}>
          <Text style={styles.dateText}>
            {date.toLocaleDateString()} at{' '}
            {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
          <Text style={styles.msgCount}>
            {conversation.messages.length} message{conversation.messages.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color="#94A3B8"
        />
      </View>

      {!expanded && (
        <Text style={styles.preview} numberOfLines={2}>
          {preview}
        </Text>
      )}

      {expanded && (
        <View style={styles.messageList}>
          {conversation.messages.map((msg, i) => (
            <View
              key={i}
              style={[
                styles.msgRow,
                msg.sender === 'user' ? styles.userMsgRow : styles.botMsgRow,
              ]}
            >
              <Text style={styles.senderLabel}>
                {msg.sender === 'user' ? 'You' : 'Bot'}
              </Text>
              <Text style={styles.msgContent}>{msg.content}</Text>
              <Text style={styles.msgTime}>
                {new Date(msg.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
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
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardHeaderText: { flex: 1 },
  dateText: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  msgCount: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  preview: { fontSize: 14, color: '#64748B', marginTop: 8, lineHeight: 20 },
  messageList: { marginTop: 12, gap: 8 },
  msgRow: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  userMsgRow: { backgroundColor: '#EFF6FF' },
  botMsgRow: { backgroundColor: '#F1F5F9' },
  senderLabel: { fontSize: 11, fontWeight: '700', color: '#64748B', marginBottom: 2 },
  msgContent: { fontSize: 14, color: '#1E293B', lineHeight: 20 },
  msgTime: { fontSize: 11, color: '#94A3B8', marginTop: 4, alignSelf: 'flex-end' },
});
