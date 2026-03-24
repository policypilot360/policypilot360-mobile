import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchInboxEmails } from '@/lib/api';
import type { InboxEmail } from '@/types';
import { format, isToday, isYesterday } from 'date-fns';

export default function InboxScreen() {
  const { colors } = useColorScheme();
  const [emails, setEmails] = useState<InboxEmail[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadEmails = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchInboxEmails();
      setEmails(result.emails || []);
    } catch {}
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadEmails(); }, []);

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM d');
  };

  const renderEmail = ({ item }: { item: InboxEmail }) => (
    <TouchableOpacity
      style={[styles.row, { borderBottomColor: colors.border, backgroundColor: item.read ? colors.background : colors.secondary }]}
      onPress={() => router.push(`/(tabs)/messages/inbox/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.emailContent}>
        <View style={styles.topRow}>
          <Text variant="body" style={[styles.sender, !item.read && styles.bold]} numberOfLines={1}>
            {item.from_name || item.from_email}
          </Text>
          <Text variant="caption" muted>{formatTime(item.created_at)}</Text>
        </View>
        <Text variant="body" style={[styles.subject, !item.read && styles.bold]} numberOfLines={1}>
          {item.subject}
        </Text>
        <Text variant="caption" muted numberOfLines={1}>{item.body_text?.replace(/<[^>]*>/g, '').slice(0, 80)}</Text>
      </View>
      {item.ai_response && (
        <View style={[styles.aiBadge, { backgroundColor: '#8b5cf620' }]}>
          <Ionicons name="sparkles" size={12} color="#8b5cf6" />
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={emails}
        renderItem={renderEmail}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadEmails} tintColor={colors.primary} />}
        ListEmptyComponent={
          !isLoading ? <EmptyState title="Inbox empty" description="Incoming emails will appear here" /> : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  row: { paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center' },
  emailContent: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  sender: { flex: 1, marginRight: Spacing.sm },
  subject: { marginBottom: 2 },
  bold: { fontWeight: '700' },
  aiBadge: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginLeft: Spacing.sm },
});
