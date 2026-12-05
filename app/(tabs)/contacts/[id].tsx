import { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Text } from '@/components/ui/Text';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useContactLabelsStore } from '@/lib/store';
import { Avatar } from '@/components/ui/Avatar';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { fetchContact, deleteContact, updateContact } from '@/lib/api';
import type { Contact, ContactType } from '@/types';
import { safeFormat } from '@/lib/utils';

export default function ContactDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useColorScheme();
  const [contact, setContact] = useState<Contact | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    source: '',
    notes: '',
  });

  const contactLabels = useContactLabelsStore((s) => s.labels);

  const loadContact = async () => {
    setIsLoading(true);
    try {
      const data = await fetchContact(id);
      setContact(data);
      setEditForm({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
        phone: data.phone || '',
        address: data.address || '',
        city: data.city || '',
        state: data.state || '',
        zip: data.zip || '',
        source: data.source || '',
        notes: data.notes || '',
      });
    } catch {
      Alert.alert('Error', 'Failed to load contact.');
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadContact();
  }, [id]);

  const handleCall = () => {
    if (contact?.phone) Linking.openURL(`tel:${contact.phone}`);
  };

  const handleText = () => {
    if (contact?.phone) Linking.openURL(`sms:${contact.phone}`);
  };

  const handleEmail = () => {
    if (contact?.email) Linking.openURL(`mailto:${contact.email}`);
  };

  const handleChangeType = async (newType: ContactType) => {
    setShowTypePicker(false);
    try {
      await updateContact(id, { type: newType });
      setContact((prev) => prev ? { ...prev, type: newType } : prev);
    } catch {
      Alert.alert('Error', 'Failed to update contact type.');
    }
  };

  const handleSaveEdit = async () => {
    if (!editForm.first_name || !editForm.last_name) {
      Alert.alert('Error', 'First name and last name are required.');
      return;
    }
    setIsSaving(true);
    try {
      await updateContact(id, editForm);
      setContact((prev) => prev ? { ...prev, ...editForm } : prev);
      setIsEditing(false);
      Alert.alert('Success', 'Contact updated.');
    } catch (error) {
      Alert.alert('Error', (error as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (contact) {
      setEditForm({
        first_name: contact.first_name || '',
        last_name: contact.last_name || '',
        email: contact.email || '',
        phone: contact.phone || '',
        address: contact.address || '',
        city: contact.city || '',
        state: contact.state || '',
        zip: contact.zip || '',
        source: contact.source || '',
        notes: contact.notes || '',
      });
    }
    setIsEditing(false);
  };

  const handleDelete = async () => {
    const name = `${contact?.first_name} ${contact?.last_name}`;
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`);
      if (!confirmed) return;
      try {
        await deleteContact(id);
        window.alert('Contact has been deleted.');
        router.back();
      } catch {
        window.alert('Failed to delete contact.');
      }
    } else {
      Alert.alert(
        'Delete Contact',
        `Are you sure you want to delete ${name}? This action cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteContact(id);
                Alert.alert('Deleted', 'Contact has been deleted.', [
                  { text: 'OK', onPress: () => router.back() },
                ]);
              } catch {
                Alert.alert('Error', 'Failed to delete contact.');
              }
            },
          },
        ]
      );
    }
  };

  const updateField = (field: string, value: string) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  if (isLoading || !contact) {
    return <LoadingScreen />;
  }

  const fullName = `${contact.first_name} ${contact.last_name}`;
  const labelConfig = contactLabels[contact.type] || { label: contact.type, variant: 'secondary' as const };
  const typeVariant = labelConfig.variant;

  // ─── EDIT MODE ───
  if (isEditing) {
    return (
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          style={[styles.container, { backgroundColor: colors.background }]}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.editHeader}>
            <Text variant="h2">Edit Contact</Text>
          </View>

          <Input label="First Name *" value={editForm.first_name} onChangeText={(v) => updateField('first_name', v)} autoCapitalize="words" />
          <Input label="Last Name *" value={editForm.last_name} onChangeText={(v) => updateField('last_name', v)} autoCapitalize="words" />
          <Input label="Email" value={editForm.email} onChangeText={(v) => updateField('email', v)} keyboardType="email-address" autoCapitalize="none" />
          <Input label="Phone" value={editForm.phone} onChangeText={(v) => updateField('phone', v)} keyboardType="phone-pad" />

          <Text variant="label" style={styles.sectionLabel}>Address</Text>
          <Input label="Street" value={editForm.address} onChangeText={(v) => updateField('address', v)} />
          <View style={styles.row}>
            <View style={styles.rowHalf}>
              <Input label="City" value={editForm.city} onChangeText={(v) => updateField('city', v)} />
            </View>
            <View style={styles.rowQuarter}>
              <Input label="State" value={editForm.state} onChangeText={(v) => updateField('state', v)} autoCapitalize="characters" />
            </View>
            <View style={styles.rowQuarter}>
              <Input label="Zip" value={editForm.zip} onChangeText={(v) => updateField('zip', v)} keyboardType="number-pad" />
            </View>
          </View>

          <Input label="Source" value={editForm.source} onChangeText={(v) => updateField('source', v)} />
          <Input
            label="Notes"
            value={editForm.notes}
            onChangeText={(v) => updateField('notes', v)}
            multiline
            numberOfLines={4}
            style={styles.textArea}
          />

          <View style={styles.editActions}>
            <Button title="Save Changes" onPress={handleSaveEdit} loading={isSaving} style={styles.editSaveBtn} />
            <Button title="Cancel" onPress={handleCancelEdit} variant="outline" style={styles.editCancelBtn} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // ─── VIEW MODE ───
  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={loadContact} tintColor={colors.primary} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Avatar name={fullName} size={72} />
        <Text variant="h2" style={styles.name}>{fullName}</Text>
        <TouchableOpacity onPress={() => setShowTypePicker(!showTypePicker)} activeOpacity={0.7}>
          <View style={styles.badgeRow}>
            <Badge label={labelConfig.label} variant={typeVariant} />
            <Ionicons name="chevron-down" size={14} color={colors.mutedForeground} style={styles.badgeChevron} />
          </View>
        </TouchableOpacity>

        {showTypePicker && (
          <View style={[styles.typePicker, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {Object.entries(contactLabels).map(([key, config]) => (
              <TouchableOpacity
                key={key}
                onPress={() => handleChangeType(key as ContactType)}
                style={[
                  styles.typeOption,
                  { borderBottomColor: colors.border },
                  contact.type === key && { backgroundColor: colors.secondary },
                ]}
              >
                <Badge label={config.label} variant={config.variant} />
                {contact.type === key && (
                  <Ionicons name="checkmark" size={18} color={colors.primary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actions}>
        {contact.phone && (
          <>
            <TouchableOpacity onPress={handleCall} style={[styles.actionBtn, { backgroundColor: colors.secondary }]}>
              <Ionicons name="call" size={22} color="#22c55e" />
              <Text variant="caption" style={styles.actionLabel}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleText} style={[styles.actionBtn, { backgroundColor: colors.secondary }]}>
              <Ionicons name="chatbubble" size={22} color="#3b82f6" />
              <Text variant="caption" style={styles.actionLabel}>Text</Text>
            </TouchableOpacity>
          </>
        )}
        {contact.email && (
          <TouchableOpacity onPress={handleEmail} style={[styles.actionBtn, { backgroundColor: colors.secondary }]}>
            <Ionicons name="mail" size={22} color="#f59e0b" />
            <Text variant="caption" style={styles.actionLabel}>Email</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => setIsEditing(true)} style={[styles.actionBtn, { backgroundColor: colors.secondary }]}>
          <Ionicons name="create" size={22} color="#8b5cf6" />
          <Text variant="caption" style={styles.actionLabel}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Contact Info */}
      <Card style={styles.section}>
        <Text variant="h3" style={styles.sectionTitle}>Contact Information</Text>
        {contact.email && (
          <InfoRow icon="mail-outline" label="Email" value={contact.email} />
        )}
        {contact.phone && (
          <InfoRow icon="call-outline" label="Phone" value={contact.phone} />
        )}
        {contact.address && (
          <InfoRow
            icon="location-outline"
            label="Address"
            value={[contact.address, contact.city, contact.state, contact.zip].filter(Boolean).join(', ')}
          />
        )}
        {contact.date_of_birth && (
          <InfoRow icon="gift-outline" label="Birthday" value={safeFormat(contact.date_of_birth, 'MMM d, yyyy')} />
        )}
        {contact.source && (
          <InfoRow icon="arrow-redo-outline" label="Source" value={contact.source} />
        )}
      </Card>

      {/* Policies */}
      {contact.policies && contact.policies.length > 0 && (
        <Card style={styles.section}>
          <Text variant="h3" style={styles.sectionTitle}>Policies ({contact.policies.length})</Text>
          {contact.policies.map((policy) => (
            <TouchableOpacity
              key={policy.id}
              onPress={() => router.push({ pathname: '/(tabs)/policies/[id]', params: { id: policy.id } })}
              style={[styles.policyRow, { borderBottomColor: colors.border }]}
            >
              <View style={styles.policyInfo}>
                <Text variant="body" style={styles.policyName}>{policy.carrier}</Text>
                <Text variant="caption" muted>#{policy.policy_number}</Text>
              </View>
              <Badge
                label={policy.status}
                variant={policy.status === 'active' ? 'success' : 'destructive'}
              />
            </TouchableOpacity>
          ))}
        </Card>
      )}

      {/* Notes */}
      {contact.notes && (
        <Card style={styles.section}>
          <Text variant="h3" style={styles.sectionTitle}>Notes</Text>
          <Text variant="body" muted>{contact.notes}</Text>
        </Card>
      )}

      {/* Metadata */}
      <Card style={styles.section}>
        <Text variant="caption" muted>
          Created {safeFormat(contact.created_at, 'MMM d, yyyy')}
        </Text>
        <Text variant="caption" muted>
          Last updated {safeFormat(contact.updated_at, 'MMM d, yyyy')}
        </Text>
      </Card>

      {/* Delete */}
      <TouchableOpacity onPress={handleDelete} style={styles.deleteBtn}>
        <Ionicons name="trash-outline" size={18} color={colors.destructive} />
        <Text variant="body" color={colors.destructive} style={styles.deleteText}>Delete Contact</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string }) {
  const { colors } = useColorScheme();
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={18} color={colors.mutedForeground} style={styles.infoIcon} />
      <View>
        <Text variant="caption" muted>{label}</Text>
        <Text variant="body">{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  name: { marginTop: Spacing.md, marginBottom: Spacing.sm },
  badgeRow: { flexDirection: 'row', alignItems: 'center' },
  badgeChevron: { marginLeft: 4 },
  typePicker: {
    marginTop: Spacing.md,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
    width: 200,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  actionBtn: {
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: 12,
    minWidth: 72,
  },
  actionLabel: { marginTop: 4 },
  section: { marginBottom: Spacing.lg },
  sectionTitle: { marginBottom: Spacing.md },
  sectionLabel: { marginBottom: Spacing.sm, marginTop: Spacing.md },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  infoIcon: { marginRight: Spacing.md, marginTop: 2 },
  policyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  policyInfo: { flex: 1 },
  policyName: { fontWeight: '500' },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
  },
  deleteText: { marginLeft: Spacing.sm },
  // Edit mode
  editHeader: { marginBottom: Spacing.xl },
  row: { flexDirection: 'row', gap: Spacing.sm },
  rowHalf: { flex: 2 },
  rowQuarter: { flex: 1 },
  textArea: { height: 100, textAlignVertical: 'top' },
  editActions: { marginTop: Spacing.lg, gap: Spacing.md },
  editSaveBtn: {},
  editCancelBtn: {},
});
