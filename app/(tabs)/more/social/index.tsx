import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchSocialPosts } from '@/lib/api';
import type { SocialPost } from '@/types';
import { safeFormat } from '@/lib/utils';

const platformIcon: Record<string, { name: React.ComponentProps<typeof Ionicons>['name']; color: string }> = {
  facebook: { name: 'logo-facebook', color: '#1877f2' },
  instagram: { name: 'logo-instagram', color: '#e4405f' },
  linkedin: { name: 'logo-linkedin', color: '#0a66c2' },
};

export default function SocialScreen() {
  const { colors } = useColorScheme();
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadPosts = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchSocialPosts();
      setPosts(result.posts || []);
    } catch (error) { console.error('Failed to load social posts:', error); } finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadPosts(); }, []);

  const renderPost = ({ item }: { item: SocialPost }) => {
    const pi = platformIcon[item.platform] || { name: 'share-social' as const, color: '#6b7280' };
    return (
      <View style={[styles.row, { borderBottomColor: colors.border }]}>
        <View style={[styles.icon, { backgroundColor: pi.color + '20' }]}>
          <Ionicons name={pi.name} size={22} color={pi.color} />
        </View>
        <View style={styles.info}>
          <Text variant="body" numberOfLines={2}>{item.content}</Text>
          <Text variant="caption" muted>
            {item.published_at
              ? `Published ${safeFormat(item.published_at, 'MMM d, yyyy h:mm a')}`
              : item.scheduled_at
                ? `Scheduled ${safeFormat(item.scheduled_at, 'MMM d, yyyy h:mm a')}`
                : 'Draft'}
          </Text>
        </View>
        <Badge
          label={item.status}
          variant={item.status === 'published' ? 'success' : item.status === 'scheduled' ? 'info' : 'secondary'}
        />
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadPosts} tintColor={colors.primary} />}
        ListEmptyComponent={!isLoading ? <EmptyState title="No social posts" description="Schedule and manage social media posts" /> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  icon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: Spacing.md },
});
