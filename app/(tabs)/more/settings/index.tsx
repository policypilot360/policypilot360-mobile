import { View, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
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
  const { user, tenant, loadUserProfile } = useAuthStore();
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

  const labelKeys = Object.keys(labels);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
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
        <View style={styles.infoRow}>
          <Text variant="caption" muted>Subscription</Text>
          <Text variant="body">{tenant?.subscription_status || 'N/A'}</Text>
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
          <Text variant="body">1.0.0</Text>
        </View>
        <View style={styles.infoRow}>
          <Text variant="caption" muted>Tenant ID</Text>
          <Text variant="caption" muted>{tenant?.id?.slice(0, 8)}...</Text>
        </View>
      </Card>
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
