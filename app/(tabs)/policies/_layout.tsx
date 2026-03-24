import { Stack } from 'expo-router';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function PoliciesLayout() {
  const { colors } = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Policies' }} />
      <Stack.Screen name="[id]" options={{ title: 'Policy Details' }} />
      <Stack.Screen name="new" options={{ title: 'New Policy', presentation: 'modal' }} />
    </Stack>
  );
}
