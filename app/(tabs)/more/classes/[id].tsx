import { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert, RefreshControl, Linking } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchClass } from '@/lib/api';
import type { Class } from '@/types';
import { format } from 'date-fns';

export default function ClassDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const [cls, setCls] = useState<Class | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadClass = async () => {
    setIsLoading(true);
    try { setCls(await fetchClass(id)); }
    catch { Alert.alert('Error', 'Failed to load class.'); router.back(); }
    finally { setIsLoading(false); }
  };

  useEffect(() => { loadClass(); }, [id]);

  if (isLoading || !cls) return <LoadingScreen />;

  const rsvpCounts = {
    confirmed: cls.invitations?.filter((i) => i.rsvp_status === 'confirmed').length || 0,
    pending: cls.invitations?.filter((i) => i.rsvp_status === 'pending').length || 0,
    declined: cls.invitations?.filter((i) => i.rsvp_status === 'declined').length || 0,
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={loadClass} tintColor={colors.primary} />}>
      <View style={styles.header}>
        <Text variant="h2">{cls.title}</Text>
        <Badge label={cls.status} variant={cls.status === 'published' ? 'success' : 'secondary'} />
      </View>

      <Card style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>Details</Text>
        <View style={styles.detailRow}>
          <Ionicons name="calendar" size={18} color={colors.mutedForeground} />
          <Text variant="body" style={styles.detailText}>{format(new Date(cls.scheduled_at), 'EEEE, MMMM d, yyyy')}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="time" size={18} color={colors.mutedForeground} />
          <Text variant="body" style={styles.detailText}>{format(new Date(cls.scheduled_at), 'h:mm a')}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name={cls.type === 'virtual' ? 'videocam' : 'location'} size={18} color={colors.mutedForeground} />
          <Text variant="body" style={styles.detailText}>
            {cls.type === 'virtual' ? 'Virtual Event' : cls.location || 'In Person'}
          </Text>
        </View>
        {cls.meeting_url && (
          <Button title="Join Meeting" onPress={() => Linking.openURL(cls.meeting_url!)} variant="outline" style={styles.joinBtn} />
        )}
      </Card>

      <Card style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>RSVPs</Text>
        <View style={styles.rsvpRow}>
          <View style={styles.rsvpStat}>
            <Text variant="h2" color="#22c55e">{rsvpCounts.confirmed}</Text>
            <Text variant="caption" muted>Confirmed</Text>
          </View>
          <View style={styles.rsvpStat}>
            <Text variant="h2" color="#f59e0b">{rsvpCounts.pending}</Text>
            <Text variant="caption" muted>Pending</Text>
          </View>
          <View style={styles.rsvpStat}>
            <Text variant="h2" color="#ef4444">{rsvpCounts.declined}</Text>
            <Text variant="caption" muted>Declined</Text>
          </View>
        </View>
      </Card>

      {cls.invitations && cls.invitations.length > 0 && (
        <Card style={styles.section}>
          <Text variant="h3" style={styles.sectionTitle}>Invitations ({cls.invitations.length})</Text>
          {cls.invitations.map((inv) => (
            <View key={inv.id} style={[styles.invRow, { borderBottomColor: colors.border }]}>
              <Text variant="body" style={styles.invName}>
                {inv.contact?.first_name} {inv.contact?.last_name}
              </Text>
              <Badge
                label={inv.rsvp_status}
                variant={inv.rsvp_status === 'confirmed' ? 'success' : inv.rsvp_status === 'declined' ? 'destructive' : 'warning'}
              />
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  header: { marginBottom: Spacing.xl, alignItems: 'center', gap: Spacing.sm },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { marginBottom: Spacing.md },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md },
  detailText: { marginLeft: Spacing.md },
  joinBtn: { marginTop: Spacing.md },
  rsvpRow: { flexDirection: 'row', justifyContent: 'space-around' },
  rsvpStat: { alignItems: 'center' },
  invRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  invName: { fontWeight: '500' },
});
