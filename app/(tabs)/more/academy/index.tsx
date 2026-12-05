import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { api } from '@/lib/api';
import { safeFormat } from '@/lib/utils';

const STAGES = [
  { key: 'stage_1_get_started', label: 'Get Started', short: '1' },
  { key: 'stage_2_get_licensed', label: 'Get Licensed', short: '2' },
  { key: 'stage_3_learn_business', label: 'Learn the Business', short: '3' },
  { key: 'stage_4_field_training', label: 'Field Training', short: '4' },
  { key: 'stage_5_launch', label: 'Launch', short: '5' },
  { key: 'stage_6_grow_develop', label: 'Grow & Develop', short: '6' },
];

interface AcademyRecruit {
  id: string;
  full_name: string;
  email: string;
  current_stage: string;
  last_active_at: string | null;
  invite_accepted_at: string | null;
  converted_at: string | null;
  subscription_status: string | null;
  health: 'green' | 'yellow' | 'red';
  progress_count: number;
  last_checkin: { checkin_date: string } | null;
}

export default function AcademyScreen() {
  const { colors } = useColorScheme();
  const [recruits, setRecruits] = useState<AcademyRecruit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'green' | 'yellow' | 'red'>('all');

  const loadRecruits = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await api.get<{ recruits: AcademyRecruit[] }>('/api/academy/recruits');
      setRecruits(result.recruits || []);
    } catch (error) {
      console.error('Failed to load academy recruits:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadRecruits(); }, []);

  const filtered = filter === 'all' ? recruits : recruits.filter(r => r.health === filter);

  const counts = {
    all: recruits.length,
    green: recruits.filter(r => r.health === 'green').length,
    yellow: recruits.filter(r => r.health === 'yellow').length,
    red: recruits.filter(r => r.health === 'red').length,
  };

  const healthColor = (h: string) => h === 'green' ? '#22c55e' : h === 'yellow' ? '#f59e0b' : '#ef4444';
  const healthLabel = (h: string) => h === 'green' ? 'Active' : h === 'yellow' ? 'Slowing' : 'Inactive';

  const stageIndex = (key: string) => STAGES.findIndex(s => s.key === key);
  const stageLabel = (key: string) => STAGES.find(s => s.key === key)?.label || key.replace(/_/g, ' ');

  const renderRecruit = ({ item }: { item: AcademyRecruit }) => {
    const idx = stageIndex(item.current_stage);
    return (
      <View style={[styles.row, { borderBottomColor: colors.border }]}>
        <Avatar name={item.full_name} size={46} color="#6366f1" />
        <View style={styles.info}>
          <Text variant="body" style={styles.name}>{item.full_name}</Text>
          <Text variant="caption" muted>{stageLabel(item.current_stage)}</Text>
          {item.last_active_at && (
            <Text variant="caption" muted>
              Active {safeFormat(item.last_active_at, 'MMM d')}
            </Text>
          )}
          {/* Stage progress dots */}
          <View style={styles.dots}>
            {STAGES.map((s, i) => (
              <View
                key={s.key}
                style={[
                  styles.dot,
                  {
                    backgroundColor: i < idx
                      ? '#22c55e'
                      : i === idx
                      ? '#6366f1'
                      : colors.border,
                  },
                ]}
              />
            ))}
          </View>
        </View>
        <View style={styles.rightCol}>
          <View style={[styles.healthDot, { backgroundColor: healthColor(item.health) }]} />
          <Text variant="caption" style={{ color: healthColor(item.health), fontWeight: '600', marginTop: 4 }}>
            {healthLabel(item.health)}
          </Text>
          <Text variant="caption" muted style={{ marginTop: 2 }}>Stage {idx + 1}/6</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Stats row */}
      <View style={[styles.statsRow, { borderBottomColor: colors.border }]}>
        {(['all', 'green', 'yellow', 'red'] as const).map((h) => (
          <TouchableOpacity
            key={h}
            style={[styles.statBtn, filter === h && { borderBottomWidth: 2, borderBottomColor: h === 'all' ? colors.primary : healthColor(h) }]}
            onPress={() => setFilter(h)}
          >
            <Text variant="h3" style={{ color: h === 'all' ? colors.foreground : healthColor(h) }}>
              {counts[h]}
            </Text>
            <Text variant="caption" muted style={{ textTransform: 'capitalize' }}>{h === 'all' ? 'Total' : healthLabel(h)}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Stage legend */}
      <Card style={styles.legend} padding={12}>
        <Text variant="caption" muted style={styles.legendTitle}>STAGE PROGRESS</Text>
        <View style={styles.legendRow}>
          <View style={[styles.legendDot, { backgroundColor: '#22c55e' }]} /><Text variant="caption" muted>Complete  </Text>
          <View style={[styles.legendDot, { backgroundColor: '#6366f1' }]} /><Text variant="caption" muted>Current  </Text>
          <View style={[styles.legendDot, { backgroundColor: '#d1d5db' }]} /><Text variant="caption" muted>Upcoming</Text>
        </View>
      </Card>

      <FlatList
        data={filtered}
        renderItem={renderRecruit}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadRecruits} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              title="No recruits in Academy"
              description="Invite team members to the Five Rings Academy to track their progress here"
            />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  statsRow: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth },
  statBtn: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md },
  legend: { margin: Spacing.md, marginBottom: 0 },
  legendTitle: { fontSize: 10, letterSpacing: 0.5, marginBottom: 6 },
  legendRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  info: { flex: 1, marginLeft: Spacing.md },
  name: { fontWeight: '600', marginBottom: 2 },
  dots: { flexDirection: 'row', gap: 4, marginTop: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  rightCol: { alignItems: 'center', minWidth: 60 },
  healthDot: { width: 12, height: 12, borderRadius: 6 },
});
