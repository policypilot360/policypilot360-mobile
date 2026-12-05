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
import { fetchRecruit } from '@/lib/api';
import type { AgentRecruit } from '@/types';
import { safeFormat } from '@/lib/utils';

export default function RecruitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const [recruit, setRecruit] = useState<AgentRecruit | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const load = async () => {
    setIsLoading(true);
    try { setRecruit(await fetchRecruit(id)); }
    catch { Alert.alert('Error', 'Failed to load recruit.'); router.back(); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { load(); }, [id]);
  if (isLoading || !recruit) return <LoadingScreen />;

  const name = recruit.contact ? `${recruit.contact.first_name} ${recruit.contact.last_name}` : 'Unknown';

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={load} tintColor={colors.primary} />}>
      <View style={styles.header}>
        <Text variant="h2">{name}</Text>
        <Badge label={recruit.status.replace('_', ' ')} variant="info" />
      </View>

      <Card style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>Recruit Information</Text>
        {recruit.contact?.email && <Row label="Email" value={recruit.contact.email} />}
        {recruit.contact?.phone && <Row label="Phone" value={recruit.contact.phone} />}
        {recruit.license_number && <Row label="License #" value={recruit.license_number} />}
        {recruit.licensed_states?.length > 0 && <Row label="Licensed States" value={recruit.licensed_states.join(', ')} />}
        {recruit.exam_date && <Row label="Exam Date" value={safeFormat(recruit.exam_date, 'MMM d, yyyy')} />}
        {recruit.recruiter && <Row label="Recruiter" value={recruit.recruiter.full_name} />}
      </Card>

      {recruit.notes && (
        <Card style={styles.section}>
          <Text variant="h3" style={styles.sectionTitle}>Notes</Text>
          <Text variant="body" muted>{recruit.notes}</Text>
        </Card>
      )}
    </ScrollView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text variant="caption" muted>{label}</Text>
      <Text variant="body">{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  header: { alignItems: 'center', marginBottom: Spacing.xl, gap: Spacing.sm },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { marginBottom: Spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.sm },
});
