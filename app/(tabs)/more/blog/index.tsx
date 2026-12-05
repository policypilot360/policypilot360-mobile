import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Image } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchBlogPosts } from '@/lib/api';
import type { BlogPost } from '@/types';
import { safeFormat } from '@/lib/utils';

export default function BlogScreen() {
  const { colors } = useColorScheme();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadPosts = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchBlogPosts();
      setPosts(result.posts || []);
    } catch (error) {
      console.error('Failed to load blog posts:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadPosts(); }, []);

  const publishedPosts = posts.filter(p => p.status === 'published');
  const otherPosts = posts.filter(p => p.status !== 'published');
  const sortedPosts = [...publishedPosts, ...otherPosts];

  const renderPost = ({ item }: { item: BlogPost }) => (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.border }]}
      onPress={() => router.push(`/(tabs)/more/blog/${item.id}` as any)}
      activeOpacity={0.7}
    >
      {item.featured_image ? (
        <Image source={{ uri: item.featured_image }} style={styles.thumbnail} />
      ) : (
        <View style={[styles.icon, { backgroundColor: '#3b82f620' }]}>
          <Ionicons name="document-text-outline" size={22} color="#3b82f6" />
        </View>
      )}
      <View style={styles.info}>
        <Text variant="body" style={styles.title} numberOfLines={2}>{item.title}</Text>
        {item.excerpt ? (
          <Text variant="caption" muted numberOfLines={1}>{item.excerpt}</Text>
        ) : null}
        <View style={styles.meta}>
          <Text variant="caption" muted>
            {item.status === 'published' && item.published_at
              ? safeFormat(item.published_at, 'MMM d, yyyy')
              : item.status === 'scheduled' && item.scheduled_time
              ? `Scheduled ${safeFormat(item.scheduled_time, 'MMM d')}`
              : 'Draft'}
          </Text>
          {item.wp_post_url ? (
            <View style={styles.wpBadge}>
              <Ionicons name="globe-outline" size={11} color="#22c55e" />
              <Text variant="caption" style={{ color: '#22c55e', marginLeft: 2 }}>Live</Text>
            </View>
          ) : null}
        </View>
      </View>
      <Badge
        label={item.status}
        variant={
          item.status === 'published' ? 'success'
          : item.status === 'scheduled' ? 'info'
          : item.status === 'failed' ? 'destructive'
          : 'secondary'
        }
      />
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={sortedPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadPosts} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              title="No blog posts yet"
              description="Create blog posts on the web app and they'll appear here"
            />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnail: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  info: { flex: 1, marginLeft: Spacing.md, marginRight: Spacing.sm },
  title: { fontWeight: '600', marginBottom: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: 2, gap: 8 },
  wpBadge: { flexDirection: 'row', alignItems: 'center' },
});
