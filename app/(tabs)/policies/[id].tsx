import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchPolicy } from '@/lib/api';
import type { Policy } from '@/types';
import { format } from 'date-fns';

export default function PolicyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const [policy, setPolicy] = useState<Policy | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadPolicy = async () => {
    setIsLoading(true);
    try {
      const data = await fetchPolicy(id);
      setPolicy(data);
    } catch {
      Alert.alert('Error', 'Failed to load policy.');
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPolicy();
  }, [id]);

  if (isLoading || !policy) return <LoadingScreen />;

  const statusVariant = policy.status === 'active' ? 'success' : policy.status === 'lapsed' ? 'warning' : 'destructive';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadPolicy} tintColor={colors.primary} />}
    >
      <View style={styles.header}>
        <View style={[styles.typeIcon, { backgroundColor: policy.type === 'insurance' ? '#3b82f620' : '#8b5cf620' }]}>
          <Ionicons
            name={policy.type === 'insurance' ? 'shield-checkmark' : 'trending-up'}
            size={32}
            color={policy.type === 'insurance' ? '#3b82f6' : '#8b5cf6'}
          />
        </View>
        <Text variant="h2" style={styles.carrier}>{policy.carrier}</Text>
        <Text variant="body" muted>Policy #{policy.policy_number}</Text>
        <Badge label={policy.status} variant={statusVariant} />
      </View>

      <Card style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>Policy Details</Text>
        <DetailRow label="Type" value={policy.type === 'insurance' ? 'Insurance' : 'Annuity'} />
        <DetailRow label="Carrier" value={policy.carrier} />
        <DetailRow label="Policy Number" value={policy.policy_number} />
        {policy.face_value && <DetailRow label="Face Value" value={`$${Number(policy.face_value).toLocaleString()}`} />}
        <DetailRow label="Issue Date" value={format(new Date(policy.issue_date), 'MMM d, yyyy')} />
        <DetailRow label="Anniversary Date" value={format(new Date(policy.anniversary_date), 'MMM d, yyyy')} />
        {policy.renewal_date && <DetailRow label="Renewal Date" value={format(new Date(policy.renewal_date), 'MMM d, yyyy')} />}
        {policy.conversion_due_date && <DetailRow label="Conversion Due" value={format(new Date(policy.conversion_due_date), 'MMM d, yyyy')} />}
      </Card>

      {policy.contact && (
        <Card style={styles.section}>
          <Text variant="h3" style={styles.sectionTitle}>Client</Text>
          <Text variant="body" style={styles.contactName}>
            {policy.contact.first_name} {policy.contact.last_name}
          </Text>
          {policy.contact.email && <Text variant="caption" muted>{policy.contact.email}</Text>}
          {policy.contact.phone && <Text variant="caption" muted>{policy.contact.phone}</Text>}
        </Card>
      )}

      {policy.notes && (
        <Card style={styles.section}>
          <Text variant="h3" style={styles.sectionTitle}>Notes</Text>
          <Text variant="body" muted>{policy.notes}</Text>
        </Card>
      )}
    </ScrollView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text variant="caption" muted style={styles.detailLabel}>{label}</Text>
      <Text variant="body">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  typeIcon: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  carrier: { marginBottom: Spacing.xs },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { marginBottom: Spacing.md },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm },
  detailLabel: { flex: 1 },
  contactName: { fontWeight: '600' },
});
