import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Linking } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuthStore, useContactLabelsStore } from '@/lib/store';
import type { ContactLabelConfig } from '@/lib/store';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { useState } from 'react';
import { updateTenant } from '@/lib/api';

const VARIANT_OPTIONS: { value: ContactLabelConfig['variant']; label: string }[] = [
  { value: 'success', label: 'Green' },
  { value: 'info', label: 'Blue' },
  { value: 'warning', label: 'Yellow' },
  { value: 'secondary', label: 'Gray' },
  { value: 'destructive', label: 'Red' },
];

export default function SettingsScreen() {
  const { colors } = useColorScheme();
  const { user, tenant, loadUserProfile, signOut, deleteAccount } = useAuthStore();
  const { labels, updateLabel, updateVariant, resetDefaults } = useContactLabelsStore();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: tenant?.name || '',
    primary_email: tenant?.primary_email || '',
    primary_phone: tenant?.primary_phone || '',
    address: tenant?.address || '',
    city: tenant?.city || '',
    state: tenant?.state || '',
    zip: tenant?.zip || '',
  });

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateTenant(form);
      await loadUserProfile();
      Alert.alert('Success', 'Settings updated.');
    } catch (error) {
      Alert.alert('Error', (error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleResetLabels = () => {
    Alert.alert('Reset Labels', 'Reset all contact labels to defaults?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', onPress: resetDefaults },
    ]);
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)/login');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This will permanently delete your account and all associated data. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete My Account',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Are you sure?',
              'Type "DELETE" to confirm. All your data will be permanently removed.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Yes, Delete Everything',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await deleteAccount();
                      router.replace('/(auth)/login');
                    } catch (error) {
                      Alert.alert('Error', (error as Error).message || 'Failed to delete account. Please try again.');
                    }
                  },
                },
              ]
            );
          },
        },
      ]
    );
  };

  const labelKeys = Object.keys(labels);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Subscription Card */}
      <SubscriptionCard tenant={tenant} />

      {/* Account Info */}
      <Card style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>Account</Text>
        <View style={styles.infoRow}>
          <Text variant="caption" muted>Email</Text>
          <Text variant="body">{user?.email}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text variant="caption" muted>Role</Text>
          <Text variant="body">{user?.role?.replace('_', ' ')}</Text>
        </View>
      </Card>

      {/* Contact Labels */}
      <Card style={styles.section}>
        <View style={styles.labelHeader}>
          <Text variant="h3" style={styles.sectionTitle}>Contact Labels</Text>
          <TouchableOpacity onPress={handleResetLabels}>
            <Text variant="caption" color={colors.info}>Reset</Text>
          </TouchableOpacity>
        </View>
        <Text variant="caption" muted style={styles.labelDescription}>
          Customize how contact types are labeled and colored throughout the app.
        </Text>

        {labelKeys.map((key) => {
          const config = labels[key];
          return (
            <View key={key} style={[styles.labelRow, { borderBottomColor: colors.border }]}>
              <View style={styles.labelLeft}>
                <Text variant="caption" muted style={styles.labelKey}>
                  {key.replace('_', ' ').toUpperCase()}
                </Text>
                <Input
                  value={config.label}
                  onChangeText={(text) => updateLabel(key, text)}
                  placeholder="Label name"
                  style={styles.labelInput}
                />
              </View>
              <View style={styles.labelRight}>
                <Badge label={config.label} variant={config.variant} />
                <View style={styles.variantRow}>
                  {VARIANT_OPTIONS.map((opt) => (
                    <TouchableOpacity
                      key={opt.value}
                      onPress={() => updateVariant(key, opt.value)}
                      style={[
                        styles.colorDot,
                        {
                          backgroundColor:
                            opt.value === 'success' ? '#22c55e' :
                            opt.value === 'info' ? '#3b82f6' :
                            opt.value === 'warning' ? '#f59e0b' :
                            opt.value === 'destructive' ? '#ef4444' :
                            '#9ca3af',
                          borderWidth: config.variant === opt.value ? 3 : 0,
                          borderColor: colors.foreground,
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>
            </View>
          );
        })}
      </Card>

      {/* Agency Settings */}
      <Card style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>Agency Information</Text>
        <Input label="Agency Name" value={form.name} onChangeText={(v) => update('name', v)} />
        <Input label="Email" value={form.primary_email} onChangeText={(v) => update('primary_email', v)} keyboardType="email-address" autoCapitalize="none" />
        <Input label="Phone" value={form.primary_phone} onChangeText={(v) => update('primary_phone', v)} keyboardType="phone-pad" />
        <Input label="Address" value={form.address} onChangeText={(v) => update('address', v)} />
        <View style={styles.row}>
          <View style={styles.rowHalf}>
            <Input label="City" value={form.city} onChangeText={(v) => update('city', v)} />
          </View>
          <View style={styles.rowQuarter}>
            <Input label="State" value={form.state} onChangeText={(v) => update('state', v)} autoCapitalize="characters" />
          </View>
          <View style={styles.rowQuarter}>
            <Input label="Zip" value={form.zip} onChangeText={(v) => update('zip', v)} keyboardType="number-pad" />
          </View>
        </View>
        <Button title="Save Changes" onPress={handleSave} loading={saving} />
      </Card>

      {/* App Info */}
      <Card style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>About</Text>
        <View style={styles.infoRow}>
          <Text variant="caption" muted>Version</Text>
          <Text variant="body">2.1.0</Text>
        </View>
        <View style={styles.infoRow}>
          <Text variant="caption" muted>Tenant ID</Text>
          <Text variant="caption" muted>{tenant?.id?.slice(0, 8)}...</Text>
        </View>
      </Card>

      {/* Sign Out */}
      <Card style={styles.section} padding={0}>
        <TouchableOpacity
          onPress={handleSignOut}
          style={[styles.actionRow, { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}
          activeOpacity={0.7}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.destructive} />
          <Text variant="body" color={colors.destructive} style={styles.actionLabel}>Sign Out</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleDeleteAccount}
          style={styles.actionRow}
          activeOpacity={0.7}
        >
          <Ionicons name="trash-outline" size={20} color={colors.destructive} />
          <Text variant="body" color={colors.destructive} style={styles.actionLabel}>Delete Account</Text>
        </TouchableOpacity>
      </Card>

      <Text variant="caption" muted style={styles.deleteNote}>
        Deleting your account permanently removes all your data and cannot be undone.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { marginBottom: Spacing.md },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm },
  row: { flexDirection: 'row', gap: Spacing.sm },
  rowHalf: { flex: 2 },
  rowQuarter: { flex: 1 },
  labelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  labelDescription: { marginBottom: Spacing.lg },
  labelRow: {
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  actionLabel: {
    marginLeft: Spacing.sm,
    fontWeight: '500',
  },
  deleteNote: {
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
    marginBottom: Spacing['2xl'],
  },
  labelLeft: {
    marginBottom: Spacing.sm,
  },
  labelKey: {
    fontSize: 10,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  labelInput: {
    height: 38,
    marginBottom: 0,
  },
  labelRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
  },
  variantRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
});

function SubscriptionCard({ tenant }: { tenant: any }) {
  const { colors } = useColorScheme();
  if (!tenant) return null;

  const status = tenant.subscription_status || 'unknown';
  const plan = tenant.subscription_plan;
  const trialEnd = tenant.trial_ends_at ? new Date(tenant.trial_ends_at) : null;
  const periodEnd = tenant.subscription_current_period_end ? new Date(tenant.subscription_current_period_end) : null;
  const now = new Date();

  const isTrialing = status === 'trialing';
  const isActive = status === 'active';
  const isPastDue = status === 'past_due';
  const isCanceled = status === 'canceled';

  const daysLeft = trialEnd ? Math.max(0, Math.ceil((trialEnd.getTime() - now.getTime()) / 86400000)) : null;

  const statusConfig = {
    trialing: { color: '#3b82f6', bg: '#eff6ff', label: 'Free Trial', icon: 'time-outline' },
    active: { color: '#22c55e', bg: '#f0fdf4', label: 'Active', icon: 'checkmark-circle-outline' },
    past_due: { color: '#f59e0b', bg: '#fffbeb', label: 'Past Due', icon: 'warning-outline' },
    canceled: { color: '#ef4444', bg: '#fef2f2', label: 'Canceled', icon: 'close-circle-outline' },
    paused: { color: '#6b7280', bg: '#f9fafb', label: 'Paused', icon: 'pause-circle-outline' },
    unknown: { color: '#6b7280', bg: '#f9fafb', label: status, icon: 'help-circle-outline' },
  }[status] || { color: '#6b7280', bg: '#f9fafb', label: status, icon: 'help-circle-outline' };

  return (
    <View style={[subStyles.card, { backgroundColor: statusConfig.bg, borderColor: statusConfig.color + '40' }]}>
      <View style={subStyles.header}>
        <View style={subStyles.left}>
          <Ionicons name={statusConfig.icon as any} size={22} color={statusConfig.color} />
          <View style={subStyles.textCol}>
            <Text variant="h3" style={{ color: statusConfig.color }}>
              {isTrialing ? `Trial — ${daysLeft} day${daysLeft === 1 ? '' : 's'} left` : statusConfig.label}
            </Text>
            <Text variant="caption" style={{ color: statusConfig.color + 'cc' }}>
              {plan === 'annual' ? 'Annual Plan ($1,200/yr)' : plan === 'monthly' ? 'Monthly Plan ($139/mo)' : 'PolicyPilot360'}
            </Text>
          </View>
        </View>
      </View>

      {isPastDue && (
        <Text variant="caption" style={{ color: '#f59e0b', marginTop: 6 }}>
          ⚠️ Payment failed. Update your billing to avoid interruption.
        </Text>
      )}

      {isCanceled && periodEnd && (
        <Text variant="caption" style={{ color: '#ef4444', marginTop: 6 }}>
          Access ends {periodEnd.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </Text>
      )}

      {isActive && periodEnd && (
        <Text variant="caption" style={{ color: '#16a34a', marginTop: 6 }}>
          Renews {periodEnd.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </Text>
      )}

      <TouchableOpacity
        style={[subStyles.manageBtn, { borderColor: statusConfig.color }]}
        onPress={() => Linking.openURL('https://app.policypilot360.com/settings?tab=billing')}
        activeOpacity={0.7}
      >
        <Text variant="caption" style={{ color: statusConfig.color, fontWeight: '600' }}>
          {isPastDue || isCanceled ? 'Fix Billing →' : isTrialing ? 'Upgrade Now →' : 'Manage Billing →'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const subStyles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  left: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 },
  textCol: { flex: 1 },
  manageBtn: {
    marginTop: Spacing.md,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 7,
    paddingHorizontal: Spacing.md,
    alignSelf: 'flex-start',
  },
});
