import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';

interface Props {
  sender: string;
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}

export default function ChatMessage({ sender, content, timestamp, isStreaming }: Props) {
  const isUser = sender === 'user';

  const mdStyles = isUser ? userMarkdownStyles : botMarkdownStyles;

  return (
    <View style={[styles.row, isUser ? styles.userRow : styles.botRow]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
        <Markdown style={mdStyles}>
          {isStreaming ? content + ' ▌' : content}
        </Markdown>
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

const baseTextStyle = { fontSize: 15, lineHeight: 22 };

const botMarkdownStyles = StyleSheet.create({
  body: { ...baseTextStyle, color: '#1E293B' },
  paragraph: { marginTop: 0, marginBottom: 8 },
  strong: { fontWeight: 'bold' as const },
  em: { fontStyle: 'italic' as const },
  bullet_list: { marginVertical: 4 },
  ordered_list: { marginVertical: 4 },
  list_item: { marginVertical: 2 },
  code_inline: {
    backgroundColor: '#E2E8F0',
    color: '#0F172A',
    paddingHorizontal: 4,
    borderRadius: 4,
    fontFamily: 'monospace',
    fontSize: 13,
  },
  fence: {
    backgroundColor: '#E2E8F0',
    color: '#0F172A',
    padding: 10,
    borderRadius: 8,
    fontFamily: 'monospace',
    fontSize: 13,
    marginVertical: 6,
  },
  code_block: {
    backgroundColor: '#E2E8F0',
    color: '#0F172A',
    padding: 10,
    borderRadius: 8,
    fontFamily: 'monospace',
    fontSize: 13,
    marginVertical: 6,
  },
  heading1: { fontSize: 20, fontWeight: 'bold' as const, marginVertical: 6, color: '#1E293B' },
  heading2: { fontSize: 18, fontWeight: 'bold' as const, marginVertical: 5, color: '#1E293B' },
  heading3: { fontSize: 16, fontWeight: 'bold' as const, marginVertical: 4, color: '#1E293B' },
  blockquote: {
    borderLeftWidth: 3,
    borderLeftColor: '#94A3B8',
    paddingLeft: 10,
    marginVertical: 6,
    backgroundColor: '#F8FAFC',
  },
  hr: { backgroundColor: '#CBD5E1', height: 1, marginVertical: 8 },
  link: { color: '#2563EB', textDecorationLine: 'underline' as const },
});

const userMarkdownStyles = StyleSheet.create({
  body: { ...baseTextStyle, color: '#FFFFFF' },
  paragraph: { marginTop: 0, marginBottom: 8 },
  strong: { fontWeight: 'bold' as const },
  em: { fontStyle: 'italic' as const },
  bullet_list: { marginVertical: 4 },
  ordered_list: { marginVertical: 4 },
  list_item: { marginVertical: 2 },
  code_inline: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    color: '#FFFFFF',
    paddingHorizontal: 4,
    borderRadius: 4,
    fontFamily: 'monospace',
    fontSize: 13,
  },
  fence: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    color: '#FFFFFF',
    padding: 10,
    borderRadius: 8,
    fontFamily: 'monospace',
    fontSize: 13,
    marginVertical: 6,
  },
  code_block: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    color: '#FFFFFF',
    padding: 10,
    borderRadius: 8,
    fontFamily: 'monospace',
    fontSize: 13,
    marginVertical: 6,
  },
  heading1: { fontSize: 20, fontWeight: 'bold' as const, marginVertical: 6, color: '#FFFFFF' },
  heading2: { fontSize: 18, fontWeight: 'bold' as const, marginVertical: 5, color: '#FFFFFF' },
  heading3: { fontSize: 16, fontWeight: 'bold' as const, marginVertical: 4, color: '#FFFFFF' },
  blockquote: {
    borderLeftWidth: 3,
    borderLeftColor: 'rgba(255,255,255,0.5)',
    paddingLeft: 10,
    marginVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  hr: { backgroundColor: 'rgba(255,255,255,0.3)', height: 1, marginVertical: 8 },
  link: { color: '#BFDBFE', textDecorationLine: 'underline' as const },
});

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
  time: { fontSize: 11, color: '#94A3B8', marginTop: 4, alignSelf: 'flex-end' },
});
