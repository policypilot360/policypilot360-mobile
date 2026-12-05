import { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Text } from '@/components/ui/Text';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Spacing } from '@/constants/theme';
import { createPolicy, fetchContacts } from '@/lib/api';
import type { PolicyType, Contact } from '@/types';

export default function NewPolicyScreen() {
  const { colors } = useColorScheme();
  const [loading, setLoading] = useState(false);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContactId, setSelectedContactId] = useState('');
  const [contactSearch, setContactSearch] = useState('');
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [form, setForm] = useState({
    type: 'insurance' as PolicyType,
    carrier: '',
    policy_number: '',
    face_value: '',
    issue_date: '',
    anniversary_date: '',
    notes: '',
  });

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const result = await fetchContacts({ type: 'client' });
      setContacts(result.contacts || []);
    } catch (error) { console.error('Failed to load contacts:', error); }
  };

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!selectedContactId || !form.carrier || !form.policy_number || !form.issue_date || !form.anniversary_date) {
      Alert.alert('Error', 'Please fill in all required fields.');
      return;
    }
    setLoading(true);
    try {
      await createPolicy({
        ...form,
        contact_id: selectedContactId,
        face_value: form.face_value ? parseFloat(form.face_value) : undefined,
        issue_date: new Date(form.issue_date).toISOString(),
        anniversary_date: new Date(form.anniversary_date).toISOString(),
      } as any);
      Alert.alert('Success', 'Policy created!', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (error) {
      Alert.alert('Error', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const filteredContacts = contacts.filter((c) =>
    `${c.first_name} ${c.last_name}`.toLowerCase().includes(contactSearch.toLowerCase())
  );

  const selectedContact = contacts.find((c) => c.id === selectedContactId);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Policy Type */}
        <Text variant="label" style={styles.sectionLabel}>Policy Type *</Text>
        <View style={styles.typeRow}>
          {(['insurance', 'annuity'] as PolicyType[]).map((t) => (
            <TouchableOpacity
              key={t}
              onPress={() => update('type', t)}
              style={[styles.typeChip, { backgroundColor: form.type === t ? colors.primary : colors.secondary }]}
            >
              <Text variant="caption" color={form.type === t ? colors.primaryForeground : colors.foreground} style={styles.typeText}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Contact Picker */}
        <Text variant="label" style={styles.sectionLabel}>Client *</Text>
        <TouchableOpacity
          onPress={() => setShowContactPicker(!showContactPicker)}
          style={[styles.pickerBtn, { borderColor: colors.input, backgroundColor: colors.background }]}
        >
          <Text variant="body" color={selectedContact ? colors.foreground : colors.mutedForeground}>
            {selectedContact ? `${selectedContact.first_name} ${selectedContact.last_name}` : 'Select a client...'}
          </Text>
        </TouchableOpacity>
        {showContactPicker && (
          <View style={[styles.pickerList, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Input
              placeholder="Search clients..."
              value={contactSearch}
              onChangeText={setContactSearch}
            />
            {filteredContacts.slice(0, 5).map((c) => (
              <TouchableOpacity
                key={c.id}
                onPress={() => {
                  setSelectedContactId(c.id);
                  setShowContactPicker(false);
                }}
                style={[styles.pickerItem, { borderBottomColor: colors.border }]}
              >
                <Text variant="body">{c.first_name} {c.last_name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Input label="Carrier *" value={form.carrier} onChangeText={(v) => update('carrier', v)} placeholder="State Farm, Prudential..." />
        <Input label="Policy Number *" value={form.policy_number} onChangeText={(v) => update('policy_number', v)} placeholder="POL-12345" />
        <Input label="Face Value" value={form.face_value} onChangeText={(v) => update('face_value', v)} placeholder="250000" keyboardType="numeric" />
        <Input label="Issue Date * (YYYY-MM-DD)" value={form.issue_date} onChangeText={(v) => update('issue_date', v)} placeholder="2024-01-15" />
        <Input label="Anniversary Date * (YYYY-MM-DD)" value={form.anniversary_date} onChangeText={(v) => update('anniversary_date', v)} placeholder="2025-01-15" />
        <Input label="Notes" value={form.notes} onChangeText={(v) => update('notes', v)} placeholder="Notes..." multiline numberOfLines={3} style={styles.textArea} />

        <Button title="Save Policy" onPress={handleSave} loading={loading} style={styles.saveBtn} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  content: { padding: Spacing.lg, paddingBottom: Spacing['4xl'] },
  sectionLabel: { marginBottom: Spacing.sm, marginTop: Spacing.md },
  typeRow: { flexDirection: 'row', marginBottom: Spacing.lg },
  typeChip: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: 20, marginRight: Spacing.sm },
  typeText: { fontWeight: '500' },
  pickerBtn: { borderWidth: 1, borderRadius: 10, padding: Spacing.md, marginBottom: Spacing.md },
  pickerList: { borderWidth: 1, borderRadius: 10, padding: Spacing.sm, marginBottom: Spacing.md },
  pickerItem: { padding: Spacing.md, borderBottomWidth: StyleSheet.hairlineWidth },
  textArea: { height: 80, textAlignVertical: 'top' },
  saveBtn: { marginTop: Spacing.lg },
});
