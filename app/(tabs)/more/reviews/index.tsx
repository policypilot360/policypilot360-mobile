import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchReviews, updateReview } from '@/lib/api';
import type { AnnualReview } from '@/types';
import { safeFormat } from '@/lib/utils';

export default function ReviewsScreen() {
  const { colors } = useColorScheme();
  const [reviews, setReviews] = useState<AnnualReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchReviews();
      setReviews(result.reviews || []);
    } catch (error) { console.error('Failed to load reviews:', error); } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadReviews(); }, []);

  const markComplete = async (id: string) => {
    try {
      await updateReview(id, { status: 'completed' });
      loadReviews();
    } catch { Alert.alert('Error', 'Failed to update review.'); }
  };

  const statusVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'scheduled': return 'info';
      case 'completed': return 'success';
      case 'missed': return 'destructive';
      default: return 'secondary';
    }
  };

  const renderReview = ({ item }: { item: AnnualReview }) => (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={[styles.icon, { backgroundColor: '#ef444420' }]}>
        <Ionicons name="clipboard" size={22} color="#ef4444" />
      </View>
      <View style={styles.info}>
        <Text variant="body" style={styles.name}>
          {item.contact?.first_name} {item.contact?.last_name}
        </Text>
        <Text variant="caption" muted>{item.policy?.carrier} - #{item.policy?.policy_number}</Text>
        {item.scheduled_date && (
          <Text variant="caption" muted>Scheduled: {safeFormat(item.scheduled_date, 'MMM d, yyyy')}</Text>
        )}
      </View>
      <View style={styles.rightCol}>
        <Badge label={item.status} variant={statusVariant(item.status)} />
        {item.status === 'pending' || item.status === 'scheduled' ? (
          <TouchableOpacity onPress={() => markComplete(item.id)} style={styles.completeBtn}>
            <Ionicons name="checkmark-circle" size={22} color="#22c55e" />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={reviews}
        renderItem={renderReview}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadReviews} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <EmptyState title="No reviews" description="Annual policy reviews will appear here" /> : null}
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
  rightCol: { alignItems: 'flex-end', gap: Spacing.xs },
  completeBtn: { marginTop: 4 },
});
