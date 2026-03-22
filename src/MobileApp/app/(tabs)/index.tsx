import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../../context/AppContext';
import {
  startConversation,
  sendMessage,
  getPolicies,
  type MessageResponse,
} from '../../services/api';
import {
  ensureConnected,
  joinConversation,
  leaveConversation,
  subscribeMessageDelta,
  subscribeMessageComplete,
} from '../../services/signalr';
import ChatMessage from '../../components/ChatMessage';
import DisclaimerBanner from '../../components/DisclaimerBanner';

interface UIMessage {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}

export default function ChatScreen() {
  const { state } = useAppContext();
  const router = useRouter();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [hasPolicies, setHasPolicies] = useState<boolean | null>(null);
  const flatListRef = useRef<FlatList>(null);
  const streamBuffer = useRef('');

  // Check if user has policies
  useEffect(() => {
    (async () => {
      try {
        const data = await getPolicies(state.userId);
        setHasPolicies(data.policies.length > 0);
      } catch {
        setHasPolicies(false);
      }
    })();
  }, [state.userId]);

  // Start conversation + SignalR
  useEffect(() => {
    let cleanupDelta: (() => void) | undefined;
    let cleanupComplete: (() => void) | undefined;
    let activeConversationId: string | null = null;

    (async () => {
      try {
        const conv = await startConversation(state.userId);
        activeConversationId = conv.id;
        setConversationId(conv.id);

        await ensureConnected();
        await joinConversation(conv.id);

        // Subscribe to streaming deltas
        cleanupDelta = subscribeMessageDelta((delta) => {
          streamBuffer.current += delta;
          setMessages((prev) => {
            const last = prev[prev.length - 1];
            if (last?.isStreaming) {
              return [
                ...prev.slice(0, -1),
                { ...last, content: streamBuffer.current },
              ];
            }
            return [
              ...prev,
              {
                id: `stream-${Date.now()}`,
                sender: 'bot',
                content: streamBuffer.current,
                timestamp: new Date().toISOString(),
                isStreaming: true,
              },
            ];
          });
        });

        // Subscribe to completed messages
        cleanupComplete = subscribeMessageComplete((msg) => {
          streamBuffer.current = '';
          setMessages((prev) => {
            const withoutStreaming = prev.filter((m) => !m.isStreaming);
            return [
              ...withoutStreaming,
              {
                id: `bot-${Date.now()}`,
                sender: msg.sender,
                content: msg.content,
                timestamp: msg.timestamp,
              },
            ];
          });
        });
      } catch {
        // Connection failed — messages will still work via REST fallback
      }
    })();

    return () => {
      cleanupDelta?.();
      cleanupComplete?.();
      if (activeConversationId) {
        leaveConversation(activeConversationId).catch(() => {});
      }
    };
  }, [state.userId]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || !conversationId || sending) return;

    const userMsg: UIMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);
    streamBuffer.current = '';

    try {
      const response = await sendMessage(state.userId, conversationId, text);
      // If SignalR didn't already deliver it, add via REST fallback
      setMessages((prev) => {
        const hasBot = prev.some(
          (m) => !m.isStreaming && m.sender === 'bot' && m.content === response.content,
        );
        if (hasBot) return prev;
        const withoutStreaming = prev.filter((m) => !m.isStreaming);
        return [
          ...withoutStreaming,
          {
            id: `bot-${Date.now()}`,
            sender: response.sender,
            content: response.content,
            timestamp: response.timestamp,
          },
        ];
      });
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'bot',
          content: 'Sorry, something went wrong. Please try again.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  }, [input, conversationId, sending, state.userId]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <DisclaimerBanner />

      {/* Policy nudge for new users */}
      {hasPolicies === false && (
        <Pressable
          style={styles.nudge}
          onPress={() => router.push('/upload')}
        >
          <Ionicons name="document-attach-outline" size={18} color="#2563EB" />
          <Text style={styles.nudgeText}>
            Upload a policy to get personalized answers.
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#2563EB" />
        </Pressable>
      )}

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChatMessage
            sender={item.sender}
            content={item.content}
            timestamp={item.timestamp}
            isStreaming={item.isStreaming}
          />
        )}
        contentContainerStyle={styles.messages}
        ListEmptyComponent={
          <View style={styles.emptyChat}>
            <Ionicons name="chatbubble-ellipses-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>Start a Conversation</Text>
            <Text style={styles.emptySubtitle}>
              Ask about your policy coverage, report an incident, or get guidance on next steps.
            </Text>
          </View>
        }
      />

      {/* Input bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.textInput}
          placeholder="Type a message..."
          placeholderTextColor="#94A3B8"
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleSend}
          editable={!sending}
          multiline
          returnKeyType="send"
        />
        <Pressable
          style={[styles.sendBtn, (!input.trim() || sending) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!input.trim() || sending}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Ionicons name="send" size={20} color="#FFFFFF" />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  nudge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EFF6FF',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#BFDBFE',
  },
  nudgeText: { flex: 1, fontSize: 13, color: '#2563EB', fontWeight: '500' },
  messages: { flexGrow: 1, paddingVertical: 8 },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B', marginTop: 12 },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 20,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E2E8F0',
    gap: 8,
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1E293B',
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.4 },
});
