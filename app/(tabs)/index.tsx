import { useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { useAuthStore } from '@/lib/store';
import { useDashboardStore } from '@/lib/store';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
  onPress?: () => void;
}

function StatCard({ title, value, icon, color, onPress }: StatCardProps) {
  const { colors } = useColorScheme();
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={onPress ? 0.7 : 1} style={styles.statCard}>
      <Card>
        <View style={styles.statRow}>
          <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
            <Ionicons name={icon} size={22} color={color} />
          </View>
          <View style={styles.statText}>
            <Text variant="h2">{value}</Text>
            <Text variant="caption" muted>{title}</Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
}

export default function DashboardScreen() {
  const { colors } = useColorScheme();
  const user = useAuthStore((s) => s.user);
  const tenant = useAuthStore((s) => s.tenant);
  const { stats, isLoading, error, fetchStats } = useDashboardStore();

  useEffect(() => {
    fetchStats();
  }, []);

  const onRefresh = useCallback(() => {
    fetchStats();
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={colors.primary} />
      }
    >
      {error && (
        <View style={{ backgroundColor: '#fee2e2', padding: 12, borderRadius: 8, marginBottom: 12 }}>
          <Text variant="caption" color="#991b1b">API Error: {error}</Text>
        </View>
      )}

      <View style={styles.header}>
        <Text variant="h2">
          {greeting()}, {user?.full_name?.split(' ')[0] || 'there'}
        </Text>
        {tenant && (
          <Text variant="caption" muted>{tenant.name}</Text>
        )}
      </View>

      <View style={styles.statsGrid}>
        <StatCard
          title="Total Contacts"
          value={stats?.totalContacts ?? 0}
          icon="people"
          color="#3b82f6"
          onPress={() => router.push('/(tabs)/contacts')}
        />
        <StatCard
          title="Active Policies"
          value={stats?.totalPolicies ?? 0}
          icon="document-text"
          color="#22c55e"
          onPress={() => router.push('/(tabs)/policies')}
        />
        <StatCard
          title="Clients"
          value={stats?.totalClients ?? 0}
          icon="person-circle"
          color="#8b5cf6"
          onPress={() => router.push('/(tabs)/contacts')}
        />
        <StatCard
          title="Prospects"
          value={stats?.totalProspects ?? 0}
          icon="person-add"
          color="#f59e0b"
          onPress={() => router.push('/(tabs)/contacts')}
        />
        <StatCard
          title="Pending Reviews"
          value={stats?.pendingReviews ?? 0}
          icon="calendar"
          color="#ef4444"
          onPress={() => router.push('/(tabs)/more/reviews')}
        />
        <StatCard
          title="Upcoming Classes"
          value={stats?.upcomingClasses ?? 0}
          icon="school"
          color="#06b6d4"
          onPress={() => router.push('/(tabs)/more/classes')}
        />
        <StatCard
          title="Bookings"
          value={stats?.upcomingBookings ?? 0}
          icon="time"
          color="#ec4899"
          onPress={() => router.push('/(tabs)/more/bookings')}
        />
        <StatCard
          title="Active Campaigns"
          value={stats?.activeCampaigns ?? 0}
          icon="megaphone"
          color="#14b8a6"
          onPress={() => router.push('/(tabs)/more/campaigns')}
        />
        <StatCard
          title="Unread Messages"
          value={(stats?.unreadInbox ?? 0) + (stats?.unreadSms ?? 0)}
          icon="chatbubbles"
          color="#f97316"
          onPress={() => router.push('/(tabs)/messages')}
        />
      </View>

      {/* Quick Actions */}
      <Text variant="h3" style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActions}>
        {[
          { label: 'Add Contact', icon: 'person-add-outline' as const, route: '/(tabs)/contacts/new' },
          { label: 'Add Policy', icon: 'add-circle-outline' as const, route: '/(tabs)/policies/new' },
          { label: 'Send SMS', icon: 'chatbubble-outline' as const, route: '/(tabs)/messages' },
          { label: 'View Inbox', icon: 'mail-outline' as const, route: '/(tabs)/messages/inbox' },
        ].map((action) => (
          <TouchableOpacity
            key={action.label}
            onPress={() => router.push(action.route as any)}
            style={[styles.quickAction, { backgroundColor: colors.secondary }]}
            activeOpacity={0.7}
          >
            <Ionicons name={action.icon} size={24} color={colors.primary} />
            <Text variant="caption" style={styles.quickActionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  header: { marginBottom: Spacing.xl },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -Spacing.xs,
    marginBottom: Spacing.xl,
  },
  statCard: {
    width: '50%',
    paddingHorizontal: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  statText: { flex: 1 },
  sectionTitle: { marginBottom: Spacing.md },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: 12,
    width: '23%',
  },
  quickActionLabel: {
    marginTop: Spacing.xs,
    textAlign: 'center',
    fontSize: 11,
  },
});
