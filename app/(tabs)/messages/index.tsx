import { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchSmsConversations } from '@/lib/api';
import type { SmsConversation } from '@/types';
import { format, isToday, isYesterday } from 'date-fns';

export default function MessagesScreen() {
  const { colors } = useColorScheme();
  const [conversations, setConversations] = useState<SmsConversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState<'sms' | 'inbox'>('sms');

  const loadConversations = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSmsConversations();
      setConversations(Array.isArray(data) ? data : []);
    } catch {
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, []);

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMM d');
  };

  const renderConversation = ({ item }: { item: SmsConversation }) => {
    const contactName = item.contact
      ? `${item.contact.first_name} ${item.contact.last_name}`
      : item.phone_number;

    return (
      <TouchableOpacity
        style={[styles.row, { borderBottomColor: colors.border }]}
        onPress={() => router.push(`/(tabs)/messages/conversation/${item.id}`)}
        activeOpacity={0.7}
      >
        <Avatar name={contactName} size={48} />
        <View style={styles.info}>
          <View style={styles.topRow}>
            <Text variant="body" style={[styles.name, item.unread_count > 0 && styles.bold]}>
              {contactName}
            </Text>
            <Text variant="caption" muted>{formatTime(item.last_message_at)}</Text>
          </View>
          <Text variant="caption" muted numberOfLines={1}>
            {item.phone_number}
          </Text>
        </View>
        {item.unread_count > 0 && (
          <View style={[styles.unread, { backgroundColor: colors.primary }]}>
            <Text variant="caption" color={colors.primaryForeground} style={styles.unreadText}>
              {item.unread_count}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Tab Switcher */}
      <View style={styles.tabs}>
        <TouchableOpacity
          onPress={() => setTab('sms')}
          style={[styles.tab, tab === 'sms' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
        >
          <Ionicons name="chatbubble-outline" size={18} color={tab === 'sms' ? colors.primary : colors.mutedForeground} />
          <Text variant="body" color={tab === 'sms' ? colors.primary : colors.mutedForeground} style={styles.tabText}>
            SMS
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            setTab('inbox');
            router.push('/(tabs)/messages/inbox');
          }}
          style={[styles.tab, tab === 'inbox' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
        >
          <Ionicons name="mail-outline" size={18} color={tab === 'inbox' ? colors.primary : colors.mutedForeground} />
          <Text variant="body" color={tab === 'inbox' ? colors.primary : colors.mutedForeground} style={styles.tabText}>
            Email Inbox
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={conversations}
        renderItem={renderConversation}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadConversations} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              title="No conversations"
              description="SMS conversations with your contacts will appear here"
            />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabs: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#e5e7eb' },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing.md },
  tabText: { marginLeft: Spacing.xs, fontWeight: '500' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  info: { flex: 1, marginLeft: Spacing.md },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontWeight: '500' },
  bold: { fontWeight: '700' },
  unread: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginLeft: Spacing.sm },
  unreadText: { fontSize: 11, fontWeight: '700' },
});
