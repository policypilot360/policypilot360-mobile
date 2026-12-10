import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { useColorScheme } from '@/hooks/useColorScheme';
import { useAuthStore } from '@/lib/store';
import { Spacing } from '@/constants/theme';

interface MenuItem {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  route: string;
  color: string;
}

const menuSections: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Client Management',
    items: [
      { label: 'Classes & Events', icon: 'school-outline', route: '/(tabs)/more/classes', color: '#06b6d4' },
      { label: 'Bookings', icon: 'calendar-outline', route: '/(tabs)/more/bookings', color: '#ec4899' },
      { label: 'Annual Reviews', icon: 'clipboard-outline', route: '/(tabs)/more/reviews', color: '#ef4444' },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { label: 'Campaigns', icon: 'megaphone-outline', route: '/(tabs)/more/campaigns', color: '#14b8a6' },
      { label: 'Newsletters', icon: 'newspaper-outline', route: '/(tabs)/more/newsletters', color: '#8b5cf6' },
      { label: 'Blog', icon: 'document-text-outline', route: '/(tabs)/more/blog', color: '#3b82f6' },
      { label: 'Social Media', icon: 'share-social-outline', route: '/(tabs)/more/social', color: '#06b6d4' },
    ],
  },
  {
    title: 'Team',
    items: [
      { label: 'Team Members', icon: 'people-circle-outline', route: '/(tabs)/more/agents', color: '#22c55e' },
      { label: 'Recruitment', icon: 'person-add-outline', route: '/(tabs)/more/recruits', color: '#f59e0b' },
      { label: 'Five Rings Academy', icon: 'school-outline', route: '/(tabs)/more/academy', color: '#6366f1' },
      { label: 'Training', icon: 'book-outline', route: '/(tabs)/more/training', color: '#8b5cf6' },
    ],
  },
  {
    title: 'Insights',
    items: [
      { label: 'Analytics', icon: 'bar-chart-outline', route: '/(tabs)/more/analytics', color: '#f97316' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'Get Help', icon: 'help-buoy-outline', route: '/(tabs)/more/support', color: '#ec4899' },
    ],
  },
];

export default function MoreScreen() {
  const { colors } = useColorScheme();
  const { user, tenant, signOut } = useAuthStore();

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      {/* User Card */}
      <Card style={styles.userCard}>
        <View style={styles.userInfo}>
          <View style={[styles.userAvatar, { backgroundColor: colors.primary }]}>
            <Text variant="h3" color={colors.primaryForeground}>
              {user?.full_name?.split(' ').map((n) => n[0]).join('').toUpperCase() || '?'}
            </Text>
          </View>
          <View style={styles.userText}>
            <Text variant="h3">{user?.full_name || 'User'}</Text>
            <Text variant="caption" muted>{user?.email}</Text>
            <Text variant="caption" muted>{tenant?.name}</Text>
          </View>
        </View>
      </Card>

      {/* Menu Sections */}
      {menuSections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text variant="label" muted style={styles.sectionTitle}>
            {section.title.toUpperCase()}
          </Text>
          <Card padding={0}>
            {section.items.map((item, idx) => (
              <TouchableOpacity
                key={item.route}
                onPress={() => router.push(item.route as any)}
                style={[
                  styles.menuItem,
                  idx < section.items.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth },
                ]}
                activeOpacity={0.7}
              >
                <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
                  <Ionicons name={item.icon} size={20} color={item.color} />
                </View>
                <Text variant="body" style={styles.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            ))}
          </Card>
        </View>
      ))}

      {/* Settings */}
      <View style={styles.section}>
        <Card padding={0}>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/more/settings')}
            style={styles.menuItem}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIcon, { backgroundColor: '#6b728020' }]}>
              <Ionicons name="settings-outline" size={20} color="#6b7280" />
            </View>
            <Text variant="body" style={styles.menuLabel}>Settings</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
          </TouchableOpacity>
        </Card>
      </View>

      {/* Sign Out */}
      <TouchableOpacity
        onPress={handleSignOut}
        style={styles.signOut}
        activeOpacity={0.7}
      >
        <Ionicons name="log-out-outline" size={20} color={colors.destructive} />
        <Text variant="body" color={colors.destructive} style={styles.signOutText}>
          Sign Out
        </Text>
      </TouchableOpacity>

      <Text variant="caption" muted style={styles.version}>PolicyPilot360 v1.0.0</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  userCard: { marginBottom: Spacing.xl },
  userInfo: { flexDirection: 'row', alignItems: 'center' },
  userAvatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  userText: { marginLeft: Spacing.md, flex: 1 },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { marginBottom: Spacing.sm, marginLeft: Spacing.xs, fontSize: 11, letterSpacing: 0.5 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  menuIcon: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, marginLeft: Spacing.md, fontWeight: '500' },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
    marginTop: Spacing.md,
  },
  signOutText: { marginLeft: Spacing.sm, fontWeight: '500' },
  version: { textAlign: 'center', marginTop: Spacing.md },
});
