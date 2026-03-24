import { useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { useDashboardStore } from '@/lib/store';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';

interface MetricCardProps {
  title: string;
  value: number | string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
}

function MetricCard({ title, value, icon, color }: MetricCardProps) {
  return (
    <Card style={styles.metric}>
      <View style={[styles.metricIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text variant="h2" style={styles.metricValue}>{value}</Text>
      <Text variant="caption" muted>{title}</Text>
    </Card>
  );
}

export default function AnalyticsScreen() {
  const { colors } = useColorScheme();
  const { stats, isLoading, fetchStats } = useDashboardStore();

  useEffect(() => { fetchStats(); }, []);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchStats} tintColor={colors.primary} />}
    >
      <Text variant="h2" style={styles.title}>Overview</Text>

      <View style={styles.grid}>
        <MetricCard title="Total Contacts" value={stats?.totalContacts ?? 0} icon="people" color="#3b82f6" />
        <MetricCard title="Clients" value={stats?.totalClients ?? 0} icon="person-circle" color="#8b5cf6" />
        <MetricCard title="Prospects" value={stats?.totalProspects ?? 0} icon="person-add" color="#f59e0b" />
        <MetricCard title="Active Policies" value={stats?.totalPolicies ?? 0} icon="document-text" color="#22c55e" />
        <MetricCard title="Pending Reviews" value={stats?.pendingReviews ?? 0} icon="clipboard" color="#ef4444" />
        <MetricCard title="Upcoming Classes" value={stats?.upcomingClasses ?? 0} icon="school" color="#06b6d4" />
        <MetricCard title="Bookings" value={stats?.upcomingBookings ?? 0} icon="time" color="#ec4899" />
        <MetricCard title="Active Campaigns" value={stats?.activeCampaigns ?? 0} icon="megaphone" color="#14b8a6" />
        <MetricCard title="Communications" value={stats?.recentCommunications ?? 0} icon="chatbubbles" color="#f97316" />
        <MetricCard title="Unread Emails" value={stats?.unreadInbox ?? 0} icon="mail" color="#6366f1" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  title: { marginBottom: Spacing.xl },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -Spacing.xs },
  metric: { width: '48%', marginHorizontal: '1%', marginBottom: Spacing.md, alignItems: 'center' },
  metricIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  metricValue: { marginBottom: 2 },
});
