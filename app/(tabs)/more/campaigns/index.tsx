import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchCampaigns } from '@/lib/api';
import type { Campaign } from '@/types';

export default function CampaignsScreen() {
  const { colors } = useColorScheme();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadCampaigns = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchCampaigns();
      setCampaigns(result.campaigns || []);
    } catch (error) { console.error('Failed to load campaigns:', error); } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadCampaigns(); }, []);

  const renderCampaign = ({ item }: { item: Campaign }) => (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.border }]}
      onPress={() => router.push({ pathname: '/(tabs)/more/campaigns/[id]', params: { id: item.id } })}
      activeOpacity={0.7}
    >
      <View style={[styles.icon, { backgroundColor: '#14b8a620' }]}>
        <Ionicons name={item.type === 'drip' ? 'water' : 'flash'} size={22} color="#14b8a6" />
      </View>
      <View style={styles.info}>
        <Text variant="body" style={styles.name}>{item.name}</Text>
        <Text variant="caption" muted>
          {item.type === 'drip' ? 'Drip Campaign' : 'Blast Campaign'} · {item.audience}
        </Text>
        {item._count && <Text variant="caption" muted>{item._count.enrollments} enrolled · {item._count.emails} emails</Text>}
      </View>
      <Badge label={item.active ? 'Active' : 'Paused'} variant={item.active ? 'success' : 'secondary'} />
      <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} style={styles.chevron} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={campaigns}
        renderItem={renderCampaign}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadCampaigns} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <EmptyState title="No campaigns" description="Create drip or blast email campaigns" /> : null}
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
  chevron: { marginLeft: Spacing.sm },
});
