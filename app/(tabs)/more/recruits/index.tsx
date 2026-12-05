import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchRecruits } from '@/lib/api';
import type { AgentRecruit } from '@/types';

const statusColors: Record<string, 'success' | 'info' | 'warning' | 'secondary' | 'destructive'> = {
  lead: 'secondary',
  contacted: 'info',
  interested: 'info',
  pre_licensing: 'warning',
  exam_scheduled: 'warning',
  licensed: 'success',
  active: 'success',
  inactive: 'destructive',
};

export default function RecruitsScreen() {
  const { colors } = useColorScheme();
  const [recruits, setRecruits] = useState<AgentRecruit[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadRecruits = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchRecruits();
      setRecruits(result.recruits || []);
    } catch (error) { console.error('Failed to load recruits:', error); } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadRecruits(); }, []);

  const renderRecruit = ({ item }: { item: AgentRecruit }) => {
    const name = item.contact ? `${item.contact.first_name} ${item.contact.last_name}` : 'Unknown';
    return (
      <TouchableOpacity
        style={[styles.row, { borderBottomColor: colors.border }]}
        onPress={() => router.push({ pathname: '/(tabs)/more/recruits/[id]', params: { id: item.id } })}
        activeOpacity={0.7}
      >
        <Avatar name={name} size={44} color="#f59e0b" />
        <View style={styles.info}>
          <Text variant="body" style={styles.name}>{name}</Text>
          <Text variant="caption" muted>
            {item.licensed_states?.length ? `Licensed: ${item.licensed_states.join(', ')}` : 'No licenses yet'}
          </Text>
        </View>
        <Badge label={item.status.replace('_', ' ')} variant={statusColors[item.status] || 'secondary'} />
        <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} style={styles.chevron} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={recruits}
        renderItem={renderRecruit}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadRecruits} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <EmptyState title="No recruits" description="Track your agent recruitment pipeline" /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  info: { flex: 1, marginLeft: Spacing.md },
  name: { fontWeight: '600' },
  chevron: { marginLeft: Spacing.sm },
});
