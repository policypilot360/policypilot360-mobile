import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchNewsletters } from '@/lib/api';
import type { Newsletter } from '@/types';
import { safeFormat } from '@/lib/utils';

export default function NewslettersScreen() {
  const { colors } = useColorScheme();
  const [newsletters, setNewsletters] = useState<Newsletter[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadNewsletters = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchNewsletters();
      setNewsletters(result.newsletters || []);
    } catch (error) { console.error('Failed to load newsletters:', error); } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadNewsletters(); }, []);

  const renderNewsletter = ({ item }: { item: Newsletter }) => (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={[styles.icon, { backgroundColor: '#8b5cf620' }]}>
        <Ionicons name="newspaper" size={22} color="#8b5cf6" />
      </View>
      <View style={styles.info}>
        <Text variant="body" style={styles.subject}>{item.subject}</Text>
        <Text variant="caption" muted>
          {item.sent_at ? `Sent ${safeFormat(item.sent_at, 'MMM d, yyyy')}` : item.scheduled_at ? `Scheduled ${safeFormat(item.scheduled_at, 'MMM d, yyyy')}` : 'Draft'}
        </Text>
        {item._count && <Text variant="caption" muted>{item._count.subscribers} subscribers</Text>}
      </View>
      <Badge
        label={item.status}
        variant={item.status === 'sent' ? 'success' : item.status === 'scheduled' ? 'info' : 'secondary'}
      />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={newsletters}
        renderItem={renderNewsletter}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadNewsletters} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <EmptyState title="No newsletters" description="Create and send newsletters to your subscribers" /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  icon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: Spacing.md },
  subject: { fontWeight: '600' },
});
