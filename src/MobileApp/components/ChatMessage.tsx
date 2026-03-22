import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  sender: string;
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}

export default function ChatMessage({ sender, content, timestamp, isStreaming }: Props) {
  const isUser = sender === 'user';
  return (
    <View style={[styles.row, isUser ? styles.userRow : styles.botRow]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
        <Text style={[styles.text, isUser && styles.userText]}>
          {content}
          {isStreaming && <Text style={styles.cursor}>▌</Text>}
        </Text>
        <Text style={styles.time}>
          {new Date(timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { marginVertical: 4, paddingHorizontal: 12 },
  userRow: { alignItems: 'flex-end' },
  botRow: { alignItems: 'flex-start' },
  bubble: {
    maxWidth: '80%',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
  },
  userBubble: { backgroundColor: '#2563EB', borderBottomRightRadius: 4 },
  botBubble: { backgroundColor: '#F1F5F9', borderBottomLeftRadius: 4 },
  text: { fontSize: 15, lineHeight: 22, color: '#1E293B' },
  userText: { color: '#FFFFFF' },
  time: { fontSize: 11, color: '#94A3B8', marginTop: 4, alignSelf: 'flex-end' },
  cursor: { color: '#94A3B8' },
});
