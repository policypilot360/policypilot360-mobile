import { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Image, TouchableOpacity, Linking, ActivityIndicator, useWindowDimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchBlogPost } from '@/lib/api';
import type { BlogPost } from '@/types';
import { safeFormat } from '@/lib/utils';
import { useWindowDimensions } from 'react-native';

export default function BlogPostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useColorScheme();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    fetchBlogPost(id)
      .then(setPost)
      .catch(() => setError('Failed to load post'))
      .finally(() => setIsLoading(false));
  }, [id]);

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error || !post) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text variant="body" muted>{error || 'Post not found'}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Featured Image */}
      {post.featured_image ? (
        <Image source={{ uri: post.featured_image }} style={styles.featuredImage} resizeMode="cover" />
      ) : null}

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.badgeRow}>
          <Badge
            label={post.status}
            variant={post.status === 'published' ? 'success' : post.status === 'scheduled' ? 'info' : 'secondary'}
          />
          {post.ai_generated && (
            <Badge label="AI Generated" variant="secondary" />
          )}
        </View>
        <Text variant="h2" style={styles.title}>{post.title}</Text>
        {post.excerpt ? (
          <Text variant="body" muted style={styles.excerpt}>{post.excerpt}</Text>
        ) : null}
        <View style={styles.meta}>
          <Ionicons name="person-outline" size={13} color={colors.mutedForeground} />
          <Text variant="caption" muted style={styles.metaText}>{post.author.full_name}</Text>
          <Ionicons name="calendar-outline" size={13} color={colors.mutedForeground} style={{ marginLeft: 12 }} />
          <Text variant="caption" muted style={styles.metaText}>
            {post.published_at
              ? safeFormat(post.published_at, 'MMM d, yyyy')
              : post.scheduled_time
              ? `Scheduled ${safeFormat(post.scheduled_time, 'MMM d, yyyy')}`
              : safeFormat(post.created_at, 'MMM d, yyyy')}
          </Text>
        </View>

        {/* Tags */}
        {post.tags.length > 0 && (
          <View style={styles.tags}>
            {post.tags.map((tag) => (
              <View key={tag} style={[styles.tag, { backgroundColor: colors.muted }]}>
                <Text variant="caption" style={{ color: colors.mutedForeground }}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Content — strip HTML tags for plain text display */}
      <Card style={styles.contentCard}>
        <Text variant="body" style={styles.bodyText}>
          {post.content.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim()}
        </Text>
      </Card>

      {/* View on WordPress */}
      {post.wp_post_url ? (
        <TouchableOpacity
          style={[styles.wpButton, { borderColor: colors.border }]}
          onPress={() => Linking.openURL(post.wp_post_url!)}
          activeOpacity={0.7}
        >
          <Ionicons name="globe-outline" size={18} color="#22c55e" />
          <Text variant="body" style={[styles.wpButtonText, { color: '#22c55e' }]}>
            View Live on WordPress
          </Text>
          <Ionicons name="open-outline" size={16} color="#22c55e" />
        </TouchableOpacity>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: Spacing['4xl'] },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  featuredImage: { width: '100%', height: 220 },
  header: { padding: Spacing.lg },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.sm },
  title: { fontWeight: '700', marginBottom: Spacing.sm, lineHeight: 32 },
  excerpt: { marginBottom: Spacing.sm, lineHeight: 22 },
  meta: { flexDirection: 'row', alignItems: 'center', marginTop: Spacing.xs },
  metaText: { marginLeft: 4 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: Spacing.sm },
  tag: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  contentCard: { marginHorizontal: Spacing.lg },
  bodyText: { lineHeight: 24 },
  wpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    margin: Spacing.lg,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
  },
  wpButtonText: { fontWeight: '600' },
});
