import { Stack } from 'expo-router';
import { AppProvider } from '../context/AppContext';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="auto" />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="upload"
          options={{ title: 'Upload Policy', presentation: 'modal' }}
        />
        <Stack.Screen
          name="policy/[id]"
          options={{ title: 'Policy Details' }}
        />
        <Stack.Screen
          name="history"
          options={{ title: 'Conversation History' }}
        />
        <Stack.Screen
          name="risk-events"
          options={{ title: 'Risk Events' }}
        />
      </Stack>
    </AppProvider>
  );
}
