import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchClasses } from '@/lib/api';
import type { Class } from '@/types';
import { safeFormat } from '@/lib/utils';

export default function ClassesScreen() {
  const { colors } = useColorScheme();
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadClasses = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchClasses();
      setClasses(result.classes || []);
    } catch (error) { console.error('Failed to load classes:', error); } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadClasses(); }, []);

  const statusVariant = (status: string) => {
    switch (status) {
      case 'published': return 'success';
      case 'draft': return 'secondary';
      case 'completed': return 'info';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const renderClass = ({ item }: { item: Class }) => (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.border }]}
      onPress={() => router.push({ pathname: '/(tabs)/more/classes/[id]', params: { id: item.id } })}
      activeOpacity={0.7}
    >
      <View style={[styles.icon, { backgroundColor: item.type === 'virtual' ? '#3b82f620' : '#22c55e20' }]}>
        <Ionicons name={item.type === 'virtual' ? 'videocam' : 'location'} size={22}
          color={item.type === 'virtual' ? '#3b82f6' : '#22c55e'} />
      </View>
      <View style={styles.info}>
        <Text variant="body" style={styles.title}>{item.title}</Text>
        <Text variant="caption" muted>
          {safeFormat(item.scheduled_at, 'MMM d, yyyy h:mm a')}
        </Text>
        {item._count && <Text variant="caption" muted>{item._count.invitations} invitations</Text>}
      </View>
      <Badge label={item.status} variant={statusVariant(item.status)} />
      <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} style={styles.chevron} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={classes}
        renderItem={renderClass}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadClasses} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <EmptyState title="No classes" description="Create classes and events for your clients" /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  icon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: Spacing.md },
  title: { fontWeight: '600' },
  chevron: { marginLeft: Spacing.sm },
});
