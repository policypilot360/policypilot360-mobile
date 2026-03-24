import { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { SearchBar } from '@/components/ui/SearchBar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchPolicies } from '@/lib/api';
import type { Policy } from '@/types';
import { format } from 'date-fns';

export default function PoliciesListScreen() {
  const { colors } = useColorScheme();
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  const loadPolicies = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      if (filter !== 'all') params.type = filter;
      const result = await fetchPolicies(params);
      setPolicies(result.policies || []);
    } catch {
      Alert.alert('Error', 'Failed to load policies.');
    } finally {
      setIsLoading(false);
    }
  }, [search, filter]);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies]);

  const renderPolicy = ({ item }: { item: Policy }) => {
    const statusVariant = item.status === 'active' ? 'success' : item.status === 'lapsed' ? 'warning' : 'destructive';
    return (
      <TouchableOpacity
        style={[styles.row, { borderBottomColor: colors.border }]}
        onPress={() => router.push(`/(tabs)/policies/${item.id}`)}
        activeOpacity={0.7}
      >
        <View style={[styles.typeIcon, { backgroundColor: item.type === 'insurance' ? '#3b82f620' : '#8b5cf620' }]}>
          <Ionicons
            name={item.type === 'insurance' ? 'shield-checkmark' : 'trending-up'}
            size={22}
            color={item.type === 'insurance' ? '#3b82f6' : '#8b5cf6'}
          />
        </View>
        <View style={styles.info}>
          <Text variant="body" style={styles.carrier}>{item.carrier}</Text>
          <Text variant="caption" muted>#{item.policy_number}</Text>
          {item.contact && (
            <Text variant="caption" muted>
              {item.contact.first_name} {item.contact.last_name}
            </Text>
          )}
        </View>
        <View style={styles.rightColumn}>
          <Badge label={item.status} variant={statusVariant} />
          {item.face_value && (
            <Text variant="caption" muted style={styles.value}>
              ${Number(item.face_value).toLocaleString()}
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>
    );
  };

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'insurance', label: 'Insurance' },
    { key: 'annuity', label: 'Annuity' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.searchContainer}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search policies..." />
        <View style={styles.filters}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[
                styles.filterChip,
                { backgroundColor: filter === f.key ? colors.primary : colors.secondary },
              ]}
            >
              <Text
                variant="caption"
                color={filter === f.key ? colors.primaryForeground : colors.foreground}
                style={styles.filterText}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={policies}
        renderItem={renderPolicy}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadPolicies} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              title="No policies found"
              description="Track your clients' insurance policies and annuities"
              actionLabel="Add Policy"
              onAction={() => router.push('/(tabs)/policies/new')}
            />
          ) : null
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/(tabs)/policies/new')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={colors.primaryForeground} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchContainer: { padding: Spacing.lg, paddingBottom: 0 },
  filters: { flexDirection: 'row', marginBottom: Spacing.md },
  filterChip: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: 20, marginRight: Spacing.sm },
  filterText: { fontWeight: '500' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  typeIcon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: Spacing.md },
  carrier: { fontWeight: '600' },
  rightColumn: { alignItems: 'flex-end', marginRight: Spacing.sm },
  value: { marginTop: 2 },
  fab: {
    position: 'absolute', bottom: 20, right: 20, width: 56, height: 56,
    borderRadius: 28, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5,
  },
});
