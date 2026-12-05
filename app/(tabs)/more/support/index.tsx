import { useState, useEffect, useCallback } from 'react';
import { View, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Modal, TextInput, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchSupportTickets, createSupportTicket } from '@/lib/api';
import type { SupportTicket } from '@/types';
import { safeFormat } from '@/lib/utils';

type TicketType = 'bug' | 'feature' | 'question';

export default function SupportScreen() {
  const { colors } = useColorScheme();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const loadTickets = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await fetchSupportTickets();
      setTickets((result as any).tickets || []);
    } catch (error) {
      console.error('Failed to load tickets:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadTickets(); }, []);

  const statusVariant = (status: string) => {
    switch (status) {
      case 'open': return 'info';
      case 'in_progress': return 'warning';
      case 'resolved': return 'success';
      case 'closed': return 'secondary';
      default: return 'secondary';
    }
  };

  const typeIcon = (type: string) => {
    switch (type) {
      case 'bug': return 'bug-outline';
      case 'feature': return 'bulb-outline';
      case 'question': return 'help-circle-outline';
      default: return 'chatbubble-outline';
    }
  };

  const typeColor = (type: string) => {
    switch (type) {
      case 'bug': return '#ef4444';
      case 'feature': return '#8b5cf6';
      case 'question': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  const renderTicket = ({ item }: { item: SupportTicket }) => (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={[styles.icon, { backgroundColor: typeColor(item.type) + '20' }]}>
        <Ionicons name={typeIcon(item.type) as any} size={22} color={typeColor(item.type)} />
      </View>
      <View style={styles.info}>
        <Text variant="body" style={styles.subject} numberOfLines={1}>{item.subject}</Text>
        <Text variant="caption" muted numberOfLines={1}>{item.description}</Text>
        <Text variant="caption" muted>{safeFormat(item.created_at, 'MMM d, yyyy')}</Text>
      </View>
      <Badge label={item.status.replace('_', ' ')} variant={statusVariant(item.status)} />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text variant="caption" muted style={styles.subtitle}>
          Report bugs, request features, or ask questions
        </Text>
        <TouchableOpacity
          style={[styles.newBtn, { backgroundColor: colors.primary }]}
          onPress={() => setShowModal(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={18} color="#fff" />
          <Text variant="body" style={styles.newBtnText}>New Ticket</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tickets}
        renderItem={renderTicket}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={loadTickets} tintColor={colors.primary} />
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              title="No support tickets"
              description="Have an issue or idea? Submit a ticket and we'll get back to you."
            />
          ) : null
        }
      />

      <NewTicketModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        onSuccess={() => { setShowModal(false); loadTickets(); }}
      />
    </View>
  );
}

function NewTicketModal({ visible, onClose, onSuccess }: { visible: boolean; onClose: () => void; onSuccess: () => void }) {
  const { colors } = useColorScheme();
  const [type, setType] = useState<TicketType>('question');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const ticketTypes: { value: TicketType; label: string; icon: string; color: string }[] = [
    { value: 'bug', label: 'Bug Report', icon: 'bug-outline', color: '#ef4444' },
    { value: 'feature', label: 'Feature Request', icon: 'bulb-outline', color: '#8b5cf6' },
    { value: 'question', label: 'Question', icon: 'help-circle-outline', color: '#3b82f6' },
  ];

  async function handleSubmit() {
    if (!subject.trim()) { Alert.alert('Required', 'Please enter a subject'); return; }
    if (!description.trim()) { Alert.alert('Required', 'Please describe your issue'); return; }

    setSaving(true);
    try {
      await createSupportTicket({ type, subject: subject.trim(), description: description.trim() });
      setSubject('');
      setDescription('');
      setType('question');
      onSuccess();
    } catch (error) {
      Alert.alert('Error', 'Failed to submit ticket. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.modal, { backgroundColor: colors.background }]}>
        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
          <Text variant="h3">New Support Ticket</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalBody} contentContainerStyle={{ paddingBottom: Spacing['4xl'] }}>
          {/* Type */}
          <Text variant="label" style={styles.fieldLabel}>Type</Text>
          <View style={styles.typeRow}>
            {ticketTypes.map((t) => (
              <TouchableOpacity
                key={t.value}
                style={[
                  styles.typeBtn,
                  { borderColor: type === t.value ? t.color : colors.border, backgroundColor: type === t.value ? t.color + '15' : colors.card },
                ]}
                onPress={() => setType(t.value)}
                activeOpacity={0.7}
              >
                <Ionicons name={t.icon as any} size={18} color={type === t.value ? t.color : colors.mutedForeground} />
                <Text variant="caption" style={{ color: type === t.value ? t.color : colors.foreground, fontWeight: '600', marginTop: 4 }}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Subject */}
          <Text variant="label" style={styles.fieldLabel}>Subject</Text>
          <TextInput
            value={subject}
            onChangeText={setSubject}
            placeholder="Brief summary of your issue"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
          />

          {/* Description */}
          <Text variant="label" style={styles.fieldLabel}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Describe the issue in detail..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            style={[styles.input, styles.textarea, { borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card }]}
          />

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: saving ? colors.mutedForeground : colors.primary }]}
            onPress={handleSubmit}
            disabled={saving}
            activeOpacity={0.8}
          >
            <Text variant="body" style={styles.submitText}>{saving ? 'Submitting...' : 'Submit Ticket'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  subtitle: { flex: 1, marginRight: Spacing.md },
  newBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: 8, gap: 4 },
  newBtnText: { color: '#fff', fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  icon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: Spacing.md, marginRight: Spacing.sm },
  subject: { fontWeight: '600', marginBottom: 2 },
  modal: { flex: 1 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  modalBody: { flex: 1, padding: Spacing.lg },
  fieldLabel: { marginBottom: Spacing.xs, marginTop: Spacing.md, fontWeight: '600' },
  typeRow: { flexDirection: 'row', gap: Spacing.sm },
  typeBtn: { flex: 1, alignItems: 'center', padding: Spacing.md, borderRadius: 10, borderWidth: 1.5 },
  input: { borderWidth: 1, borderRadius: 10, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, fontSize: 15 },
  textarea: { height: 120, paddingTop: Spacing.sm },
  submitBtn: { marginTop: Spacing.xl, padding: Spacing.md, borderRadius: 10, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
