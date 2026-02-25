import { Stack } from 'expo-router/stack';
import { SQLiteProvider } from 'expo-sqlite';
import { DATABASE_NAME, initDatabase } from '@/db/client';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initDatabase}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="session/[slot]"
          options={{
            presentation: 'fullScreenModal',
            gestureEnabled: false,
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="results/[sessionId]"
          options={{
            headerShown: true,
            headerTransparent: true,
            headerBlurEffect: 'regular',
            headerBackButtonDisplayMode: 'minimal',
            title: 'Ergebnisse',
          }}
        />
        <Stack.Screen
          name="history/index"
          options={{
            headerShown: true,
            headerTransparent: true,
            headerBlurEffect: 'regular',
            headerBackButtonDisplayMode: 'minimal',
            title: 'Verlauf',
          }}
        />
      </Stack>
    </SQLiteProvider>
  );
}
