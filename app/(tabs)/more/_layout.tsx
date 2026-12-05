import { Stack, useSegments, router } from 'expo-router';
import { useEffect } from 'react';
import { useColorScheme } from '@/hooks/useColorScheme';

export default function MoreLayout() {
  const { colors } = useColorScheme();

  return (
    <Stack
      initialRouteName="index"
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'More' }} />
      <Stack.Screen name="agents/index" options={{ title: 'Team' }} />
      <Stack.Screen name="analytics/index" options={{ title: 'Analytics' }} />
      <Stack.Screen name="bookings/index" options={{ title: 'Bookings' }} />
      <Stack.Screen name="campaigns/index" options={{ title: 'Campaigns' }} />
      <Stack.Screen name="campaigns/[id]" options={{ title: 'Campaign Details' }} />
      <Stack.Screen name="classes/index" options={{ title: 'Classes' }} />
      <Stack.Screen name="classes/[id]" options={{ title: 'Class Details' }} />
      <Stack.Screen name="newsletters/index" options={{ title: 'Newsletters' }} />
      <Stack.Screen name="recruits/index" options={{ title: 'Recruits' }} />
      <Stack.Screen name="recruits/[id]" options={{ title: 'Recruit Details' }} />
      <Stack.Screen name="reviews/index" options={{ title: 'Annual Reviews' }} />
      <Stack.Screen name="settings/index" options={{ title: 'Settings' }} />
      <Stack.Screen name="social/index" options={{ title: 'Social Media' }} />
      <Stack.Screen name="training/index" options={{ title: 'Training' }} />
      <Stack.Screen name="blog/index" options={{ title: 'Blog' }} />
      <Stack.Screen name="blog/[id]" options={{ title: 'Post' }} />
      <Stack.Screen name="support/index" options={{ title: 'Get Help' }} />
      <Stack.Screen name="academy/index" options={{ title: 'Five Rings Academy' }} />
    </Stack>
  );
}
