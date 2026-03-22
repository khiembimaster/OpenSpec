import * as signalR from '@microsoft/signalr';
import { HUB_URL } from '../constants/api';

let connection: signalR.HubConnection | null = null;

export function getConnection(): signalR.HubConnection {
  if (!connection) {
    connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL)
      .withAutomaticReconnect()
      .build();
  }
  return connection;
}

export async function ensureConnected(): Promise<signalR.HubConnection> {
  const conn = getConnection();
  if (conn.state === signalR.HubConnectionState.Disconnected) {
    await conn.start();
  }
  return conn;
}

export async function joinConversation(conversationId: string): Promise<void> {
  const conn = await ensureConnected();
  await conn.invoke('JoinConversation', conversationId);
}

export async function leaveConversation(conversationId: string): Promise<void> {
  const conn = await ensureConnected();
  await conn.invoke('LeaveConversation', conversationId);
}

export function onMessageDelta(
  callback: (delta: string) => void,
): signalR.ISubscription<unknown> {
  const conn = getConnection();
  return { dispose: () => conn.off('ReceiveMessageDelta') };
}

export function subscribeMessageDelta(callback: (delta: string) => void): () => void {
  const conn = getConnection();
  conn.on('ReceiveMessageDelta', callback);
  return () => conn.off('ReceiveMessageDelta', callback);
}

export function subscribeMessageComplete(
  callback: (message: { sender: string; content: string; timestamp: string }) => void,
): () => void {
  const conn = getConnection();
  conn.on('ReceiveMessageComplete', callback);
  return () => conn.off('ReceiveMessageComplete', callback);
}
