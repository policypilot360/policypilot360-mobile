import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, RefreshControl } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchCampaign, updateCampaign } from '@/lib/api';
import type { Campaign } from '@/types';

export default function CampaignDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadCampaign = async () => {
    setIsLoading(true);
    try { setCampaign(await fetchCampaign(id)); }
    catch { Alert.alert('Error', 'Failed to load campaign.'); router.back(); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { loadCampaign(); }, [id]);

  const toggleActive = async () => {
    if (!campaign) return;
    try {
      await updateCampaign(id, { active: !campaign.active });
      loadCampaign();
    } catch { Alert.alert('Error', 'Failed to update campaign.'); }
  };

  if (isLoading || !campaign) return <LoadingScreen />;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadCampaign} tintColor={colors.primary} />}>
      <View style={styles.header}>
        <Text variant="h2">{campaign.name}</Text>
        <Badge label={campaign.active ? 'Active' : 'Paused'} variant={campaign.active ? 'success' : 'secondary'} />
      </View>

      {campaign.description && (
        <Card style={styles.section}>
          <Text variant="body" muted>{campaign.description}</Text>
        </Card>
      )}

      <Card style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>Campaign Info</Text>
        <View style={styles.row}><Text variant="caption" muted>Type</Text><Text variant="body">{campaign.type === 'drip' ? 'Drip Campaign' : 'Blast'}</Text></View>
        <View style={styles.row}><Text variant="caption" muted>Audience</Text><Text variant="body">{campaign.audience}</Text></View>
        {campaign._count && (
          <>
            <View style={styles.row}><Text variant="caption" muted>Emails</Text><Text variant="body">{campaign._count.emails}</Text></View>
            <View style={styles.row}><Text variant="caption" muted>Enrolled</Text><Text variant="body">{campaign._count.enrollments}</Text></View>
          </>
        )}
      </Card>

      <Button
        title={campaign.active ? 'Pause Campaign' : 'Activate Campaign'}
        onPress={toggleActive}
        variant={campaign.active ? 'outline' : 'primary'}
      />
    </ScrollView>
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
