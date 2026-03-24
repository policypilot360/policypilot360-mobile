import { Stack } from 'expo-router';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function MessagesLayout() {
  const { colors } = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Messages' }} />
      <Stack.Screen name="inbox" options={{ title: 'Email Inbox' }} />
      <Stack.Screen name="conversation/[id]" options={{ title: 'Conversation' }} />
      <Stack.Screen name="inbox/[id]" options={{ title: 'Email' }} />
    </Stack>
  );
}
