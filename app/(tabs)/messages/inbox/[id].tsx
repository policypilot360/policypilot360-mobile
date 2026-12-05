import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchInboxEmail, markInboxRead } from '@/lib/api';
import type { InboxEmail } from '@/types';
import { safeFormat } from '@/lib/utils';

export default function InboxEmailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const [email, setEmail] = useState<InboxEmail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadEmail = async () => {
    setIsLoading(true);
    try {
      const data = await fetchInboxEmail(id);
      setEmail(data);
      if (data.status === 'new') {
        await markInboxRead(id).catch(() => {});
      }
    } catch {
      Alert.alert('Error', 'Failed to load email.');
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadEmail(); }, [id]);

  if (isLoading || !email) return <LoadingScreen />;

  // Strip HTML tags for plain text display
  const plainBody = (email.body_html || email.body_text || '').replace(/<[^>]*>/g, '').trim();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadEmail} tintColor={colors.primary} />}
    >
      <Text variant="h2" style={styles.subject}>{email.subject}</Text>

      <Card style={styles.section}>
        <View style={styles.metaRow}>
          <Ionicons name="person-outline" size={16} color={colors.mutedForeground} />
          <Text variant="body" style={styles.metaText}>
            {email.from_name ? `${email.from_name} <${email.from_email}>` : email.from_email}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Ionicons name="time-outline" size={16} color={colors.mutedForeground} />
          <Text variant="caption" muted style={styles.metaText}>
            {safeFormat(email.created_at, 'EEEE, MMMM d, yyyy h:mm a')}
          </Text>
        </View>
      </Card>

      <Card style={styles.section}>
        <Text variant="body" style={styles.body}>{plainBody}</Text>
      </Card>

      {email.ai_response && (
        <Card style={styles.section}>
          <View style={styles.aiHeader}>
            <Ionicons name="sparkles" size={18} color="#8b5cf6" />
            <Text variant="h3" style={styles.aiTitle}>AI Suggested Reply</Text>
          </View>
          <Text variant="body" muted style={styles.aiDraft}>{email.ai_response}</Text>
          <Button title="Use This Reply" onPress={() => Alert.alert('Reply', 'Reply functionality available in the web app.')} variant="outline" style={styles.replyBtn} />
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  subject: { marginBottom: Spacing.lg },
  section: { marginBottom: Spacing.lg },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs },
  metaText: { marginLeft: Spacing.sm, flex: 1 },
  body: { lineHeight: 24 },
  aiHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  aiTitle: { marginLeft: Spacing.sm },
  aiDraft: { lineHeight: 22, marginBottom: Spacing.md },
  replyBtn: { alignSelf: 'flex-start' },
});
