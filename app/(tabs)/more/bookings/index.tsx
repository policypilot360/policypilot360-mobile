import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchBookings } from '@/lib/api';
import type { Booking } from '@/types';
import { safeFormat } from '@/lib/utils';

export default function BookingsScreen() {
  const { colors } = useColorScheme();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [timezone, setTimezone] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchBookings();
      setBookings(result.bookings || []);
      if (result.timezone) setTimezone(result.timezone);
    } catch (error) { console.error('Failed to load bookings:', error); } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadBookings(); }, []);

  const renderBooking = ({ item }: { item: Booking }) => (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={[styles.icon, { backgroundColor: '#ec489920' }]}>
        <Ionicons name="time" size={22} color="#ec4899" />
      </View>
      <View style={styles.info}>
        <Text variant="body" style={styles.name}>{item.contact_name}</Text>
        <Text variant="caption" muted>{item.event_type?.name || 'Meeting'}</Text>
        <Text variant="caption" muted>
          {safeFormat(item.start_time, 'MMM d, yyyy h:mm a', '', timezone)}
        </Text>
      </View>
      <Badge
        label={item.status}
        variant={item.status === 'confirmed' ? 'success' : item.status === 'completed' ? 'info' : 'destructive'}
      />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={bookings}
        renderItem={renderBooking}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadBookings} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <EmptyState title="No bookings" description="Upcoming bookings will appear here" /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  icon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: Spacing.md },
  name: { fontWeight: '600' },
});
