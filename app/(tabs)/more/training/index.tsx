import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchTrainingResources } from '@/lib/api';
import type { TrainingResource } from '@/types';

export default function TrainingScreen() {
  const { colors } = useColorScheme();
  const [resources, setResources] = useState<TrainingResource[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadResources = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchTrainingResources();
      setResources(Array.isArray(data) ? data : []);
    } catch (error) { console.error('Failed to load training:', error); } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadResources(); }, []);

  const renderResource = ({ item }: { item: TrainingResource }) => (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.border }]}
      onPress={() => Linking.openURL(item.url)}
      activeOpacity={0.7}
    >
      <View style={[styles.icon, { backgroundColor: '#6366f120' }]}>
        <Ionicons name="book" size={22} color="#6366f1" />
      </View>
      <View style={styles.info}>
        <Text variant="body" style={styles.title}>{item.title}</Text>
        {item.description && <Text variant="caption" muted numberOfLines={2}>{item.description}</Text>}
        {item.category && <Text variant="caption" muted>{item.category}</Text>}
      </View>
      <Ionicons name="open-outline" size={18} color={colors.mutedForeground} />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={resources}
        renderItem={renderResource}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadResources} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <EmptyState title="No training resources" description="Training materials will appear here" /> : null}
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
});
