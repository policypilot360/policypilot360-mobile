import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Text } from '@/components/ui/Text';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchAgents } from '@/lib/api';
import type { User } from '@/types';

export default function AgentsScreen() {
  const { colors } = useColorScheme();
  const [agents, setAgents] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadAgents = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchAgents();
      setAgents(Array.isArray(data) ? data : []);
    } catch (error) { console.error('Failed to load agents:', error); } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadAgents(); }, []);

  const renderAgent = ({ item }: { item: User }) => (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <Avatar name={item.full_name} size={44} />
      <View style={styles.info}>
        <Text variant="body" style={styles.name}>{item.full_name}</Text>
        <Text variant="caption" muted>{item.email}</Text>
      </View>
      <Badge label={item.role.replace('_', ' ')} variant="secondary" />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={agents}
        renderItem={renderAgent}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadAgents} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <EmptyState title="No team members" description="Your team will appear here" /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  info: { flex: 1, marginLeft: Spacing.md },
  name: { fontWeight: '600' },
});
