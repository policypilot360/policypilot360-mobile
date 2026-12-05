import { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Share,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore, useDashboardStore } from '@/lib/store';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { safeFormat } from '@/lib/utils';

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

interface UpcomingData {
  bookings: any[];
  reviews: any[];
  conversions: any[];
  recentContacts: any[];
  bookingSlug: string | null;
  timezone?: string;
}

export default function DashboardScreen() {
  const { colors } = useColorScheme();
  const user = useAuthStore((s) => s.user);
  const tenant = useAuthStore((s) => s.tenant);
  const { stats, isLoading, error, fetchStats } = useDashboardStore();
  const [upcoming, setUpcoming] = useState<UpcomingData | null>(null);
  const [copied, setCopied] = useState(false);

  const loadAll = useCallback(async () => {
    fetchStats();
    try {
      const data = await api.get<UpcomingData>('/api/dashboard/upcoming');
      setUpcoming(data);
    } catch (err) {
      console.error('Failed to load upcoming:', err);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  // Use custom domain if configured, otherwise fall back to default app URL
  const appBase = tenant?.custom_domain
    ? `https://${tenant.custom_domain}`
    : 'https://app.policypilot360.com';
  const bookingUrl = upcoming?.bookingSlug
    ? `${appBase}/book/${upcoming.bookingSlug}`
    : null;

  const handleCopyBookingLink = async () => {
    if (!bookingUrl) return;
    if (Platform.OS === 'web') {
      await navigator.clipboard.writeText(bookingUrl);
    } else {
      await Clipboard.setStringAsync(bookingUrl);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareBookingLink = async () => {
    if (!bookingUrl) return;
    try {
      await Share.share({
        message: `Book an appointment with me: ${bookingUrl}`,
        url: bookingUrl,
      });
    } catch {}
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={loadAll} tintColor={colors.primary} />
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

      {/* Stat Cards */}
      <View style={styles.statsGrid}>
        <StatCard title="Total Contacts" value={stats?.totalContacts ?? 0} icon="people" color="#3b82f6"
          onPress={() => router.push('/(tabs)/contacts')} />
        <StatCard title="Active Policies" value={stats?.totalPolicies ?? 0} icon="document-text" color="#22c55e"
          onPress={() => router.push('/(tabs)/policies')} />
        <StatCard title="Clients" value={stats?.totalClients ?? 0} icon="person-circle" color="#8b5cf6"
          onPress={() => router.push('/(tabs)/contacts')} />
        <StatCard title="Prospects" value={stats?.totalProspects ?? 0} icon="person-add" color="#f59e0b"
          onPress={() => router.push('/(tabs)/contacts')} />
        <StatCard title="Pending Reviews" value={stats?.pendingReviews ?? 0} icon="clipboard" color="#ef4444"
          onPress={() => router.push('/(tabs)/more/reviews')} />
        <StatCard title="Bookings" value={stats?.upcomingBookings ?? 0} icon="time" color="#ec4899"
          onPress={() => router.push('/(tabs)/more/bookings')} />
        <StatCard title="Unread Inbox" value={stats?.unreadInbox ?? 0} icon="mail" color="#f97316"
          onPress={() => router.push('/(tabs)/messages')} />
        <StatCard title="Classes" value={stats?.upcomingClasses ?? 0} icon="school" color="#06b6d4"
          onPress={() => router.push('/(tabs)/more/classes')} />
      </View>

      {/* Quick Actions */}
      <Text variant="h3" style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActions}>
        {[
          { label: 'Scan Card', icon: 'camera-outline' as const, route: '/(tabs)/contacts/scan' },
          { label: 'Add Contact', icon: 'person-add-outline' as const, route: '/(tabs)/contacts/new' },
          { label: 'New Booking', icon: 'calendar-outline' as const, route: '/(tabs)/more/bookings' },
          { label: 'Add Policy', icon: 'shield-checkmark-outline' as const, route: '/(tabs)/policies/new' },
          { label: 'New Class', icon: 'school-outline' as const, route: '/(tabs)/more/classes' },
          { label: 'Social Post', icon: 'share-social-outline' as const, route: '/(tabs)/more/social' },
          { label: 'Campaign', icon: 'megaphone-outline' as const, route: '/(tabs)/more/campaigns' },
          { label: 'Send SMS', icon: 'chatbubble-outline' as const, route: '/(tabs)/messages' },
        ].map((action) => (
          <TouchableOpacity
            key={action.label}
            onPress={() => router.push(action.route as any)}
            style={[styles.quickAction, { backgroundColor: colors.secondary }]}
            activeOpacity={0.7}
          >
            <Ionicons name={action.icon} size={22} color={colors.primary} />
            <Text variant="caption" style={styles.quickActionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Booking Link */}
      {bookingUrl && (
        <>
          <Text variant="h3" style={styles.sectionTitle}>Your Booking Link</Text>
          <Card style={styles.bookingCard}>
            <Text variant="caption" muted style={styles.bookingUrl} numberOfLines={1}>
              {bookingUrl}
            </Text>
            <View style={styles.bookingActions}>
              <TouchableOpacity onPress={handleCopyBookingLink} style={[styles.bookingBtn, { backgroundColor: colors.secondary }]}>
                <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={16} color={colors.primary} />
                <Text variant="caption" color={colors.primary} style={styles.bookingBtnText}>
                  {copied ? 'Copied!' : 'Copy'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleShareBookingLink} style={[styles.bookingBtn, { backgroundColor: colors.primary }]}>
                <Ionicons name="share-outline" size={16} color={colors.primaryForeground} />
                <Text variant="caption" color={colors.primaryForeground} style={styles.bookingBtnText}>Share</Text>
              </TouchableOpacity>
            </View>
          </Card>
        </>
      )}

      {/* Upcoming Schedule */}
      <Text variant="h3" style={styles.sectionTitle}>Upcoming Schedule</Text>
      <Card style={styles.scheduleCard}>
        {(!upcoming?.bookings?.length && !upcoming?.reviews?.length) ? (
          <View style={styles.emptySchedule}>
            <Ionicons name="calendar-outline" size={32} color={colors.mutedForeground} />
            <Text variant="body" muted style={styles.emptyText}>No upcoming events</Text>
          </View>
        ) : (
          <>
            {upcoming?.bookings?.map((booking: any) => (
              <TouchableOpacity
                key={booking.id}
                style={[styles.scheduleItem, { borderBottomColor: colors.border }]}
                onPress={() => router.push('/(tabs)/more/bookings')}
                activeOpacity={0.7}
              >
                <View style={[styles.scheduleIcon, { backgroundColor: '#8b5cf620' }]}>
                  <Ionicons name="calendar" size={18} color="#8b5cf6" />
                </View>
                <View style={styles.scheduleInfo}>
                  <Text variant="body" style={styles.scheduleName}>{booking.contact_name}</Text>
                  <Text variant="caption" muted>{booking.event_type?.name || 'Meeting'}</Text>
                </View>
                <View style={styles.scheduleDate}>
                  <Text variant="caption" style={styles.scheduleDateText}>
                    {safeFormat(booking.start_time, 'MMM d', '', upcoming?.timezone)}
                  </Text>
                  <Text variant="caption" muted>
                    {safeFormat(booking.start_time, 'h:mm a', '', upcoming?.timezone)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
            {upcoming?.reviews?.map((review: any) => (
              <TouchableOpacity
                key={review.id}
                style={[styles.scheduleItem, { borderBottomColor: colors.border }]}
                onPress={() => router.push('/(tabs)/more/reviews')}
                activeOpacity={0.7}
              >
                <View style={[styles.scheduleIcon, { backgroundColor: '#f59e0b20' }]}>
                  <Ionicons name="clipboard" size={18} color="#f59e0b" />
                </View>
                <View style={styles.scheduleInfo}>
                  <Text variant="body" style={styles.scheduleName}>
                    {review.contact?.first_name} {review.contact?.last_name}
                  </Text>
                  <Text variant="caption" muted>
                    {review.policy?.carrier} - #{review.policy?.policy_number}
                  </Text>
                </View>
                <View style={styles.scheduleDate}>
                  <Text variant="caption" color="#f59e0b" style={styles.scheduleDateText}>
                    {review.scheduled_date ? safeFormat(review.scheduled_date, 'MMM d', '', upcoming?.timezone) : 'TBD'}
                  </Text>
                  <Text variant="caption" muted>Review due</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        )}
      </Card>

      {/* Upcoming Conversions */}
      {upcoming?.conversions && upcoming.conversions.length > 0 && (
        <>
          <Text variant="h3" style={styles.sectionTitle}>Upcoming Conversions</Text>
          <Card style={styles.scheduleCard}>
            {upcoming.conversions.map((policy: any) => (
              <TouchableOpacity
                key={policy.id}
                style={[styles.scheduleItem, { borderBottomColor: colors.border }]}
                onPress={() => router.push({ pathname: '/(tabs)/policies/[id]', params: { id: policy.id } })}
                activeOpacity={0.7}
              >
                <View style={[styles.scheduleIcon, { backgroundColor: '#ef444420' }]}>
                  <Ionicons name="alert-circle" size={18} color="#ef4444" />
                </View>
                <View style={styles.scheduleInfo}>
                  <Text variant="body" style={styles.scheduleName}>
                    {policy.contact?.first_name} {policy.contact?.last_name}
                  </Text>
                  <Text variant="caption" muted>{policy.carrier} - #{policy.policy_number}</Text>
                </View>
                <View style={styles.scheduleDate}>
                  <Text variant="caption" color="#ef4444" style={styles.scheduleDateText}>
                    {safeFormat(policy.conversion_due_date, 'MMM d', '', upcoming?.timezone)}
                  </Text>
                  <Text variant="caption" muted>Convert by</Text>
                </View>
              </TouchableOpacity>
            ))}
          </Card>
        </>
      )}

      {/* Recent Contacts */}
      {upcoming?.recentContacts && upcoming.recentContacts.length > 0 && (
        <>
          <Text variant="h3" style={styles.sectionTitle}>Recent Contacts</Text>
          <Card style={styles.scheduleCard}>
            {upcoming.recentContacts.map((contact: any) => (
              <TouchableOpacity
                key={contact.id}
                style={[styles.scheduleItem, { borderBottomColor: colors.border }]}
                onPress={() => router.push({ pathname: '/(tabs)/contacts/[id]', params: { id: contact.id } })}
                activeOpacity={0.7}
              >
                <Avatar name={`${contact.first_name} ${contact.last_name}`} size={36} />
                <View style={styles.scheduleInfo}>
                  <Text variant="body" style={styles.scheduleName}>
                    {contact.first_name} {contact.last_name}
                  </Text>
                  <Text variant="caption" muted>{contact.email || 'No email'}</Text>
                </View>
                <Badge
                  label={contact.type === 'client' ? 'Client' : contact.type === 'prospect' ? 'Prospect' : contact.type}
                  variant={contact.type === 'client' ? 'success' : 'info'}
                />
              </TouchableOpacity>
            ))}
          </Card>
        </>
      )}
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
  sectionTitle: { marginBottom: Spacing.md, marginTop: Spacing.md },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  quickAction: {
    alignItems: 'center',
    padding: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: 12,
    width: '23%',
  },
  quickActionLabel: {
    marginTop: Spacing.xs,
    textAlign: 'center',
    fontSize: 10,
  },
  // Booking Link
  bookingCard: { marginBottom: Spacing.sm },
  bookingUrl: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    marginBottom: Spacing.md,
  },
  bookingActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  bookingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
  },
  bookingBtnText: { marginLeft: 4, fontWeight: '500' },
  // Schedule
  scheduleCard: { padding: 0, marginBottom: Spacing.sm },
  emptySchedule: {
    alignItems: 'center',
    paddingVertical: Spacing['3xl'],
  },
  emptyText: { marginTop: Spacing.sm },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  scheduleIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  scheduleName: { fontWeight: '600' },
  scheduleDate: {
    alignItems: 'flex-end',
  },
  scheduleDateText: { fontWeight: '600' },
});
