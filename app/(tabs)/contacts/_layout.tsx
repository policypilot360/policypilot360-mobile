import { Stack } from 'expo-router';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function ContactsLayout() {
  const { colors } = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Contacts' }} />
      <Stack.Screen name="[id]" options={{ title: 'Contact Details' }} />
      <Stack.Screen name="new" options={{ title: 'New Contact', presentation: 'modal' }} />
      <Stack.Screen name="scan" options={{ title: 'Scan Contact', presentation: 'modal' }} />
    </Stack>
  );
}
